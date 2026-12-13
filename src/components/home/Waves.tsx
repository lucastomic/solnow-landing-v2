/**
 * Olas: la transición entre secciones de la home y el agua de «Cómo funciona».
 *
 * Tres capas del mismo trazo, cada una con su periodo y su velocidad, que se
 * desplazan en horizontal sin fin. El lienzo mide dos pantallas y se mueve
 * media: como todos los periodos dividen esa media, el bucle no tiene costura.
 * El color es `currentColor` (lo pone la sección); el movimiento va en CSS y
 * se para con `prefers-reduced-motion`.
 */
const W = 2880;
const H = 120;

function wave(period: number, amp: number, base: number) {
  let d = `M0 ${base} Q${period / 4} ${base - amp} ${period / 2} ${base}`;
  for (let x = period; x <= W; x += period / 2) d += ` T${x} ${base}`;
  return `${d} V${H} H0 Z`;
}

const LAYERS = [wave(720, 26, 44), wave(480, 20, 62), wave(360, 14, 84)];

export function Waves({ at }: { at: 'top' | 'bottom' | 'crest' }) {
  return (
    <div className="hm-waves" data-at={at} aria-hidden>
      {LAYERS.map((d) => (
        <svg key={d} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          <path d={d} />
        </svg>
      ))}
    </div>
  );
}
