import { Logo } from '@/components/Logo';
import Link from 'next/link';
import { getT } from '@/i18n/dictionaries';
import type { Locale } from '@/i18n/config';
import { GUIDES, localizedSlug, hasEnPage } from '@/content/guides';
import { guidesIndexPath } from '@/content/guidesRoute';
import { PRODUCTS, productHubPath, productPath, type ProductSummary } from '@/content/products';
import { DemoCalendar } from './DemoCalendar';
import { LocaleSelect } from './LocaleSelect';

export async function FinalCTA({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const points = t<string[]>('finalCta.points');
  return (
    <section
      id="cta"
      style={{
        position: 'relative',
        paddingBlock: 140,
        overflow: 'hidden',
        borderTop: '1px solid var(--line-soft)',
        background: 'var(--bg-2)',
      }}
    >
      <div className="container" style={{ position: 'relative' }}>
        <div className="r-split" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 80, alignItems: 'center' }}>
          <div className="reveal">
            <span className="eyebrow">{t('finalCta.eyebrow')}</span>
            <h2 className="h-display" style={{ margin: '16px 0 24px', fontSize: 'clamp(38px, 5.4vw, 72px)' }}>
              {t('finalCta.headPre')}
              <em className="serif" style={{ color: 'var(--accent)' }}>
                {t('finalCta.headEm')}
              </em>
              {t('finalCta.headPost')}
            </h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 36px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              {points.map((p, i) => (
                <li key={i} style={{ display: 'grid', gridTemplateColumns: '28px 1fr', gap: 14, alignItems: 'start', fontSize: 17, color: 'var(--fg-2)' }}>
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      border: '1px solid var(--accent-dim)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent)',
                      fontSize: 13,
                      transform: 'translateY(2px)',
                    }}
                  >
                    <svg width="12" height="10" viewBox="0 0 10 8" fill="none" aria-hidden>
                      <path d="M1 4 L4 7 L9 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <a className="btn btn-primary" href="#agendar" style={{ fontSize: 16, padding: '15px 22px' }}>
                {t('finalCta.cta')}
                <svg width="16" height="16" viewBox="0 0 14 14">
                  <path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </div>
            <p className="mono" style={{ marginTop: 18, fontSize: 12, color: 'var(--fg-2)', letterSpacing: '0.04em' }}>
              {t('finalCta.note')}
            </p>
          </div>

          <div id="agendar" className="reveal" style={{ ['--reveal-delay' as string]: '120ms', scrollMarginTop: 90 }}>
            <DemoCalendar trackConversion="home" />
          </div>
        </div>
      </div>
    </section>
  );
}

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const legalCol = t<{ h: string; privacy: string; terms: string }>('footer.legalLinks');
  const resourcesCol = t<{ h: string } & Record<string, string>>('footer.resources');
  const comparativasCol = t<{ h: string } & Record<string, string>>('footer.comparativas');
  const loc = locale as Locale;
  // Los casos de éxito van en la columna de recursos: una séptima columna
  // rompería la rejilla del footer por un solo enlace.
  const recursoLinks = [
    ...GUIDES.filter((g) => g.group === 'recurso' || g.group === 'caso').map((g) => ({
      label: resourcesCol[g.key],
      href: `/${locale}/${localizedSlug(g.key, loc)}`,
    })),
    // Al final de la columna: el índice con todas, incluidas las que no caben aquí.
    { label: resourcesCol.all, href: guidesIndexPath(loc) },
  ];
  const comparativaLinks = GUIDES.filter((g) => g.group === 'comparativa').map((g) => ({
    label: comparativasCol[g.key],
    href: `/${locale}/${localizedSlug(g.key, loc)}`,
  }));
  // Columna de producto: el hub más las cuatro áreas. Reutiliza el contenido de
  // `product` en vez de duplicar etiquetas en `footer`.
  const productCol = t<ProductSummary>('product');
  // Solo el hub y las áreas de mayor prioridad: con las ocho, la columna del
  // footer sería más larga que el resto y se comería la rejilla.
  const FOOTER_AREAS = PRODUCTS.filter((p) => p.priority >= 0.9);
  const productLinks = [
    { label: productCol.labels.areasTitle, href: productHubPath(loc) },
    ...FOOTER_AREAS.map((p) => ({
      label: productCol.areas[p.key].card.title,
      href: productPath(p.key, loc),
    })),
  ];
  const zonasCol = t<{ h: string } & Record<string, string>>('footer.zonas');
  // Under /en/ the consolidated geo pages (Tenerife, Gran Canaria) fold into
  // Canarias, so we don't surface them as separate links.
  const zonaLinks = GUIDES.filter((g) => g.group === 'geo' && (loc === 'es' || hasEnPage(g.key))).map((g) => ({
    label: zonasCol[g.key],
    href: `/${locale}/${localizedSlug(g.key, loc)}`,
  }));

  return (
    <footer className="site-footer" style={{ paddingTop: 80, paddingBottom: 36 }}>
      <div className="container">
        <div className="r-split" style={{ display: 'grid', gridTemplateColumns: '1.4fr repeat(5, 1fr)', gap: 32, marginBottom: 56 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', marginBottom: 16 }}>
              <Logo on="navy" width={140} alt={t('metadata.siteName')} />
            </div>
            <p style={{ color: 'var(--muted)', fontSize: 14, maxWidth: '36ch', margin: 0 }}>
              {t('footer.tagline')}
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 22 }}>
              <LocaleSelect locale={locale} label={t('footer.langLabel')} />
            </div>
            <Link href={`/${locale}/narrativa`} className="btn btn-secondary" style={{ marginTop: 18, fontSize: 13, padding: '8px 14px' }}>
              {t('footer.narrativa')} →
            </Link>
          </div>
          <div>
            <div className="mono" style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--muted-2)', marginBottom: 14 }}>
              {productCol.labels.breadcrumbProduct.toUpperCase()}
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {productLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="footer-link"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mono" style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--muted-2)', marginBottom: 14 }}>
              {resourcesCol.h.toUpperCase()}
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recursoLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="footer-link"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mono" style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--muted-2)', marginBottom: 14 }}>
              {comparativasCol.h.toUpperCase()}
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {comparativaLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="footer-link"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mono" style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--muted-2)', marginBottom: 14 }}>
              {zonasCol.h.toUpperCase()}
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {zonaLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="footer-link"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mono" style={{ fontSize: 11, letterSpacing: '0.1em', color: 'var(--muted-2)', marginBottom: 14 }}>
              {legalCol.h.toUpperCase()}
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: legalCol.privacy, href: `/${locale}/privacy` },
                { label: legalCol.terms, href: `/${locale}/terms` },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="footer-link"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: 28,
            borderTop: '1px solid var(--line-soft)',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div className="mono" style={{ fontSize: 11.5, color: 'var(--muted-2)', letterSpacing: '0.04em' }}>
            {t('footer.legal')}
          </div>
          <div className="mono" style={{ fontSize: 11.5, color: 'var(--muted-2)', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="live-dot" />
            {t('footer.status')}
          </div>
        </div>
      </div>
    </footer>
  );
}
