import fs from "fs";
import path from "path";
import { renderSiteHeaderHtml } from "../components/site-header.js";
import { renderSiteFooterHtml } from "../components/site-footer.js";
import { getSiteContactSync } from "./site-settings/sync-contact";

const HEADER_START = "<!-- header start -->";
const HEADER_END = "<!-- header end -->";
const FOOTER_START = "<!-- footer strt -->";
const FOOTER_END = "<!-- footer end -->";

type StyleOnePageId =
  | "index"
  | "about"
  | "team"
  | "service"
  | "service-details"
  | "blog"
  | "blog-details"
  | "project";

function resolveSourcePath(pageId: StyleOnePageId, cwd: string): string {
  if (pageId === "index") {
    return path.join(cwd, "public", "index.html");
  }
  const fileName = `${pageId}.html`;
  const pageSourcePath = path.join(cwd, "page-source", fileName);
  if (fs.existsSync(pageSourcePath)) {
    return pageSourcePath;
  }
  return path.join(cwd, "public", fileName);
}

export function buildStyleOneHtmlBuffer(
  pageId: StyleOnePageId,
  cwd: string = process.cwd()
): Buffer {
  const fileName = pageId === "index" ? "index.html" : `${pageId}.html`;
  const filePath = resolveSourcePath(pageId, cwd);
  const text = fs.readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);

  for (const marker of [HEADER_START, HEADER_END, FOOTER_START, FOOTER_END]) {
    const hits = lines.filter((line) => line.includes(marker));
    if (hits.length !== 1) {
      throw new Error(
        `Expected exactly one "${marker}" in ${fileName}, found ${hits.length}`
      );
    }
  }

  const headerStart = lines.findIndex((line) => line.includes(HEADER_START));
  const headerEnd = lines.findIndex((line) => line.includes(HEADER_END));
  const footerStart = lines.findIndex((line) => line.includes(FOOTER_START));
  const footerEnd = lines.findIndex((line) => line.includes(FOOTER_END));

  const footerWow = pageId === "index";
  const headerLines = renderSiteHeaderHtml(pageId).split(/\r?\n/);
  const contact = getSiteContactSync();
  const footerLines = renderSiteFooterHtml(pageId, footerWow, { contact })
    .split(/\r?\n/);

  const html = [
    ...lines.slice(0, headerStart),
    ...headerLines,
    ...lines.slice(headerEnd + 1, footerStart),
    ...footerLines,
    ...lines.slice(footerEnd + 1),
  ].join("\r\n");

  return Buffer.from(html, "utf8");
}

export function buildStyleOneHtml(
  pageId: StyleOnePageId,
  cwd: string = process.cwd()
): string {
  return buildStyleOneHtmlBuffer(pageId, cwd).toString("utf8");
}