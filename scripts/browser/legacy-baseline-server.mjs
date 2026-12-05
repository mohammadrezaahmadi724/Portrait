/**
 * Serves legacy full HTML (header+main+footer) for visual baseline capture.
 * Uses buildStyleOneHtmlBuffer when available, else public/index.html + page-source.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PAGE_SOURCE_ROOT = path.join(root, "docs/reports/mission-30/archive/page-source");
const ARCHIVE_INDEX = path.join(root, "docs/reports/mission-30/archive/index.html");

const ROUTES = {
  "/": "index",
  "/about.html": "about",
  "/team.html": "team",
  "/service.html": "service",
  "/service-details.html": "service-details",
  "/blog.html": "blog",
  "/blog-details.html": "blog-details",
  "/project.html": "project",
  "/ai-marketing.html": "ai-marketing",
  "/contact.html": "contact",
  "/privacy-policy.html": "privacy-policy",
  "/terms-conditions.html": "terms-conditions",
  "/ai-chatbot.html": "ai-chatbot",
  "/career.html": "career",
  "/career-details.html": "career-details",
};

const PAGE_SOURCE_ONLY = new Set([
  "ai-marketing",
  "privacy-policy",
  "terms-conditions",
  "ai-chatbot",
  "career",
  "career-details",
  "contact",
]);

async function buildPageSourceFull(pageId, htmlName) {
  const { renderSiteHeaderHtml } = await import("../../components/site-header.js");
  const { renderSiteFooterHtml } = await import("../../components/site-footer.js");
  const { getSiteContactSync } = await import("../../lib/site-settings/sync-contact.mjs");
  const filePath = path.join(PAGE_SOURCE_ROOT, htmlName);
  if (!fs.existsSync(filePath)) {
    if (htmlName === "contact.html") {
      const arch = path.join(root, "docs/reports/mission-26/archive/contact.html");
      if (fs.existsSync(arch)) return buildFromFile(pageId, arch, renderSiteHeaderHtml, renderSiteFooterHtml, getSiteContactSync);
    }
    return null;
  }
  return buildFromFile(pageId, filePath, renderSiteHeaderHtml, renderSiteFooterHtml, getSiteContactSync);
}

function buildFromFile(pageId, filePath, renderSiteHeaderHtml, renderSiteFooterHtml, getSiteContactSync) {
  const text = fs.readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);
  const headerEnd = lines.findIndex((l) => l.includes("<!-- header end -->"));
  const footerStart = lines.findIndex((l) => l.includes("<!-- footer strt -->"));
  if (headerEnd < 0 || footerStart < 0) return null;
  const headerId = PAGE_SOURCE_ONLY.has(pageId) ? "index" : pageId;
  const header = renderSiteHeaderHtml(headerId, { loginHref: "/login" });
  const footer = renderSiteFooterHtml("team", false, { contact: getSiteContactSync() });
  const main = lines.slice(headerEnd + 1, footerStart).join("\n");
  const head = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/css/bootstrap.min.css"><link rel="stylesheet" href="/assets/css/main.css"><link rel="stylesheet" href="/assets/css/portrait-pages-rtl.css"></head><body class="ai-agency inner-page"><div class="body_wrap o-clip">`;
  return Buffer.from(`${head}${header}${main}${footer}</div></body></html>`, "utf8");
}

async function loadBuilder() {
  return null;
}

function serveFile(res, filePath, contentType = "text/html; charset=utf-8") {
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end("not found");
    return;
  }
  res.writeHead(200, { "Content-Type": contentType });
  res.end(fs.readFileSync(filePath));
}

function serveAssets(res, url) {
  const rel = url.replace(/^\//, "");
  const filePath = path.join(root, "public", rel);
  if (!filePath.startsWith(path.join(root, "public"))) {
    res.writeHead(403);
    res.end();
    return true;
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return false;
  const ext = path.extname(filePath).toLowerCase();
  const types = {
    ".css": "text/css",
    ".js": "application/javascript",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
  };
  res.writeHead(200, { "Content-Type": types[ext] ?? "application/octet-stream" });
  res.end(fs.readFileSync(filePath));
  return true;
}

export async function startLegacyBaselineServer(port = 4173) {
  const build = await loadBuilder();
  const server = http.createServer(async (req, res) => {
    const url = req.url?.split("?")[0] ?? "/";
    if (url.startsWith("/assets/") || url.startsWith("/site-font")) {
      if (serveAssets(res, url)) return;
    }
    const pageId = ROUTES[url];
    if (pageId && build && !PAGE_SOURCE_ONLY.has(pageId)) {
      try {
        const buf = build(pageId, root);
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(buf);
        return;
      } catch {
        /* fall through */
      }
    }
    if (pageId && PAGE_SOURCE_ONLY.has(pageId)) {
      const htmlName = `${pageId.replace(/-/g, "-")}.html`;
      const buf = await buildPageSourceFull(pageId, htmlName === "contact.html" ? "contact.html" : htmlName);
      if (buf) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(buf);
        return;
      }
    }
    if (url === "/" || url === "/index.html") {
      if (fs.existsSync(ARCHIVE_INDEX)) {
        serveFile(res, ARCHIVE_INDEX);
        return;
      }
      return;
    }
  if (url.endsWith(".html")) {
      const name = path.basename(url);
      const ps = path.join(PAGE_SOURCE_ROOT, name);
      if (fs.existsSync(ps)) {
        serveFile(res, ps);
        return;
      }
    }
    res.writeHead(404);
    res.end("not found");
  });
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
  return server;
}

if (process.argv[1]?.endsWith("legacy-baseline-server.mjs")) {
  const port = Number(process.env.PORT) || 4173;
  startLegacyBaselineServer(port).then(() => {
    console.log(`legacy baseline http://127.0.0.1:${port}/`);
  });
}