import { LegacyHtmlBlock } from "../site-html/parse-html-to-react";
import { rewriteLegacySiteHtml } from "../site-chrome/rewrite-legacy-urls";
import type { LegacyStyleOnePageId } from "./extract-main-html";
import { extractStyleOneMainHtml } from "./extract-main-html";

export function LegacyStyleOneMain({ pageId }: { pageId: LegacyStyleOnePageId }) {
  const html = rewriteLegacySiteHtml(extractStyleOneMainHtml(pageId));
  return (
    <div className="legacy-style-one-main">
      <LegacyHtmlBlock html={html} />
    </div>
  );
}