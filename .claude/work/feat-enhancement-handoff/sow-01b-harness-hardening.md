# SOW 01b: harden the pointer-proof harness (no file watching, no hot updates, a reload fails, a port of its own)

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: 01 (`harness.mjs` exists, commit 96b56dc) · Parallel-safe: yes: it owns `scripts/spatial-pointer/harness.mjs` alone (SOW 02 to 04 only fill `proofs-*.mjs`; the parity track's SOW 09 owns the entry `scripts/spatial-pointer-proof.mjs`)_
_Status: todo · Assignee: implementer_

## Goal
`review-sow-01.md` found a proof failing once with the page back at its first state, and a screenshot that could be blank: the proof's dev server watches the tree, and any process that rewrites a file in it (the token build rewrites `src/spatial/tokens.ts` and `src/styles/tokens.css`) makes vite push a hot update that remounts the demo. This SOW makes that impossible and, if it still happens, a failure that says so; and lets several worktrees run proofs side by side. It serves "A proof is repeatable" (Taste) and "Truth first: failed is failed".

## Rules for this SOW (read first)
- Apply the patch below to `scripts/spatial-pointer/harness.mjs`, or write the file as the full text at the end: the two are the same. Do not rename, reorder or "improve" anything.
- Leave everything uncommitted. Never write a file into the repository root. Scratch files go in `/tmp`.

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `scripts/spatial-pointer/harness.mjs` | the patch below |

## API (exact)
```js
export const PORT: number;                 // SPATIAL_POINTER_PORT (an integer from 1024 to 65535), else 4185
export async function startServer();       // vite with server: { port: PORT, strictPort: true, watch: null, hmr: false } and a cacheDir of its own; prints "spatial-pointer: dev server on http://localhost:<PORT>/cozy-ui/ (no file watching, no hot updates)"
export function assertStable(page): void;  // throws "page reloaded during the proof (<why>)" once the page navigated again or heard a [vite] hot updated / page reload / full reload / invalidate message after openDemo returned
// openDemo, press, status and waitWhere call assertStable; a page that lost its hook after a reload says so instead of "window.__where is not a function"
```

## The patch
```diff
diff --git a/scripts/spatial-pointer/harness.mjs b/scripts/spatial-pointer/harness.mjs
index 1e86bd5..ddbf544 100644
--- a/scripts/spatial-pointer/harness.mjs
+++ b/scripts/spatial-pointer/harness.mjs
@@ -1,5 +1,7 @@
 // Shared by every proof: the dev server, the browser, opening a demo page, pressing a 3D control with the real
 // mouse, and reading what the page shows. Uses the pre-installed Playwright (never `playwright install`).
+import { tmpdir } from "node:os";
+import { join } from "node:path";
 import { createRequire } from "node:module";
 import { fileURLToPath } from "node:url";
 import { createServer } from "vite";
@@ -9,7 +11,14 @@ const require = createRequire(import.meta.url);
 const { chromium } = require("playwright");
 
 export const REPO = fileURLToPath(new URL("../../", import.meta.url));
-export const PORT = 4185;
+/** The port of the proof's own dev server: SPATIAL_POINTER_PORT, or 4185. One per worktree lets proofs run side by side. */
+export const PORT = (() => {
+  const given = process.env.SPATIAL_POINTER_PORT;
+  if (given === undefined) return 4185;
+  const port = Number(given);
+  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error(`SPATIAL_POINTER_PORT must be a port from 1024 to 65535, got "${given}"`);
+  return port;
+})();
 export const VIEWPORT = { width: 1280, height: 900 };
 
 /** Throws, which is how a proof fails. */
@@ -17,12 +26,23 @@ export function check(condition, message) {
   if (!condition) throw new Error(message);
 }
 
-/** Starts the vite dev server of the repo on PORT. SPATIAL_POINTER_URL=http://localhost:4184/cozy-ui/ reuses a running one instead. */
+/**
+ * Starts the vite dev server of the repo on PORT (strict: a taken port is an error, never another port). SPATIAL_POINTER_URL=
+ * http://localhost:4184/cozy-ui/ reuses a running one instead. The server does not watch the tree and sends no hot updates: a
+ * hook or another session rewriting a file (tokens.ts, tokens.css) would otherwise reload the page under a proof. Its
+ * dependency cache is its own, so it does not rewrite the one the owner's server on 4184 reads.
+ */
 export async function startServer() {
   const external = process.env.SPATIAL_POINTER_URL;
   if (external) return { base: external.replace(/\/?$/, "/"), close: async () => {} };
-  const server = await createServer({ root: REPO, logLevel: "silent", server: { port: PORT, strictPort: true } });
+  const server = await createServer({
+    root: REPO,
+    logLevel: "silent",
+    cacheDir: join(tmpdir(), `spatial-pointer-vite-${PORT}`),
+    server: { port: PORT, strictPort: true, watch: null, hmr: false },
+  });
   await server.listen();
+  console.log(`spatial-pointer: dev server on http://localhost:${PORT}/cozy-ui/ (no file watching, no hot updates)`);
   return { base: `http://localhost:${PORT}/cozy-ui/`, close: () => server.close() };
 }
 
@@ -49,14 +69,39 @@ export async function openDemo(browser, base, slug) {
   // The scene has mounted once its controls have put their a11y mirror nodes in the page (slow on a cold dev server).
   await page.waitForSelector("[data-spatial-mirror]", { state: "attached", timeout: 60000 });
   await page.waitForTimeout(3000);
+  watchForReload(page);
   return { page, errors };
 }
 
+/**
+ * From here on a page that loads again, or that hears the dev server's hot update, is not the page the proof pressed: it
+ * is reset to its first state. `reloads` says so, and assertStable turns it into the failure it is.
+ */
+function watchForReload(page) {
+  page.reloads = [];
+  page.on("framenavigated", (frame) => {
+    if (frame === page.mainFrame()) page.reloads.push(`navigated to ${frame.url()}`);
+  });
+  page.on("console", (message) => {
+    if (/\[vite\] (hot updated|page reload|full reload|invalidate)/.test(message.text())) page.reloads.push(message.text());
+  });
+}
+
+/** Fails the proof, saying why, when its page reloaded after it was opened. */
+export function assertStable(page) {
+  if (page.reloads?.length) throw new Error(`page reloaded during the proof (${page.reloads[0]})`);
+}
+
 /** The page coordinates of the nth pressable object for spec ({ label } or { marker }), polled until `ms` has passed; null if none. */
 export async function waitWhere(page, spec, nth = 0, ms = 20000) {
   const started = Date.now();
   for (;;) {
-    const at = await page.evaluate(([s, n]) => window.__where(s, n), [spec, nth]);
+    assertStable(page);
+    // A page that reloaded has lost the hook: say that, not "__where is not a function".
+    const at = await page.evaluate(([s, n]) => window.__where(s, n), [spec, nth]).catch((error) => {
+      assertStable(page);
+      throw error;
+    });
     if (at) return at;
     if (Date.now() - started > ms) return null;
     await page.waitForTimeout(250);
@@ -77,15 +122,18 @@ export async function press(page, spec, { nth, settle = 1200, wait = 20000 } = {
   await page.waitForTimeout(100);
   await page.mouse.up();
   await page.waitForTimeout(settle);
+  assertStable(page);
   return at;
 }
 
 /** The demo's status line (SpatialDemoFrame's aria-live span); a sentence saying so when the page has no such line (the app crashed). */
-export const status = (page) =>
-  page.evaluate(() => {
+export const status = async (page) => {
+  assertStable(page);
+  return page.evaluate(() => {
     const line = document.querySelector('div.ml-auto.text-xs > span[aria-live="polite"]');
     return line ? line.textContent : "(no status line: the page is blank, the app crashed)";
   });
+};
 
 /** The a11y mirror nodes that match a selector, as plain data. */
 export const mirror = (page, selector) =>
```

## Acceptance checks
Use a port of your own and your own worktree: `export SPATIAL_POINTER_PORT=4196` (any free port from 4190; the default 4185 may be taken by another session, which is the reason for the variable).
- [ ] `node --check scripts/spatial-pointer/harness.mjs` prints nothing.
- [ ] The race, three passes in a row (observed on the architect's run): in one shell `while true; do touch src/spatial/tokens.ts src/styles/tokens.css; sleep 0.4; done`, in another run three times `SPATIAL_POINTER_ONLY=select-single,select-multiple,menu-trigger node scripts/spatial-pointer-proof.mjs /tmp/sp-race`. Each run prints `spatial-pointer: dev server on http://localhost:4196/cozy-ui/ (no file watching, no hot updates)`, then `PASS select-single`, `PASS select-multiple`, `PASS menu-trigger` and `3 of 3 proofs passed.` Stop the touch loop.
- [ ] Could the old harness be made to fail? Yes (observed): the same loop with the harness as committed (only its port changed) gave `0 of 3 proofs passed` twice, every proof timing out (`page.waitForSelector: Timeout 60000ms exceeded`, `page.goto: Timeout 30000ms exceeded`): with a rewrite every 0.4 s the page never settles. The reviewer's milder race (one press landing on a remounting page) is the same cause; the loop shows the harness could not be run at all under writes, and now it can.
- [ ] Negative (a reload is reported, not blamed on the control): create `scripts/spatial-pointer/proofs-zz.mjs` with
  `import { status } from "./harness.mjs"; export const proofs = [{ name: "reload-probe", page: "spatial-select", async run({ page }) { await page.reload(); return await status(page); } }];`
  and, with the parity track's glob entry (parity SOW 09) in place, run `SPATIAL_POINTER_ONLY=reload-probe node scripts/spatial-pointer-proof.mjs /tmp/sp-reload`: it prints `FAIL reload-probe: page reloaded during the proof (navigated to http://localhost:<port>/cozy-ui/docs/components/spatial-select)` (observed) and exits 1. Delete the file. (With the entry as it is today, which names its modules, add the proof to `proofs-select.mjs` for the check and take it out again.)
- [ ] `SPATIAL_POINTER_PORT=80 node scripts/spatial-pointer-proof.mjs` throws `Error: SPATIAL_POINTER_PORT must be a port from 1024 to 65535, got "80"` (observed).
- [ ] With the port taken, the run fails at once with vite's "Port 4196 is already in use" (strictPort): it never starts a second server on another port.
- [ ] `git status --short` lists only `scripts/spatial-pointer/harness.mjs`.

## Do not touch
`scripts/spatial-pointer-proof.mjs`, `browser-hook.mjs`, every `proofs-*.mjs`, `package.json`, `src/`.

## Commit
Leave uncommitted.

## Amendments
_none_

## Full text of `scripts/spatial-pointer/harness.mjs` after the patch (same as the patch result; `ref/scripts/spatial-pointer/harness.mjs`)
```js
// Shared by every proof: the dev server, the browser, opening a demo page, pressing a 3D control with the real
// mouse, and reading what the page shows. Uses the pre-installed Playwright (never `playwright install`).
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { installHook } from "./browser-hook.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

export const REPO = fileURLToPath(new URL("../../", import.meta.url));
/** The port of the proof's own dev server: SPATIAL_POINTER_PORT, or 4185. One per worktree lets proofs run side by side. */
export const PORT = (() => {
  const given = process.env.SPATIAL_POINTER_PORT;
  if (given === undefined) return 4185;
  const port = Number(given);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error(`SPATIAL_POINTER_PORT must be a port from 1024 to 65535, got "${given}"`);
  return port;
})();
export const VIEWPORT = { width: 1280, height: 900 };

/** Throws, which is how a proof fails. */
export function check(condition, message) {
  if (!condition) throw new Error(message);
}

/**
 * Starts the vite dev server of the repo on PORT (strict: a taken port is an error, never another port). SPATIAL_POINTER_URL=
 * http://localhost:4184/cozy-ui/ reuses a running one instead. The server does not watch the tree and sends no hot updates: a
 * hook or another session rewriting a file (tokens.ts, tokens.css) would otherwise reload the page under a proof. Its
 * dependency cache is its own, so it does not rewrite the one the owner's server on 4184 reads.
 */
export async function startServer() {
  const external = process.env.SPATIAL_POINTER_URL;
  if (external) return { base: external.replace(/\/?$/, "/"), close: async () => {} };
  const server = await createServer({
    root: REPO,
    logLevel: "silent",
    cacheDir: join(tmpdir(), `spatial-pointer-vite-${PORT}`),
    server: { port: PORT, strictPort: true, watch: null, hmr: false },
  });
  await server.listen();
  console.log(`spatial-pointer: dev server on http://localhost:${PORT}/cozy-ui/ (no file watching, no hot updates)`);
  return { base: `http://localhost:${PORT}/cozy-ui/`, close: () => server.close() };
}

export function launchBrowser() {
  return chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
}

/**
 * Opens /docs/components/<slug> with the hook installed, the canvas scrolled into view (a canvas off screen
 * projects to a y the mouse cannot reach) and the scene committed. `errors` collects the page's uncaught errors,
 * except React's dev-only "Hydration failed", which is noise.
 */
export async function openDemo(browser, base, slug) {
  const page = await browser.newPage({ viewport: VIEWPORT });
  const errors = [];
  page.on("pageerror", (error) => {
    if (!/Hydration failed/.test(error.message)) errors.push(error.message);
  });
  await page.addInitScript(installHook);
  await page.goto(`${base}docs/components/${slug}`, { waitUntil: "networkidle" });
  await page.waitForSelector("canvas", { timeout: 20000 });
  await page.evaluate(() => document.querySelector("canvas").scrollIntoView({ block: "center" }));
  await page.waitForFunction(() => typeof window.__rootCount === "function" && window.__rootCount() > 0, null, { timeout: 20000 });
  // The scene has mounted once its controls have put their a11y mirror nodes in the page (slow on a cold dev server).
  await page.waitForSelector("[data-spatial-mirror]", { state: "attached", timeout: 60000 });
  await page.waitForTimeout(3000);
  watchForReload(page);
  return { page, errors };
}

/**
 * From here on a page that loads again, or that hears the dev server's hot update, is not the page the proof pressed: it
 * is reset to its first state. `reloads` says so, and assertStable turns it into the failure it is.
 */
function watchForReload(page) {
  page.reloads = [];
  page.on("framenavigated", (frame) => {
    if (frame === page.mainFrame()) page.reloads.push(`navigated to ${frame.url()}`);
  });
  page.on("console", (message) => {
    if (/\[vite\] (hot updated|page reload|full reload|invalidate)/.test(message.text())) page.reloads.push(message.text());
  });
}

/** Fails the proof, saying why, when its page reloaded after it was opened. */
export function assertStable(page) {
  if (page.reloads?.length) throw new Error(`page reloaded during the proof (${page.reloads[0]})`);
}

/** The page coordinates of the nth pressable object for spec ({ label } or { marker }), polled until `ms` has passed; null if none. */
export async function waitWhere(page, spec, nth = 0, ms = 20000) {
  const started = Date.now();
  for (;;) {
    assertStable(page);
    // A page that reloaded has lost the hook: say that, not "__where is not a function".
    const at = await page.evaluate(([s, n]) => window.__where(s, n), [spec, nth]).catch((error) => {
      assertStable(page);
      throw error;
    });
    if (at) return at;
    if (Date.now() - started > ms) return null;
    await page.waitForTimeout(250);
  }
}

/**
 * A real press: the mouse moves there first (so pointerover fires), goes down, up, and the page settles. Fails if
 * nothing is there to press, or if the lookup is not exactly one object (when `nth` is given: if there are not more than `nth`).
 */
export async function press(page, spec, { nth, settle = 1200, wait = 20000 } = {}) {
  const at = await waitWhere(page, spec, nth ?? 0, wait);
  check(at, `nothing pressable found for ${JSON.stringify(spec)} (nth ${nth ?? 0}) after ${wait} ms`);
  check(nth === undefined ? at.count === 1 : at.count > nth, `${JSON.stringify(spec)} matched ${at.count} objects; expected ${nth === undefined ? "exactly 1" : `more than ${nth}`}`);
  await page.mouse.move(at.x, at.y);
  await page.waitForTimeout(200);
  await page.mouse.down();
  await page.waitForTimeout(100);
  await page.mouse.up();
  await page.waitForTimeout(settle);
  assertStable(page);
  return at;
}

/** The demo's status line (SpatialDemoFrame's aria-live span); a sentence saying so when the page has no such line (the app crashed). */
export const status = async (page) => {
  assertStable(page);
  return page.evaluate(() => {
    const line = document.querySelector('div.ml-auto.text-xs > span[aria-live="polite"]');
    return line ? line.textContent : "(no status line: the page is blank, the app crashed)";
  });
};

/** The a11y mirror nodes that match a selector, as plain data. */
export const mirror = (page, selector) =>
  page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)].map((e) => ({
        role: e.getAttribute("role"),
        text: e.textContent,
        label: e.getAttribute("aria-label"),
        checked: e.getAttribute("aria-checked"),
        selected: e.getAttribute("aria-selected"),
        expanded: e.getAttribute("aria-expanded"),
        pressed: e.getAttribute("aria-pressed"),
      })),
    selector,
  );

/** The one mirror node with exactly this text; fails if there is none. */
export async function mirrorNode(page, selector, text) {
  const nodes = (await mirror(page, selector)).filter((n) => n.text === text);
  check(nodes.length >= 1, `no mirror node "${text}" for ${selector}`);
  return nodes[0];
}

/** The largest difference between two camera poses (position and quaternion). */
export const poseDelta = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
```
