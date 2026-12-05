import fs from "fs";
import path from "path";
import crypto from "crypto";
import { spawnSync } from "child_process";

const root = process.cwd();
const outDir = path.join(root, "docs/reports/mission-21");
fs.mkdirSync(outDir, { recursive: true });

const baseline = JSON.parse(
  fs.readFileSync(path.join(root, "scripts/data/hash-baseline.json"), "utf8")
);
const BASE = process.env.MISSION21_BASE ?? "http://localhost:3000";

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
fs.writeFileSync(
  path.join(outDir, "hashes.md"),
  `# hashes mission-21\n\n| path | status | bytes | SHA-256 |\n|------|--------|-------|---------|\n${hashRows
    .map((r) => `| ${r.url} | ${r.status} | ${r.bytes} | ${r.sha256} |`)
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
  `# tests.md\n\n## دستور\n\n\`node --test test/*.test.mjs\`\n\n## خروجی\n\n\`\`\`\n${testRun.stdout}\n${testRun.stderr}\n\`\`\`\n\n## smoke-http (exit ${smoke.status})\n\n\`\`\`\n${smoke.stdout}\n${smoke.stderr}\n\`\`\`\n`
);

const mig = fs.readFileSync(path.join(root, "db/migrations/0005_chunky_strong_guy.sql"), "utf8");
fs.writeFileSync(
  path.join(outDir, "migration-0005.sql.md"),
  `# migration 0005\n\n\`\`\`sql\n${mig}\n\`\`\`\n`
);

console.log("mission-21 report:", outDir);