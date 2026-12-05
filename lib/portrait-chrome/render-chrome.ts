import { renderSiteHeaderHtml } from "../../components/site-header.js";
import { renderSiteFooterHtml } from "../../components/site-footer.js";
import { absolutizeRelativeUrlsInHtml } from "./absolutize-urls";
import { stripHeaderNavActiveClasses } from "./nav-inactive";

type StyleOnePageId =
  | "index"
  | "about"
  | "team"
  | "service"
  | "service-details"
  | "blog"
  | "blog-details"
  | "project";

export function renderPortraitHeaderHtml(
  navPageId: StyleOnePageId = "about",
  options?: { loginHref?: string }
) {
  const raw = renderSiteHeaderHtml(navPageId, options);
  return stripHeaderNavActiveClasses(absolutizeRelativeUrlsInHtml(raw));
}

export function renderPortraitFooterHtml(
  navPageId: StyleOnePageId = "index",
  footerWow = false
) {
  return absolutizeRelativeUrlsInHtml(renderSiteFooterHtml(navPageId, footerWow));
}