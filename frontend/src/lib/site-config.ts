const fallbackSiteUrl = "http://localhost:3000";
const fallbackContactUrl = "https://github.com/camileile/ClipFlow/issues";

function publicUrl(value: string | undefined, fallback: string): URL {
  const parsed = new URL(value?.trim() || fallback);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Public Pulldown URLs must use HTTP or HTTPS.");
  }
  return parsed;
}

export const siteConfig = {
  name: "Pulldown",
  title: "Pulldown — Cola o link. Puxa o arquivo.",
  tagline: "Cola o link. Puxa o arquivo.",
  description:
    "Baixe vídeos públicos do YouTube, TikTok, Instagram e X em MP4 ou MP3. Sem conta, sem extensão.",
  siteUrl: publicUrl(process.env.NEXT_PUBLIC_SITE_URL, fallbackSiteUrl),
  contactUrl: publicUrl(
    process.env.NEXT_PUBLIC_CONTACT_URL,
    fallbackContactUrl,
  ).toString(),
  // The GitHub repository keeps its original name until it is renamed there.
  repositoryUrl: "https://github.com/camileile/ClipFlow",
} as const;
