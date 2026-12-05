import { renderSiteFooterHtml } from "../../components/site-footer.js";
import type { LegacyStyleOnePageId } from "../site-pages/extract-main-html";
import { getSiteContactForPublic } from "../site-settings/load-contact";
import { parseHtmlToReact } from "../site-html/parse-html-to-react";
import { rewriteLegacySiteHtml } from "./rewrite-legacy-urls";

export async function FaithfulSiteFooter({
  pageId,
  footerWow = false,
}: {
  pageId: LegacyStyleOnePageId;
  footerWow?: boolean;
}) {
  const contact = await getSiteContactForPublic();
  let html = renderSiteFooterHtml(pageId, footerWow, { contact });
  html = rewriteLegacySiteHtml(html);
  html = html.replace(
    /<p>Copyright © 2025 <a href="[^"]*">Portrait<\/a>, حقوق محفوظ است\.<\/p>/,
    `<p>Copyright © 2025 <a href="/">Portrait</a>, حقوق محفوظ است. · <a href="/privacy-policy">حریم خصوصی</a> · <a href="/terms-conditions">قوانین</a></p>`
  );
  const nodes = parseHtmlToReact(html);
  return <>{nodes}</>;
}