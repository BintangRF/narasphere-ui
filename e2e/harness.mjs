// Shared helpers for the browser tests. Each test file starts its own docs dev
// server on a free port, drives it with Playwright, and stops it afterwards, so
// nothing needs to be running first. Run them with `npm run test:e2e`.
import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const freePort = () =>
  new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });

/** Starts `vite docs` and resolves with its url and a stop() function. */
export async function startDocs() {
  const port = await freePort();
  const vite = path.join(root, "node_modules", "vite", "bin", "vite.js");
  const child = spawn(
    process.execPath,
    [
      vite,
      "docs",
      "--port",
      String(port),
      "--strictPort",
      "--host",
      "127.0.0.1",
    ],
    { cwd: root, stdio: "ignore", windowsHide: true },
  );
  const url = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 60000;
  for (;;) {
    try {
      const res = await fetch(url);
      if (res.ok) break;
    } catch {
      /* not up yet */
    }
    if (child.exitCode !== null) throw new Error("docs server exited early");
    if (Date.now() > deadline) throw new Error("docs server did not start");
    await new Promise((r) => setTimeout(r, 200));
  }
  const stop = () => {
    if (child.exitCode === null) child.kill();
  };
  process.once("exit", stop);
  return { url, stop };
}

/**
 * Opens a fresh page in its own context. Console errors and warnings and
 * uncaught exceptions are collected in `page.issues`.
 */
export async function openPage(browser, url, route, options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    locale: "en-US",
    ...options,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.issues = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") {
      page.issues.push(m.text());
    }
  });
  page.on("pageerror", (e) => page.issues.push(e.message));
  await page.goto(`${url}/#${route}`);
  await page.waitForSelector("h1");
  // Let the colour transition and the first layout settle.
  await page.waitForTimeout(400);
  page.close = ((close) => async () => {
    await close();
    await context.close();
  })(page.close.bind(page));
  return page;
}

/**
 * Opens the docs once and waits for it to settle. The first load makes Vite
 * find dependencies it has not bundled yet and reload the page, which would
 * otherwise land in the middle of the first test.
 */
export async function warmUp(browser, url) {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    for (const route of ["/", "/components/pagination"]) {
      await page.goto(`${url}/#${route}`);
      await page.waitForSelector("h1");
      await page.waitForLoadState("networkidle");
    }
    await page.waitForTimeout(1500);
  } finally {
    await context.close();
  }
}

export const launch = () => chromium.launch({ channel: "msedge" });

/** Horizontal overflow of the page in px (0 or less is fine). */
export const overflowX = (page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
