import fs from "fs";
import path from "path";
import crypto from "crypto";
import { spawnSync } from "child_process";

const root = process.cwd();
const outDir = path.join(root, "docs/reports/mission-22");
fs.mkdirSync(outDir, { recursive: true });

const baseline = JSON.parse(
  fs.readFileSync(path.join(root, "scripts/data/hash-baseline.json"), "utf8")
);
const BASE = process.env.MISSION22_BASE ?? "http://localhost:3000";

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
for (const [p] of baseline) {
  hashRows.push(await hashUrl(p));
}
const locked = {
  "/": "A7AA3F740A72DE8F5AE9931A11E418E9010DDB3145E87ADEF0890B41D2D40A8A",
  "/about.html": "6CB1F546DD837B15F78C37B629740ABF4DFB139689D89F38BA7E1C9C79FFA8C9",
  "/contact.html": "940C4A0063681786B34C1BFA7DFBA823A68164D045CFDD5D4ADA0B43429FA72B",
};
fs.writeFileSync(
  path.join(outDir, "hashes.md"),
  `# hashes mission-22\n\n| path | status | bytes | SHA-256 | match |\n|------|--------|-------|---------|-------|\n${hashRows
    .map((r) => {
      const exp = locked[r.url];
      const match = exp ? (r.sha256 === exp ? "ok" : "MISMATCH") : "—";
      return `| ${r.url} | ${r.status} | ${r.bytes} | ${r.sha256} | ${match} |`;
    })
    .join("\n")}\n`
);

const tsc = spawnSync(
  process.execPath,
  ["./node_modules/typescript/bin/tsc", "--noEmit", "--incremental", "false"],
  { cwd: root, encoding: "utf8" }
);
fs.writeFileSync(path.join(outDir, "tsc.txt"), (tsc.stdout || "") + (tsc.stderr || ""));

const testFiles = fs
  .readdirSync(path.join(root, "test"))
  .filter((f) => f.endsWith(".test.mjs"))
  .map((f) => path.join("test", f));
const testRun = spawnSync(process.execPath, ["--test", ...testFiles], {
  cwd: root,
  encoding: "utf8",
});
const smoke = spawnSync(process.execPath, ["scripts/smoke-http.mjs"], {
  cwd: root,
  encoding: "utf8",
});
fs.writeFileSync(
  path.join(outDir, "tests.md"),
  `# tests.md\n\n## node --test\n\n\`\`\`\n${testRun.stdout}\n${testRun.stderr}\n\`\`\`\n\nexit: ${testRun.status}\n\n## smoke-http\n\n\`\`\`\n${smoke.stdout}\n${smoke.stderr}\n\`\`\`\n\nexit: ${smoke.status}\n`
);

const mig = fs.readFileSync(path.join(root, "db/migrations/0006_small_the_order.sql"), "utf8");
fs.writeFileSync(
  path.join(outDir, "migration-0006.sql.md"),
  `# migration 0006 (generate only)\n\n\`\`\`sql\n${mig}\n\`\`\`\n`
);

const quotesSrc = path.join(root, "docs/reports/mission-21/docs-quotes.md");
if (fs.existsSync(quotesSrc)) {
  fs.copyFileSync(quotesSrc, path.join(outDir, "docs-quotes.md"));
}

fs.writeFileSync(
  path.join(outDir, "screenshots.md"),
  `# screenshots.md\n\nSTOPPED: اسکرین‌شات ۱۲۸۰/۳۹۰ با Network ≥۴۰۰ و console در این جمع‌آوری خودکار انجام نشد (نیاز به مرورگر دستی یا MCP browser روی next dev در حال اجرا).\n`
);

console.log("mission-22 report:", outDir);