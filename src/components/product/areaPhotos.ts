import type { Locale } from '@/i18n/config';
import type { ProductKey } from '@/content/products';

/**
 * Áreas que se enseñan con una foto real del equipo en lugar de un mockup.
 *
 * El kiosko es hardware a la vista del cliente: una pantalla inventada diría
 * menos que la foto del aparato junto a la puerta de una base. Su landing pone
 * la foto donde las demás ponen el mockup, con el mismo marco.
 *
 * Vive fuera de `mocks.tsx` por lo mismo que `secondaryMocks.ts`: la landing y
 * el índice, que son servidor, la consultan para elegir qué pintar. `mocks.tsx`
 * teclea su mapa contra el resto de áreas, así que un área tiene foto o mockup,
 * nunca ninguno de los dos.
 */
export interface AreaPhoto {
  src: string;
  /** Dimensiones reales del fichero en `public/`. */
  w: number;
  h: number;
  alt: Record<Locale, string>;
}

export const AREA_PHOTOS = {
  kiosko: {
    src: '/assets/kiosko-base.jpg',
    w: 1344,
    h: 768,
    alt: {
      es: 'Un kiosco de autoservicio junto a la puerta de una base de alquiler de motos de agua',
      en: 'A self-service kiosk next to the door of a jet-ski rental base',
    },
  },
} as const satisfies Partial<Record<ProductKey, AreaPhoto>>;

export type PhotoKey = keyof typeof AREA_PHOTOS;

export function hasAreaPhoto(areaKey: ProductKey): areaKey is PhotoKey {
  return Object.hasOwn(AREA_PHOTOS, areaKey);
}
