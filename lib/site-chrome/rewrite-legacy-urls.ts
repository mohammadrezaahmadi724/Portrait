const HREF_MAP: Record<string, string> = {
  "index.html": "/",
  "about.html": "/about",
  "team.html": "/team",
  "service.html": "/service",
  "service-details.html": "/service/details",
  "blog.html": "/blog",
  "blog-details.html": "/blog",
  "project.html": "/project",
  "project-details.html": "/project",
  "contact.html": "/contact",
  "ai-marketing.html": "/ai-marketing",
  "ai-chatbot.html": "/ai-chatbot",
  "career.html": "/career",
  "career-details.html": "/career",
  "privacy-policy.html": "/privacy-policy",
  "terms-conditions.html": "/terms-conditions",
};

/** مسیرهای نسبی قالب را مطلق می‌کند و .html را به نشانی تمیز تبدیل می‌کند. */
export function rewriteLegacySiteHtml(html: string): string {
  let out = html;
  for (const [file, path] of Object.entries(HREF_MAP)) {
    const esc = file.replace(/\./g, "\\.");
    out = out.replace(new RegExp(`href="${esc}"`, "g"), `href="${path}"`);
    out = out.replace(new RegExp(`href='${esc}'`, "g"), `href='${path}'`);
  }
  out = out.replace(/href="assets\//g, 'href="/assets/');
  out = out.replace(/href='assets\//g, "href='/assets/");
  out = out.replace(/src="assets\//g, 'src="/assets/');
  out = out.replace(/src='assets\//g, "src='/assets/");
  out = out.replace(/data-background="assets\//g, 'data-background="/assets/');
  out = out.replace(/url\(\s*assets\//g, "url(/assets/");
  out = out.replace(/url\(\s*'assets\//g, "url('/assets/");
  out = out.replace(/url\(\s*"assets\//g, 'url("/assets/');
  return out;
}