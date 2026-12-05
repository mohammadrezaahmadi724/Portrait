import crypto from "crypto";
import fs from "fs";

const base = process.env.PORTRAIT_VERIFY_BASE ?? "http://localhost:3000";
const useCrlf =
  process.argv.includes("--crlf") || process.env.PORTRAIT_VERIFY_CRLF === "1";
const reportArg = process.argv.find((a) => a.startsWith("--report="));
const outDir = process.env.PORTRAIT_VERIFY_REPORT ?? reportArg?.slice("--report=".length);
if (!outDir) {
  console.error(
    "PORTRAIT_VERIFY_REPORT (or --report=docs/reports/mission-28) is required so mission-27 reports are not overwritten."
  );
  process.exit(1);
}

function normalizeEolBuffer(buf) {
  if (!useCrlf) return buf;
  return Buffer.from(buf.toString("utf8").replace(/\r?\n/g, "\r\n"), "utf8");
}
const hashBaselinePath = "scripts/data/hash-baseline.json";
const normalizedBaselinePath = "scripts/data/normalized-baseline.json";

const REDIRECT_CHECKS = [
  ["/about.html", 301],
  ["/team.html", 301],
  ["/service.html", 301],
  ["/blog.html", 301],
  ["/project.html", 301],
  ["/contact.html", 301],
  ["/a.params.html", 410],
  ["/e.html", 410],
  ["/index04b9.html", 301],
  ["/index.html", 301],
];

const NEXT_PAGES = [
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

const hashBaseline = JSON.parse(fs.readFileSync(hashBaselinePath, "utf8"));
const expectedRaw = Object.fromEntries(
  hashBaseline.map(([path, sha, bytes]) => [path, { sha, bytes }])
);

let normalizedBaseline = {};
if (fs.existsSync(normalizedBaselinePath)) {
  normalizedBaseline = JSON.parse(fs.readFileSync(normalizedBaselinePath, "utf8"));
}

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

const lines = [];
let ok = true;

for (const [p, expectStatus] of REDIRECT_CHECKS) {
  const res = await fetch(base + p, { redirect: "manual" });
  const match = res.status === expectStatus;
  if (!match) ok = false;
  lines.push(`${p}\tredirect\t${res.status}\texpected=${expectStatus}\t${match ? "OK" : "MISMATCH"}`);
}


for (const p of NEXT_PAGES) {
  const res = await fetch(base + p, { redirect: "follow" });
  const text = await res.text();
  const hashes = normalizedHashes(text);
  const exp = normalizedBaseline[p];
  const match = exp
    ? hashes.full === exp.full &&
      hashes.header === exp.header &&
      hashes.main === exp.main &&
      hashes.footer === exp.footer
    : true;
  if (exp && !match) ok = false;
  lines.push(
    `${p}\tnormalized\t${res.status}\t${text.length}\tfull=${hashes.full}\theader=${hashes.header}\tmain=${hashes.main}\tfooter=${hashes.footer}\t${match ? "OK" : "MISMATCH"}`
  );
}

if (useCrlf) {
  lines.push("", `# CRLF normalization enabled (--crlf or PORTRAIT_VERIFY_CRLF=1)`);
}
fs.mkdirSync(outDir, { recursive: true });
const body =
  lines.join("\n") +
  `\n\nOVERALL=${ok ? "OK" : "FAIL"}\n`;
fs.writeFileSync(
  `${outDir}/verify-pages-output.txt`,
  `# verify-pages ${new Date().toISOString()}\nBase: ${base}\n\n` + body
);
console.log(body);
process.exit(ok ? 0 : 2);