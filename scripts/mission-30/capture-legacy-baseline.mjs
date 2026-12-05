import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { startLegacyBaselineServer } from "../browser/legacy-baseline-server.mjs";
import { findBrowserExecutable } from "../browser/find-browser.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(root, "docs/reports/mission-30/baseline");

const PAGES = [
  { path: "/", name: "index" },
  { path: "/about.html", name: "about" },
  { path: "/team.html", name: "team" },
  { path: "/service.html", name: "service" },
  { path: "/service-details.html", name: "service-details" },
  { path: "/blog.html", name: "blog" },
  { path: "/blog-details.html", name: "blog-details" },
  { path: "/project.html", name: "project" },
  { path: "/ai-marketing.html", name: "ai-marketing" },
  { path: "/privacy-policy.html", name: "privacy-policy" },
  { path: "/terms-conditions.html", name: "terms-conditions" },
  {
    path: "/ai-chatbot.html",
    name: "ai-chatbot",
    fallbackDev: "http://localhost:3000/ai-chatbot",
  },
  { path: "/career.html", name: "career", fallbackDev: "http://localhost:3000/career" },
  {
    path: "/career-details.html",
    name: "career-details",
    fallbackDev: "http://localhost:3000/career/details",
  },
  { path: "/contact.html", name: "contact", fallbackDev: "http://localhost:3000/contact" },
];

async function screenshot(url, out, width) {
  const exe = findBrowserExecutable();
  if (!exe) throw new Error("browser not found");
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
  const server = await startLegacyBaselineServer(4173);
  const base = "http://127.0.0.1:4173";
  const log = [];
  try {
    for (const p of PAGES) {
      for (const width of [1280, 390]) {
        const file = path.join(outDir, `${p.name}-${width}.png`);
        let url = p.fallbackDev ? p.fallbackDev : `${base}${p.path}`;
        try {
          await screenshot(url, file, width);
          log.push({ page: p.name, width, ok: true, url });
        } catch (e) {
          log.push({ page: p.name, width, ok: false, error: String(e), url });
        }
      }
    }
  } finally {
    server.close();
  }
  fs.writeFileSync(path.join(outDir, "capture-log.json"), JSON.stringify(log, null, 2));
  console.log(JSON.stringify({ outDir, log }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});