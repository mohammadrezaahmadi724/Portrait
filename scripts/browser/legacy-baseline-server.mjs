/**
 * Serves legacy full HTML (header+main+footer) for visual baseline capture.
 * Uses buildStyleOneHtmlBuffer when available, else public/index.html + page-source.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");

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

async function loadBuilder() {
  try {
    const mod = await import("../../lib/build-style-one-html.js");
    return mod.buildStyleOneHtmlBuffer?.bind(mod);
  } catch {
    return null;
  }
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

export async function startLegacyBaselineServer(port = 4173) {
  const build = await loadBuilder();
  const server = http.createServer(async (req, res) => {
    const url = req.url?.split("?")[0] ?? "/";
    const pageId = ROUTES[url];
    if (pageId && build) {
      try {
        const buf = build(pageId, root);
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(buf);
        return;
      } catch {
        /* fall through */
      }
    }
    if (url === "/" || url === "/index.html") {
      serveFile(res, path.join(root, "public", "index.html"));
      return;
    }
  if (url.endsWith(".html")) {
      const name = path.basename(url);
      const ps = path.join(root, "page-source", name);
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