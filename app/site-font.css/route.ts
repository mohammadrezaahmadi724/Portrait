import { buildSiteFontCss } from "../../lib/site-font/css";
import { getSiteFontSync } from "../../lib/site-font/sync-font";

export async function GET() {
  const key = getSiteFontSync();
  const css = buildSiteFontCss(key);
  return new Response(css, {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": "public, max-age=30",
    },
  });
}