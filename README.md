This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## SEO: fechas del sitemap (`lastmod`)

`src/app/sitemap.ts` no calcula fechas: lee `src/content/seo/lastmod.json`, un
fichero versionado con la fecha del último cambio real del contenido de cada
URL. Así dos builds del mismo commit dan el mismo XML y el build no necesita el
historial de git (en el hosting el clon puede ser superficial).

El fichero lo genera `scripts/seo/lastmod.mjs` a partir de `git log`, página a
página: recorre los commits (sin merges) que tocan la fuente de cada página y
se queda con la fecha del más reciente en el que cambió *su* trozo de
contenido —`guides.<key>`, `product.areas.<key>`, `pricing`, `metadata` +
`home` + `faq` para la home… del diccionario de su idioma, o el resultado de
`build()` para las páginas programáticas de `src/content/seo/`—. El detalle de
qué cuenta para cada tipo de página está en la cabecera del script.

```bash
# Regenerar (después de commitear el contenido; necesita el historial completo)
npm run seo:lastmod
git add src/content/seo/lastmod.json && git commit -m "SEO: fechas del sitemap"

# Comprobar que el fichero está al día (sale con código 1 si no; no escribe)
npm run seo:lastmod:check
```

- Solo cuenta lo commiteado: primero el commit del contenido, luego el script.
- Si la rama se fusiona con *squash*, los commits cambian de fecha: hay que
  regenerar en la rama principal.
- Una URL que no esté en el fichero sale con la fecha fija `fallback`, nunca
  con la fecha del build. Si se añade un tipo de página nuevo al sitemap, hay
  que añadirlo también al script.
- El script cachea instantáneas del historial en `.cache/seo-lastmod/`
  (ignorada por git); se puede borrar sin problema.

## SEO: `public/llms.txt`

`public/llms.txt` (formato [llms.txt](https://llmstxt.org)) se genera con
`scripts/seo/llms.mjs` a partir de los mismos registros que el sitemap
(`PRODUCTS`, `GUIDES`, `PAGINAS`, precios, índice de guías). Cada enlace lleva
la URL canónica en inglés si la página existe en inglés, y si no la española;
el título y la descripción salen del H1 y del `meta.description` de la página.
El resumen y los párrafos de texto están escritos a mano en el propio script.

```bash
npm run seo:llms          # regenerar
npm run seo:llms:check    # comprobar (sale con código 1 si está desactualizado)
```

Hay que regenerarlo al publicar, renombrar o retitular una página.
