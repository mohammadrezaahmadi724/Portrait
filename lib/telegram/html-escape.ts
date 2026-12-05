export function escapeTelegramHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** برش امن برای parse_mode HTML — تگ باز نمی‌ماند */
export function truncateTelegramHtml(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  let cut = text.slice(0, maxLen);
  const lastLt = cut.lastIndexOf("<");
  const lastGt = cut.lastIndexOf(">");
  if (lastLt > lastGt) {
    cut = cut.slice(0, lastLt);
  }
  return cut;
}