import fs from "fs";
import path from "path";
import crypto from "crypto";

const root = process.cwd();
const outDir = path.join(root, "docs/reports/mission-19");

const htmlPaths = [
  "/",
  "/index.html",
  "/about.html",
  "/contact.html",
  "/team.html",
  "/service.html",
  "/service-details.html",
  "/blog.html",
  "/blog-details.html",
  "/project.html",
  "/privacy-policy.html",
  "/terms-conditions.html",
  "/index04b9.html",
  "/a.params.html",
  "/e.html",
  "/404.html",
  "/faq.html",
  "/pricing.html",
  "/portfolio.html",
];

async function hashUrl(url) {
  const base = process.env.MISSION19_BASE ?? "http://localhost:3000";
  try {
    const res = await fetch(base + url, { redirect: "follow" });
    const buf = Buffer.from(await res.arrayBuffer());
    const sha = crypto.createHash("sha256").update(buf).digest("hex").toUpperCase();
    return { url, status: res.status, bytes: buf.length, sha256: sha };
  } catch (e) {
    return { url, error: String(e) };
  }
}

function extractFunction(source, name) {
  const re = new RegExp(
    `(export\\s+)?(async\\s+)?function\\s+${name}\\s*\\(|export\\s+async\\s+function\\s+${name}|export\\s+const\\s+${name}\\s*=`
  );
  const idx = source.search(re);
  if (idx < 0) return `/* ${name} not found */\n`;
  let i = source.indexOf("{", idx);
  if (i < 0) return source.slice(idx);
  let depth = 0;
  for (let j = i; j < source.length; j++) {
    const c = source[j];
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return source.slice(idx, j + 1);
    }
  }
  return source.slice(idx);
}

const fnFiles = [
  ["lib/payments/service.ts", ["handleZarinpalCallback", "finalizeVerifiedPaymentInTx", "recordPaymentInit"]],
  ["lib/jobs/fulfill-order.ts", ["runPostOrderPaid"]],
  ["lib/store/order-engine.ts", ["createOrderIdempotent"]],
  ["lib/checkout/website-checkout.ts", ["checkoutFromWebsite", "payOrRedirect"]],
  ["lib/telegram/process-update.ts", ["processTelegramUpdateJob"]],
  ["lib/telegram/link-code.ts", ["consumeTelegramLinkCode"]],
  ["lib/store/admin-audit.ts", ["writeShopAdminAudit"]],
  ["lib/jobs/ensure-recurring.ts", ["ensureRecurringJobs"]],
  ["lib/portrait-chrome/absolutize-urls.ts", ["absolutizeRelativeUrlsInHtml"]],
];

fs.mkdirSync(outDir, { recursive: true });

const hashRows = [];
for (const p of htmlPaths) {
  hashRows.push(await hashUrl(p));
}
fs.writeFileSync(
  path.join(outDir, "hashes.md"),
  `# hashes mission-19\n\n| path | status | bytes | SHA-256 |\n|------|--------|-------|---------|\n${hashRows
    .map((r) =>
      r.error
        ? `| ${r.url} | — | — | ERROR: ${r.error} |`
        : `| ${r.url} | ${r.status} | ${r.bytes} | ${r.sha256} |`
    )
    .join("\n")}\n`
);

let fnMd = "# functions.md\n\n";
for (const [rel, names] of fnFiles) {
  const src = fs.readFileSync(path.join(root, rel), "utf8");
  for (const name of names) {
    fnMd += `## ${name} (${rel})\n\n\`\`\`typescript\n${extractFunction(src, name)}\n\`\`\`\n\n`;
  }
}
fs.writeFileSync(path.join(outDir, "functions.md"), fnMd);

const mig = fs.readFileSync(path.join(root, "db/migrations/0003_smooth_bucky.sql"), "utf8");
const backfill =
  "UPDATE shop_orders SET partner_key = partner_id::text WHERE partner_id IS NOT NULL AND partner_key = '';";
fs.writeFileSync(
  path.join(outDir, "migration-0003.sql.md"),
  `# migration 0003\n\nفایل تولیدشده: \`db/migrations/0003_smooth_bucky.sql\`\n\n## پیشنهاد backfill (قبل از ایندکس‌های unique در صورت نیاز)\n\n\`\`\`sql\n${backfill}\n\`\`\`\n\n## SQL کامل\n\n\`\`\`sql\n${mig}\n\`\`\`\n\n## وضعیت 0002\n\nنیازمند بررسی — اگر \`0002\` روی DB هدف اجرا نشده، backfill \`partner_key\` را قبل از اعمال ایندکس‌های unique مرتبط با سفارش اجرا کنید.\n`
);

console.log("wrote", outDir);