export type TocEntry = { id: string; title: string; level: number };

export function buildTocFromHtml(html: string): TocEntry[] {
  const entries: TocEntry[] = [];
  const re = /<h([23])[^>]*>(.*?)<\/h\1>/gi;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(html))) {
    const title = m[2].replace(/<[^>]+>/g, "").trim();
    if (!title) continue;
    i += 1;
    const id = `section-${i}`;
    entries.push({ id, title, level: Number(m[1]) });
  }
  return entries;
}

export function injectHeadingIds(html: string): string {
  let i = 0;
  return html.replace(/<h([23])([^>]*)>(.*?)<\/h\1>/gi, (_all, level, attrs, inner) => {
    i += 1;
    const id = `section-${i}`;
    if (String(attrs).includes("id=")) {
      return `<h${level}${attrs}>${inner}</h${level}>`;
    }
    return `<h${level}${attrs} id="${id}">${inner}</h${level}>`;
  });
}