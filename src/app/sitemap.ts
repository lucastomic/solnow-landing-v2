import type { MetadataRoute } from "next";
import { locales, SITE_URL } from "@/i18n/config";
import { GUIDES, localizedSlug, hasEnPage } from "@/content/guides";
import { PRODUCTS, productHubPath, productPath } from "@/content/products";
import { pricingPath } from "@/content/pricingRoute";
import { guidesIndexPath } from "@/content/guidesRoute";
import { PAGINAS } from "@/content/seo/paginas";
import LASTMOD from "@/content/seo/lastmod.json";

/**
 * Fecha del último cambio real del contenido de cada URL.
 *
 * Sale de `src/content/seo/lastmod.json`, que genera `npm run seo:lastmod` a
 * partir del historial de git (ver el script). No se calcula en el build: en el
 * hosting el clon puede ser superficial, y una fecha que cambia en cada
 * despliegue —lo que había antes, `new Date()`— no le dice nada a Google. Una
 * URL que no esté en el fichero lleva la fecha fija de respaldo, nunca «ahora».
 */
const LASTMOD_PAGES: Record<string, string> = LASTMOD.pages;
const lastModifiedFor = (url: string) =>
  LASTMOD_PAGES[url.slice(SITE_URL.length)] ?? LASTMOD.fallback;

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    locales.map((locale) => [locale, `${SITE_URL}/${locale}`])
  );

  const home = locales.map((locale) => ({
    url: `${SITE_URL}/${locale}`,
    changeFrequency: "monthly" as const,
    priority: 1,
    alternates: { languages },
  }));

  const legal = locales.flatMap((locale) =>
    (["terms", "privacy"] as const).map((page) => ({
      url: `${SITE_URL}/${locale}/${page}`,
      changeFrequency: "yearly" as const,
      priority: 0.3,
      alternates: {
        languages: Object.fromEntries(
          locales.map((l) => [l, `${SITE_URL}/${l}/${page}`])
        ),
      },
    }))
  );

  // Hub de producto + las cuatro landings de área, ambas en los dos idiomas.
  // Cada URL declara sus alternates para que el hreflang del sitemap coincida
  // con el que emite `generateMetadata`.
  const productHubLanguages = Object.fromEntries(
    locales.map((locale) => [locale, `${SITE_URL}${productHubPath(locale)}`])
  );
  const productHub = locales.map((locale) => ({
    url: `${SITE_URL}${productHubPath(locale)}`,
    changeFrequency: "monthly" as const,
    priority: 0.9,
    alternates: { languages: productHubLanguages },
  }));

  const productAreas = PRODUCTS.flatMap((area) => {
    const languages = Object.fromEntries(
      locales.map((locale) => [locale, `${SITE_URL}${productPath(area.key, locale)}`])
    );
    return locales.map((locale) => ({
      url: `${SITE_URL}${productPath(area.key, locale)}`,
      changeFrequency: "monthly" as const,
      priority: area.priority,
      alternates: { languages },
    }));
  });

  const guides = GUIDES.flatMap((guide) => {
    const esUrl = `${SITE_URL}/es/${localizedSlug(guide.key, "es")}`;
    // Per-locale hreflang alternates: EN only when the guide has its own EN page.
    const guideLanguages: Record<string, string> = { es: esUrl };
    if (hasEnPage(guide.key)) {
      guideLanguages.en = `${SITE_URL}/en/${localizedSlug(guide.key, "en")}`;
    }

    const entries: MetadataRoute.Sitemap = [
      {
        url: esUrl,
          changeFrequency: "monthly" as const,
        priority: guide.priority,
        alternates: { languages: guideLanguages },
      },
    ];
    if (hasEnPage(guide.key)) {
      entries.push({
        url: guideLanguages.en,
          changeFrequency: "monthly" as const,
        priority: guide.priority,
        alternates: { languages: guideLanguages },
      });
    }
    return entries;
  });

  // Precios: en los dos idiomas y con alternates cruzados. Es la página que
  // captura las búsquedas de «cuánto cuesta», así que va con la misma prioridad
  // que el hub de producto.
  const pricing: MetadataRoute.Sitemap = locales.map((locale) => ({
    url: `${SITE_URL}${pricingPath(locale)}`,
    changeFrequency: 'monthly',
    priority: 0.9,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${SITE_URL}${pricingPath(l)}`])) },
  }));

  // Índice de guías: en los dos idiomas, con alternates cruzados. Es el salto
  // que lleva al crawler a todas las guías desde una sola página.
  const guidesIndex: MetadataRoute.Sitemap = locales.map((locale) => ({
    url: `${SITE_URL}${guidesIndexPath(locale)}`,
    changeFrequency: "weekly",
    priority: 0.8,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${SITE_URL}${guidesIndexPath(l)}`])) },
  }));

  // Calculadora: solo `/es`, sin alternates. `proxy.ts` redirige `/en/calculator`
  // aquí mismo, así que declarar una alternativa inglesa sería anunciar una URL
  // que responde 301 a esta.
  const calculator = [
    {
      url: `${SITE_URL}/es/calculator`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
  ];

  // Páginas programáticas: solo las de lotes aprobados, y solo en su idioma
  // (mismos alternates que emite `buildSeoMetadata`).
  const seo: MetadataRoute.Sitemap = PAGINAS.map((p) => {
    const url = `${SITE_URL}/${p.locale}/${p.slug}`;
    return {
      url,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: { languages: { [p.locale]: url } },
    };
  });

  return [...home, ...pricing, ...productHub, ...productAreas, ...guidesIndex, ...guides, ...seo, ...calculator, ...legal].map(
    (entry) => ({ ...entry, lastModified: lastModifiedFor(entry.url) })
  );
}
