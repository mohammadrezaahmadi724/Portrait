import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const CANDIDATES = [
  process.env.PORTRAIT_CHROME_PATH,
  process.env.PORTRAIT_EDGE_PATH,
  path.join(process.env["ProgramFiles"] ?? "", "Google", "Chrome", "Application", "chrome.exe"),
  path.join(process.env["ProgramFiles(x86)"] ?? "", "Google", "Chrome", "Application", "chrome.exe"),
  path.join(process.env.LocalAppData ?? "", "Google", "Chrome", "Application", "chrome.exe"),
  path.join(process.env["ProgramFiles(x86)"] ?? "", "Microsoft", "Edge", "Application", "msedge.exe"),
  path.join(process.env["ProgramFiles"] ?? "", "Microsoft", "Edge", "Application", "msedge.exe"),
].filter(Boolean);

function regQuery(exe) {
  if (process.platform !== "win32") return null;
  try {
    const out = execSync(`reg query "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\${exe}" /ve`, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    const m = out.match(/REG_SZ\s+(.+)/);
    return m?.[1]?.trim() ?? null;
  } catch {
    return null;
  }
}

export function findBrowserExecutable() {
  for (const p of CANDIDATES) {
    if (p && fs.existsSync(p)) return p;
  }
  const fromReg = regQuery("chrome.exe") ?? regQuery("msedge.exe");
  if (fromReg && fs.existsSync(fromReg)) return fromReg;
  return null;
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, "/")}`) {
  const exe = findBrowserExecutable();
  if (!exe) {
    console.error("browser not found");
    process.exit(1);
  }
  console.log(exe);
}