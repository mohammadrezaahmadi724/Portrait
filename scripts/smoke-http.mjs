import crypto from "crypto";
import fs from "fs";
import path from "path";

const BASE = process.env.SMOKE_BASE ?? "http://localhost:3000";

const baselinePath =
  process.env.SMOKE_HASH_BASELINE ??
  path.join(process.cwd(), "scripts/data/hash-baseline.json");
const HASH_PATHS = JSON.parse(fs.readFileSync(baselinePath, "utf8"));

const MODULE_OFF = [
  ["/api/email/subscribe", 403, "POST"],
  ["/api/email/unsubscribe?token=x", 403, "GET"],
];

const STATUS_EXPECT = [
  ["/api/health", 200, "GET"],
  ["/api/ready", 503, "GET"],
  ["/panel", 307, "GET"],
  ["/payment-required", 402, "GET"],
  ["/portrait-shop", 404, "GET"],
  ["/portrait-shop/payment-result", 404, "GET"],
  ["/portrait-shop/pay", 404, "GET"],
  ["/api/webhooks/telegram/orders", 410, "POST"],
  ["/api/webhooks/bale/orders", 501, "POST"],
  ["/no-such-path-mission20", 404, "GET"],
];

async function sha(body) {
  return crypto.createHash("sha256").update(body).digest("hex").toUpperCase();
}

let failed = 0;
console.log("smoke base:", BASE);

for (const [path, expHash, expBytes] of HASH_PATHS) {
  const res = await fetch(BASE + path);
  const buf = Buffer.from(await res.arrayBuffer());
  const h = await sha(buf);
  if (h !== expHash || buf.length !== expBytes || res.status !== 200) {
    console.error(`HASH FAIL ${path}: status=${res.status} sha=${h} bytes=${buf.length}`);
    failed++;
  }
}

for (const [path, code, method] of MODULE_OFF) {
  const res = await fetch(BASE + path, {
    method,
    redirect: "manual",
    headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
    body: method === "POST" ? "{}" : undefined,
  });
  const ok = res.status === code || (code === 403 && (res.status === 400 || res.status === 503));
  if (!ok) {
    console.error(`STATUS FAIL ${method} ${path}: got ${res.status} want ${code}`);
    failed++;
  }
}

for (const [path, code, method] of STATUS_EXPECT) {
  const res = await fetch(BASE + path, { method, redirect: "manual" });
  if (res.status !== code) {
    console.error(`STATUS FAIL ${method} ${path}: got ${res.status} want ${code}`);
    failed++;
  }
}

const tg = await fetch(BASE + "/api/telegram/webhook", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: "{}",
});
if (tg.status !== 403) {
  console.error(`STATUS FAIL POST /api/telegram/webhook: got ${tg.status} want 403`);
  failed++;
}

process.exit(failed ? 1 : 0);