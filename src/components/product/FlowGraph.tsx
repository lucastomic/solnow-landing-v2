'use client';
import { Logo } from '@/components/Logo';
import { useState } from 'react';
import Link from 'next/link';
import { productPath, type ProductGraphContent, type ProductKey } from '@/content/products';
import { layout, buildEdges, NODE_STAGE, V_CHANNELS_ROOMY, type Orientation, type PlacedNode } from '@/components/product/flowLayout';
import { FlowIcon } from '@/components/product/flowIcons';
import type { Locale } from '@/i18n/config';

/**
 * Mapa de flujo del producto: canales de entrada → cadena de venta → salidas de
 * datos, más un bucle de recuperación que devuelve al canal principal lo que se
 * cae en el cobro.
 *
 * Cada nodo es un enlace real a la landing interna de su área, así que el grafo
 * también es la red de enlaces internos hacia las ocho páginas — son `<a href>`
 * en el HTML del servidor, no elementos que aparezcan al hidratar.
 *
 * La geometría vive en `flowLayout.ts`; aquí solo se pinta.
 */

/**
 * La posición viaja en variables CSS, no en `left`/`top` directos: así la hoja
 * de estilos puede ignorarlas y apilar los nodos en vertical en móvil, donde
 * un lienzo de 1040 px solo se podría ver arrastrando de lado.
 */
function nodeStyle(n: PlacedNode, active: boolean, W: number, H: number, icons: boolean, tight = false) {
  const pct = (v: number, total: number) => `${(v / total) * 100}%`;
  return {
    ['--x' as string]: pct(n.x, W),
    ['--y' as string]: pct(n.y, H),
    ['--w' as string]: pct(n.w, W),
    ['--h' as string]: pct(n.h, H),
    display: 'flex',
    // Con icono: los canales, icono encima del nombre; el resto, al lado.
    flexDirection: icons && n.kind !== 'channel' ? ('row' as const) : ('column' as const),
    justifyContent: icons && n.kind !== 'channel' ? 'flex-start' : 'center',
    alignItems: icons ? 'center' : undefined,
    gap: icons ? (n.kind === 'channel' ? 8 : 12) : 4,
    padding: tight && n.kind === 'channel' ? '12px 6px' : '12px 16px',
    color: icons ? 'var(--accent)' : undefined,
    borderRadius: 12,
    // El bucle es una caja como las demás; el borde discontinuo dice que es
    // un retorno, no un eslabón.
    // En el tour la cadena no se distingue por color: el icono y la posición
    // ya dicen que es el flujo.
    background: n.kind === 'chain' && !icons ? 'var(--accent-bg)' : 'var(--bg)',
    border: '1px ' + (n.kind === 'loop' ? 'dashed' : 'solid'),
    borderColor: active ? 'var(--accent)' : (n.kind === 'chain' && !icons) || n.kind === 'loop' ? 'var(--accent-dim)' : 'var(--line)',
    boxShadow: active ? '0 14px 30px -14px var(--accent)' : '0 1px 0 var(--line-soft)',
    transform: active ? 'translateY(-2px)' : 'none',
    transition: 'opacity .22s ease, border-color .2s ease, box-shadow .2s ease, transform .2s ease',
    // La opacidad de los nodos apagados va en CSS (`[data-dim]`) y no aquí: en
    // móvil no hay puntero, el `hot` se queda pegado al tocar y la hoja de
    // estilos necesita poder anularla.
  };
}

/** Bandas del grafo, en el orden en que se leen apiladas en móvil. */
const BANDS = [
  { kind: 'channel', label: 'channelsLabel' },
  { kind: 'chain', label: 'flowLabel' },
  // El dato solo existe en el grafo vertical (el tour).
  { kind: 'data', label: 'dataLabel' },
  { kind: 'out', label: 'outputsLabel' },
  // El bucle de recuperación es opcional: si no hay nodo, la banda no se pinta.
  { kind: 'loop', label: 'loopLabel' },
] as const;

export default function FlowGraph({
  graph,
  locale,
  plain = false,
  highlight,
  onSelect,
  zoomLabel = 'ver en detalle',
  orientation = 'horizontal',
  stage,
}: {
  graph: ProductGraphContent;
  locale: Locale;
  /**
   * Nodos sin enlace. El tour de narrativa (`/es/narrativa`) no puede tener
   * ningún `<a>`: es un deck cerrado, cada salida es una fuga. Ahí el grafo
   * es solo la visualización conceptual, así que los nodos son `<div>`.
   */
  plain?: boolean;
  /**
   * Nodos encendidos desde fuera (ids). El tour los va cambiando al hacer
   * scroll. El hover del visitante manda mientras dura; al salir vuelve a
   * esta selección. Vacío o ausente: nada encendido, nada apagado.
   */
  highlight?: string[];
  /**
   * Solo en modo `plain`: al pulsar un nodo se avisa con su área. El tour lo
   * usa para abrir la ficha del área encima del grafo («zoom in»).
   */
  onSelect?: (area: ProductKey, nodeId: string) => void;
  /** Sufijo del `aria-label` de los nodos con zoom («ver en detalle»). */
  zoomLabel?: string;
  /** El hub lo lee de izquierda a derecha; el tour, de arriba abajo. */
  orientation?: Orientation;
  /**
   * Construcción por partes (el relato del tour): hasta qué etapa se ve.
   * 0 solo canales, 1 convergen en el sello, 2 cadena, 3 el dato y el bucle.
   * Ausente: todo a la vista.
   */
  stage?: number;
}) {
  const [hot, setHot] = useState<string | null>(null);
  // Qué manda ahora: el hover, y si no lo hay, la selección externa.
  const sel: string[] | null = hot ? [hot] : highlight && highlight.length ? highlight : null;
  const { W, H, nodes, hub } = layout(graph, orientation);
  // El vertical (el tour) cuenta cada nodo con un icono en vez de con texto.
  const icons = orientation === 'vertical';
  // Con más de cinco canales en fila, van estrechos: rótulo y relleno menores.
  const tight = icons && nodes.filter((n) => n.kind === 'channel').length > V_CHANNELS_ROOMY;
  const edges = buildEdges(nodes, orientation, hub);
  const shown = (s: number | undefined) => stage === undefined || s === undefined || s <= stage;
  // Lo que aparece en una misma etapa entra en cascada, de arriba abajo.
  const order = new Map<string, number>();
  /** Estilo del nodo mientras el grafo se construye: oculto, o entrando en cascada. */
  const staged = (n: PlacedNode, base: React.CSSProperties): React.CSSProperties => {
    if (stage === undefined) return base;
    const visible = shown(NODE_STAGE[n.kind]);
    const delay = visible && n.kind !== 'channel' ? 0.35 + (order.get(n.id) ?? 0) * 0.14 : 0;
    return {
      ...base,
      ...(!visible && {
        opacity: 0,
        transform: 'translateY(-10px) scale(.97)',
        pointerEvents: 'none' as const,
      }),
      transition: `opacity .5s ease ${delay}s, transform .6s cubic-bezier(.2,.7,.2,1) ${delay}s, border-color .2s ease, box-shadow .2s ease`,
    };
  };
  for (const k of ['chain', 'data', 'out', 'loop'] as const) nodes.filter((n) => n.kind === k).forEach((n, i) => order.set(n.id, i));

  return (
    <div className="reveal">
      <div className="flow-graph-scroll" style={{ paddingBottom: 4 }}>
        <div className="flow-graph-stage" data-orient={orientation} style={{ ['--flow-ratio' as string]: `${W} / ${H}` }}>
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, overflow: 'visible' }} aria-hidden>
            {edges.map((e, i) => {
              const on = sel ? e.on.some((id) => sel.includes(id)) : false;
              const feedback = e.kind === 'feedback';
              const staged = stage !== undefined && e.stage !== undefined;
              const visible = shown(e.stage);
              // Construyendo: la línea se dibuja de origen a destino (trazo de
              // longitud 1 que se desplaza) y las hormigas entran cuando acaba.
              const draw = staged && !feedback;
              return (
                <g key={i} style={{ transition: 'opacity .22s ease' }} opacity={sel ? (on ? 1 : 0.18) : feedback ? 0.45 : 0.55}>
                  <path
                    // El bucle es un solo trazo discontinuo que corre en el
                    // sentido del retorno; encima no van hormigas, que con otro
                    // ritmo de guiones se verían como dos líneas superpuestas.
                    className={feedback ? 'flow-loop' : undefined}
                    d={e.d}
                    fill="none"
                    stroke={on ? 'var(--accent)' : feedback ? 'var(--muted-2)' : 'var(--line)'}
                    strokeWidth={on ? 1.8 : 1.2}
                    strokeDasharray={feedback ? '7 7' : draw ? '1 1' : undefined}
                    strokeLinecap={feedback ? 'round' : undefined}
                    pathLength={draw ? 1 : undefined}
                    style={
                      draw
                        ? {
                            strokeDashoffset: visible ? 0 : 1,
                            transition: 'stroke-dashoffset .9s cubic-bezier(.45,0,.2,1), stroke .2s ease',
                          }
                        : staged
                          ? {
                              opacity: visible ? 1 : 0,
                              transition: 'opacity .6s ease .3s',
                            }
                          : undefined
                    }
                  />
                  {!feedback && (
                    <path
                      className="flow-dash"
                      d={e.d}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="1.8"
                      strokeDasharray="5 14"
                      opacity={visible ? (on ? 0.9 : 0.35) : 0}
                      style={
                        staged
                          ? {
                              transition: `opacity .4s ease ${visible ? '.8s' : '0s'}`,
                            }
                          : undefined
                      }
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* El sello donde convergen los canales: decorativo, no es un nodo. */}
          {hub && (
            <div
              className="flow-hub"
              aria-hidden
              style={{
                left: `${(hub.x / W) * 100}%`,
                top: `${(hub.y / H) * 100}%`,
                width: `${(hub.size / W) * 100}%`,
                // Sin selección o con un canal o el cobro encendidos, el sello va
                // a pleno; si se habla de otra cosa, se apaga con el resto.
                opacity: !shown(1) ? 0 : !sel || sel.some((id) => graph.channels.some((c) => c.id === id) || id === graph.chain[0]?.id) ? 1 : 0.32,
                // Construyendo: el sello entra cuando las líneas llegan a él.
                ...(stage !== undefined && {
                  transform: shown(1) ? 'scale(1)' : 'scale(.6)',
                  transition: shown(1) ? 'opacity .5s ease .55s, transform .7s cubic-bezier(.2,1.4,.4,1) .55s' : 'opacity .25s ease, transform .25s ease',
                }),
              }}
            >
              <Logo variant="symbol" width={120} alt="" style={{ width: '100%' }} />
            </div>
          )}

          {BANDS.map(({ kind, label }) => {
            const band = nodes.filter((n) => n.kind === kind);
            if (band.length === 0) return null;
            return (
              <div key={kind} className="flow-band" data-band={kind}>
                <span className="mono flow-band-label">{graph[label]}</span>
                {band.map((n) => {
                  const active = sel ? sel.includes(n.id) : false;
                  // Con hover, se ven también los vecinos; con selección externa,
                  // solo lo seleccionado: es lo que el texto de al lado explica.
                  const linked = hot ? hot === n.id || edges.some((e) => e.on.includes(hot) && e.on.includes(n.id)) : sel ? active : true;
                  // Hover solo con ratón: un toque dispara `mouseenter` emulado y
                  // nunca `mouseleave`, y dejaría el resto del grafo apagado. El
                  // foco cuenta solo si viene del teclado.
                  const nodeProps = {
                    onPointerEnter: (e: React.PointerEvent) => {
                      if (e.pointerType === 'mouse') setHot(n.id);
                    },
                    onPointerLeave: () => setHot(null),
                    onFocus: (e: React.FocusEvent<HTMLElement>) => {
                      if (e.currentTarget.matches(':focus-visible')) setHot(n.id);
                    },
                    onBlur: () => setHot(null),
                    className: 'flow-node',
                    'data-dim': !linked || undefined,
                    style: staged(n, nodeStyle(n, active, W, H, icons, tight)),
                    'aria-hidden': shown(NODE_STAGE[n.kind]) ? undefined : true,
                    tabIndex: shown(NODE_STAGE[n.kind]) ? undefined : -1,
                    // Con iconos la línea secundaria no se pinta: queda de tooltip.
                    title: icons ? n.sub : undefined,
                  };
                  const inner = icons ? (
                    <>
                      <FlowIcon id={n.id} size={n.kind === 'channel' ? 36 : 30} />
                      <span
                        className="flow-node-label"
                        style={{
                          fontSize: tight && n.kind === 'channel' ? 14 : 16,
                          fontWeight: 500,
                          letterSpacing: '-0.014em',
                          color: 'var(--fg)',
                          lineHeight: 1.2,
                          textAlign: n.kind === 'channel' ? 'center' : 'left',
                        }}
                      >
                        {n.label}
                      </span>
                    </>
                  ) : (
                    <>
                      <span
                        className="flow-node-label"
                        style={{
                          fontSize: 15,
                          fontWeight: 500,
                          letterSpacing: '-0.014em',
                          color: 'var(--fg)',
                          lineHeight: 1.2,
                        }}
                      >
                        {n.label}
                      </span>
                      <span
                        className="mono"
                        style={{
                          fontSize: 10.5,
                          color: 'var(--muted)',
                          letterSpacing: '0.02em',
                        }}
                      >
                        {n.sub}
                      </span>
                    </>
                  );
                  if (plain && onSelect) {
                    // Botón, no enlace: abre la ficha sin salir de la página.
                    return (
                      <button
                        key={n.id}
                        type="button"
                        {...nodeProps}
                        className="flow-node flow-node-zoom"
                        onClick={(e) => {
                          setHot(null);
                          e.currentTarget.blur();
                          onSelect(n.area, n.id);
                        }}
                        aria-label={`${n.label}: ${zoomLabel}`}
                      >
                        {inner}
                        <span className="flow-node-plus" aria-hidden>
                          +
                        </span>
                      </button>
                    );
                  }
                  return plain ? (
                    <div key={n.id} {...nodeProps}>
                      {inner}
                    </div>
                  ) : (
                    <Link key={n.id} href={productPath(n.area, locale)} {...nodeProps}>
                      {inner}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* El `display` va en CSS: en móvil la leyenda se oculta, y un estilo en
          línea le ganaría a la media query. */}
      <div className="mono flow-legend">
        <span>{graph.channelsLabel}</span>
        <span>→ {graph.flowLabel}</span>
        <span>→ {graph.outputsLabel}</span>
        {graph.loop && graph.loopLabel && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <svg width="20" height="8" viewBox="0 0 20 8" aria-hidden>
              <path d="M0 4h20" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 4" strokeLinecap="round" />
            </svg>
            {graph.loopLabel}
          </span>
        )}
      </div>
    </div>
  );
}
