'use client';
import { useState, useEffect } from 'react';
import { Logo } from '@/components/Logo';
import { usePathname } from 'next/navigation';
import { useT, useLocale } from '@/i18n/I18nProvider';
import { pricingPath } from '@/content/pricingRoute';

export default function Nav() {
  const t = useT();
  const locale = useLocale();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // Solo hay un botón ámbar a la vez: el del hero mientras se ve; cuando sale
  // de pantalla, el de la cabecera toma el relevo. En páginas sin ese botón,
  // el de la cabecera se queda azul.
  const [amber, setAmber] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    const cta = document.querySelector('.hm-hero .btn-primary');
    if (!cta) return;
    const io = new IntersectionObserver(([e]) => setAmber(!e.isIntersecting), { rootMargin: '-76px 0px 0px 0px' });
    io.observe(cta);
    return () => {
      io.disconnect();
      setAmber(false);
    };
  }, [pathname]);

  // Cerrar el drawer al volver a desktop para evitar estado bloqueado.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 769px)');
    const on = () => mq.matches && setOpen(false);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  /**
   * Las secciones ancladas viven en la home, así que desde cualquier otra
   * página el `#producto` a secas no lleva a ninguna parte: hay que cruzar
   * primero. Antes daba igual porque el nav solo se montaba en la home; desde
   * que existe `/precios` hay páginas donde esos anclajes están muertos.
   */
  const home = `/${locale}`;
  const onHome = pathname === home;
  const anchor = (hash: string) => (onHome ? hash : home + hash);

  const items: [string, string][] = [
    [t('nav.producto'), anchor('#producto')],
    [t('nav.resultados'), anchor('#resultados')],
    [t('nav.pricing'), pricingPath(locale)],
    [t('nav.implementacion'), anchor('#implementacion')],
    [t('nav.faq'), anchor('#faq')],
  ];

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        // Fondo sólido al hacer scroll, sin desenfoque: el manual de marca
        // descarta el efecto cristal.
        transition: 'background .25s ease, border-color .25s ease',
        // Siempre sólida: el hero de la home es navy y el logo va en azul.
        background: 'var(--bg)',
        borderBottom: scrolled || open ? '1px solid var(--line)' : '1px solid transparent',
      }}
    >
      <div className="container r-nav-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <a
          href={onHome ? '#top' : home}
          aria-label={t('nav.homeLabel')}
          style={{ display: 'inline-flex', alignItems: 'center' }}
          onClick={() => setOpen(false)}
        >
          <Logo priority width={172} />
        </a>

        <nav className="r-nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
          {items.map(([l, h]) => (
            <a
              key={h}
              href={h}
              style={{ fontSize: 15.5, color: 'var(--fg-2)', transition: 'color .15s' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--fg)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--fg-2)')}
            >
              {l}
            </a>
          ))}
        </nav>

        <div className="r-nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <a href="https://app.nautisync.com" style={{ fontSize: 15.5, color: 'var(--fg-2)' }}>{t('nav.signIn')}</a>
          <a
            className="btn btn-primary"
            style={{
              padding: '12px 22px',
              fontSize: 15.5,
              transition: 'background .3s ease, color .3s ease, box-shadow .3s ease',
              ...(amber && { background: 'var(--amber-ink)', color: 'var(--ink)', boxShadow: '0 10px 24px -12px var(--amber)' }),
            }}
            href="#cta"
          >
            {t('nav.cta')}
          </a>
        </div>

        <button
          className="r-nav-toggle"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          style={{
            display: 'none',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            margin: -8,
            color: 'var(--fg)',
            cursor: 'pointer',
          }}
        >
          {open ? (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
              <path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
              <path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <div className="r-nav-drawer">
          {items.map(([l, h]) => (
            <a key={h} href={h} style={{ color: 'var(--fg)' }} onClick={() => setOpen(false)}>
              {l}
            </a>
          ))}
          <div style={{ height: 1, background: 'var(--line-soft)', margin: '10px 0' }} />
          <a href="https://app.nautisync.com" style={{ color: 'var(--fg-2)' }} onClick={() => setOpen(false)}>
            {t('nav.signIn')}
          </a>
          <a
            className="btn btn-primary"
            style={{ marginTop: 10, justifyContent: 'center', padding: '13px 20px', fontSize: 14.5 }}
            href="#cta"
            onClick={() => setOpen(false)}
          >
            {t('nav.cta')}
          </a>
        </div>
      )}
    </header>
  );
}
