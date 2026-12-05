#!/usr/bin/env node
/**
 * Usage:
 *   node scripts/browser/cli.mjs screenshot --url=http://localhost:3000/ --out=shot.png --width=1280
 *   node scripts/browser/cli.mjs eval --url=http://localhost:3000/ --expr="document.title"
 */
import fs from "node:fs";
import path from "node:path";
import { connectCdp, cdpEval, screenshotUrl } from "./cdp.mjs";
import { findBrowserExecutable } from "./find-browser.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "1"];
  })
);

const cmd = process.argv[2]?.startsWith("--") ? "screenshot" : process.argv[2];

async function headlessScreenshot(url, out, width) {
  const exe = findBrowserExecutable();
  if (!exe) throw new Error("Chrome/Edge not found");
  const { spawn } = await import("node:child_process");
  const w = Number(width) || 1280;
  const h = w < 768 ? 1200 : 900;
  await new Promise((resolve, reject) => {
    const child = spawn(
      exe,
      [
        "--headless=new",
        `--window-size=${w},${h}`,
        `--screenshot=${path.resolve(out)}`,
        url,
      ],
      { stdio: "inherit" }
    );
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`exit ${code}`))));
  });
}

async function main() {
  if (cmd === "find") {
    console.log(findBrowserExecutable() ?? "");
    return;
  }
  const url = args.url ?? "http://localhost:3000/";
  if (cmd === "screenshot") {
    const out = args.out ?? "screenshot.png";
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    if (args.cdp === "1") {
      const cdp = await connectCdp(Number(args.port) || 9222);
      try {
        await screenshotUrl(cdp.port, url, path.resolve(out), {
          width: Number(args.width) || 1280,
        });
      } finally {
        await cdp.close();
      }
    } else {
      await headlessScreenshot(url, out, args.width);
    }
    console.log(`wrote ${out}`);
    return;
  }
  if (cmd === "eval") {
    const cdp = await connectCdp(Number(args.port) || 9223);
    try {
      await fetch(`http://127.0.0.1:${cdp.port}/json/new?${encodeURIComponent(url)}`);
      await new Promise((r) => setTimeout(r, 2000));
      const val = await cdpEval(cdp.port, args.expr ?? "document.title");
      console.log(JSON.stringify(val));
    } finally {
      await cdp.close();
    }
    return;
  }
  console.error("commands: find | screenshot | eval");
  process.exit(2);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});