/**
 * مقایسه ترتیب <section class=...> بین HTML خام و خروجی Next.
 * usage: node scripts/section-structure.mjs page-source/ai-chatbot.html http://localhost:3000/ai-chatbot.html
 */
import fs from "fs";

const [rawPath, liveUrl] = process.argv.slice(2);
if (!rawPath || !liveUrl) {
  console.error("usage: node scripts/section-structure.mjs <raw-html-file> <live-url>");
  process.exit(1);
}

function sectionClasses(html) {
  const re = /<section\s+class="([^"]+)"/gi;
  const out = [];
  let m;
  while ((m = re.exec(html))) {
    out.push(m[1].trim().split(/\s+/)[0]);
  }
  return out;
}

const raw = fs.readFileSync(rawPath, "utf8");
const res = await fetch(liveUrl);
const live = await res.text();
const a = sectionClasses(raw);
const b = sectionClasses(live);
const ok = a.length === b.length && a.every((v, i) => v === b[i]);
console.log(JSON.stringify({ raw: a, live: b, match: ok }, null, 2));
process.exit(ok ? 0 : 2);