/**
 * Static font pack coverage: every face file in registry exists under public/.
 * Browser glyph audit is optional (--browser warns only).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const { SITE_FONT_PACKS } = await import("../lib/site-font/registry.ts");

let missing = 0;
for (const pack of Object.values(SITE_FONT_PACKS)) {
  for (const face of pack.faces) {
    const rel = face.file.replace(/^\//, "");
    const abs = path.join(root, "public", rel);
    if (!fs.existsSync(abs)) {
      console.error(`missing font file: ${face.file} (${pack.key})`);
      missing += 1;
    }
  }
}

if (process.argv.includes("--browser")) {
  console.warn(
    "font-coverage: --browser glyph audit not automated; static file check only."
  );
}

if (missing > 0) {
  process.exit(1);
}
console.log(JSON.stringify({ ok: true, packs: Object.keys(SITE_FONT_PACKS).length }, null, 2));