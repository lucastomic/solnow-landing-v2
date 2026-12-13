import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

/**
 * La tarjeta para compartir enlaces (Open Graph), 1200 × 630.
 *
 * Sigue la maqueta 8.8 del manual de marca: navy plano (sin degradado), el
 * logo sobre navy (sol ámbar, mar y nombre en blanco) y el titular con el
 * énfasis en azul claro, que es el que contrasta sobre navy.
 *
 * PENDIENTE: la tipografía sigue siendo la sans genérica del renderizador.
 * Para pintar Geist hace falta el fichero de la fuente en el repo (TTF u OTF;
 * el renderizador no lee WOFF2) y pasarlo en `fonts`.
 */
export const OG_SIZE = { width: 1200, height: 630 };

const NAVY = '#083954';
const INK_FG = '#f7f9fc';
const INK_FG_2 = '#c4d6e3';
const INK_MUTED = '#8aa9bf';
const ACCENT_2 = '#4A90C0';

/** Ancho del logo en la tarjeta; el alto sale del ratio del SVG (2536,35 × 382). */
const LOGO_W = 300;
const LOGO_H = Math.round(LOGO_W / (2536.35 / 382));

async function logoDataUri(): Promise<string> {
  const svg = await readFile(join(process.cwd(), 'public/brand/solnow-w1-horizontal-navy-mar-blanco.svg'));
  return `data:image/svg+xml;base64,${svg.toString('base64')}`;
}

export async function renderOg({
  title,
  em,
  eyebrow,
  description,
}: {
  title: string;
  /** Tramo del titular que va en azul claro. Tiene que aparecer tal cual en `title`. */
  em?: string;
  eyebrow?: string;
  description?: string;
}) {
  const logo = await logoDataUri();
  // La sans del renderizador no trae «≈»: sin esto sale un recuadro.
  const clean = title.replace(/≈\s?/g, '~');
  const at = em ? clean.indexOf(em) : -1;
  const parts = at >= 0 && em ? [clean.slice(0, at), em, clean.slice(at + em.length)] : [clean];
  // Una palabra por hijo: el renderizador no parte líneas dentro de un <span>
  // anidado. `gap` conserva el espacio solo donde lo había, para que el punto
  // final no se separe de la palabra en azul.
  const tokens = parts.flatMap((p, i) =>
    (p.match(/\S+\s*/g) ?? []).map((w) => ({ text: w.trim(), gap: /\s$/.test(w), em: i === 1 })),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: NAVY,
          color: INK_FG,
          fontFamily: 'sans-serif',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- `next/og` solo entiende <img> */}
        <img src={logo} width={LOGO_W} height={LOGO_H} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {eyebrow ? (
            <div style={{ display: 'flex', fontSize: 22, color: INK_MUTED, letterSpacing: '0.1em' }}>{eyebrow}</div>
          ) : null}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              fontSize: description ? 72 : 58,
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              maxWidth: 1020,
            }}
          >
            {tokens.map((tk, i) => (
              <span key={i} style={{ marginRight: tk.gap ? 18 : 0, color: tk.em ? ACCENT_2 : INK_FG }}>
                {tk.text}
              </span>
            ))}
          </div>
          {description ? (
            <div style={{ display: 'flex', fontSize: 27, color: INK_FG_2, lineHeight: 1.4, maxWidth: 960 }}>{description}</div>
          ) : null}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: INK_MUTED, letterSpacing: '0.04em' }}>
          <span>solnow.io</span>
          <span>Solnow Technology, S.L.</span>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
