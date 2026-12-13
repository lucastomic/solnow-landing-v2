import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { locales, defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { EN_REDIRECTS, EN_REWRITES, localizedSlug } from "@/content/guides";
import { GUIDES_INDEX_SLUG, guidesIndexPath } from "@/content/guidesRoute";
import { pricingPath } from "@/content/pricingRoute";
import {
  LEGACY_SLUGS,
  PRODUCT_BASE,
  productBySlug,
  productHubPath,
  productPath,
} from "@/content/products";

function pickLocale(request: NextRequest): string {
  const header = request.headers.get("accept-language")?.toLowerCase() ?? "";
  // Lightweight negotiation: first matching supported locale wins, else default.
  for (const tag of header.split(",")) {
    const code = tag.trim().slice(0, 2);
    if ((locales as readonly string[]).includes(code)) return code;
  }
  return defaultLocale;
}

/**
 * Rutas publicadas solo en castellano.
 *
 * La calculadora de precio se dirige al operador náutico mediterráneo y su copy
 * existe en un solo idioma; publicar media traducción competiría en hreflang
 * con la buena. Su página tampoco declara `languages`, así que las dos señales
 * dicen lo mismo.
 */
const ES_ONLY_ROUTES = new Set(["calculator"]);

/**
 * Rutas públicas del sitio anterior → página que las reemplaza hoy.
 *
 * `como-funciona` explicaba el producto de punta a punta; ese contenido vive
 * ahora en el hub de producto, que es su equivalente real.
 *
 * El caso de éxito se publicó como `banana-summer` —el nombre comercial de una
 * de sus bases— y pasó a llamarse por el del grupo. Las dos URLs viejas estaban
 * indexadas y en el sitemap, así que las dos quedan apuntando a la nueva: la
 * española y la inglesa, cada una en su locale.
 */
const CASE_MARINAJETS = (locale: Locale) => `/${locale}/${localizedSlug("marinajets", locale)}`;

const guide = (key: Parameters<typeof localizedSlug>[0]) => (locale: Locale) =>
  `/${locale}/${localizedSlug(key, locale)}`;

/**
 * La clave es la ruta sin el prefijo de idioma, y vale con prefijo (`/es/…`,
 * `/en/…`) o sin él. Puede tener varios segmentos.
 *
 * Además de las de arriba, las URLs de la web anterior que Search Console
 * sigue dando como 404 (dic-2026):
 *
 * - `soluciones/*`: una página por actividad → la guía de esa actividad; el
 *   índice `soluciones` → el hub de producto.
 * - `producto/*`: cuatro áreas que ya no existen como tales (gestión,
 *   integraciones, venta y postventa automatizadas) → el hub de producto.
 *   También bajo `product/` para `/en/product/…`; el resto de combinaciones de
 *   carpeta e idioma ya las resuelve el bloque de producto de `proxy`.
 * - `modelo`: el modelo de precios → la página de precios.
 * - `suite/reservas`: el motor de reservas → su área de producto.
 */
const LEGACY_PRODUCT_AREAS = [
  "gestion-automatizada",
  "integraciones",
  "venta-automatizada",
  "postventa-automatizada",
];

const LEGACY_ROUTES: Record<string, (locale: Locale) => string> = {
  "como-funciona": (locale) => productHubPath(locale),
  "caso-de-exito-banana-summer": CASE_MARINAJETS,
  "banana-summer-case-study": CASE_MARINAJETS,
  soluciones: (locale) => productHubPath(locale),
  "soluciones/alquiler-motos-de-agua": guide("software"),
  "soluciones/charter-nautico": guide("charter"),
  "soluciones/alquiler-kayak-paddle-surf": guide("kayak"),
  "soluciones/excursiones-catamaran": guide("catamaran"),
  ...Object.fromEntries(
    LEGACY_PRODUCT_AREAS.flatMap((slug) =>
      locales.map((l) => [`${PRODUCT_BASE[l]}/${slug}`, (locale: Locale) => productHubPath(locale)])
    )
  ),
  modelo: (locale) => pricingPath(locale),
  "suite/reservas": (locale) => productPath("motor", locale),
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const parts = pathname.split("/").filter(Boolean);

  // Rutas del sitio anterior que Google sigue indexando y posicionando. El
  // rediseño las eliminó sin dejar 301 y devolvían 404, tirando el
  // posicionamiento. No existen en el historial de este repo (venían de la
  // versión anterior del sitio), así que no hay contenido que restaurar: se
  // redirigen a la página que de verdad las reemplaza.
  //
  // Regla: ninguna ruta pública se elimina sin dejar un 301 a su reemplazo.
  const legacyLocale = parts.length >= 2 && isLocale(parts[0]) ? parts[0] : undefined;
  const legacySeg = (legacyLocale ? parts.slice(1) : parts).join("/");
  if (legacySeg && Object.hasOwn(LEGACY_ROUTES, legacySeg)) {
    // Sin locale en la URL se negocia por cabecera, para resolver en un solo
    // salto en vez de encadenar el 301 de locale con el de la ruta.
    const locale = (legacyLocale ?? pickLocale(request)) as Locale;
    request.nextUrl.pathname = LEGACY_ROUTES[legacySeg](locale);
    return NextResponse.redirect(request.nextUrl, 301);
  }

  // Índice de guías con el slug del otro idioma (`/es/guides`, `/en/guias`)
  // → el del suyo. Mismo motivo que el bloque de producto de más abajo.
  if (parts.length === 2 && isLocale(parts[0])) {
    const locale = parts[0];
    if (parts[1] !== GUIDES_INDEX_SLUG[locale] && Object.values(GUIDES_INDEX_SLUG).includes(parts[1])) {
      request.nextUrl.pathname = guidesIndexPath(locale);
      return NextResponse.redirect(request.nextUrl, 301);
    }
  }

  // English slug canonicalization (SEO). Only guide roots directly under /en/
  // are affected: `/en/<segment>` with no deeper path.
  if (parts.length === 2 && parts[0] === "en") {
    const seg = parts[1];
    // Páginas que solo existen en español. Un 301 al castellano y no un 404:
    // la ruta es real, lo que no existe es su traducción, y devolver «no
    // encontrado» por eso tira el enlace que alguien haya compartido.
    // La query se conserva porque en la calculadora *es* la configuración.
    if (ES_ONLY_ROUTES.has(seg)) {
      request.nextUrl.pathname = `/es/${seg}`;
      return NextResponse.redirect(request.nextUrl, 301);
    }
    // Old Spanish-slug URL (or a consolidated page) → 301 to the English slug.
    const redirectTo = EN_REDIRECTS[seg];
    if (redirectTo) {
      request.nextUrl.pathname = `/en/${redirectTo}`;
      return NextResponse.redirect(request.nextUrl, 301);
    }
    // Pretty English slug → internally rewrite to the physical folder route.
    const rewriteTo = EN_REWRITES[seg];
    if (rewriteTo) {
      request.nextUrl.pathname = `/en/${rewriteTo}`;
      return NextResponse.rewrite(request.nextUrl);
    }
  }

  // Producto: cada idioma tiene su propia carpeta (`/es/producto`,
  // `/en/product`) y sus propios slugs, así que la carpeta del otro idioma
  // no existe bajo este locale. En vez de un 404, se redirige 301 a la URL
  // equivalente en el idioma correcto — sin crear contenido duplicado.
  if ((parts.length === 2 || parts.length === 3) && isLocale(parts[0])) {
    const locale = parts[0];

    // Carpeta del otro idioma bajo este locale.
    const foreign = locales.find(
      (l) => l !== locale && PRODUCT_BASE[l] === parts[1]
    );
    if (foreign) {
      const slug = parts[2];
      const area = slug
        ? (productBySlug(slug, foreign) ?? productBySlug(slug, locale))
        : undefined;
      const legacy = slug && !area ? LEGACY_SLUGS[slug] : undefined;
      request.nextUrl.pathname = area
        ? productPath(area.key, locale)
        : legacy
          ? productPath(legacy, locale)
          : productHubPath(locale);
      return NextResponse.redirect(request.nextUrl, 301);
    }

    // Carpeta correcta pero slug del otro idioma (`/en/product/kiosko-autoservicio`)
    // o de la estructura anterior.
    if (parts[1] === PRODUCT_BASE[locale] && parts[2] && !productBySlug(parts[2], locale)) {
      const other = locales.find((l) => l !== locale && productBySlug(parts[2], l));
      const target = other
        ? productBySlug(parts[2], other)!.key
        : Object.hasOwn(LEGACY_SLUGS, parts[2]) ? LEGACY_SLUGS[parts[2]] : undefined;
      if (target) {
        request.nextUrl.pathname = productPath(target, locale);
        return NextResponse.redirect(request.nextUrl, 301);
      }
    }
  }

  const hasLocale = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );
  if (hasLocale) return;

  const locale = pickLocale(request);
  request.nextUrl.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|robots.txt|sitemap.xml|manifest.webmanifest|opengraph-image|assets|logos|.*\\..*).*)",
  ],
};
