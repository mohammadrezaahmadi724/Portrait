/** بدون ویرایش site-header.js — فقط active روی آیتم‌های منو */
export function stripHeaderNavActiveClasses(html: string): string {
  return html.replace(
    /(<li[^>]*\bclass=")([^"]*)(")/g,
    (_full, prefix: string, classes: string, suffix: string) => {
      const trimmed = classes
        .split(/\s+/)
        .filter((c) => c && c !== "active")
        .join(" ");
      return `${prefix}${trimmed}${suffix}`;
    }
  );
}