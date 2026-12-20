import { readFileSync } from "node:fs";
import { join } from "node:path";

import { siteConfig } from "@/lib/site-config";

export interface ExtensionDownload {
  /** Same-site zip built by scripts/pack-extension.mjs, or null when absent. */
  zipUrl: string | null;
  version: string | null;
  bytes: number | null;
  /** Always available: the extension's folder on GitHub. */
  sourceUrl: string;
}

/** Read at build time; the extension page is static. */
export function getExtensionDownload(): ExtensionDownload {
  const sourceUrl = `${siteConfig.repositoryUrl}/tree/main/extension`;
  try {
    const meta = JSON.parse(
      readFileSync(join(process.cwd(), "public", "downloads", "pulldown-extension.json"), "utf8"),
    ) as { version?: unknown; bytes?: unknown };
    return {
      zipUrl: "/downloads/pulldown-extension.zip",
      version: typeof meta.version === "string" ? meta.version : null,
      bytes: typeof meta.bytes === "number" ? meta.bytes : null,
      sourceUrl,
    };
  } catch {
    return { zipUrl: null, version: null, bytes: null, sourceUrl };
  }
}
