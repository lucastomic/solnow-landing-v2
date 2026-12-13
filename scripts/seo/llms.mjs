// Genera public/llms.txt (formato https://llmstxt.org) a partir de los
// registros de la web, para que la lista de páginas no vuelva a desfasarse.
//
// Uso:
//   npm run seo:llms          → reescribe public/llms.txt
//   npm run seo:llms:check    → sale con código 1 si el fichero no coincide con
//                               lo que sale de los registros (no escribe nada)
//
// De dónde sale cada cosa:
//   - Enlaces: `PRODUCTS`, `GUIDES`, `PAGINAS`, precios e índice de guías. URL
//     canónica en inglés si la página existe en inglés; si no, la española.
//   - Título: el H1 de la página (guías y programáticas) o su `meta.title` sin
//     la marca (producto, precios, índice).
//   - Descripción: una frase del `meta.description` de la página, tal cual. Por
//     defecto la primera; `SENTENCE` elige otra cuando la primera no resume la
//     página, y los casos de éxito y precios llevan la descripción entera
//     porque sus cifras están repartidas en las dos frases.
//   - El resumen y los párrafos de texto viven aquí abajo (`HEADER`, `PRICING`,
//     `CONTACT`): son lo único escrito a mano.
//
// Cada guía y cada página programática tiene que caer en una sección; si se
// añade una que no encaja en ninguna regla, el script falla en vez de dejarla
// fuera.

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT, loadRegistries } from './registry.mjs';

const OUT = resolve(ROOT, 'public/llms.txt');
const CHECK = process.argv.includes('--check');

const HEADER = `# Solnow

> Solnow helps high-volume water activity operators (jet ski rentals, self-drive boat hire, kayak, parasailing, seat-based boat trips) turn prospects into bookings that are ready to board, with the least human work, on every channel they sell on.

Solnow takes every booking through the same short process (choose, give the details, pay and sign) whichever way it comes in. On WhatsApp an AI salesperson runs it; on the website and at the kiosk the customer does it; at the front desk an employee does it in seconds; hotels and agencies enter the booking themselves. Every booking ends the same way: the customer arrives with a QR code, boards with one scan and the logbook fills itself in. Solnow does not bring visibility or new customers: it lets whoever has already found the operator book.

It is a vertical platform for water activity operators, not a generic tours booking engine. It is used by operators running large fleets across Spain and the Mediterranean.`;

const PRICING = `A fixed fee per base, from €99 a month, plus a fee per channel: 0% on what the operator's own team sells (payment links it sends included), 1% on the AI agent, the kiosk at the operator's base and OTAs, and 3% on the website and on what the agent collects online, paid by the end customer as a booking fee.`;

const CONTACT = `## Contact

Book a demo: https://www.solnow.io/en#agendar`;

/** Frase del `meta.description` que resume la página, cuando no es la primera (índice desde 0). */
const SENTENCE = {
  mostrador: 1,
  papeleo: 1,
  fareharborAlt: 1,
  turitopAlt: 1,
};

/** Descripción entera: las cifras de los casos y el precio están en las dos frases. */
const FULL = new Set(['marinajets', 'moraira', 'pricing']);

/**
 * La descripción de la comparativa nombra a Solnow el último. Aquí va la misma
 * frase con Solnow delante: mismo contenido, otro orden. Si la descripción de
 * la página cambia, el script falla para que se revise a mano.
 */
const REORDERED = {
  mejoresSoftware: {
    source:
      'FareHarbor, TuriTop, Bookeo, Regiondo and Solnow compared for rental operators: walk-in sales, live fleet control, WhatsApp bookings and multi-base. Who each one fits.',
    text: 'Solnow, FareHarbor, TuriTop, Bookeo and Regiondo compared for rental operators: walk-in sales, live fleet control, WhatsApp bookings and multi-base.',
  },
};

const sentences = (text) => text.trim().split(/(?<=[.!?])\s+(?=[A-Z0-9¿¡ÁÉÍÓÚÑ])/u);
const stripBrand = (title) => title.replace(/\s+[|—–-]\s+Solnow$/u, '').trim();

function describe(key, description) {
  if (REORDERED[key]) {
    if (description !== REORDERED[key].source) {
      throw new Error(`La descripción de «${key}» ha cambiado: revisa REORDERED en scripts/seo/llms.mjs.`);
    }
    return REORDERED[key].text;
  }
  if (FULL.has(key)) return description.trim();
  const all = sentences(description);
  const pick = all[SENTENCE[key] ?? 0];
  if (!pick) throw new Error(`«${key}» no tiene la frase ${SENTENCE[key]} en su descripción.`);
  return pick;
}

async function build() {
  const r = await loadRegistries();
  const dict = Object.fromEntries(
    r.locales.map((l) => [l, JSON.parse(readFileSync(resolve(ROOT, `src/messages/${l}.json`), 'utf8'))]),
  );
  const url = (path) => `${r.SITE_URL}${path}`;
  const line = (title, path, desc) => `- [${title}](${url(path)}): ${desc}`;

  const sections = {
    product: [],
    byActivity: [],
    comparisons: [],
    stories: [],
    guides: [],
    kiosk: [],
    spanish: [],
  };

  // Producto: hub + áreas, en inglés.
  const p = dict.en.product;
  sections.product.push(line(p.meta.ogTitle, r.productHubPath('en'), describe('hub', p.meta.description)));
  for (const a of r.PRODUCTS) {
    const c = p.areas[a.key];
    sections.product.push(line(stripBrand(c.meta.title), r.productPath(a.key, 'en'), describe(a.key, c.meta.description)));
  }

  // Kiosko: su landing encabeza la sección del kiosko, antes de las guías por
  // actividad (que solo existen en castellano).
  const kiosk = p.areas.kiosko;
  sections.kiosk.push(line(stripBrand(kiosk.meta.title), r.productPath('kiosko', 'en'), describe('kiosko', kiosk.meta.description)));

  // Precios.
  const pricing = line(
    stripBrand(dict.en.pricing.meta.title),
    r.pricingPath('en'),
    describe('pricing', dict.en.pricing.meta.description),
  );

  // Índice de guías, el primero de su sección.
  const gi = dict.en.guidesIndex.meta;
  sections.guides.push(line(stripBrand(gi.title), r.guidesIndexPath('en'), describe('guidesIndex', gi.description)));

  // Guías.
  const ACTIVITY_GUIDES = new Set(['software', 'parasailing']);
  for (const g of r.GUIDES) {
    const locale = r.hasEnPage(g.key) ? 'en' : 'es';
    const c = dict[locale].guides[g.key];
    const entry = line(c.hero.h1, `/${locale}/${r.localizedSlug(g.key, locale)}`, describe(g.key, c.meta.description));
    if (locale === 'es') sections.spanish.push(entry);
    else if (g.group === 'actividad' || g.group === 'geo' || ACTIVITY_GUIDES.has(g.key)) sections.byActivity.push(entry);
    else if (g.group === 'comparativa') sections.comparisons.push(entry);
    else if (g.group === 'caso') sections.stories.push(entry);
    else if (g.group === 'recurso') sections.guides.push(entry);
    else throw new Error(`La guía «${g.key}» (grupo ${g.group}) no cae en ninguna sección.`);
  }

  // Páginas programáticas.
  for (const pg of r.PAGINAS) {
    const c = pg.build();
    const entry = line(c.hero.h1, `/${pg.locale}/${pg.slug}`, describe(pg.slug, c.meta.description));
    if (pg.matriz === 'F') sections.kiosk.push(entry);
    else if (pg.locale === 'en') sections.guides.push(entry);
    else if (pg.locale === 'es') sections.spanish.push(entry);
    else throw new Error(`La página «${pg.slug}» no cae en ninguna sección.`);
  }

  // Calculadora: solo en castellano. Su copy está en la propia página.
  const calc = readFileSync(resolve(ROOT, 'src/app/[locale]/calculator/page.tsx'), 'utf8');
  const calcTitle = calc.match(/const TITLE =\s*'([^']+)'/)?.[1];
  const calcDesc = calc.match(/const DESCRIPTION =\s*'([^']+)'/)?.[1];
  if (!calcTitle || !calcDesc) throw new Error('No encuentro TITLE/DESCRIPTION en la página de la calculadora.');
  sections.spanish.push(line(calcTitle, '/es/calculator', describe('calculator', calcDesc)));

  const block = (title, lines, intro) => [`## ${title}`, '', ...(intro ? [intro, ''] : []), ...lines].join('\n');

  return `${[
    HEADER,
    block('Product', sections.product),
    block('Pricing', [pricing], PRICING),
    block('By activity', sections.byActivity),
    block('Comparisons', sections.comparisons),
    block('Customer stories', sections.stories),
    block('Operator guides and templates', sections.guides),
    block('Self-service kiosk', sections.kiosk, 'The product page, then guides by activity in Spanish.'),
    block('Spanish-only pages', sections.spanish),
    CONTACT,
  ].join('\n\n')}\n`;
}

const next = await build();

if (CHECK) {
  let current = '';
  try {
    current = readFileSync(OUT, 'utf8');
  } catch {}
  if (current === next) {
    console.log('public/llms.txt al día.');
    process.exit(0);
  }
  console.error('public/llms.txt está desactualizado. Ejecuta npm run seo:llms y commitea el resultado.');
  process.exit(1);
}

writeFileSync(OUT, next);
console.log(`public/llms.txt: ${next.split('\n').filter((l) => l.startsWith('- [')).length} enlaces.`);
