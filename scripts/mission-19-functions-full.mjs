import fs from "fs";
import path from "path";

const root = process.cwd();
const out = path.join(root, "docs/reports/mission-19/functions.md");

function extractNamedFunction(source, name) {
  const patterns = [
    new RegExp(`export async function ${name}\\s*\\(`),
    new RegExp(`export function ${name}\\s*\\(`),
    new RegExp(`async function ${name}\\s*\\(`),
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

let md = "# functions.md\n\n";
for (const [rel, names] of blocks) {
  const src = fs.readFileSync(path.join(root, rel), "utf8");
  for (const name of names) {
    md += `## ${name}\n\nSource: \`${rel}\`\n\n\`\`\`typescript\n${extractNamedFunction(src, name)}\n\`\`\`\n\n`;
  }
}
fs.writeFileSync(out, md);
console.log("updated", out);