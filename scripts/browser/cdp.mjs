import { spawn } from "node:child_process";
import { findBrowserExecutable } from "./find-browser.mjs";

export async function connectCdp(port = 9222) {
  const exe = findBrowserExecutable();
  if (!exe) throw new Error("Chrome/Edge not found");
  const child = spawn(
    exe,
    [
      `--remote-debugging-port=${port}`,
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "about:blank",
    ],
    { stdio: "ignore", detached: false }
  );
  await waitForJson(`http://127.0.0.1:${port}/json/version`, 15000);
  return {
    port,
  async close() {
      child.kill("SIGTERM");
    },
  };
}

async function waitForJson(url, timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch {
      /* retry */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`CDP not ready: ${url}`);
}

export async function cdpEval(port, expression) {
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((t) => t.type === "page") ?? targets[0];
  if (!page?.webSocketDebuggerUrl) throw new Error("no CDP page target");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res);
    ws.addEventListener("error", rej);
  });
  const id = 1;
  const result = await new Promise((resolve, reject) => {
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id === id) {
        ws.close();
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
    ws.send(
      JSON.stringify({
        id,
        method: "Runtime.evaluate",
        params: { expression, returnByValue: true },
      })
    );
  });
  return result?.result?.value;
}

export async function screenshotUrl(port, url, outFile, { width = 1280, height = 900 } = {}) {
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`)).json();
  const wsUrl = targets.webSocketDebuggerUrl;
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener("open", res);
    ws.addEventListener("error", rej);
  });
  let msgId = 0;
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++msgId;
      const onMsg = (ev) => {
        const msg = JSON.parse(String(ev.data));
        if (msg.id !== id) return;
        ws.removeEventListener("message", onMsg);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      };
      ws.addEventListener("message", onMsg);
      ws.send(JSON.stringify({ id, method, params }));
    });
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 768,
  });
  await send("Page.navigate", { url });
  await new Promise((r) => setTimeout(r, 2500));
  const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  const fs = await import("node:fs");
  fs.writeFileSync(outFile, Buffer.from(shot.data, "base64"));
  ws.close();
}