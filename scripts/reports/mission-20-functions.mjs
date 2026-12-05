import fs from "fs";
import path from "path";

const root = process.cwd();
const out = path.join(root, "docs/reports/mission-20/functions.md");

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
  ["lib/payments/zarinpal-verify-codes.ts", ["classifyZarinpalVerifyCode", "isZarinpalVerifySuccessCode"]],
  ["lib/payments/service.ts", ["handleZarinpalCallback", "openZarinpalPaymentStatus"]],
  ["lib/checkout/website-checkout.ts", ["payOrRedirect"]],
  ["lib/money/decimal-rial.ts", ["usdToIrrRounded"]],
  ["lib/http/client-ip.ts", ["clientIpFromForwardedList", "clientIpFromRequest"]],
  ["lib/portrait-chrome/render-chrome.ts", ["renderPortraitHeaderHtml"]],
  ["lib/portrait-chrome/absolutize-urls.ts", ["absolutizeRelativeUrlsInHtml"]],
  ["lib/payments/payment-reconcile-verify.ts", ["reconcilePendingZarinpalPayments"]],
  ["app/portrait-shop/pay/actions.ts", ["startZarinpalPay"]],
  ["lib/jobs/shop-queue-handlers.ts", ["runBotPriceUpdate", "runChannelPublish"]],
  ["lib/reports/daily-sales-tehran.ts", ["dailySalesTehranTable"]],
];

let md = "# functions.md\n\n";
for (const [rel, names] of blocks) {
  const src = fs.readFileSync(path.join(root, rel), "utf8");
  for (const name of names) {
    md += `## ${name}\n\n\`${rel}\`\n\n\`\`\`typescript\n${extractNamedFunction(src, name)}\n\`\`\`\n\n`;
  }
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, md);
console.log("wrote", out);