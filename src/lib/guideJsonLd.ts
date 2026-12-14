import { SITE_URL, localeMeta, type Locale } from '@/i18n/config';
import { localizedSlugFromSlug, type GuideContent } from '@/content/guides';
import LASTMOD from '@/content/seo/lastmod.json';

// Misma fuente que el sitemap (`npm run seo:lastmod`). Respaldo: la fecha fija de antes.
const LASTMOD_PAGES: Record<string, string> = LASTMOD.pages;
const DATE_MODIFIED_FALLBACK = '2026-07-14';

/**
 * Builds the per-page JSON-LD @graph for a resource guide:
 * Article + BreadcrumbList + FAQPage (+ HowTo when the guide has a steps block).
 * Injected in the page via a <script type="application/ld+json"> tag.
 */
export function buildGuideJsonLd(content: GuideContent, locale: Locale, slug: string) {
  const url = `${SITE_URL}/${locale}/${localizedSlugFromSlug(slug, locale)}`;
  const dateModified = LASTMOD_PAGES[`/${locale}/${localizedSlugFromSlug(slug, locale)}`] ?? DATE_MODIFIED_FALLBACK;
  const inLanguage = localeMeta[locale].hreflang;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: content.hero.h1,
      description: content.meta.description,
      image: `${url}/opengraph-image`,
      inLanguage,
      mainEntityOfPage: url,
      datePublished: '2026-06-24',
      dateModified,
      author: content.author
        ? {
            '@type': 'Person',
            name: content.author.name,
            jobTitle: content.author.role,
            worksFor: { '@id': `${SITE_URL}/#organization` },
          }
        : { '@id': `${SITE_URL}/#organization` },
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Solnow', item: `${SITE_URL}/${locale}` },
        { '@type': 'ListItem', position: 2, name: content.hero.h1, item: url },
      ],
    },
  ];

  // El `FAQPage` solo si hay preguntas. Una guía puede no llevarlas —los casos
  // de éxito cierran en CTA, no en FAQ— y emitir el tipo con `mainEntity: []`
  // es dato estructurado inválido, no dato vacío.
  if (content.faq.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: content.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  // Listicle: ItemList con las herramientas comparadas. Cada `url` lleva el
  // ancla de la sección que habla de esa herramienta, así que solo se emiten
  // las que están escritas en la página (no las que el meta title promete).
  if (content.itemList?.length) {
    graph.push({
      '@type': 'ItemList',
      '@id': `${url}#itemlist`,
      name: content.hero.h1,
      numberOfItems: content.itemList.length,
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      itemListElement: content.itemList.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        url: `${url}#sec-${item.section}`,
      })),
    });
  }

  const stepsSection = content.sections.find((s) => s.blocks.some((b) => b.type === 'steps'));
  const stepsBlock = stepsSection?.blocks.find((b) => b.type === 'steps');
  if (stepsBlock && stepsBlock.type === 'steps') {
    graph.push({
      '@type': 'HowTo',
      '@id': `${url}#howto`,
      name: stepsSection!.h,
      inLanguage,
      step: stepsBlock.items.map((text, i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        text,
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
