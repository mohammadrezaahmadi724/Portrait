import crypto from "crypto";
import fs from "node:fs";

const base = process.env.PORTRAIT_VERIFY_BASE ?? "http://localhost:3000";

const REDIRECTS = [
  ["/about.html", "/about"],
  ["/team.html", "/team"],
  ["/service.html", "/service"],
  ["/service-details.html", "/service/details"],
  ["/blog.html", "/blog"],
  ["/blog-details.html", "/blog"],
  ["/project.html", "/project"],
  ["/ai-marketing.html", "/ai-marketing"],
  ["/privacy-policy.html", "/privacy-policy"],
  ["/terms-conditions.html", "/terms-conditions"],
  ["/contact.html", "/contact"],
  ["/ai-chatbot.html", "/ai-chatbot"],
  ["/career.html", "/career"],
  ["/index.html", "/"],
  ["/index04b9.html", "/"],
];

const PAGES = [
  "/",
  "/about",
  "/team",
  "/service",
  "/service/details",
  "/blog",
  "/blog/details",
  "/project",
  "/ai-marketing",
  "/privacy-policy",
  "/terms-conditions",
  "/contact",
  "/ai-chatbot",
  "/career",
  "/login",
];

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
  if (s < 0 || e < 0 || e <= s) return "";
  return html.slice(s, e + end.length);
}

function normalizedHashes(html) {
  const norm = normalizeHtml(html);
  const header = region(norm, "<!-- header start -->", "<!-- header end -->");
  const footer = region(norm, "<!-- footer strt -->", "<!-- footer end -->");
  const mainMatch = norm.match(/<main[^>]*>[\s\S]*?<\/main>/i);
  const main = mainMatch?.[0] ?? "";
  return {
    full: sha256(norm),
    header: sha256(header),
    main: sha256(main),
    footer: sha256(footer),
  };
}

const rawBaseline = [];
const normBaseline = {};

for (const p of PAGES) {
  const res = await fetch(base + p, { redirect: "follow" });
  const text = await res.text();
  const buf = Buffer.from(text, "utf8");
  rawBaseline.push([p, sha256(buf), buf.length]);
  normBaseline[p] = normalizedHashes(text);
}

fs.writeFileSync("scripts/data/hash-baseline.json", JSON.stringify(rawBaseline, null, 2));
fs.writeFileSync("scripts/data/normalized-baseline.json", JSON.stringify(normBaseline, null, 2));

const redirectLog = [];
for (const [from, to] of REDIRECTS) {
  const res = await fetch(base + from, { redirect: "manual" });
  const loc = res.headers.get("location") ?? "";
  redirectLog.push({ from, status: res.status, location: loc, ok: res.status === 301 && loc.includes(to) });
}

console.log(JSON.stringify({ pages: PAGES.length, redirects: redirectLog }, null, 2));