import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { getT } from '@/i18n/dictionaries';
import type { Locale } from '@/i18n/config';
import { getNarrativa } from '@/content/narrativa';
import { localizedSlug } from '@/content/guides';
import type { ProductSummary } from '@/content/products';
import FlowGraph from '@/components/product/FlowGraph';
import { AreaCards } from '@/components/product/ProductChrome';
import { CLIENT_LOGOS } from '@/components/sections/clientLogos';
import { ProcessPiece, type PieceCopy } from './ProcessPiece';
import './home.css';

/**
 * La home, en el orden de la narrativa (nota «Narrativa (orden Kazanjy)» del
 * vault, vigente desde el 10-dic-2026): problema → coste → cómo se resuelve
 * hoy → qué cambió → cómo funciona → prueba → precio → implementación.
 *
 * Los textos viven en `messages/*.json` bajo `home`. Las cifras son las de la
 * nota; si una cambia, cambia primero allí. Decisión de Lucas (12-dic-2026)
 * sobre qué cifras son públicas: ratios, tiempos y horas. Fuera de la home:
 * ×2,7, el número de contratos, los euros recuperados y las proyecciones.
 */

interface Head {
  eyebrow: string;
  pre: string;
  em: string;
  post: string;
  lede?: string;
}

const ARROW = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
    <path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Titular con una o dos palabras en serif cursiva (manual, 5.3). */
function Title({ pre, em, post }: Pick<Head, 'pre' | 'em' | 'post'>) {
  return (
    <>
      {pre}
      <em className="serif">{em}</em>
      {post}
    </>
  );
}

function SecHead({ head, children }: { head: Head; children?: ReactNode }) {
  return (
    <header className="hm-head">
      <span className="eyebrow">{head.eyebrow}</span>
      <h2 className="h-1">
        <Title {...head} />
      </h2>
      {head.lede && <p className="lede">{head.lede}</p>}
      {children}
    </header>
  );
}

/* ── Hero ─────────────────────────────────────────────────────────────── */

export async function HomeHero({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const piece = t<PieceCopy>('home.piece');
  return (
    <section id="top" className="hm-hero">
      <div className="container">
        <h1 className="h-display">
          <Title pre={t('home.hero.pre')} em={t('home.hero.em')} post={t('home.hero.post')} />
        </h1>
        <div className="hm-hero-row">
          <p className="lede">{t('home.hero.sub')}</p>
          <div className="hm-hero-cta">
            <a className="btn btn-primary" href="#cta">
              {t('home.hero.ctaPrimary')}
            </a>
            <a className="btn btn-secondary" href="#producto">
              {t('home.hero.ctaSecondary')}
            </a>
          </div>
        </div>

        <ProcessPiece copy={piece} />

        <div className="hm-logos">
          <span className="hm-logos-label">{t('home.hero.logosLabel')}</span>
          <ul>
            {CLIENT_LOGOS.map((l) => (
              <li key={l.src}>
                <Image src={l.src} alt={l.alt} width={l.w} height={l.h} unoptimized />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── 01 El problema ───────────────────────────────────────────────────── */

export async function Problem({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<Head & { tasks: string[]; tasksNote: string; beats: { h: string; p: string }[]; photoAlt: string }>('home.problem');
  return (
    <section id="problema" className="hm-sec">
      <div className="container">
        <div className="hm-problem-top">
          <SecHead head={c} />
          <div className="hm-photo">
            <Image src="/assets/mostrador-papel.jpg" alt={c.photoAlt} fill sizes="(max-width: 768px) 100vw, 560px" />
          </div>
        </div>
        <div className="hm-tasks">
          <ol>
            {c.tasks.map((task) => (
              <li key={task}>{task}</li>
            ))}
          </ol>
          <p>{c.tasksNote}</p>
        </div>
        <div className="hm-beats">
          {c.beats.map((b) => (
            <div key={b.h}>
              <h3>{b.h}</h3>
              <p>{b.p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── 02 Qué cuesta ────────────────────────────────────────────────────── */

export async function Cost({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<Head & { items: { k: string; h: string; p: string }[]; note: string }>('home.cost');
  return (
    <section id="coste" className="hm-sec">
      <div className="container">
        <SecHead head={c} />
        <ul className="hm-cost">
          {c.items.map((it) => (
            <li key={it.k}>
              <span className="k">{it.k}</span>
              <span className="h">{it.h}</span>
              <span className="p">{it.p}</span>
            </li>
          ))}
        </ul>
        <p className="hm-small" style={{ marginTop: 32, maxWidth: '78ch' }}>
          {c.note}
        </p>
      </div>
    </section>
  );
}

/* ── 03 Cómo se resuelve hoy ──────────────────────────────────────────── */

interface MatrixRow {
  h: string;
  p: string;
  covers: boolean[];
}

export async function Today({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<
    Head & { sub: string; columns: string[]; yes: string; no: string; optionLabel: string; rows: MatrixRow[]; us: MatrixRow; note: string }
  >('home.today');
  const row = (r: MatrixRow, us = false) => (
    <tr key={r.h} className={us ? 'us' : undefined}>
      <th scope="row">
        <b>{r.h}</b>
        <span>{r.p}</span>
      </th>
      {r.covers.map((on, i) => (
        <td key={i}>
          <span className="hm-mark" data-on={on} role="img" aria-label={`${c.columns[i]}: ${on ? c.yes : c.no}`} />
        </td>
      ))}
    </tr>
  );
  return (
    <section id="hoy" className="hm-sec">
      <div className="container">
        <SecHead head={c} />
        <div className="hm-matrix-wrap">
          <table className="hm-matrix">
            <caption>{c.sub}</caption>
            <thead>
              <tr>
                <th scope="col">{c.optionLabel}</th>
                {c.columns.map((col) => (
                  <th key={col} scope="col">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {c.rows.map((r) => row(r))}
              {row(c.us, true)}
            </tbody>
          </table>
        </div>
        <p className="hm-note">{c.note}</p>
      </div>
    </section>
  );
}

/* ── 04 Qué ha cambiado ───────────────────────────────────────────────── */

export async function Changed({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<Head & { items: { h: string; p: string }[]; note: string }>('home.changed');
  return (
    <section id="cambio" className="hm-sec">
      <div className="container">
        <SecHead head={c} />
        <div className="hm-changed">
          {c.items.map((it) => (
            <div key={it.h}>
              <h3>{it.h}</h3>
              <p>{it.p}</p>
            </div>
          ))}
        </div>
        <p className="hm-note">{c.note}</p>
      </div>
    </section>
  );
}

/* ── 05 Cómo funciona ─────────────────────────────────────────────────── */

export async function How({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<Head & { points: { h: string; p: string }[]; areasTitle: string }>('home.how');
  const product = t<ProductSummary>('product');

  // El mismo grafo que el tour de `/narrativa`: el del hub más los canales que
  // el hub aún no pinta (kiosko, OTAs y asistentes de IA), con la
  // monitorización dentro de la cadena, el reporting como el dato que lo recoge
  // todo y el bucle del persigue. Va en vertical porque el horizontal no pasa
  // de cinco canales. Aquí los nodos sí enlazan a su ficha de producto.
  const { storyLoop } = await getNarrativa(locale);
  const { extraChannels, channelOrder, toChain, asData, nodeCards: _cards, ...loop } = storyLoop;
  void _cards;
  const at = (id: string) => channelOrder.indexOf(id) + 1 || channelOrder.length + 1;
  const out = (id: string) => product.graph.outputs.find((o) => o.id === id);
  const dataNode = out(asData.id);
  const graph = {
    ...product.graph,
    ...loop,
    channels: [...product.graph.channels, ...extraChannels].sort((a, b) => at(a.id) - at(b.id)),
    chain: [...product.graph.chain, ...toChain.map(out).filter((o) => o !== undefined)],
    outputs: product.graph.outputs.filter((o) => !toChain.includes(o.id) && o.id !== asData.id),
    data: dataNode && { ...dataNode, sub: asData.sub },
  };

  return (
    <section id="producto" className="hm-sec">
      <div className="container">
        <SecHead head={c} />
        <div className="hm-graph">
          <FlowGraph graph={graph} locale={locale} orientation="vertical" />
        </div>
        <div className="hm-points">
          {c.points.map((p) => (
            <div key={p.h}>
              <h3>{p.h}</h3>
              <p>{p.p}</p>
            </div>
          ))}
        </div>
        <h3 className="hm-areas-title">{c.areasTitle}</h3>
        <AreaCards locale={locale} content={product} />
      </div>
    </section>
  );
}

/* ── 06 Cómo sabemos que es mejor ─────────────────────────────────────── */

/**
 * Cierre según los turnos que la IA lleva sola antes de que entre una persona
 * (nota, §7; mismo dato que `content/narrativa.ts`).
 */
const TURNS = [
  { label: '0', value: 27 },
  { label: '1', value: 41 },
  { label: '2', value: 45 },
  { label: '3', value: 41 },
  { label: '4', value: 46 },
  { label: '5+', value: 54 },
];
const TURNS_MAX = 60;
/** 9 segundos frente a 1 h 50 (6.600 s). */
const RESPONSE = { ai: 9, person: 6600 };
/** Perseguir: «vuelve» y «reserva», sin escribirle y escribiéndole. */
const CHASE = [
  { before: 40, after: 75 },
  { before: 33, after: 56 },
];
const CASES = {
  marinajets: {
    logo: { src: '/casos/marinajets-logo.webp', w: 202, h: 168 },
    photo: '/casos/marinajets-flota.webp',
  },
  moraira: {
    logo: { src: '/logos/morairaboatsadventures.webp', w: 338, h: 192 },
    photo: '/casos/moraira-cueva.webp',
  },
} as const;

interface Stat {
  k: string;
  h: string;
  p: string;
}

export async function Proof({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<
    Head & {
      response: { title: string; a: { k: string; h: string }; b: { k: string; h: string } };
      turns: { title: string; xLabel: string; caption: string };
      alone: Stat;
      chase: { title: string; sub: string; before: string; after: string; groups: string[] };
      contracts: Stat;
      hours: Stat;
      kiosk: string;
      method: string;
      casesTitle: string;
      caseCta: string;
      cases: { key: keyof typeof CASES; name: string; profile: string; line: string; photoAlt: string }[];
    }
  >('home.proof');
  const pct = (v: number) => (locale === 'es' ? `${v} %` : `${v}%`);
  const cols = { gridTemplateColumns: `repeat(${TURNS.length}, minmax(0, 1fr))` };

  return (
    <section id="resultados" className="hm-sec hm-ink">
      <div className="container">
        <SecHead head={c} />

        <div className="hm-proof">
          <div className="hm-cell" data-span="5">
            <figure role="img" aria-label={`${c.response.title}. ${c.response.a.k}, ${c.response.a.h}; ${c.response.b.k}, ${c.response.b.h}.`}>
              <figcaption>{c.response.title}</figcaption>
              <div className="hm-vs">
                <div className="hm-vs-row">
                  <div className="hm-big">{c.response.a.k}</div>
                  {/* Proporción real (9 s de 6.600): la barra casi no existe, y ese es el dato. */}
                  <div className="hm-track">
                    <div className="hm-fill" style={{ width: `${Math.max(1.2, (RESPONSE.ai / RESPONSE.person) * 100)}%` }} />
                  </div>
                  <span>{c.response.a.h}</span>
                </div>
                <div className="hm-vs-row">
                  <div className="hm-big">{c.response.b.k}</div>
                  <div className="hm-track">
                    <div className="hm-fill" data-before style={{ width: '100%' }} />
                  </div>
                  <span>{c.response.b.h}</span>
                </div>
              </div>
            </figure>
          </div>

          <div className="hm-cell" data-span="7">
            <figure role="img" aria-label={`${c.turns.title}. ${TURNS.map((b) => `${b.label}: ${pct(b.value)}`).join('; ')}.`}>
              <figcaption>{c.turns.title}</figcaption>
              <div className="hm-bars" style={cols}>
                {TURNS.map((b) => (
                  <div key={b.label}>
                    <b>{pct(b.value)}</b>
                    <i style={{ height: `${(b.value / TURNS_MAX) * 100}%` }} />
                  </div>
                ))}
              </div>
              <div className="hm-bars-x" style={cols}>
                {TURNS.map((b) => (
                  <span key={b.label}>{b.label}</span>
                ))}
              </div>
              <p className="hm-bars-label">{c.turns.xLabel}</p>
              <p className="cap">{c.turns.caption}</p>
            </figure>
          </div>

          <div className="hm-cell" data-span="4">
            <div className="hm-big">{c.alone.k}</div>
            <p className="h">{c.alone.h}</p>
            <p className="p">{c.alone.p}</p>
          </div>

          <div className="hm-cell" data-span="5">
            <figure
              role="img"
              aria-label={`${c.chase.title}. ${c.chase.groups
                .map((g, i) => `${g}: ${c.chase.before} ${pct(CHASE[i].before)}, ${c.chase.after} ${pct(CHASE[i].after)}`)
                .join('; ')}.`}
            >
              <figcaption style={{ marginBottom: 4 }}>{c.chase.title}</figcaption>
              <p className="p" style={{ margin: '0 0 20px' }}>
                {c.chase.sub}
              </p>
              <div className="hm-pairs">
                {c.chase.groups.map((g, i) => (
                  <div key={g} className="hm-pair">
                    <span>{g}</span>
                    <div className="hm-pair-row">
                      <b>{pct(CHASE[i].before)}</b>
                      <div className="hm-track">
                        <div className="hm-fill" data-before style={{ width: `${CHASE[i].before}%` }} />
                      </div>
                    </div>
                    <div className="hm-pair-row">
                      <b>{pct(CHASE[i].after)}</b>
                      <div className="hm-track">
                        <div className="hm-fill" style={{ width: `${CHASE[i].after}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hm-legend">
                <span>
                  <i data-before />
                  {c.chase.before}
                </span>
                <span>
                  <i />
                  {c.chase.after}
                </span>
              </div>
            </figure>
          </div>

          <div className="hm-cell" data-span="3">
            <div className="hm-big">{c.contracts.k}</div>
            <p className="h">{c.contracts.h}</p>
            <p className="p">{c.contracts.p}</p>
          </div>

          <div className="hm-cell hm-hours" data-span="12">
            <div className="k">{c.hours.k}</div>
            <div>
              <p className="h">{c.hours.h}</p>
              <p className="p">{c.hours.p}</p>
            </div>
          </div>
        </div>

        <div className="hm-method">
          <p>{c.method}</p>
          <p>{c.kiosk}</p>
        </div>

        <h3 className="hm-cases-title">{c.casesTitle}</h3>
        <div className="hm-cases">
          {c.cases.map((cs) => (
            <Link key={cs.key} href={`/${locale}/${localizedSlug(cs.key, locale)}`} className="hm-case">
              <div className="hm-case-photo">
                <Image src={CASES[cs.key].photo} alt={cs.photoAlt} fill sizes="(max-width: 768px) 112px, 168px" unoptimized />
              </div>
              <div className="hm-case-body">
                <span className="hm-case-logo">
                  <Image src={CASES[cs.key].logo.src} alt={cs.name} width={CASES[cs.key].logo.w} height={CASES[cs.key].logo.h} unoptimized />
                </span>
                <p className="profile">
                  {cs.name}. {cs.profile}.
                </p>
                <p className="line">{cs.line}</p>
                <span className="more">
                  {c.caseCta}
                  {ARROW}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── 08 Implementación ────────────────────────────────────────────────── */

export async function Install({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<Head & { steps: { h: string; p: string }[]; cta: string }>('home.install');
  return (
    <section id="implementacion" className="hm-sec">
      <div className="container">
        <div className="hm-install">
          <div>
            <SecHead head={c} />
            <a className="btn btn-primary" href="#cta">
              {c.cta}
            </a>
          </div>
          <ol>
            {c.steps.map((s) => (
              <li key={s.h}>
                <div>
                  <h3>{s.h}</h3>
                  <p>{s.p}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
