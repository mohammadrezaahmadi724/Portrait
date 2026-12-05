import { renderSiteHeaderHtml } from "../../components/site-header.js";
import type { LegacyStyleOnePageId } from "../site-pages/style-one-page-id";
import { readSessionFromCookies } from "../auth/session-cookie";
import { parseHtmlToReact } from "../site-html/parse-html-to-react";
import { rewriteLegacySiteHtml } from "./rewrite-legacy-urls";

export type HeaderPageId = LegacyStyleOnePageId;

export async function FaithfulSiteHeader({ pageId }: { pageId: HeaderPageId }) {
  const session = await readSessionFromCookies();
  const loggedIn = Boolean(session?.uid);
  const loginHref = loggedIn ? "/panel/account" : "/login";
  const loginLabel = loggedIn ? "پنل کاربری" : "ورود";

  let html = renderSiteHeaderHtml(pageId, { loginHref });
  html = html.replace(
    /<a class="thm-btn" href="[^"]*">(?:عضویت|ورود|پنل کاربری)<\/a>/,
    `<a class="thm-btn" href="${loginHref}">${loginLabel}</a>`
  );
  html = rewriteLegacySiteHtml(html);
  const nodes = parseHtmlToReact(html);
  return <>{nodes}</>;
}