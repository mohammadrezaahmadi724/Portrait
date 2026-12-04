import { renderSiteHeaderHtml } from "../../components/site-header.js";
import { renderSiteFooterHtml } from "../../components/site-footer.js";

type StyleOnePageId =
  | "index"
  | "about"
  | "team"
  | "service"
  | "service-details"
  | "blog"
  | "blog-details"
  | "project";

export function renderPortraitHeaderHtml(navPageId: StyleOnePageId = "index") {
  return renderSiteHeaderHtml(navPageId);
}

export function renderPortraitFooterHtml(
  navPageId: StyleOnePageId = "index",
  footerWow = false
) {
  return renderSiteFooterHtml(navPageId, footerWow);
}