import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { OG_SIZE, renderOg } from "@/lib/ogCard";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Solnow";

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : "es";
  const m = (await getDictionary(safeLocale)).metadata;

  return renderOg({
    title: `${m.ogTitlePre}${m.ogTitleEm}${m.ogTitlePost}`,
    em: m.ogTitleEm,
    description: m.description,
  });
}
