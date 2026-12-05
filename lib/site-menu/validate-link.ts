const INTERNAL_PATHS = new Set([
  "/",
  "/index.html",
  "/about.html",
  "/contact.html",
  "/team.html",
  "/service.html",
  "/service-details.html",
  "/blog.html",
  "/blog-details.html",
  "/project.html",
  "/project-details.html",
  "/career.html",
  "/career-details.html",
  "/ai-chatbot.html",
  "/ai-marketing.html",
  "/privacy-policy.html",
  "/terms-conditions.html",
  "/login",
  "/panel",
  "/portrait-shop",
  "/portrait-cms",
]);

export function isValidSiteMenuHref(href: string): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed === "#") return true;
  if (trimmed.includes("\\") || trimmed.startsWith("//") || trimmed.includes("javascript:")) {
    return false;
  }
  if (/^https?:/i.test(trimmed)) return false;
  if (!trimmed.startsWith("/") && !trimmed.endsWith(".html") && !trimmed.startsWith("#")) {
    const normalized = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return INTERNAL_PATHS.has(normalized) || INTERNAL_PATHS.has(`/${trimmed}`);
  }
  const pathOnly = trimmed.split(/[?#]/)[0] ?? trimmed;
  if (pathOnly === "#") return true;
  if (pathOnly.startsWith("/")) {
    return INTERNAL_PATHS.has(pathOnly) || pathOnly.endsWith(".html");
  }
  return INTERNAL_PATHS.has(`/${pathOnly}`) || pathOnly.endsWith(".html");
}