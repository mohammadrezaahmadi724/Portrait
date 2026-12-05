import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { findBrowserExecutable } from "../browser/find-browser.mjs";
import { diffPercent } from "../visual-diff.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(root, "docs/reports/mission-30/baseline-next");
const legacyDir = path.join(root, "docs/reports/mission-30/baseline");

const PAGES = [
  { name: "index", url: "http://localhost:3000/" },
  { name: "about", url: "http://localhost:3000/about" },
  { name: "team", url: "http://localhost:3000/team" },
  { name: "service", url: "http://localhost:3000/service" },
  { name: "service-details", url: "http://localhost:3000/service/details" },
  { name: "blog", url: "http://localhost:3000/blog" },
  { name: "blog-details", url: "http://localhost:3000/blog/details" },
  { name: "project", url: "http://localhost:3000/project" },
  { name: "ai-marketing", url: "http://localhost:3000/ai-marketing" },
  { name: "privacy-policy", url: "http://localhost:3000/privacy-policy" },
  { name: "terms-conditions", url: "http://localhost:3000/terms-conditions" },
  { name: "ai-chatbot", url: "http://localhost:3000/ai-chatbot" },
  { name: "career", url: "http://localhost:3000/career" },
  { name: "career-details", url: "http://localhost:3000/career/details" },
  { name: "contact", url: "http://localhost:3000/contact" },
];

async function screenshot(url, out, width) {
  const exe = findBrowserExecutable();
  const h = width < 768 ? 1400 : 900;
  await new Promise((resolve, reject) => {
    const child = spawn(
      exe,
      ["--headless=new", `--window-size=${width},${h}`, `--screenshot=${out}`, url],
      { stdio: "inherit" }
    );
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`exit ${code}`))));
  });
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const report = [];
  for (const p of PAGES) {
    for (const width of [1280, 390]) {
      const nextFile = path.join(outDir, `${p.name}-${width}.png`);
      await screenshot(p.url, nextFile, width);
      const legacyFile = path.join(legacyDir, `${p.name}-${width}.png`);
      let diff = null;
      if (fs.existsSync(legacyFile)) {
        const a = fs.readFileSync(legacyFile);
        const b = fs.readFileSync(nextFile);
        const top = diffPercent(a, b, { x0: 0, y0: 0, x1: width, y1: Math.min(400, width < 768 ? 600 : 400) });
        const full = diffPercent(a, b);
        diff = { topPercent: top.percent, fullPercent: full.percent };
      }
      report.push({ page: p.name, width, diff });
    }
  }
  fs.writeFileSync(path.join(outDir, "diff-report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});