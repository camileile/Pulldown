// Packs ../extension into public/downloads/pulldown-extension.zip so the site
// can offer the browser extension while it is not in the Chrome Web Store.
// Runs before `next dev` and `next build` (see package.json). The zip unpacks
// into a "pulldown-extension/" folder, ready for "Load unpacked".
//
// If the extension folder is not available (e.g. a deploy that only checks out
// frontend/), it writes nothing and the page falls back to the GitHub link.

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { zipSync } from "fflate";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "..", "..", "extension");
const outDir = join(here, "..", "public", "downloads");
const zipPath = join(outDir, "pulldown-extension.zip");
const metaPath = join(outDir, "pulldown-extension.json");

// Fixed timestamp: the same extension files always produce the same zip.
const MTIME = new Date("2026-01-01T00:00:00Z");
const SKIP = new Set(["README.md"]);

function collect(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".")) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files.push(...collect(path));
    else if (!SKIP.has(name)) files.push(path);
  }
  return files.sort();
}

if (!existsSync(join(source, "manifest.json"))) {
  console.warn("[pack-extension] ../extension not found; skipping the extension download.");
  process.exit(0);
}

const manifest = JSON.parse(readFileSync(join(source, "manifest.json"), "utf8"));
const entries = {};
for (const file of collect(source)) {
  const name = `pulldown-extension/${relative(source, file).split(sep).join("/")}`;
  entries[name] = [readFileSync(file), { mtime: MTIME }];
}

const zip = zipSync(entries, { level: 9 });
mkdirSync(outDir, { recursive: true });
writeFileSync(zipPath, zip);
writeFileSync(
  metaPath,
  `${JSON.stringify({ version: manifest.version, bytes: zip.length, files: Object.keys(entries).length }, null, 2)}\n`,
);
console.log(
  `[pack-extension] pulldown-extension.zip v${manifest.version}: ${Object.keys(entries).length} files, ${zip.length} bytes`,
);
