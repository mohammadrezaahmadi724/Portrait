/** بدون ویرایش site-header.js — همهٔ activeهای منو حذف می‌شوند */
export function stripHeaderNavActiveClasses(html: string): string {
  return html
    .replace(/\bactive\b/g, "")
    .replace(/class="\s+"/g, 'class=""')
    .replace(/\s{2,}/g, " ");
}