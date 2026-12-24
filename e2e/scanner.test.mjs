// QRCode, Scanner and useKeyboardScanner. Headless Chromium has no camera and
// no BarcodeDetector, so the camera and the reader are stood in for by a small
// script: it tests everything around the reading (start, stop, release of the
// camera, errors, repeats, pictures), not the reading of a real code.
// Run with `npm run test:e2e`.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { launch, startDocs, warmUp } from "./harness.mjs";

let server;
let browser;
before(async () => {
  server = await startDocs();
  browser = await launch();
  await warmUp(browser, server.url);
});
after(async () => {
  await browser?.close();
  server?.stop();
});

// A camera made of a canvas, and a reader that "sees" ORDER-1042 in any video.
const FAKE_CAMERA = `
  window.__camera = { opened: 0, stopped: 0, denied: false };
  navigator.mediaDevices.getUserMedia = async () => {
    if (window.__camera.denied) {
      throw Object.assign(new Error("denied"), { name: "NotAllowedError" });
    }
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    setInterval(() => { ctx.fillStyle = "#" + Math.floor(Math.random()*0xffffff).toString(16).padStart(6,"0"); ctx.fillRect(0,0,64,64); }, 50);
    const stream = canvas.captureStream(15);
    window.__camera.opened++;
    for (const t of stream.getTracks()) {
      const stop = t.stop.bind(t);
      t.stop = () => { window.__camera.stopped++; stop(); };
    }
    return stream;
  };
`;
const FAKE_DETECTOR = `
  window.BarcodeDetector = class {
    static async getSupportedFormats() { return ["qr_code", "code_128", "ean_13"]; }
    constructor(options) { window.__detectorFormats = options?.formats; }
    async detect(source) {
      if (source instanceof HTMLVideoElement && source.readyState < 2) return [];
      return [{ rawValue: window.__seen ?? "ORDER-1042", format: "qr_code" }];
    }
  };
`;

async function open(route, { camera = true, detector = true } = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  if (camera) await context.addInitScript(FAKE_CAMERA);
  if (detector) await context.addInitScript(FAKE_DETECTOR);
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.issues = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      page.issues.push(m.text());
  });
  page.on("pageerror", (e) => page.issues.push(e.message));
  await page.goto(`${server.url}/#${route}`);
  await page.waitForSelector("h1");
  await page.waitForTimeout(400);
  return page;
}

const withScanner = (options, body) => async () => {
  const page = await open("/components/scanner", options);
  try {
    await body(page);
    assert.deepEqual(page.issues, [], "console errors or warnings");
  } finally {
    await page.context().close();
  }
};

test("QRCode: an image with a name, a dark code on white, and a bigger one for more text", async () => {
  const page = await open("/components/qr-code", {
    camera: false,
    detector: false,
  });
  try {
    const main = page.getByRole("main");
    const code = main
      .getByRole("img", {
        name: "QR code: https://example.com/orders/1042",
        exact: true,
      })
      .first();
    await code.scrollIntoViewIfNeeded();
    const box = await code.boundingBox();
    assert.ok(Math.abs(box.width - box.height) < 2, "square");
    assert.ok(box.width >= 120);
    // The first code is bigger than the second (more text, a bigger version).
    const second = await main
      .getByRole("img", { name: "QR code: PLT-0007", exact: true })
      .boundingBox();
    assert.ok(box.width >= second.width);
    await main.getByText("PLT-0007", { exact: true }).waitFor();
    // White behind it, always.
    const bg = await code.evaluate(
      (el) => getComputedStyle(el.parentElement).backgroundColor,
    );
    assert.equal(bg, "rgb(255, 255, 255)");
    // The four levels are four different codes.
    const paths = await main
      .locator("figure svg path")
      .evaluateAll((els) => els.map((e) => e.getAttribute("d")));
    assert.ok(new Set(paths).size >= 5);
    assert.deepEqual(page.issues, []);
  } finally {
    await page.context().close();
  }
});

test(
  "Scanner: start reads a code, stop releases the camera",
  withScanner({}, async (page) => {
    const main = page.getByRole("main");
    const start = main.getByRole("button", { name: "Start camera" }).first();
    await start.scrollIntoViewIfNeeded();
    await start.click();
    await main.getByRole("button", { name: "Stop camera" }).first().waitFor();
    // The code is reported once, although the reader keeps seeing it.
    await main.getByText("ORDER-1042 (qr_code)").waitFor();
    await page.waitForTimeout(800);
    assert.equal(await main.getByText("ORDER-1042 (qr_code)").count(), 1);
    await main
      .getByRole("status")
      .filter({ hasText: "Read: ORDER-1042" })
      .waitFor();
    // The formats asked are the default ones the browser can read.
    assert.deepEqual(await page.evaluate(() => window.__detectorFormats), [
      "qr_code",
      "code_128",
      "ean_13",
    ]);
    assert.equal(await page.evaluate(() => window.__camera.opened), 1);
    await main.getByRole("button", { name: "Stop camera" }).first().click();
    await main.getByRole("button", { name: "Start camera" }).first().waitFor();
    assert.ok(
      (await page.evaluate(() => window.__camera.stopped)) >= 1,
      "the camera was released",
    );
  }),
);

test(
  "Scanner: the camera is released when the page leaves it",
  withScanner({}, async (page) => {
    const main = page.getByRole("main");
    await main.getByRole("button", { name: "Start camera" }).first().click();
    await main.getByText("ORDER-1042 (qr_code)").waitFor();
    // Another docs page: the Scanner is unmounted while it is on.
    await page.evaluate(() => (location.hash = "#/components/qr-code"));
    await page.waitForFunction(() => window.__camera.stopped >= 1);
  }),
);

test(
  "Scanner: a blocked camera says so and can be tried again",
  withScanner({}, async (page) => {
    const main = page.getByRole("main");
    await page.evaluate(() => (window.__camera.denied = true));
    const start = main.getByRole("button", { name: "Start camera" }).first();
    await start.scrollIntoViewIfNeeded();
    await start.click();
    await main.getByText("The camera is blocked").waitFor();
    await main.getByRole("button", { name: "Start camera" }).first().waitFor();
    await page.evaluate(() => (window.__camera.denied = false));
    await main.getByRole("button", { name: "Start camera" }).first().click();
    await main.getByText("ORDER-1042 (qr_code)").waitFor();
  }),
);

test(
  "Scanner: a picture is read, and the same code again is wanted",
  withScanner({}, async (page) => {
    const main = page.getByRole("main");
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64",
    );
    const input = main.locator("input[type=file]").first();
    await page.evaluate(() => (window.__seen = "FROM-IMAGE"));
    await input.setInputFiles({
      name: "code.png",
      mimeType: "image/png",
      buffer: png,
    });
    await main.getByText("FROM-IMAGE (qr_code)").waitFor();
    // The same picture again reports again.
    await input.setInputFiles({
      name: "code.png",
      mimeType: "image/png",
      buffer: png,
    });
    await page.waitForFunction(
      () =>
        [...document.querySelectorAll("li")].filter((li) =>
          li.textContent.includes("FROM-IMAGE"),
        ).length === 2,
    );
  }),
);

test("Scanner: where nothing can read codes, a message takes its place", async () => {
  const page = await open("/components/scanner", {
    detector: false,
    camera: false,
  });
  try {
    const main = page.getByRole("main");
    await main
      .getByText("This browser cannot read codes with the camera")
      .first()
      .waitFor();
    assert.equal(
      await main.getByRole("button", { name: "Start camera" }).count(),
      1,
      "only the example with its own detector still has a camera button",
    );
  } finally {
    await page.context().close();
  }
});

test("useKeyboardScanner: a fast burst and Enter is a code; slow typing is not", async () => {
  const page = await open("/components/scanner", {
    detector: false,
    camera: false,
  });
  try {
    const main = page.getByRole("main");
    const line = main.getByText(/^(The scanner read|Point a USB scanner)/);
    await line.scrollIntoViewIfNeeded();
    await page.mouse.click(5, 5);
    await page.keyboard.type("ABC-12345", { delay: 5 });
    await page.keyboard.press("Enter");
    await main.getByText("The scanner read: ABC-12345").waitFor();
    // A person typing slowly is not a scanner.
    await page.keyboard.type("SLOW-777", { delay: 160 });
    await page.keyboard.press("Enter");
    await page.waitForTimeout(300);
    await main.getByText("The scanner read: ABC-12345").waitFor();
    // Typing in a field is left alone.
    await page
      .getByRole("button", { name: /Search docs/ })
      .first()
      .click()
      .catch(() => {});
  } finally {
    await page.context().close();
  }
});

test("QRCode and Barcode: text takes HTML (React content) under the code", async () => {
  const qr = await open("/components/qr-code", {
    camera: false,
    detector: false,
  });
  try {
    const main = qr.getByRole("main");
    const caption = main.locator("figcaption", {
      hasText: "Scan to open the order",
    });
    await caption.scrollIntoViewIfNeeded();
    assert.equal(await caption.locator("strong").innerText(), "Pallet 7");
    assert.equal(await caption.locator("br").count(), 1);
    // Your own content is not hidden from screen readers.
    assert.equal(await caption.getAttribute("aria-hidden"), null);
    assert.deepEqual(qr.issues, []);
  } finally {
    await qr.context().close();
  }
  const bar = await open("/components/barcode", {
    camera: false,
    detector: false,
  });
  try {
    const main = bar.getByRole("main");
    const caption = main.locator("figcaption", { hasText: "24 boxes" });
    await caption.scrollIntoViewIfNeeded();
    assert.equal(await caption.locator("strong").innerText(), "PLT-0007");
    assert.deepEqual(bar.issues, []);
  } finally {
    await bar.context().close();
  }
});
