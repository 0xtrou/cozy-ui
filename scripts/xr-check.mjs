// Proves that Cozy Spatial enters WebXR: an emulated Meta Quest 3 (installed by @0xtrou/cozy-ui-xr-emulator through
// the docs flag ?xr=emulate) enters immersive-vr, then immersive-ar, on the Spatial Button docs page; the scene is
// in view at the headset's default pose; nothing throws; exactly one copy of three is loaded. It does NOT prove
// frame rate, optics, multiview or a real GPU (Chromium runs on SwiftShader).
// Usage: pnpm build && pnpm xr [outDir]      (never builds: it needs dist/)
// Exit: 0 passed, 1 an assertion failed, 2 dist/ is missing. Uses the pre-installed Playwright/Chromium.
import { createRequire } from "node:module";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { preview } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }

const PORT = Number(process.env.XR_PORT ?? 4181);
const PAGE = "/cozy-ui/docs/components/spatial-button/";
const STAGE = '[data-slot="spatial-stage"]';
const CHROMIUM_ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const MIN_COLORS = 150; // blank if fewer distinct colours (4 bits per channel)
const MAX_TOP_SHARE = 0.97; // blank if more of the pixels are one colour
const ALLOWED_ERRORS = [/Offer superseded by a new offerSession call/];
const failures = [];
const check = (ok, message) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${message}`);
  if (!ok) failures.push(message);
};

if (!existsSync(join(root, "dist/index.html"))) {
  console.error('dist/ is missing: run "pnpm build" first.');
  process.exit(2);
}
const outDir = resolve(process.argv[2] ?? join(root, "xr-shots"));
mkdirSync(outDir, { recursive: true });
const files = [];
const watchdog = setTimeout(() => {
  console.error("xr check timed out after 240 s");
  process.exit(1);
}, 240_000);
watchdog.unref();

const server = await preview({ root, preview: { port: PORT, strictPort: true }, logLevel: "error" });
let browser;
try {
  browser = await chromium.launch({ args: CHROMIUM_ARGS });
  const url = `http://localhost:${PORT}${PAGE}`;

  // Assertion 0: without the flag the page has no WebXR runtime.
  const plain = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await plain.goto(url, { waitUntil: "networkidle" });
  const native = await plain.evaluate(async () =>
    navigator.xr
      ? [await navigator.xr.isSessionSupported("immersive-vr").catch(() => false), await navigator.xr.isSessionSupported("immersive-ar").catch(() => false)]
      : [false, false],
  );
  await plain.close();
  check(!native[0] && !native[1], "without ?xr=emulate the page has no WebXR runtime");

  const pageErrors = [];
  const consoleErrors = [];
  const threeCopies = [];
  const emulatorChunks = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("pageerror", (e) => pageErrors.push(e.message));
  page.on("console", (m) => {
    const text = m.text();
    if (m.type() === "error" && !ALLOWED_ERRORS.some((re) => re.test(text))) consoleErrors.push(text);
    if (/Multiple instances of Three\.js/.test(text)) threeCopies.push(text);
  });
  page.on("request", (r) => {
    if (/\/emulate-[^/]*\.js/.test(r.url())) emulatorChunks.push(r.url());
  });

  /** Screenshot of the stage, then whether it is blank, decoded in the page (no image library). */
  async function shot(name) {
    const file = join(outDir, name + ".png");
    const buffer = await page.locator(STAGE).screenshot({ path: file });
    files.push(file);
    const { colors, topShare } = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = "data:image/png;base64," + b64;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const counts = new Map();
      for (let i = 0; i < data.length; i += 4) {
        const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      let top = 0;
      for (const n of counts.values()) if (n > top) top = n;
      return { colors: counts.size, topShare: top / (data.length / 4) };
    }, buffer.toString("base64"));
    check(colors >= MIN_COLORS && topShare <= MAX_TOP_SHARE, `${name}: the scene is in view (colors ${colors}, top share ${topShare.toFixed(3)})`);
  }
  const sessions = () => page.evaluate(() => window.__xrSessions.map((s) => ({ mode: s.mode, ended: s.ended })));
  const endLast = async () => {
    await page.evaluate(() => window.__xrSessions.at(-1).session.end());
    await page.waitForFunction(() => window.__xrSessions.at(-1).ended, null, { timeout: 10000 });
  };
  const radio = (label) => page.locator('[aria-label="Spatial input mode"] [role="radio"]', { hasText: new RegExp(`^${label}$`) });

  try {
    await page.goto(url + "?xr=emulate", { waitUntil: "networkidle" });
    await page.waitForSelector(`${STAGE} canvas`, { timeout: 20000 });
    await page.waitForTimeout(2500);
    // Record sessions after the page is up, so it wraps the emulator's navigator.xr.
    await page.evaluate(() => {
      const xr = navigator.xr;
      const request = xr.requestSession.bind(xr);
      window.__xrSessions = [];
      xr.requestSession = async (mode, init) => {
        const session = await request(mode, init);
        const record = { mode, session, ended: false };
        session.addEventListener("end", () => {
          record.ended = true;
        });
        window.__xrSessions.push(record);
        return session;
      };
    });
    const supported = await page.evaluate(async () => [await navigator.xr.isSessionSupported("immersive-vr"), await navigator.xr.isSessionSupported("immersive-ar")]);
    check(supported[0] && supported[1], "with ?xr=emulate the headset supports immersive-vr and immersive-ar");
    await shot("desktop");

    await radio("VR").click();
    await page.getByRole("button", { name: "Enter WebXR VR" }).click();
    await page.waitForFunction(() => window.__xrSessions.length === 1, null, { timeout: 15000 });
    const vr = await sessions();
    check(vr.length === 1 && vr[0].mode === "immersive-vr" && !vr[0].ended, "an immersive-vr session started");
    check((await page.getByRole("button", { name: "In VR" }).count()) === 1, 'the stage shows "In VR"');
    await page.waitForTimeout(2000);
    await shot("vr");
    await endLast();

    await radio("AR").click();
    await page.getByRole("button", { name: "Enter WebXR AR" }).click();
    await page.waitForFunction(() => window.__xrSessions.length === 2, null, { timeout: 15000 });
    const ar = await sessions();
    check(ar.length === 2 && ar[1].mode === "immersive-ar" && !ar[1].ended, "an immersive-ar session started");
    await page.waitForTimeout(2000);
    await shot("ar");
    await endLast();

    check(pageErrors.length === 0, "the page threw no error" + (pageErrors.length ? ": " + pageErrors[0] : ""));
    check(consoleErrors.length === 0, "no console error" + (consoleErrors.length ? ": " + consoleErrors[0] : ""));
    check(threeCopies.length === 0 && typeof (await page.evaluate(() => window.__THREE__)) === "string", "exactly one copy of three is loaded");
    check(emulatorChunks.length === 0, "the @pmndrs/xr emulator chunk (devui, sem, a second three) was never loaded");
  } catch (e) {
    check(false, "the run stopped: " + String(e.message).split("\n")[0]);
    await page.screenshot({ path: join(outDir, "failure.png") }).catch(() => {});
  }
} finally {
  await browser?.close();
  await server.close();
}
console.log("screenshots:");
for (const file of files) console.log("  " + file);
console.log(failures.length ? `xr check FAILED (${failures.length})` : "xr check passed");
console.log("SwiftShader, no GPU: proves sessions, rendering and errors, not frame rate, optics or multiview.");
process.exit(failures.length ? 1 : 0);
