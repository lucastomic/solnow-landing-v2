// Fechas de última modificación real de cada URL del sitemap.
//
// Uso:
//   npm run seo:lastmod          → reescribe src/content/seo/lastmod.json
//   npm run seo:lastmod:check    → sale con código 1 si el fichero no coincide
//                                  con lo que da el historial (no escribe nada)
//
// Por qué un fichero versionado y no git en el build: en el hosting el clon
// puede ser superficial y el historial no está. El sitemap lee el JSON y nada
// más, así que dos builds del mismo commit dan el mismo XML.
//
// Cómo se fecha cada URL: casi todo el contenido vive en `src/messages/*.json`,
// que cambia en casi todos los commits, así que la fecha del fichero no dice
// nada. Se fecha por página: se recorren los commits (sin merges) que tocan la
// fuente de la página y, en cada uno, se compara el trozo de contenido de esa
// página con el del commit padre. La fecha es la del commit (committer date)
// más reciente en el que ese trozo cambió.
//
//   home                 metadata + home + faq del diccionario de su idioma
//   precios              pricing
//   hub de producto      product (sin areas) + la tarjeta de cada área
//   área de producto     product.areas.<key>
//   guía                 guides.<key>
//   índice de guías      guidesIndex + guides.groups + título y descripción de
//                        cada guía y página programática de su idioma
//   legales              legal.terms / legal.privacy
//   programáticas        el contenido que devuelve `build()` en cada commit
//                        que toca src/content/seo/ (se evalúa el código de ese
//                        commit, no el de hoy)
//   calculadora          los ficheros de la calculadora (su copy está en TS)
//
// Solo cuenta lo commiteado: hay que commitear el contenido, ejecutar el
// script y commitear el JSON. Los cambios que entren por la resolución de
// conflictos de un merge no se ven (se ignoran los merges para que la fecha no
// cambie al fusionar la rama). Si una URL no tiene fecha calculable, el
// sitemap usa `fallback`, una fecha fija, nunca «ahora».

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, importSrc, loadRegistries } from './registry.mjs';

const OUT = resolve(ROOT, 'src/content/seo/lastmod.json');
const OUT_REL = 'src/content/seo/lastmod.json';
const CACHE = resolve(ROOT, '.cache/seo-lastmod');
/** Fecha fija para las URL sin fecha calculable: el primer commit del repo. */
const FALLBACK = '2026-05-12T11:00:44Z';

const CHECK = process.argv.includes('--check');

const git = (...args) =>
  execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });

if (git('rev-parse', '--is-shallow-repository').trim() === 'true') {
  console.error('El clon es superficial: hace falta el historial completo (git fetch --unshallow).');
  process.exit(2);
}

/** ISO en UTC sin milisegundos: estable y legible en el XML. */
const iso = (d) => new Date(d).toISOString().replace(/\.\d{3}Z$/, 'Z');
const later = (a, b) => (!a ? b : !b ? a : new Date(a) >= new Date(b) ? a : b);

/** Commits sin merges que tocan `paths`, con su primer padre y su fecha. */
function commitsTouching(...paths) {
  const out = git('log', '--full-history', '--no-merges', '--format=%H %P|%cI', '--', ...paths).trim();
  if (!out) return [];
  return out.split('\n').map((line) => {
    const [ids, date] = line.split('|');
    const [sha, parent] = ids.split(' ');
    return { sha, parent: parent || null, date: iso(date) };
  });
}

/* ---- Diccionarios ---- */

const blobCache = new Map();
function jsonAt(sha, path) {
  if (!sha) return undefined;
  const key = `${sha}:${path}`;
  if (!blobCache.has(key)) {
    let value;
    try {
      const raw = execFileSync('git', ['show', key], {
        cwd: ROOT,
        encoding: 'utf8',
        maxBuffer: 512 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      value = JSON.parse(raw);
    } catch {
      value = undefined; // el fichero no existía en ese commit
    }
    blobCache.set(key, value);
  }
  return blobCache.get(key);
}

/**
 * Fecha de cada `spec` (`{ id, fp }`) a partir del historial de un diccionario.
 * `fp(dict)` devuelve el trozo de contenido de la página.
 */
function datesFromDictionary(path, specs) {
  const dates = {};
  for (const c of commitsTouching(path)) {
    const now = jsonAt(c.sha, path);
    const before = jsonAt(c.parent, path);
    for (const s of specs) {
      if (JSON.stringify(s.fp(now)) !== JSON.stringify(s.fp(before))) {
        dates[s.id] = later(dates[s.id], c.date);
      }
    }
  }
  return dates;
}

/* ---- Páginas programáticas ---- */

/** Extrae `src/content` y `src/i18n` de un commit en la caché (una vez por sha). */
function snapshot(sha) {
  const dir = resolve(CACHE, sha);
  if (!existsSync(dir)) {
    const tmp = `${dir}.tmp`;
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp, { recursive: true });
    const tar = execFileSync('git', ['archive', '--format=tar', sha, 'src/content', 'src/i18n'], {
      cwd: ROOT,
      maxBuffer: 512 * 1024 * 1024,
    });
    execFileSync('tar', ['-x', '-C', tmp], { input: tar });
    renameSync(tmp, dir);
  }
  return resolve(dir, 'src');
}

const seoCache = new Map();
/** `locale/slug` → { full, summary } con el contenido de cada página en `sha`. */
async function seoPagesAt(sha) {
  if (!sha) return {};
  if (!seoCache.has(sha)) {
    const src = snapshot(sha);
    const pages = {};
    if (existsSync(resolve(src, 'content/seo/paginas.ts'))) {
      const { PAGINAS } = await importSrc('content/seo/paginas.ts', src);
      for (const p of PAGINAS) {
        const c = p.build();
        pages[`${p.locale}/${p.slug}`] = {
          full: JSON.stringify(c),
          summary: JSON.stringify([c.hero?.h1, c.meta?.description]),
        };
      }
    }
    seoCache.set(sha, pages);
  }
  return seoCache.get(sha);
}

async function datesFromSeoPages() {
  const full = {};
  const summary = {};
  for (const c of commitsTouching('src/content/seo', `:(exclude)${OUT_REL}`)) {
    const now = await seoPagesAt(c.sha);
    const before = await seoPagesAt(c.parent);
    for (const key of Object.keys(now)) {
      if (now[key].full !== before[key]?.full) full[key] = later(full[key], c.date);
      if (now[key].summary !== before[key]?.summary) summary[key] = later(summary[key], c.date);
    }
  }
  return { full, summary };
}

/* ---- Ficheros con contenido propio de una página ---- */

const datesFromFiles = (...paths) =>
  commitsTouching(...paths).reduce((acc, c) => later(acc, c.date), undefined);

/* ---- Cálculo ---- */

async function compute() {
  const r = await loadRegistries();
  const seo = await datesFromSeoPages();
  const pages = {};

  for (const locale of r.locales) {
    const guideKeys = r.GUIDES.map((g) => g.key).filter((k) => locale !== 'en' || r.hasEnPage(k));
    const specs = [
      { id: `/${locale}`, fp: (d) => [d?.metadata, d?.home, d?.faq] },
      { id: r.pricingPath(locale), fp: (d) => d?.pricing },
      {
        id: r.productHubPath(locale),
        fp: (d) => {
          if (!d?.product) return undefined;
          const { areas, ...hub } = d.product;
          return [hub, Object.entries(areas ?? {}).map(([k, a]) => [k, a?.card])];
        },
      },
      ...r.PRODUCTS.map((a) => ({ id: r.productPath(a.key, locale), fp: (d) => d?.product?.areas?.[a.key] })),
      ...guideKeys.map((k) => ({ id: `/${locale}/${r.localizedSlug(k, locale)}`, fp: (d) => d?.guides?.[k] })),
      {
        id: `${r.guidesIndexPath(locale)}#dict`,
        fp: (d) => [
          d?.guidesIndex,
          d?.guides?.groups,
          guideKeys.map((k) => [d?.guides?.[k]?.hero?.h1, d?.guides?.[k]?.meta?.description]),
        ],
      },
      ...['terms', 'privacy'].map((page) => ({ id: `/${locale}/${page}`, fp: (d) => d?.legal?.[page] })),
    ];
    Object.assign(pages, datesFromDictionary(`src/messages/${locale}.json`, specs));

    // El índice también lista las programáticas de su idioma.
    const index = r.guidesIndexPath(locale);
    pages[index] = pages[`${index}#dict`];
    delete pages[`${index}#dict`];
    for (const p of r.PAGINAS.filter((x) => x.locale === locale)) {
      pages[index] = later(pages[index], seo.summary[`${p.locale}/${p.slug}`]);
    }
  }

  for (const p of r.PAGINAS) {
    pages[`/${p.locale}/${p.slug}`] = seo.full[`${p.locale}/${p.slug}`];
  }

  pages['/es/calculator'] = datesFromFiles(
    ':(literal)src/app/[locale]/calculator',
    'src/components/calculator',
    'src/content/calculator.ts',
    'src/lib/calculator.ts',
    'src/lib/pricingCalc.ts',
  );

  const sorted = Object.fromEntries(
    Object.keys(pages)
      .sort()
      .map((k) => [k, pages[k] ?? FALLBACK]),
  );
  return {
    $comment: 'Generado por scripts/seo/lastmod.mjs (npm run seo:lastmod). No editar a mano.',
    fallback: FALLBACK,
    pages: sorted,
  };
}

const result = await compute();
const next = `${JSON.stringify(result, null, 2)}\n`;

if (CHECK) {
  const current = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
  if (current === next) {
    console.log(`${OUT_REL} al día (${Object.keys(result.pages).length} URLs).`);
    process.exit(0);
  }
  const old = current ? JSON.parse(current).pages ?? {} : {};
  const diffs = [...new Set([...Object.keys(old), ...Object.keys(result.pages)])]
    .sort()
    .filter((k) => old[k] !== result.pages[k])
    .map((k) => `  ${k}: ${old[k] ?? '—'} → ${result.pages[k] ?? '—'}`);
  console.error(`${OUT_REL} está desactualizado. Ejecuta npm run seo:lastmod y commitea el resultado.`);
  if (diffs.length) console.error(diffs.join('\n'));
  process.exit(1);
}

const dirty = git('status', '--porcelain', '--', 'src/messages', 'src/content', `:(exclude)${OUT_REL}`).trim();
if (dirty) {
  console.warn('Aviso: hay cambios sin commitear en src/messages o src/content; no cuentan para las fechas.');
}
writeFileSync(OUT, next);
console.log(`${OUT_REL}: ${Object.keys(result.pages).length} URLs.`);
