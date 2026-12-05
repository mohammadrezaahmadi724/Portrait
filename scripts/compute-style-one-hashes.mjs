import crypto from "crypto";
import fs from "fs";
import path from "path";
import { renderSiteHeaderHtml } from "../components/site-header.js";
import { renderSiteFooterHtml } from "../components/site-footer.js";
import { getSiteContactSync } from "../lib/site-settings/sync-contact.mjs";

const HEADER_START = "<!-- header start -->";
const HEADER_END = "<!-- header end -->";
const FOOTER_START = "<!-- footer strt -->";
const FOOTER_END = "<!-- footer end -->";

function buildStyleOneHtmlBuffer(pageId, cwd = process.cwd()) {
  const fileName = pageId === "index" ? "index.html" : `${pageId}.html`;
  const filePath =
    pageId === "index"
      ? path.join(cwd, "public", "index.html")
      : fs.existsSync(path.join(cwd, "page-source", fileName))
        ? path.join(cwd, "page-source", fileName)
        : path.join(cwd, "public", fileName);
  const text = fs.readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);
  const headerStart = lines.findIndex((line) => line.includes(HEADER_START));
  const headerEnd = lines.findIndex((line) => line.includes(HEADER_END));
  const footerStart = lines.findIndex((line) => line.includes(FOOTER_START));
  const footerEnd = lines.findIndex((line) => line.includes(FOOTER_END));
  const footerWow = pageId === "index";
  const contact = getSiteContactSync();
  const headerLines = renderSiteHeaderHtml(pageId).split(/\r?\n/);
  const footerLines = renderSiteFooterHtml(pageId, footerWow, { contact }).split(/\r?\n/);
  const html = [
    ...lines.slice(0, headerStart),
    ...headerLines,
    ...lines.slice(headerEnd + 1, footerStart),
    ...footerLines,
    ...lines.slice(footerEnd + 1),
  ].join("\r\n");
  return Buffer.from(html, "utf8");
}

const pages = [
  ["index", "/"],
  ["about", "/about.html"],
  ["blog", "/blog.html"],
  ["blog-details", "/blog-details.html"],
  ["project", "/project.html"],
  ["service", "/service.html"],
  ["service-details", "/service-details.html"],
  ["team", "/team.html"],
];

for (const [pageId, path] of pages) {
  const buf = buildStyleOneHtmlBuffer(pageId);
  const sha = crypto.createHash("sha256").update(buf).digest("hex").toUpperCase();
  console.log(`${path}\t${buf.length}\t${sha}`);
}