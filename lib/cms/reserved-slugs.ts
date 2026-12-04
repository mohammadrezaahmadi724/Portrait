const RESERVED = new Set([
  "about",
  "team",
  "service",
  "service-details",
  "blog",
  "blog-details",
  "project",
  "contact",
  "index",
  "panel",
  "portrait-cms",
]);

export function isSlugAllowed(slug: string): boolean {
  const s = slug.trim().toLowerCase();
  if (!s || s.includes(".html") || s.includes("/")) {
    return false;
  }
  return !RESERVED.has(s);
}