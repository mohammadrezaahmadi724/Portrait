import crypto from "crypto";
import fs from "fs";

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
  const res = await fetch("http://localhost:3000" + path);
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

const path = "/contact.html";
const a = await hashesFor(path);
await new Promise((r) => setTimeout(r, 250));
const b = await hashesFor(path);
const fileOut = { [path]: a };
fs.writeFileSync("scripts/data/normalized-baseline.json", JSON.stringify(fileOut, null, 2));
console.log(JSON.stringify({ ...fileOut, stable: a.full === b.full }, null, 2));