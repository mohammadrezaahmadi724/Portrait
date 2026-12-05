import fs from "fs";
import path from "path";
import crypto from "crypto";
import { spawnSync } from "child_process";

const root = process.cwd();
const outDir = path.join(root, "docs/reports/mission-20");
fs.mkdirSync(outDir, { recursive: true });

const HASH_PATHS = [
  "/",
  "/a.params.html",
  "/about.html",
  "/ai-chatbot.html",
  "/ai-marketing.html",
  "/blog-details.html",
  "/blog.html",
  "/career-details.html",
  "/career.html",
  "/contact.html",
  "/e.html",
  "/index04b9.html",
  "/privacy-policy.html",
  "/project-details.html",
  "/project.html",
  "/service-details.html",
  "/service.html",
  "/team.html",
  "/terms-conditions.html",
];

const BASE = process.env.MISSION20_BASE ?? "http://localhost:3000";

async function hashUrl(url) {
  const res = await fetch(BASE + url);
  const buf = Buffer.from(await res.arrayBuffer());
  return {
    url,
    status: res.status,
    bytes: buf.length,
    sha256: crypto.createHash("sha256").update(buf).digest("hex").toUpperCase(),
  };
}

const hashRows = [];
for (const p of HASH_PATHS) {
  hashRows.push(await hashUrl(p));
}
fs.writeFileSync(
  path.join(outDir, "hashes.md"),
  `# hashes mission-20\n\n| path | status | bytes | SHA-256 |\n|------|--------|-------|---------|\n${hashRows
    .map((r) => `| ${r.url} | ${r.status} | ${r.bytes} | ${r.sha256} |`)
    .join("\n")}\n`
);

const tsc = spawnSync(
  process.execPath,
  ["./node_modules/typescript/bin/tsc", "--noEmit", "--incremental", "false"],
  { cwd: root, encoding: "utf8" }
);
fs.writeFileSync(
  path.join(outDir, "tsc.txt"),
  (tsc.stdout || "") + (tsc.stderr || "")
);

const testRun = spawnSync(
  process.execPath,
  ["--experimental-strip-types", "--test", "test/decimal-rial.test.mjs", "test/client-ip.test.mjs", "test/zarinpal-codes.test.mjs", "test/content-disposition.test.mjs", "test/absolutize-urls.test.mjs", "test/toc.test.mjs"],
  { cwd: root, encoding: "utf8" }
);
const smoke = spawnSync(process.execPath, ["scripts/smoke-http.mjs"], {
  cwd: root,
  encoding: "utf8",
});

fs.writeFileSync(
  path.join(outDir, "tests.md"),
  `# tests.md\n\n## node:test\n\n\`\`\`\n${testRun.stdout}\n${testRun.stderr}\n\`\`\`\n\n## smoke-http.mjs (exit ${smoke.status})\n\n\`\`\`\n${smoke.stdout}\n${smoke.stderr}\n\`\`\`\n`
);

const migPath = path.join(root, "db/migrations/0004_happy_the_renegades.sql");
const mig = fs.readFileSync(migPath, "utf8");
const backfill = `UPDATE shop_orders SET partner_key = partner_id::text WHERE partner_id IS NOT NULL AND partner_key = '';`;
fs.writeFileSync(
  path.join(outDir, "migration-0004.sql.md"),
  `# migration 0004\n\n## backfill (دستی در deploy)\n\n\`\`\`sql\n${backfill}\n\`\`\`\n\n## drizzle generate\n\n\`\`\`sql\n${mig}\n\`\`\`\n`
);

console.log("mission-20 report dir:", outDir);