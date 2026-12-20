// Shared by the service worker, the popup, the options page and the
// offscreen document. Plain ES module: the extension has no build step.

export const DEFAULT_SETTINGS = Object.freeze({
  apiUrl: "https://pulldown-api.vercel.app",
  siteUrl: "https://pulldown-wine.vercel.app",
});

/** Hosts the Pulldown API accepts (mirrors backend/app/services/platforms.py). */
const PLATFORM_HOSTS = {
  youtube: ["youtube.com", "youtu.be", "youtube-nocookie.com"],
  tiktok: ["tiktok.com"],
  instagram: ["instagram.com"],
  twitter: ["twitter.com", "x.com"],
};

export const PLATFORM_LABELS = {
  youtube: "YouTube",
  tiktok: "TikTok",
  instagram: "Instagram",
  twitter: "X",
};

export function detectPlatform(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  for (const [platform, hosts] of Object.entries(PLATFORM_HOSTS)) {
    if (hosts.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))) {
      return platform;
    }
  }
  return null;
}

export async function getSettings() {
  const stored = await chrome.storage.sync.get(["apiUrl", "siteUrl"]);
  return {
    apiUrl: normalizeBaseUrl(stored.apiUrl) ?? DEFAULT_SETTINGS.apiUrl,
    siteUrl: normalizeBaseUrl(stored.siteUrl) ?? DEFAULT_SETTINGS.siteUrl,
  };
}

export function normalizeBaseUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export const STAGE_LABELS = {
  Preparing: "Preparando",
  "Downloading media": "Baixando",
  "Downloading video": "Baixando vídeo",
  "Downloading audio": "Baixando áudio",
  "Finalizing download": "Finalizando",
  "Merging video and audio": "Juntando vídeo e áudio",
  "Converting to MP3": "Convertendo para MP3",
  Transferring: "Recebendo o arquivo",
};

const BYTE_UNITS = ["B", "KB", "MB", "GB"];

export function formatBytes(bytes) {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) return null;
  if (bytes === 0) return "0 B";
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), BYTE_UNITS.length - 1);
  const value = bytes / 1024 ** index;
  return `${value.toFixed(index === 0 || value >= 10 ? 0 : 1)} ${BYTE_UNITS[index]}`;
}

export function formatEta(seconds) {
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0) return null;
  const whole = Math.floor(seconds);
  if (whole < 60) return `${whole} s`;
  return `${Math.floor(whole / 60)} min ${String(whole % 60).padStart(2, "0")} s`;
}

export function formatDuration(seconds) {
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0) return null;
  const whole = Math.round(seconds);
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = String(whole % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** Keeps a server-suggested file name safe for chrome.downloads. */
export function safeFilename(value, fallback) {
  const leaf = String(value ?? "").split(/[\\/]/).pop() ?? "";
  const cleaned = leaf
    .replace(/[\u0000-\u001f\u007f<>:"|?*~]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^[.\s]+|[.\s]+$/g, "")
    .slice(0, 180);
  return cleaned || fallback;
}

/** Message types exchanged between the extension's contexts. */
export const MSG = Object.freeze({
  START: "pulldown:start",
  CANCEL: "pulldown:cancel",
  RUN: "pulldown:offscreen-run",
  ABORT: "pulldown:offscreen-abort",
  REVOKE: "pulldown:offscreen-revoke",
  PROGRESS: "pulldown:progress",
  FILE: "pulldown:file",
  ERROR: "pulldown:error",
});
