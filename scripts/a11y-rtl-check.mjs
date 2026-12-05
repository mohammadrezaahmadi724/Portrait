const base = process.env.PORTRAIT_A11Y_BASE ?? "http://localhost:3000";
const paths = [
  "/",
  "/about.html",
  "/team.html",
  "/contact.html",
  "/login",
  "/ai-chatbot.html",
  "/career.html",
];

const rows = [];
for (const path of paths) {
  const res = await fetch(`${base}${path}`);
  const html = await res.text();
  const lang = /lang\s*=\s*["']fa["']/i.test(html);
  const dir = /dir\s*=\s*["']rtl["']/i.test(html);
  rows.push({ path, status: res.status, lang, dir, pass: res.status === 200 && lang && dir });
}
const failed = rows.filter((r) => !r.pass);
console.log(JSON.stringify({ base, rows, overall: failed.length ? "FAIL" : "OK" }, null, 2));
process.exit(failed.length ? 1 : 0);