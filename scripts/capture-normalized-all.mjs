import crypto from "crypto";
import fs from "fs";

const PATHS = [
  "/contact.html",
  "/ai-chatbot.html",
  "/career.html",
  "/career-details.html",
  "/project-details.html",
];
const base = process.env.PORTRAIT_VERIFY_BASE ?? "http://localhost:3000";

const NEXT_R_RE = /self\.__next_r="[^"]*"/g;
const HMR_RE = /__nextHmrInitialVersion\s*=\s*[^;]+;?/g;
const NEXT_SCRIPT_RE = /<script[^>]*\bid="_R_[^"]*"[^>]*>[\s\S]*?<\/script>/gi;
const NEXT_LINK_RE = /<link[^>]*\bhref="\/_next\/static\/[^"]*"[^>]*>/gi;
const NEXT_SCRIPT_SRC_RE = /<script[^>]*\bsrc="\/_next\/static\/[^"]*"[^>]*><\/script>/gi;

function sha256(text) {
  return crypto.createHash("sha256").update(text).digest("hex").toUpperCase();
}

function normalizeHtml(html) {
  return html
    .replace(NEXT_R_RE, 'self.__next_r=""')
    .replace(HMR_RE, "")
    .replace(NEXT_SCRIPT_RE, "")
    .replace(NEXT_LINK_RE, "")
    .replace(NEXT_SCRIPT_SRC_RE, "");
}

function region(html, start, end) {
  const s = html.indexOf(start);
  const e = html.indexOf(end);
  if (s < 0 || e <= s) return "";
  return html.slice(s, e + end.length);
}

async function hashesFor(path) {
  const res = await fetch(base + path);
  const html = await res.text();
  const norm = normalizeHtml(html);
  const mainMatch = norm.match(/<main[^>]*>[\s\S]*?<\/main>/i);
  return {
    full: sha256(norm),
    header: sha256(region(norm, "<!-- header start -->", "<!-- header end -->")),
    footer: sha256(region(norm, "<!-- footer strt -->", "<!-- footer end -->")),
    main: sha256(mainMatch?.[0] ?? ""),
  };
}

const out = {};
for (const p of PATHS) {
  out[p] = await hashesFor(p);
}
const prev = fs.existsSync("scripts/data/normalized-baseline.json")
  ? JSON.parse(fs.readFileSync("scripts/data/normalized-baseline.json", "utf8"))
  : {};
fs.writeFileSync(
  "scripts/data/normalized-baseline.json",
  JSON.stringify({ ...prev, ...out }, null, 2)
);
console.log(JSON.stringify(out, null, 2));