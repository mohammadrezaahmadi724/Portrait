/**
 * بررسی یکسان بودن تماس در فوتر ۹ صفحهٔ عمومی (بدون نیاز به ذخیرهٔ دستی اگر CACHE_PROBE_* ست شده باشد).
 * اجرا: BASE=http://localhost:3000 node scripts/contact-cache-live.mjs
 */
const BASE = process.env.PORTRAIT_CONTACT_BASE ?? "http://localhost:3000";
const PATHS = [
  "/",
  "/about.html",
  "/team.html",
  "/service.html",
  "/service-details.html",
  "/blog.html",
  "/blog-details.html",
  "/project.html",
  "/contact.html",
];

function extractFooterContact(html) {
  const footer = html.match(/<!-- footer strt -->[\s\S]*?<!-- footer end -->/i)?.[0] ?? html;
  const mail = footer.match(/mailto:([^"'>\s]+)/i)?.[1] ?? "";
  const bdi = footer.match(/<bdi[^>]*dir="ltr"[^>]*>([^<]+)</i)?.[1]?.trim() ?? "";
  const mailText = footer.match(/class="mail"[^>]*>[\s\S]*?>([^<]+)</i)?.[1]?.trim() ?? "";
  const phone = bdi || footer.match(/contact-method[^>]*>([^<]+)</i)?.[1]?.trim() || "";
  return { mail: mail || mailText, phone };
}

const results = [];
let ok = true;
let ref = null;

for (const p of PATHS) {
  let status = 0;
  let html = "";
  try {
    const res = await fetch(BASE + p, { redirect: "follow" });
    status = res.status;
    html = await res.text();
  } catch (e) {
    ok = false;
    results.push({ path: p, error: String(e) });
    continue;
  }
  const contact = extractFooterContact(html);
  if (!ref) ref = contact;
  const match =
    status === 200 &&
    contact.mail === ref.mail &&
    contact.phone.replace(/\s/g, "") === ref.phone.replace(/\s/g, "");
  if (!match) ok = false;
  results.push({ path: p, status, mail: contact.mail, phone: contact.phone, match });
}

const out = { base: BASE, reference: ref, results, overall: ok ? "OK" : "FAIL" };
console.log(JSON.stringify(out, null, 2));
process.exit(ok ? 0 : 1);