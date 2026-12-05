import fs from "fs";
import path from "path";

const root = process.cwd();
const out = path.join(root, "docs/reports/mission-21/functions.md");

function extractNamedFunction(source, name) {
  const patterns = [
    new RegExp(`export async function ${name}\\s*\\(`),
    new RegExp(`export function ${name}\\s*\\(`),
  ];
  let start = -1;
  for (const p of patterns) {
    const m = p.exec(source);
    if (m) {
      start = m.index;
      break;
    }
  }
  if (start < 0) return `/* ${name}: not found */`;
  const brace = source.indexOf("{", source.indexOf(")", start));
  if (brace < 0) return source.slice(start);
  let depth = 0;
  for (let i = brace; i < source.length; i++) {
    if (source[i] === "{") depth++;
    else if (source[i] === "}") {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  return source.slice(start);
}

const blocks = [
  ["lib/payments/zarinpal-open-statuses.ts", ["ZARINPAL_OPEN_PAYMENT_STATUSES"]],
  ["lib/payments/service.ts", ["handleZarinpalCallback", "finalizeVerifiedPaymentInTx"]],
  ["lib/payments/zarinpal-reverse.ts", ["reverseZarinpalPayment"]],
  ["lib/payments/zarinpal-adapter.ts", ["zarinpalReversePayment"]],
  ["lib/rate-limit/ip-bucket.ts", ["checkScopedRateLimit"]],
  ["lib/portrait-chrome/nav-inactive.ts", ["stripHeaderNavActiveClasses"]],
  ["lib/portrait-chrome/mobile-nav-script.tsx", ["PortraitMobileNavScript"]],
  ["lib/sms/sms-ir-client.ts", ["smsIrSendVerify"]],
  ["lib/jobs/shop-weekly-tehran.ts", ["enqueueShopWeeklyTehranOpenCheck", "isOpenByWeeklyJson"]],
  ["lib/store/admin-audit.ts", ["writeShopAdminAudit"]],
  ["app/panel/(dash)/fulfillment/actions.ts", ["claimFulfillmentJob"]],
];

let md = "# functions.md\n\n";
for (const [rel, names] of blocks) {
  const src = fs.readFileSync(path.join(root, rel), "utf8");
  for (const name of names) {
    const body =
      name === "ZARINPAL_OPEN_PAYMENT_STATUSES" || name === "PortraitMobileNavScript"
        ? src
        : extractNamedFunction(src, name);
    md += `## ${name}\n\n\`${rel}\`\n\n\`\`\`typescript\n${body}\n\`\`\`\n\n`;
  }
}
fs.writeFileSync(out, md);
console.log("wrote", out);