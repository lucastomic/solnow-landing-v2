'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * La pieza del hero: el mismo proceso, canal a canal.
 *
 * Es la tesis de la narrativa hecha visible: los cuatro pasos (elegir, dar los
 * datos, pagar, firmar) no se mueven al cambiar de canal; lo que cambia es
 * quién hace cada uno. Termina siempre en la misma casilla: la reserva lista
 * para embarcar.
 *
 * Avanza sola, paso a paso y canal a canal, hasta que el visitante toca algo:
 * desde ahí manda él. Con `prefers-reduced-motion` no arranca y enseña el
 * canal entero ya resuelto. El botón de pausa existe porque un contenido que
 * se mueve solo más de cinco segundos tiene que poder pararse (WCAG 2.2.2).
 */

export type Actor = 'ia' | 'client' | 'team' | 'partner' | 'assistant';

export interface PieceCopy {
  label: string;
  tabsLabel: string;
  steps: string[];
  doneTitle: string;
  doneSub: string;
  teamLabel: string;
  pause: string;
  play: string;
  actors: Record<Actor, string>;
  channels: {
    id: string;
    label: string;
    lead: string;
    team: string;
    steps: { by: Actor; t: string }[];
  }[];
}

const STEP_MS = 1500;
const HOLD_MS = 2600;

function Qr() {
  // Un QR esquemático: tres esquinas y un puñado de módulos. No codifica nada.
  const cells = ['7,1', '9,2', '8,4', '1,7', '3,8', '5,7', '7,7', '9,8', '8,10', '10,10', '7,9', '4,10', '5,5', '10,6', '2,10'];
  return (
    <svg className="hm-qr" viewBox="0 0 12 12" aria-hidden>
      {[
        [0, 0],
        [8, 0],
        [0, 8],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x + 0.4} y={y + 0.4} width="3.2" height="3.2" rx="0.5" fill="none" stroke="currentColor" strokeWidth="0.8" />
          <rect x={x + 1.4} y={y + 1.4} width="1.2" height="1.2" fill="currentColor" />
        </g>
      ))}
      {cells.map((c) => {
        const [x, y] = c.split(',').map(Number);
        return <rect key={c} x={x} y={y} width="1" height="1" fill="currentColor" />;
      })}
    </svg>
  );
}

export function ProcessPiece({ copy }: { copy: PieceCopy }) {
  const n = copy.steps.length;
  const [channel, setChannel] = useState(0);
  // 0..n-1: paso en curso; n: reserva lista.
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Arranca solo si el visitante no ha pedido menos movimiento.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depende de una media query que solo existe en el navegador
    if (reduce) setStep(n);
    else setPlaying(true);
  }, [n]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(
      () => {
        if (step < n) setStep(step + 1);
        else {
          setChannel((c) => (c + 1) % copy.channels.length);
          setStep(0);
        }
      },
      step < n ? STEP_MS : HOLD_MS,
    );
    return () => window.clearTimeout(id);
  }, [playing, step, n, copy.channels.length]);

  // Elegir un canal a mano: se para y se enseña resuelto de una vez.
  const pick = useCallback(
    (i: number, focus = false) => {
      setPlaying(false);
      setChannel(i);
      setStep(n);
      if (focus) tabs.current[i]?.focus();
    },
    [n],
  );

  const onKey = (e: React.KeyboardEvent) => {
    const last = copy.channels.length - 1;
    const to =
      e.key === 'ArrowRight' ? (channel === last ? 0 : channel + 1)
      : e.key === 'ArrowLeft' ? (channel === 0 ? last : channel - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null;
    if (to === null) return;
    e.preventDefault();
    pick(to, true);
  };

  const c = copy.channels[channel];
  const state = (i: number) => (step > i ? 'done' : step === i ? 'now' : 'todo');

  return (
    <div className="hm-piece" aria-label={copy.label} role="group">
      <div className="hm-piece-top">
        <div className="hm-tabs" role="tablist" aria-label={copy.tabsLabel} onKeyDown={onKey}>
          {copy.channels.map((ch, i) => (
            <button
              key={ch.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`hm-tab-${ch.id}`}
              className="hm-tab"
              aria-selected={i === channel}
              aria-controls="hm-piece-panel"
              tabIndex={i === channel ? 0 : -1}
              onClick={() => pick(i)}
            >
              {ch.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="hm-piece-ctrl"
          aria-label={playing ? copy.pause : copy.play}
          onClick={() => {
            if (!playing && step >= n) setStep(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M4 2.5v9M10 2.5v9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M4 2.2v9.6L12 7z" fill="currentColor" />
            </svg>
          )}
        </button>
      </div>

      {/* Sin `aria-live`: mientras avanza sola, un lector de pantalla la leería
          en bucle. Al elegir una pestaña, el foco ya anuncia el cambio. */}
      <div id="hm-piece-panel" role="tabpanel" aria-labelledby={`hm-tab-${c.id}`}>
        <div className="hm-piece-lead">
          <p className="who">{c.lead}</p>
          <p className="team">
            <b>{copy.teamLabel}:</b> {c.team.charAt(0).toLowerCase() + c.team.slice(1)}
          </p>
        </div>

        <ol className="hm-steps">
          {copy.steps.map((name, i) => (
            <li key={name} className="hm-step" data-state={state(i)}>
              <span className="hm-step-n">
                {i + 1}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                  <path d="M2.5 7.4 5.6 10.4 11.5 3.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h3>{name}</h3>
              <span className="hm-by" data-by={c.steps[i].by}>
                {copy.actors[c.steps[i].by]}
              </span>
              <p>{c.steps[i].t}</p>
            </li>
          ))}
          <li className="hm-step hm-done" data-state={step >= n ? 'done' : 'todo'}>
            <Qr />
            <div>
              <h3>{copy.doneTitle}</h3>
              <p style={{ marginTop: 6 }}>{copy.doneSub}</p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  );
}
