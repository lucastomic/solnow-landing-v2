// Acceso a los registros de la web (`GUIDES`, `PRODUCTS`, `PAGINAS`, rutas de
// precios y del índice de guías) desde los scripts de `scripts/seo/`.
//
// Los registros son TypeScript con el alias `@/`; `ts-hooks.mjs` hace que Node
// los cargue tal cual, así que los scripts leen la misma fuente que el sitemap
// y nunca una copia de la lista de URLs.
//
// Requiere `node --experimental-strip-types`.

import { register } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

register('./ts-hooks.mjs', import.meta.url);

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

/** Importa un módulo de `src/` (ruta relativa a `src/`, con extensión). */
export const importSrc = (rel, srcRoot = resolve(ROOT, 'src')) =>
  import(pathToFileURL(resolve(srcRoot, rel)).href);

export async function loadRegistries() {
  const [config, guides, products, pricing, guidesRoute, paginas] = await Promise.all([
    importSrc('i18n/config.ts'),
    importSrc('content/guides.ts'),
    importSrc('content/products.ts'),
    importSrc('content/pricingRoute.ts'),
    importSrc('content/guidesRoute.ts'),
    importSrc('content/seo/paginas.ts'),
  ]);
  return {
    locales: config.locales,
    SITE_URL: config.SITE_URL,
    GUIDES: guides.GUIDES,
    localizedSlug: guides.localizedSlug,
    hasEnPage: guides.hasEnPage,
    PRODUCTS: products.PRODUCTS,
    productHubPath: products.productHubPath,
    productPath: products.productPath,
    pricingPath: pricing.pricingPath,
    guidesIndexPath: guidesRoute.guidesIndexPath,
    PAGINAS: paginas.PAGINAS,
  };
}
