import { notFound } from 'next/navigation';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/dictionaries';
import RevealProvider from '@/components/RevealProvider';
import Nav from '@/components/Nav';
import { HomeHero, Today, Story, Channels, Ready, Proof, Install, Watch } from '@/components/home/HomeSections';
import { PricingTeaser } from '@/components/sections/SectionsPricing';
import { FinalCTA, Footer } from '@/components/sections/SectionsEnd';
import { FAQ } from '@/components/sections/FAQ';
import { getT } from '@/i18n/dictionaries';

/** FAQ rich-result schema for the home page (mirrors the on-page FAQ section). */
async function HomeFaqJsonLd({ locale }: { locale: Locale }) {
  const faq = (await getDictionary(locale)).faq;
  const items = (faq?.items ?? []) as { q: string; a: string }[];
  if (items.length === 0) return null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
    />
  );
}

/**
 * La home se compone aquí, en servidor. Es una página para mirar: la imagen
 * de canales, la foto del mostrador de hoy, cada canal con su pantalla o su
 * foto, la reserva lista para embarcar y tres cifras. Las islas cliente
 * (`Nav`, las pantallas del producto, la FAQ, el selector de idioma y el
 * calendario) se montan como hijos.
 */
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getT(locale);

  return (
    <>
      <HomeFaqJsonLd locale={locale} />
      <RevealProvider />
      <Nav />
      <main>
        <HomeHero locale={locale} />
        <Today locale={locale} />
        <Story locale={locale} />
        <Channels locale={locale} />
        <Ready locale={locale} />
        <Proof locale={locale} />
        <PricingTeaser locale={locale} eyebrow={t('home.pricingEyebrow')} />
        <Install locale={locale} />
        <FAQ />
        <Watch locale={locale} />
        <FinalCTA locale={locale} />
      </main>
      <Footer locale={locale} />
    </>
  );
}
