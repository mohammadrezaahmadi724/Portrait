const SKIP_PREFIX = /^(?:#|javascript:|mailto:|tel:|https?:|\/\/)/i;

/** href/src نسبی را با یک / اول مطلق می‌کند؛ موارد امن دست نخورده می‌مانند. */
export function absolutizeRelativeUrlsInHtml(html: string): string {
  let out = html.replace(
    /(\s(?:href|src)=["'])([^"']+)(["'])/gi,
    (_m, pre: string, url: string, suf: string) => {
      const trimmed = url.trim();
      if (!trimmed || SKIP_PREFIX.test(trimmed) || trimmed.startsWith("/")) {
        return `${pre}${url}${suf}`;
      }
      return `${pre}/${trimmed.replace(/^\.\//, "")}${suf}`;
    }
  );
  out = out.replace(
    /(\sdata-background=["'])([^"']+)(["'])/gi,
    (_m, pre: string, url: string, suf: string) => {
      const trimmed = url.trim();
      if (!trimmed || SKIP_PREFIX.test(trimmed) || trimmed.startsWith("/")) {
        return `${pre}${url}${suf}`;
      }
      return `${pre}/${trimmed.replace(/^\.\//, "")}${suf}`;
    }
  );
  return out;
}