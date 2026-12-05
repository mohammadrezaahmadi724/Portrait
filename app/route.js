import { readFile } from "fs/promises";
import path from "path";
import { renderSiteHeaderHtml } from "../components/site-header.js";
import { renderSiteFooterHtml } from "../components/site-footer.js";
import { getSiteContactSync } from "../lib/site-settings/sync-contact.ts";

async function buildIndexHtmlBuffer() {
  const filePath = path.join(process.cwd(), "public", "index.html");
  const text = await readFile(filePath, "utf8");
  const lines = text.split(/\r?\n/);
  const headerStart = lines.findIndex((l) => l.includes("<!-- header start -->"));
  const headerEnd = lines.findIndex((l) => l.includes("<!-- header end -->"));
  const footerStart = lines.findIndex((l) => l.includes("<!-- footer strt -->"));
  const footerEnd = lines.findIndex((l) => l.includes("<!-- footer end -->"));
  const headerLines = renderSiteHeaderHtml("index").split(/\r?\n/);
  const contact = getSiteContactSync();
  const footerLines = renderSiteFooterHtml("index", true, { contact }).split(/\r?\n/);
  const html = [
    ...lines.slice(0, headerStart),
    ...headerLines,
    ...lines.slice(headerEnd + 1, footerStart),
    ...footerLines,
    ...lines.slice(footerEnd + 1),
  ].join("\r\n");
  return Buffer.from(html, "utf8");
}

export async function GET() {
  const body = await buildIndexHtmlBuffer();
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    },
  });
}