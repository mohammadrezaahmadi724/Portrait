const NEXT_R_RE = /self\.__next_r="[^"]*"/g;
const HMR_RE = /__nextHmrInitialVersion\s*=\s*[^;]+;?/g;
const NEXT_SCRIPT_RE = /<script[^>]*\bid="_R_[^"]*"[^>]*>[\s\S]*?<\/script>/gi;
const NEXT_LINK_RE = /<link[^>]*\bhref="\/_next\/static\/[^"]*"[^>]*>/gi;
const NEXT_SCRIPT_SRC_RE = /<script[^>]*\bsrc="\/_next\/static\/[^"]*"[^>]*><\/script>/gi;

export function normalizeNextPageHtml(html: string): string {
  return html
    .replace(NEXT_R_RE, 'self.__next_r=""')
    .replace(HMR_RE, "")
    .replace(NEXT_SCRIPT_RE, "")
    .replace(NEXT_LINK_RE, "")
    .replace(NEXT_SCRIPT_SRC_RE, "");
}

export function extractRegion(html: string, startMarker: string, endMarker: string): string {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker);
  if (start < 0 || end < 0 || end <= start) return "";
  return html.slice(start, end + endMarker.length);
}

export type NormalizedRegionHashes = {
  header: string;
  main: string;
  footer: string;
  full: string;
};

export function normalizedRegionSha256(
  html: string,
  hashFn: (buf: string) => string
): NormalizedRegionHashes {
  const norm = normalizeNextPageHtml(html);
  const header = extractRegion(norm, "<!-- header start -->", "<!-- header end -->");
  const footer = extractRegion(norm, "<!-- footer strt -->", "<!-- footer end -->");
  const mainMatch = norm.match(/<main[^>]*>[\s\S]*?<\/main>/i);
  const main = mainMatch?.[0] ?? "";
  return {
    header: hashFn(header),
    main: hashFn(main),
    footer: hashFn(footer),
    full: hashFn(norm),
  };
}