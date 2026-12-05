import type { LegacyStyleOnePageId } from "./extract-main-html";
import { extractStyleOneMainHtml } from "./extract-main-html";

export function LegacyStyleOneMain({ pageId }: { pageId: LegacyStyleOnePageId }) {
  const html = extractStyleOneMainHtml(pageId);
  return <div className="legacy-style-one-main" dangerouslySetInnerHTML={{ __html: html }} />;
}