import type { Locale } from '@/i18n/config';
import { getT } from '@/i18n/dictionaries';
import { SectionHead } from '../atoms';
import PricingSimple, { type SimpleCopy } from './PricingSimple';
import { FaqAccordion } from './FAQ';

/**
 * La página de precios: cabecera, dos bloques (cuota fija por base y
 * porcentaje por canal) y la letra pequeña en preguntas plegadas.
 *
 * El detalle que antes iba en una tabla de canales (quién paga cada tarifa, el
 * agente cuando el cliente paga online) vive ahora en esas preguntas.
 */
export async function PricingPage({ locale }: { locale: Locale }) {
  const t = await getT(locale);
  const faq = t<{ q: string; a: string }[]>('pricing.billingFaq.items');
  const simple = t<Omit<SimpleCopy, 'billing'>>('pricing.simple');

  return (
    <main>
      <section className="section" style={{ paddingBlock: '96px 40px' }}>
        <div className="container">
          <SectionHead eyebrow={t('pricing.eyebrow')} title={<>{t('pricing.title')}</>} lede={t('pricing.lede')} compact />
          <PricingSimple
            copy={{ ...simple, billing: { monthly: t('pricing.billingMonthly'), season: t('pricing.billingAnnual') } }}
            locale={locale}
          />
        </div>
      </section>

      <FaqAccordion
        items={faq}
        eyebrow={t('pricing.billingFaq.eyebrow')}
        title={t('pricing.billingFaq.title')}
        id="facturacion"
        paddingBlock={72}
      />
    </main>
  );
}
