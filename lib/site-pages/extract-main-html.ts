import fs from "fs";
import path from "path";

const HEADER_END = "<!-- header end -->";
const FOOTER_START = "<!-- footer strt -->";

export type LegacyStyleOnePageId =
  | "index"
  | "about"
  | "team"
  | "service"
  | "service-details"
  | "blog"
  | "blog-details"
  | "project";

function resolveSourcePath(pageId: LegacyStyleOnePageId, cwd: string): string {
  if (pageId === "index") {
    return path.join(cwd, "public", "index.html");
  }
  const fileName = `${pageId}.html`;
  const pageSourcePath = path.join(cwd, "page-source", fileName);
  if (fs.existsSync(pageSourcePath)) return pageSourcePath;
  return path.join(cwd, "public", fileName);
}

/** محتوای main بین هدر و فوتر قالب (برای مهاجرت موقت به React chrome). */
export function extractPageSourceMainHtml(fileName: string, cwd: string = process.cwd()): string {
  const filePath = path.join(cwd, "page-source", fileName);
  const text = fs.readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);
  const headerEnd = lines.findIndex((line) => line.includes(HEADER_END));
  const footerStart = lines.findIndex((line) => line.includes(FOOTER_START));
  if (headerEnd < 0 || footerStart < 0) throw new Error(`markers missing in ${filePath}`);
  return lines.slice(headerEnd + 1, footerStart).join("\n");
}

export function extractStyleOneMainHtml(
  pageId: LegacyStyleOnePageId,
  cwd: string = process.cwd()
): string {
  const filePath = resolveSourcePath(pageId, cwd);
  const text = fs.readFileSync(filePath, "utf8");
  const lines = text.split(/\r?\n/);
  const headerEnd = lines.findIndex((line) => line.includes(HEADER_END));
  const footerStart = lines.findIndex((line) => line.includes(FOOTER_START));
  if (headerEnd < 0 || footerStart < 0 || footerStart <= headerEnd) {
    throw new Error(`markers missing in ${filePath}`);
  }
  return lines.slice(headerEnd + 1, footerStart).join("\n");
}