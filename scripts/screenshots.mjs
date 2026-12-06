// Full-page screenshots of the built showcase at 390 px and 1280 px.
// Usage: pnpm --filter ui-kit build && pnpm --filter ui-kit shots [outDir]
// Uses the pre-installed Playwright/Chromium (do not install another).
import { createRequire } from "node:module";
import { preview } from "vite";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const out = resolve(process.argv[2] ?? "screenshots");
mkdirSync(out, { recursive: true });

const port = 4179;
const server = await preview({ preview: { port, strictPort: true }, logLevel: "error" });
const url = `http://localhost:${port}/cozy-ui/`;
const browser = await chromium.launch();
try {
  for (const width of [390, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const file = `${out}/showcase-${width}.png`;
    await page.screenshot({ path: file, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    console.log(file, overflow ? "HORIZONTAL OVERFLOW" : "ok", errors.length ? errors : "");
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
