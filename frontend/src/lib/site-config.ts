const fallbackSiteUrl = "http://localhost:3000";
const fallbackContactUrl = "https://github.com/camileile/Pulldown/issues";

function publicUrl(value: string | undefined, fallback: string): URL {
  const parsed = new URL(value?.trim() || fallback);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Public Pulldown URLs must use HTTP or HTTPS.");
  }
  return parsed;
}

function optionalText(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function optionalUrl(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? publicUrl(trimmed, trimmed).toString() : null;
}

/**
 * Donations. The section only renders when a Pix key or a donation link is
 * configured, so forks and local runs show nothing by default.
 */
const support = {
  pixKey: optionalText(process.env.NEXT_PUBLIC_PIX_KEY),
  pixName: optionalText(process.env.NEXT_PUBLIC_PIX_NAME) ?? "Pulldown",
  pixCity: optionalText(process.env.NEXT_PUBLIC_PIX_CITY) ?? "Brasil",
  donateUrl: optionalUrl(process.env.NEXT_PUBLIC_DONATE_URL),
  donateLabel: optionalText(process.env.NEXT_PUBLIC_DONATE_LABEL) ?? "Buy me a coffee",
};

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
  repositoryUrl: "https://github.com/camileile/Pulldown",
  support: {
    ...support,
    enabled: support.pixKey !== null || support.donateUrl !== null,
  },
} as const;
