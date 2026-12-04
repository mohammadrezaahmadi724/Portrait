import { isModuleEnabled } from "../../../lib/modules/registry";

export async function GET() {
  if (!(await isModuleEnabled("seo_cms"))) {
    return new Response("Not found", { status: 404 });
  }
  const body = [
    "User-agent: *",
    "Allow: /portrait-cms/",
    "Sitemap: /portrait-cms/sitemap.xml",
    "",
    "# پیش‌نویس‌های CMS در sitemap نیستند و noindex هستند.",
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}