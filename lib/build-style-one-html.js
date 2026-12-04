import fs from "fs";
import path from "path";
import { renderSiteHeaderHtml } from "../components/site-header.js";
import { renderSiteFooterHtml } from "../components/site-footer.js";

const HEADER_START = "<!-- header start -->";
const HEADER_END = "<!-- header end -->";
const FOOTER_START = "<!-- footer strt -->";
const FOOTER_END = "<!-- footer end -->";

/**
 * @param {'index' | 'about'} pageId
 * @param {string} [cwd]
 * @returns {Buffer}
 */
export function buildStyleOneHtmlBuffer(pageId, cwd = process.cwd()) {
  const fileName = pageId === "index" ? "index.html" : `${pageId}.html`;
  const filePath = path.join(cwd, "public", fileName);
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
  const footerLines = renderSiteFooterHtml(pageId, footerWow).split(/\r?\n/);

  const html = [
    ...lines.slice(0, headerStart),
    ...headerLines,
    ...lines.slice(headerEnd + 1, footerStart),
    ...footerLines,
    ...lines.slice(footerEnd + 1),
  ].join("\r\n");

  return Buffer.from(html, "utf8");
}

/**
 * @param {'index' | 'about'} pageId
 * @param {string} [cwd]
 * @returns {string}
 */
export function buildStyleOneHtml(pageId, cwd = process.cwd()) {
  return buildStyleOneHtmlBuffer(pageId, cwd).toString("utf8");
}