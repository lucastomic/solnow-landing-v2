import type { GuideContent } from '@/content/guides';
import { OG_SIZE, renderOg } from '@/lib/ogCard';

/** Shared Open Graph image renderer for resource-guide pages. */
export const guideOgSize = OG_SIZE;
export const guideOgContentType = 'image/png';

export function renderGuideOg(content: GuideContent) {
  return renderOgCard({
    title: content.meta.ogTitle || content.hero.h1,
    eyebrow: content.hero.eyebrow,
  });
}

/**
 * La tarjeta en crudo, para las páginas que no son guías (la landing de
 * campaña) y por tanto no tienen un `GuideContent` del que sacar los textos.
 */
export function renderOgCard({ title, eyebrow }: { title: string; eyebrow?: string }) {
  return renderOg({ title, eyebrow });
}
