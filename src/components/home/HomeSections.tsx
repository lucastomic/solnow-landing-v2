import { PresentationVideo } from './PresentationVideo';
import Image from 'next/image';
import Link from 'next/link';
import { getT } from '@/i18n/dictionaries';
import type { Locale } from '@/i18n/config';
import { localizedSlug } from '@/content/guides';
import { productPath, type ProductKey } from '@/content/products';
import { LazyAreaMock } from '@/components/lp/LazyAreaMock';
import { FlowStory } from '@/components/narrativa/FlowStory';
import { getStoryGraph } from '@/components/narrativa/storyGraph';
import { CLIENT_LOGOS } from '@/components/sections/clientLogos';
import { Waves } from './Waves';
import './home.css';

/**
 * La home. Dice una sola cosa: Solnow convierte a cada interesado en una
 * reserva lista para embarcar, en todos los canales.
 *
 * Decisión de Lucas (13-dic-2026): la página se entiende mirándola. Cada
 * sección es una imagen (foto real o pantalla del producto) con una frase; el
 * detalle, las cifras y la comparativa viven en las fichas de producto, en los
 * casos y en `/narrativa`. Antes de añadir un párrafo aquí, buscar la imagen.
 *
 * Los textos viven en `messages/*.json` bajo `home`. Cifras públicas (decisión
 * del 12-dic-2026): ratios, tiempos y horas; fuera ×2,7, el número de
 * contratos, los euros recuperados y las proyecciones.
 */

interface Head {
  pre: string;
  em: string;
  post: string;
}

const ARROW = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
    <path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CHECK = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="m3.5 8.4 3 3 6-6.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Titular con unas palabras en serif cursiva (manual, 5.3). */
function Title({ pre, em, post }: Head) {
  return (
    <>
      {pre}
      <em className="serif">{em}</em>
      {post}
    </>
  );
}

/* ── Hero ─────────────────────────────────────────────────────────────── */

export async function HomeHero({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  return (
    <>
      {/* Texto a la izquierda sobre el fondo de marca; a la derecha, un bloque
          navy a toda la altura con el mock de canales montado en su borde. */}
      <section id="top" className="hm-hero">
        <div className="hm-hero-block" aria-hidden />
        <div className="container hm-hero-row">
          <div className="hm-hero-copy hero-rise">
            <h1 className="h-display">
              <Title pre={t('home.hero.pre')} em={t('home.hero.em')} post={t('home.hero.post')} />
            </h1>
            <p className="hm-hero-lede">{t('home.hero.lede')}</p>
            <div className="hm-hero-cta">
              <a className="btn btn-primary" href="#cta">
                {t('home.hero.ctaPrimary')}
                {ARROW}
              </a>
              <a className="btn btn-secondary" href="#producto">
                {t('home.hero.ctaSecondary')}
              </a>
            </div>
            <p className="hm-hero-proof">
              <strong>{t('home.hero.proofK')}</strong> {t('home.hero.proofText')} <small>{t('home.hero.proofSource')}</small>
            </p>
          </div>
        </div>
        <div className="hm-hero-mock hero-rise" style={{ ['--reveal-delay' as string]: '120ms' }}>
          <Image
            src="/assets/solnow-canales.webp"
            alt={t('home.hero.mockAlt')}
            width={1400}
            height={1400}
            priority
            sizes="(max-width: 900px) 100vw, 660px"
          />
        </div>
      </section>
      <div className="hm-logos-strip">
        <div className="container">
          <div className="hm-logos">
            <span className="hm-logos-label">{t('home.hero.logosLabel')}</span>
            {/* Marquesina: la lista va dos veces seguidas y la pista se desplaza
                justo la mitad, así el bucle no tiene salto. La copia es decorativa. */}
            <div className="hm-logos-marquee">
              <div className="hm-logos-track">
                {[0, 1].map((copy) => (
                  <ul key={copy} aria-hidden={copy === 1 || undefined}>
                    {CLIENT_LOGOS.map((l) => (
                      <li key={l.src}>
                        <Image src={l.src} alt={copy ? '' : l.alt} width={l.w} height={l.h} unoptimized />
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/* ── Hoy: la foto del mostrador ───────────────────────────────────────── */

export async function Today({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<Head & { alt: string; sub: string }>('home.today');
  return (
    <section className="hm-band">
      <Image src="/assets/mostrador-papel.jpg" alt={c.alt} fill sizes="100vw" />
      <div className="container">
        <h2 className="reveal">
          <Title {...c} />
        </h2>
        <p className="hm-band-sub reveal">{c.sub}</p>
      </div>
    </section>
  );
}

/* ── La presentación en vídeo, justo antes de pedir la demo ───────────── */

export async function Watch({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<Head & { play: string }>('home.watch');
  return (
    <section className="hm-sec hm-watch">
      <div className="container">
        <h2 className="h-1 hm-title reveal">
          <Title {...c} />
        </h2>
        <PresentationVideo src="/video/presentacion.mp4" poster="/video/presentacion-poster.webp" playLabel={c.play} />
      </div>
    </section>
  );
}

/* ── Cómo funciona: el grafo que se arma al bajar ─────────────────────── */

/**
 * Nodos que enciende cada paso (ids de `product.graph` y de `STORY_LOOP`).
 * Los mismos tres tiempos del relato de `/narrativa`: los canales se unen en
 * Solnow, siguen la misma cadena y todo queda a la vista.
 */
const STORY_NODES = [
  ['wa', 'web', 'ia', 'kiosko', 'most', 'colab', 'ota'],
  ['cobro', 'contrato', 'qr'],
  ['rep', 'mon', 'persigue'],
];

export async function Story({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<{
    title: string;
    sub: string;
    steps: { title: string; p: string }[];
  }>('home.story');
  const { graph, areas, nodeCards, zoom } = await getStoryGraph(locale);
  return (
    <section id="producto" className="hm-story">
      <FlowStory
        graph={graph}
        locale={locale}
        intro={{ title: c.title, sub: c.sub }}
        steps={c.steps.map((st, i) => ({
          title: st.title,
          bullets: [st.p],
          nodes: STORY_NODES[i] ?? [],
        }))}
        areas={areas}
        nodeCards={nodeCards}
        zoom={zoom}
        captions
      />
    </section>
  );
}

/* ── Los canales ──────────────────────────────────────────────────────── */

type ChannelId = 'kiosko' | 'whatsapp';

/**
 * Las dos funcionalidades más queridas por los clientes: el kiosco, con una
 * foto real del equipo, y el vendedor de IA, con su pantalla del producto.
 * La tercera, el embarque con QR y el libro de registro, es el bloque navy de
 * debajo (`Ready`).
 */
const CHANNELS: Record<ChannelId, { page: ProductKey; mock?: ProductKey; photo?: { src: string; w: number; h: number } }> = {
  kiosko: { page: 'kiosko', photo: { src: '/assets/kiosko-base.jpg', w: 1344, h: 768 } },
  whatsapp: { page: 'whatsapp', mock: 'whatsapp' },
};

export async function Channels({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<
    Head & {
      more: string;
      items: {
        id: ChannelId;
        name: string;
        h: string;
        p: string;
        alt?: string;
      }[];
    }
  >('home.channels');
  return (
    <section id="canales" className="hm-sec">
      <div className="container">
        <h2 className="h-1 hm-title reveal">
          <Title {...c} />
        </h2>
        <div className="hm-channels">
          {c.items.map((it) => {
            const v = CHANNELS[it.id];
            return (
              <article key={it.id} className="hm-channel reveal">
                {v.photo ? (
                  <div className="hm-channel-art" data-kind="photo">
                    <Image
                      src={v.photo.src}
                      alt={it.alt ?? ''}
                      width={v.photo.w}
                      height={v.photo.h}
                      sizes="(max-width: 900px) 100vw, 760px"
                    />
                  </div>
                ) : (
                  <div className="hm-channel-art" data-kind="mock">
                    {v.mock && <LazyAreaMock areaKey={v.mock} />}
                  </div>
                )}
                <div className="hm-channel-copy">
                  <span className="hm-channel-name">{it.name}</span>
                  <h3>{it.h}</h3>
                  <p>{it.p}</p>
                  <Link className="hm-more" href={productPath(v.page, locale)}>
                    {c.more}
                    {ARROW}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ── Lista para embarcar ──────────────────────────────────────────────── */

/**
 * Un QR de adorno, no escaneable: los tres localizadores y un relleno fijo.
 * Fijo a propósito, para que servidor y cliente pinten lo mismo.
 */
const QR_ROWS = [
  '111111101101001111111',
  '100000100110101000001',
  '101110101011001011101',
  '101110100100101011101',
  '101110101110001011101',
  '100000100011101000001',
  '111111101010101111111',
  '000000001101100000000',
  '110101110010011010110',
  '011010001101100101101',
  '101101110110101110010',
  '010010001011010001011',
  '110111101100111011100',
  '000000001010010110101',
  '111111100111001001110',
  '100000101100110110011',
  '101110100011101011100',
  '101110101101010100111',
  '101110100110011011010',
  '100000101011100101101',
  '111111101100111010110',
];

function Qr() {
  return (
    <svg className="hm-qr" viewBox="0 0 21 21" shapeRendering="crispEdges" aria-hidden>
      {QR_ROWS.flatMap((row, y) =>
        [...row].map((bit, x) => (bit === '1' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)),
      )}
    </svg>
  );
}

export async function Ready({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<
    Head & {
      lede: string;
      alt: string;
      pass: {
        label: string;
        who: string;
        what: string;
        when: string;
        checks: string[];
        scan: string;
      };
    }
  >('home.ready');
  return (
    <section className="hm-ready">
      <Waves at="top" />
      <div className="container hm-ready-grid">
        <div className="hm-ready-copy reveal">
          <h2 className="h-1">
            <Title {...c} />
          </h2>
          <p className="lede">{c.lede}</p>
        </div>
        <div className="hm-ready-art reveal">
          <div className="hm-ready-photo">
            <Image src="/assets/operacion-tiempo-real.jpg" alt={c.alt} width={1680} height={916} sizes="(max-width: 900px) 100vw, 640px" />
          </div>
          <div className="hm-pass">
            <div className="hm-pass-main">
              <span className="hm-pass-label">{c.pass.label}</span>
              <strong>{c.pass.who}</strong>
              <span className="hm-pass-what">{c.pass.what}</span>
              <span className="hm-pass-when">{c.pass.when}</span>
              <ul>
                {c.pass.checks.map((k) => (
                  <li key={k}>
                    {CHECK}
                    {k}
                  </li>
                ))}
              </ul>
            </div>
            <div className="hm-pass-qr">
              <Qr />
              <span>{c.pass.scan}</span>
            </div>
          </div>
        </div>
      </div>
      <Waves at="bottom" />
    </section>
  );
}

/* ── Resultados ───────────────────────────────────────────────────────── */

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

export async function Proof({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<
    Head & {
      stats: { k: string; h: string }[];
      note: string;
      caseCta: string;
      cases: {
        key: keyof typeof CASES;
        name: string;
        line: string;
        photoAlt: string;
      }[];
    }
  >('home.proof');
  return (
    <section id="resultados" className="hm-sec hm-proof">
      <div className="container">
        <h2 className="h-1 hm-title reveal">
          <Title {...c} />
        </h2>
        {/* La última cifra es la única en ámbar de toda la página (manual, 4.3). */}
        <div className="hm-stats reveal">
          {c.stats.map((s) => (
            <div key={s.k}>
              <strong>{s.k}</strong>
              <span>{s.h}</span>
            </div>
          ))}
        </div>
        <p className="hm-note">{c.note}</p>

        <div className="hm-cases">
          {c.cases.map((cs) => (
            <Link key={cs.key} href={`/${locale}/${localizedSlug(cs.key, locale)}`} className="hm-case reveal">
              <div className="hm-case-photo">
                <Image src={CASES[cs.key].photo} alt={cs.photoAlt} fill sizes="(max-width: 768px) 100vw, 600px" unoptimized />
                <span className="hm-case-logo">
                  <Image
                    src={CASES[cs.key].logo.src}
                    alt={cs.name}
                    width={CASES[cs.key].logo.w}
                    height={CASES[cs.key].logo.h}
                    unoptimized
                  />
                </span>
              </div>
              <div className="hm-case-body">
                <p>{cs.line}</p>
                <span className="hm-more">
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

/* ── Implementación ───────────────────────────────────────────────────── */

export async function Install({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const c = t<Head & { steps: { h: string; p: string }[]; cta: string }>('home.install');
  return (
    <section id="implementacion" className="hm-sec">
      <div className="container hm-install">
        <div className="reveal">
          <h2 className="h-1">
            <Title {...c} />
          </h2>
          <a className="btn btn-primary" href="#cta">
            {c.cta}
            {ARROW}
          </a>
        </div>
        <ol className="reveal">
          {c.steps.map((s) => (
            <li key={s.h}>
              <h3>{s.h}</h3>
              <p>{s.p}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
