/**
 * Prepara los rasters de `public/` que el navegador se descarga tal cual:
 * los que se sirven con `<Image unoptimized>` y los iconos que declara el
 * `<head>`. Ninguno pasa por el optimizador de imágenes de Next.
 *
 * El carrusel de clientes usa `<Image unoptimized>`, así que el navegador se
 * descarga el fichero original tal cual: eran ~1,5 MB de PNG para pintarlos a
 * 64 px de alto. Se preprocesan aquí, en build-time, en lugar de gastar cuota
 * de optimización de Vercel en cada variante.
 *
 * Idempotente: todas las fuentes son PNG/JPG, así que el `.webp` de salida
 * nunca pisa su propio origen. Los dos logos que ya venían en WebP quedan
 * fuera a propósito — reencodificarlos sobre sí mismos degradaría la imagen un
 * poco más en cada pasada, y con 30 KB no compensa.
 *
 * Los iconos van aparte, al final: no son un carrusel sino favicon, apple-icon
 * y los dos tamaños del manifest, y se generan a medida en vez de reutilizar un
 * original enorme (ver `ICONS`).
 *
 *   node scripts/optimize-images.mjs
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PUBLIC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');

/**
 * `maxHeight` es 3× la altura de render, el techo razonable de densidad de
 * pantalla. Nunca se amplía: `withoutEnlargement` deja intactos los que ya son
 * más pequeños (marina-jets, ibizarentaboat).
 */
const TARGETS = [
  // Carrusel de clientes: 64 px de alto, ancho máximo 240 px.
  { from: 'logos/marina-jets.png', maxHeight: 192 },
  { from: 'logos/jetskilloret.png', maxHeight: 192 },
  { from: 'logos/ibizarentaboat.png', maxHeight: 192 },
  { from: 'logos/morairaboatsadventures.png', maxHeight: 192 },
  { from: 'logos/primeyachtmallorca.png', maxHeight: 192 },
  { from: 'logos/rentboatinalicante.png', maxHeight: 192 },
  { from: 'logos/trulovesailing.png', maxHeight: 192 },
  // Estos dos solo existen en WebP: no hay PNG del que partir. Quedaron fuera
  // de la lista cuando se escribió el script —reencodificar WebP sobre sí mismo
  // degrada— y por eso seguían sirviéndose a tamaño completo: 1576×432 y
  // 671×320 para pintarse a 44 px de alto. Aquí el reencodeo no es gratuito
  // pero sí puntual: el guard de abajo salta el fichero en cuanto ya cumple el
  // alto, así que una segunda pasada no vuelve a tocarlo.
  { from: 'logos/elysium.webp', maxHeight: 192 },
  { from: 'logos/cocoon.webp', maxHeight: 192 },
  // Sello de Lanzadera: 28 px de alto.
  { from: 'logos/lanzadera.png', maxHeight: 96 },
  // Wordmark blanco: 104×26 en el footer y una fracción de `em` en los mocks.
  { from: 'assets/solnow-wordmark-white.png', maxHeight: 168 },
  // Caso de éxito de Banana Summer: el logo del cliente en el hero (56 px de
  // alto) y la foto en acuarela dentro del cuerpo. Ninguna pasa por
  // `next/image` optimizado, así que se preprocesan como el resto.
  { from: 'casos/marinajets-logo.png', maxHeight: 168 },
  // Las acuarelas conservan su alto nativo (425 px): son el máximo que hay y
  // recortarlas se comería el difuminado de los bordes, que es el efecto.
  { from: 'casos/marinajets-acuarela.png', maxHeight: 850 },
  { from: 'casos/marinajets-banana.png', maxHeight: 850 },
  // Las dos verticales sí se bajan: a tamaño nativo ocupaban 677 px de alto en
  // mitad de una columna de 760, y la foto se comía la sección.
  { from: 'casos/marinajets-flota.png', maxHeight: 560 },
  { from: 'casos/marinajets-parasailing.jpg', maxHeight: 560 },
  // Caso de Moraira Boats: casi cuadrada, va a un lado del texto como las
  // verticales de Marina Jets y se baja al mismo alto.
  { from: 'casos/moraira-cueva.jpg', maxHeight: 560 },
];

const toWebp = (path) => path.replace(/\.(png|jpe?g|webp)$/i, '.webp');

let before = 0;
let after = 0;

for (const { from, maxHeight } of TARGETS) {
  const source = join(PUBLIC_DIR, from);
  const input = await readFile(source);

  // Cuando la fuente ya es WebP, la salida pisa su propio origen. Saltar el que
  // ya cumple el alto es lo que mantiene el script idempotente en ese caso.
  if (toWebp(from) === from) {
    const { height } = await sharp(input).metadata();
    if (height <= maxHeight) {
      console.log(`${from.padEnd(42)} sin cambios (ya está a ${height} px de alto)`);
      before += input.byteLength;
      after += input.byteLength;
      continue;
    }
  }

  const output = await sharp(input)
    .resize({ height: maxHeight, fit: 'inside', withoutEnlargement: true })
    // Los logos son planos y con transparencia; `effort: 6` aprieta bastante
    // más sin coste perceptible porque esto corre una vez, no por petición.
    .webp({ quality: 82, effort: 6 })
    .toBuffer();

  // Un PNG ya diminuto y bien cuantizado puede salir más grande en WebP.
  if (output.byteLength >= input.byteLength) {
    console.log(`${from.padEnd(42)} sin cambios (WebP no mejora el original)`);
    before += input.byteLength;
    after += input.byteLength;
    continue;
  }

  const destination = join(PUBLIC_DIR, toWebp(from));
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, output);

  const { width, height } = await sharp(output).metadata();
  before += input.byteLength;
  after += output.byteLength;

  const delta = ((1 - output.byteLength / input.byteLength) * 100).toFixed(0);
  console.log(
    `${toWebp(from).padEnd(42)} ${width}x${height}`.padEnd(58) +
      `${(input.byteLength / 1024).toFixed(0)} KB → ${(output.byteLength / 1024).toFixed(0)} KB  (-${delta}%)`
  );
}

console.log(
  `\nTotal: ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB ` +
    `(-${((1 - after / before) * 100).toFixed(0)}%)`
);

/**
 * Iconos declarados en el `<head>` y en el manifest.
 *
 * Salen del símbolo W1 (manual de marca v0.3), en `public/brand/`. El favicon
 * usa la versión reducida, con menos piezas, que es la que aguanta por debajo
 * de 32 px; va sobre transparente. El apple-icon y los del manifest van sobre
 * blanco con margen: iOS y Android recortan y redondean el cuadrado, y el
 * símbolo a color solo vale sobre blanco o navy (manual, 3.3.4).
 *
 * PROVISIONAL: el favicon de 16 px sigue siendo una reducción del vector, sin
 * el ajuste píxel a píxel que pide el manual (3.4). Cambiar aquí el origen
 * cuando llegue el paquete final de ficheros.
 */
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };
const ICONS = [
  { from: 'brand/solnow-w1-simbolo-pequeno.svg', to: 'icon-32.png', size: 32, pad: 0, background: CLEAR },
  { from: 'brand/solnow-w1-simbolo.svg', to: 'apple-icon.png', size: 180, pad: 0.16, background: WHITE },
  { from: 'brand/solnow-w1-simbolo.svg', to: 'icons/icon-192.png', size: 192, pad: 0.16, background: WHITE },
  { from: 'brand/solnow-w1-simbolo.svg', to: 'icons/icon-512.png', size: 512, pad: 0.16, background: WHITE },
];

console.log('\nIconos:');

for (const { from, to, size, pad, background } of ICONS) {
  const input = await readFile(join(PUBLIC_DIR, from));
  const inner = Math.round(size * (1 - pad * 2));
  const margin = Math.round((size - inner) / 2);

  // `density` alto: sharp rasteriza el SVG a su tamaño nominal antes de
  // escalar, y a 72 ppp los bordes del símbolo salían dentados.
  const output = await sharp(input, { density: 600 })
    .resize({ width: inner, height: inner, fit: 'contain', background })
    .extend({ top: margin, bottom: size - inner - margin, left: margin, right: size - inner - margin, background })
    .png({ compressionLevel: 9 })
    .toBuffer();

  const destination = join(PUBLIC_DIR, to);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, output);

  console.log(
    `${to.padEnd(42)} ${size}x${size}`.padEnd(58) +
      `${(input.byteLength / 1024).toFixed(0)} KB → ${(output.byteLength / 1024).toFixed(1)} KB`
  );
}

/**
 * `/favicon.ico`: lo piden los navegadores y los buscadores aunque el `<head>`
 * declare otro icono, y sin él la ruta daba 404. Es el mismo `icon-32.png`,
 * tal cual, metido en un contenedor ICO (un ICO puede llevar un PNG dentro),
 * así que el icono que se ve no cambia. Va en `src/app/` porque es la
 * convención de Next para el favicon (solo en la raíz de `app/`).
 */
const png32 = await readFile(join(PUBLIC_DIR, 'icon-32.png'));
const icoHeader = Buffer.alloc(6 + 16);
icoHeader.writeUInt16LE(0, 0); // reservado
icoHeader.writeUInt16LE(1, 2); // tipo: icono
icoHeader.writeUInt16LE(1, 4); // una imagen
icoHeader.writeUInt8(32, 6); // ancho
icoHeader.writeUInt8(32, 7); // alto
icoHeader.writeUInt8(0, 8); // sin paleta
icoHeader.writeUInt8(0, 9); // reservado
icoHeader.writeUInt16LE(1, 10); // planos
icoHeader.writeUInt16LE(32, 12); // bits por píxel
icoHeader.writeUInt32LE(png32.byteLength, 14); // tamaño de la imagen
icoHeader.writeUInt32LE(6 + 16, 18); // desplazamiento de la imagen
const favicon = join(PUBLIC_DIR, '..', 'src', 'app', 'favicon.ico');
await writeFile(favicon, Buffer.concat([icoHeader, png32]));
console.log(`${'src/app/favicon.ico'.padEnd(42)} 32x32 (icon-32.png)`);
