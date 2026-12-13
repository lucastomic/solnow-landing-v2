'use client';

import { useState } from 'react';
import { PLANS, type Billing, type PlanKey } from '@/lib/pricingCalc';
import { BillingToggle } from './PricingSurface';

interface PlanCopy {
  name: string;
  badge?: string;
  /** Línea bajo el precio; admite `{extra}` (la base adicional de la modalidad elegida). */
  under: Record<Billing, string>;
  /** Encabezado de la lista, p. ej. «Todo lo de Despegue, más:». Opcional. */
  lead?: string;
  features: string[];
  cta: string;
}

export interface SimpleCopy {
  plans: Record<PlanKey, PlanCopy>;
  per: Record<Billing, string>;
  /** El porcentaje por venta: cuánto y en qué canales. `tag` es una etiqueta opcional de la fila. */
  rates: { label: string; rows: { v: string; p: string; tag?: string }[] };
  note: string;
  billing: Record<Billing, string>;
}

const ORDER: PlanKey[] = ['despegue', 'escalar'];
const HIGHLIGHT: PlanKey = 'escalar';

const CHECK = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * El precio se lee como una suma: la cuota fija del plan (dos tarjetas) más un
 * porcentaje por reserva según quién la paga (tres filas). El porcentaje es el
 * mismo en los dos planes y por eso va una sola vez. Las cuotas salen de
 * `@/lib/pricingCalc`; aquí no hay ninguna cifra escrita a mano.
 */
export default function PricingSimple({ copy, locale }: { copy: SimpleCopy; locale: string }) {
  const [billing, setBilling] = useState<Billing>('monthly');
  const fmt = new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'es-ES', { maximumFractionDigits: 0, useGrouping: 'always' });
  const eur = (n: number) => '€' + fmt.format(n);

  return (
    <>
      <div className="px-toggle">
        <BillingToggle value={billing} onChange={setBilling} labels={copy.billing} />
      </div>

      <div className="px-cards">
        {ORDER.map((key, i) => {
          const p = copy.plans[key];
          const cfg = PLANS[key][billing];
          return (
            <div
              key={key}
              className="px-card reveal"
              data-hi={key === HIGHLIGHT || undefined}
              style={{ ['--reveal-delay' as string]: `${i * 90}ms` }}
            >
              <div className="px-card-main">
                <div className="px-card-head">
                  <h2>{p.name}</h2>
                  {p.badge && <span className="px-badge">{p.badge}</span>}
                </div>
                <p className="px-price">
                  <strong>{eur(cfg.first)}</strong> {copy.per[billing]}
                </p>
                <p className="px-under">{p.under[billing].replace('{extra}', cfg.extra === null ? '' : eur(cfg.extra))}</p>
                <a className="px-cta" href="#cta">
                  {p.cta}
                </a>
              </div>
              <ul className="px-feats">
                {p.lead && <li className="px-lead">{p.lead}</li>}
                {p.features.map((f) => (
                  <li key={f}>
                    {CHECK}
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="px-rates reveal">
        <p className="px-rates-label">{copy.rates.label}</p>
        <ul>
          {copy.rates.rows.map((r) => (
            <li key={r.v}>
              <span className="px-rate">{r.v}</span>
              <span className="px-rate-text">
                {r.p}
                {r.tag && <em className="px-tag">{r.tag}</em>}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="px-note reveal">{copy.note}</p>
    </>
  );
}
