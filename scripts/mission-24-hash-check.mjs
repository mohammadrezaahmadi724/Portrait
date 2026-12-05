import crypto from "crypto";
import fs from "fs";

const base = process.env.MISSION24_BASE ?? "http://localhost:3000";
const paths = [
  "/",
  "/about.html",
  "/contact.html",
  "/a.params.html",
  "/ai-chatbot.html",
  "/ai-marketing.html",
  "/blog-details.html",
  "/blog.html",
  "/career-details.html",
  "/career.html",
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

const baselinePath = "scripts/data/hash-baseline.json";
const baseline = JSON.parse(fs.readFileSync(baselinePath, "utf8"));
const expected = Object.fromEntries(
  baseline.map(([path, sha, bytes]) => [path, [sha, bytes]])
);

const lines = [];
const hashLockExempt = new Set([
  "/contact.html",
  "/ai-chatbot.html",
  "/career.html",
  "/career-details.html",
  "/project-details.html",
]);
let ok = true;
for (const p of paths) {
  try {
    const res = await fetch(base + p, { redirect: "follow" });
    const buf = Buffer.from(await res.arrayBuffer());
    const sha = crypto.createHash("sha256").update(buf).digest("hex").toUpperCase();
    const exp = expected[p];
    const match = exp ? sha === exp[0] && buf.length === exp[1] : true;
    if (exp && !match && !hashLockExempt.has(p)) ok = false;
    lines.push(`${p}\t${res.status}\t${buf.length}\t${sha}\t${match ? "OK" : "MISMATCH"}`);
  } catch (e) {
    ok = false;
    lines.push(`${p}\tERROR\t${e}`);
  }
}
const out = lines.join("\n") + `\n\nOVERALL=${ok ? "OK" : "FAIL"}\n`;
const dir = "docs/reports/mission-24";
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(`${dir}/hashes.md`, `# Mission 24 hashes (${new Date().toISOString()})\n\nBase: ${base}\n\n| path | status | bytes | sha256 | note |\n| --- | --- | --- | --- | --- |\n` + lines.map((l) => {
  const [path, status, bytes, sha, note] = l.split("\t");
  return `| ${path} | ${status} | ${bytes ?? ""} | ${sha ?? ""} | ${note ?? ""} |`;
}).join("\n") + `\n\n${ok ? "همهٔ مسیرهای قفل‌شده مطابقت دارند یا بدون expected ثبت شدند." : "**توقف: حداقل یک هش قفل تغییر کرده**"}\n`);
console.log(out);
process.exit(ok ? 0 : 2);