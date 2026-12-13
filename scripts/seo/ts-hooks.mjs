// Hooks de resolución para importar los registros de `src/` desde los scripts
// de Node (`--experimental-strip-types`) sin pasar por Next.
//
// Resuelven lo que el bundler resuelve solo y Node no:
//   - el alias `@/` → `src/`
//   - las rutas sin extensión (`./e` → `./e.ts`)
//
// Si quien importa vive en una instantánea del historial
// (`.cache/seo-lastmod/<sha>/src/…`, ver `lastmod.mjs`), `@/` apunta
// al `src/` de esa instantánea y no al del árbol de trabajo: así cada versión
// antigua de una página se calcula con el código de su propio commit.

import { existsSync, statSync } from 'node:fs';
import { dirname, resolve as resolvePath } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolvePath(dirname(fileURLToPath(import.meta.url)), '../..');
const SNAPSHOT_MARK = '/.cache/seo-lastmod/';

function srcRootFor(parentURL) {
  if (parentURL?.startsWith('file:')) {
    const p = fileURLToPath(parentURL);
    const i = p.indexOf(SNAPSHOT_MARK);
    if (i >= 0) {
      const sha = p.slice(i + SNAPSHOT_MARK.length).split('/')[0];
      return `${p.slice(0, i + SNAPSHOT_MARK.length)}${sha}/src`;
    }
  }
  return resolvePath(ROOT, 'src');
}

function withExtension(base) {
  for (const candidate of [base, `${base}.ts`, `${base}/index.ts`]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

export async function resolve(specifier, context, next) {
  let target = null;
  if (specifier.startsWith('@/')) {
    target = withExtension(resolvePath(srcRootFor(context.parentURL), specifier.slice(2)));
  } else if (
    (specifier.startsWith('./') || specifier.startsWith('../')) &&
    context.parentURL?.startsWith('file:') &&
    !/\.(m?js|ts|json)$/.test(specifier)
  ) {
    target = withExtension(resolvePath(dirname(fileURLToPath(context.parentURL)), specifier));
  }
  return next(target ? pathToFileURL(target).href : specifier, context);
}
