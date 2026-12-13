import Image from 'next/image';
import type { CSSProperties } from 'react';

/**
 * El logo de Solnow (variante W1, manual de marca v0.3).
 *
 * Siempre dos colores: el sol en ámbar; el mar y el nombre, del mismo color
 * entre sí (azul sobre claro, blanco sobre navy). El símbolo va girado 6° a
 * propósito: no se endereza, no se recolorea y no se separa del nombre.
 *
 * - `horizontal`: símbolo + nombre. Sobre blanco o `--bg`. Mínimo 120 px.
 * - `symbol`: símbolo solo, para espacios cuadrados. Desde 32 px; por debajo
 *   se sirve la versión reducida, con menos piezas.
 * - `on="navy"`: solo sobre `--ink` (#083954). Sobre el azul `--accent` el sol
 *   no contrasta (2,34): ahí no va el logo a color.
 *
 * Los SVG de `public/brand/` son copia de `SolNow/Marca/Logos/` en el vault.
 */
const RATIO = { horizontal: 2536.35 / 382, symbol: 380.52 / 381.12 };
const MIN_HORIZONTAL = 120;
const MIN_FULL_SYMBOL = 32;

export function Logo({
  variant = 'horizontal',
  on = 'light',
  width = variant === 'horizontal' ? 150 : 40,
  alt = 'Solnow',
  priority,
  style,
}: {
  variant?: 'horizontal' | 'symbol';
  on?: 'light' | 'navy';
  /** Ancho en px. El alto sale del ratio del fichero. */
  width?: number;
  /** Vacío cuando el logo es decorativo (el nombre ya está en el texto). */
  alt?: string;
  priority?: boolean;
  style?: CSSProperties;
}) {
  const w = variant === 'horizontal' ? Math.max(width, MIN_HORIZONTAL) : width;
  const file =
    variant === 'horizontal'
      ? on === 'navy'
        ? 'solnow-w1-horizontal-navy-mar-blanco'
        : 'solnow-w1-horizontal'
      : on === 'navy'
        ? 'solnow-w1-simbolo-navy-mar-blanco'
        : w < MIN_FULL_SYMBOL
          ? 'solnow-w1-simbolo-pequeno'
          : 'solnow-w1-simbolo';
  const h = Math.round(w / RATIO[variant]);
  return (
    <Image
      src={`/brand/${file}.svg`}
      alt={alt}
      width={w}
      height={h}
      priority={priority}
      // Un SVG no gana nada pasando por el optimizador.
      unoptimized
      style={{ width: w, height: 'auto', maxWidth: '100%', ...style }}
    />
  );
}
