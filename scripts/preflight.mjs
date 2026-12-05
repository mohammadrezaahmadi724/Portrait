const checks = [];

function pass(name, ok, detail = "") {
  checks.push({ name, ok, detail });
}

const required = [
  "DATABASE_URL",
  "SESSION_SECRET",
  "CRON_SECRET",
  "NODE_ENV",
];

for (const k of required) {
  const v = process.env[k];
  pass(`env:${k}`, Boolean(v?.trim()), v ? "set" : "missing");
}

if (process.env.SESSION_SECRET?.trim()) {
  pass("SESSION_SECRET.len", process.env.SESSION_SECRET.trim().length >= 16, "length");
}
if (process.env.CRON_SECRET?.trim()) {
  pass("CRON_SECRET.len", process.env.CRON_SECRET.trim().length >= 16, "length");
}

pass("node.version", process.version.startsWith("v24.22"), process.version);

const url = process.env.DATABASE_URL?.trim();
if (url) {
  try {
    const { default: postgres } = await import("postgres");
    const sql = postgres(url, { max: 1, connect_timeout: 5 });
    await sql`select 1 as ok`;
    await sql.end();
    pass("db.connect", true);
  } catch (e) {
    pass("db.connect", false, String(e.message ?? e));
  }
}

const overall = checks.every((c) => c.ok);
console.log(JSON.stringify({ overall: overall ? "PASS" : "FAIL", checks }, null, 2));
process.exit(overall ? 0 : 1);