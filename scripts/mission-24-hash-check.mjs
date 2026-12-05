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

const expected = {
  "/": ["A7AA3F740A72DE8F5AE9931A11E418E9010DDB3145E87ADEF0890B41D2D40A8A", 242751],
  "/about.html": ["6CB1F546DD837B15F78C37B629740ABF4DFB139689D89F38BA7E1C9C79FFA8C9", 101351],
  "/contact.html": ["940C4A0063681786B34C1BFA7DFBA823A68164D045CFDD5D4ADA0B43429FA72B", 79834],
};

const lines = [];
let ok = true;
for (const p of paths) {
  try {
    const res = await fetch(base + p, { redirect: "follow" });
    const buf = Buffer.from(await res.arrayBuffer());
    const sha = crypto.createHash("sha256").update(buf).digest("hex").toUpperCase();
    const exp = expected[p];
    const match = exp ? sha === exp[0] && buf.length === exp[1] : true;
    if (exp && !match) ok = false;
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