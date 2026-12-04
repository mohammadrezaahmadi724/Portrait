import { renderSiteHeaderHtml } from "../../components/site-header.js";
import { renderSiteFooterHtml } from "../../components/site-footer.js";
import { absolutizeRelativeUrlsInHtml } from "./absolutize-urls";

type StyleOnePageId =
  | "index"
  | "about"
  | "team"
  | "service"
  | "service-details"
  | "blog"
  | "blog-details"
  | "project";

export function renderPortraitHeaderHtml(navPageId: StyleOnePageId = "about") {
  return absolutizeRelativeUrlsInHtml(renderSiteHeaderHtml(navPageId));
}

export function renderPortraitFooterHtml(
  navPageId: StyleOnePageId = "index",
  footerWow = false
) {
  return absolutizeRelativeUrlsInHtml(renderSiteFooterHtml(navPageId, footerWow));
}