/**
 * Live smoke: /login forms (needs dev or staging base URL).
 * PASS/FAIL per scenario.
 */
const base = process.env.PORTRAIT_E2E_BASE ?? "http://localhost:3000";

async function get(path) {
  const res = await fetch(`${base}${path}`, { redirect: "manual" });
  const text = await res.text();
  return { status: res.status, text };
}

const results = [];

async function check(name, fn) {
  try {
    const ok = await fn();
    results.push({ name, ok: !!ok });
  } catch (e) {
    results.push({ name, ok: false, error: String(e) });
  }
}

await check("login page 200 fa rtl", async () => {
  const { status, text } = await get("/login");
  return status === 200 && text.includes('lang="fa"') && text.includes('dir="rtl"');
});

await check("panel login redirect or form", async () => {
  const { status } = await get("/panel/login");
  return status === 200 || status === 307;
});

const failed = results.filter((r) => !r.ok);
console.log(JSON.stringify({ base, results, overall: failed.length ? "FAIL" : "PASS" }, null, 2));
process.exit(failed.length ? 1 : 0);