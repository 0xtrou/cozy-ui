# SOW 01: harness, entry script and the select proofs

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: none · Parallel-safe: no (creates the shared files; SOW 02, 03 and 04 start after it)_
_Status: todo · Assignee: implementer_

## Goal
Create the `pnpm spatial:pointer` entry script, its shared harness (dev server, browser, page hook, real-mouse press, page readers) and the select proofs, so a reviewer can re-run the pointer proof instead of trusting it. Serves the conviction's "A proof is repeatable: a script in the repo" and the Done-means item "`pnpm spatial:pointer` runs every pointer proof".

## Rules for this SOW (read first)
- Write the file contents below **exactly as given**. Do not rename, reorder, "improve", add comments, or change a number or a string. If something looks wrong, stop and report it; do not fix it.
- Leave everything **uncommitted** (no `git add`, no `git commit`). Opus commits.
- Never write a file into the repository root. Scratch files go in `/tmp`.
- Do not touch anything under `src/`, `public/`, `packages/`, `tests/`, `registry.json`. Do not stop or restart the dev server on port 4184 (it is the owner's).
- The dev-only React error "Hydration failed ..." is noise. The harness already filters it; do not add code for it.
- Port 4185 must be free (`curl -s -o /dev/null -w "%{http_code}" http://localhost:4185/` prints `000`) before a run; the script starts and stops its own server there.
- A full run takes minutes; give long commands a timeout of at least 300000 ms (or run them in the background and wait).
- Known traps (each one is already handled in the code below, which is why you must not edit it): in R3F 9.8.2 a host fiber's `stateNode` is an instance and the THREE object is `.object`; the canvas is scrolled into view before anything is projected (off-screen y misses silently); `mouse.move` comes before `mouse.down` so pointerover fires; a board is given time to open before a row is pressed.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `scripts/spatial-pointer-proof.mjs` | the entry (code below) |
| create | `scripts/spatial-pointer/browser-hook.mjs` | the in-page hook and lookups (code below) |
| create | `scripts/spatial-pointer/harness.mjs` | server, browser, `openDemo`, `press`, readers (code below) |
| create | `scripts/spatial-pointer/proofs-select.mjs` | the two select proofs (code below) |
| create | `scripts/spatial-pointer/proofs-menu.mjs` | a stub: the single line `export const proofs = [];` plus a newline (SOW 02 fills it) |
| create | `scripts/spatial-pointer/proofs-facet.mjs` | the same one-line stub (SOW 02) |
| create | `scripts/spatial-pointer/proofs-scroller.mjs` | the same one-line stub (SOW 03) |
| create | `scripts/spatial-pointer/proofs-map.mjs` | the same one-line stub (SOW 04) |
| modify | `package.json` | one line in `scripts`, right after the `"spatial:check": ...` line |

## API (exact)
Proof module contract, which SOW 02, 03 and 04 rely on:
```js
// every proofs-*.mjs exports:
export const proofs = [{ name: string, page: string /* slug under /docs/components/ */, run: async ({ page, errors }) => string /* evidence */ }];
// run throws (via check) to fail; the returned string is printed after "PASS <name>: "
```
Harness exports (all in `harness.mjs`): `check(cond, msg)`, `startServer()`, `launchBrowser()`, `openDemo(browser, base, slug)`, `waitWhere(page, spec, nth, ms)`, `press(page, spec, {nth, settle, wait})`, `status(page)`, `mirror(page, selector)`, `mirrorNode(page, selector, text)`, `poseDelta(a, b)`, `REPO`, `PORT`, `VIEWPORT`.
`spec` is `{ label: "Corn" }` (a component whose `label` prop is that) or `{ marker: "Morning market" }` (a component whose `marker.label` is that).

## Steps
1. Create `scripts/spatial-pointer/` and write the three files and the select proofs below, byte for byte.
2. Create the four stub files, each containing exactly `export const proofs = [];` and a newline.
3. In `package.json` add, on a new line right after the `"spatial:check"` line, exactly: `    "spatial:pointer": "node scripts/spatial-pointer-proof.mjs",` (4 spaces of indent, trailing comma, keep the JSON valid).

### `scripts/spatial-pointer/browser-hook.mjs`
```js
// Runs INSIDE the page (Playwright serialises it with toString): it may not use anything from this module.
// Installs a minimal React DevTools hook before the app loads, so every committed React root is remembered, and
// defines the lookups the proofs call: window.__rootCount, __where, __thumbWhere, __camera.
export function installHook() {
  const roots = new Set();
  let nextId = 0;
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    renderers: new Map(),
    supportsFiber: true,
    isDisabled: false,
    inject(renderer) {
      nextId += 1;
      this.renderers.set(nextId, renderer);
      return nextId;
    },
    onCommitFiberRoot(_id, root) {
      roots.add(root);
    },
    onCommitFiberUnmount() {},
    onPostCommitFiberRoot() {},
    checkDCE() {},
  };

  // An R3F root's containerInfo is the zustand store: getState() is the live { camera, gl, scene, ... }.
  const stores = () => [...roots].filter((root) => root.containerInfo && typeof root.containerInfo.getState === "function");
  // R3F 9: a host fiber's stateNode is an instance; the THREE object is its .object.
  const objectOf = (fiber) => {
    const node = fiber.stateNode;
    return node ? (node.isObject3D ? node : node.object) : null;
  };
  const matches = (spec, props) => (spec.label !== undefined ? props.label === spec.label : !!(props.marker && props.marker.label === spec.marker));

  // Every host object that takes onPointerDown under a component whose props match `spec` ({ label } or { marker }).
  const find = (spec) => {
    const hits = [];
    for (const root of stores()) {
      const store = root.containerInfo.getState();
      const walk = (first, inside) => {
        for (let fiber = first; fiber; fiber = fiber.sibling) {
          const props = fiber.memoizedProps;
          const here = inside || (typeof fiber.type !== "string" && !!props && matches(spec, props));
          const object = typeof fiber.type === "string" ? objectOf(fiber) : null;
          if (here && object && object.isObject3D && props && props.onPointerDown) hits.push({ object, store });
          else if (fiber.child) walk(fiber.child, here);
        }
      };
      walk(root.current.child, false);
    }
    return hits;
  };

  const toPage = (point, store) => {
    point.project(store.camera);
    const rect = store.gl.domElement.getBoundingClientRect();
    return { x: rect.left + ((point.x + 1) / 2) * rect.width, y: rect.top + ((1 - point.y) / 2) * rect.height };
  };

  window.__rootCount = () => stores().length;

  // The page coordinates of the centre of the nth pressable object for `spec`, or null. `count` is how many matched.
  window.__where = (spec, nth) => {
    const hits = find(spec);
    const hit = hits[nth];
    if (!hit || !hit.object.geometry) return null;
    const { object, store } = hit;
    object.updateWorldMatrix(true, true);
    if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
    const box = object.geometry.boundingBox;
    const centre = box.min.clone().add(box.max).multiplyScalar(0.5).applyMatrix4(object.matrixWorld);
    return { ...toPage(centre, store), count: hits.length };
  };

  // The scrollbar thumb of a SpatialScroller has no label and no handler of its own: it is the SpatialSurface drawn
  // with tone "reward", a shade, flat relief, plain finish and no border or band; its parent group (thumbRef) is
  // moved every frame to where the thumb is. Page coordinates of that group's origin (the thumb's centre).
  window.__thumbWhere = () => {
    const found = [];
    for (const root of stores()) {
      const store = root.containerInfo.getState();
      const walk = (first) => {
        for (let fiber = first; fiber; fiber = fiber.sibling) {
          const p = fiber.memoizedProps;
          if (typeof fiber.type !== "string" && p && p.tone === "reward" && p.shade && p.relief === "flat" && p.finish === "plain" && p.border === 0 && p.band === 0 && p.animate === false) {
            let host = fiber.return;
            while (host && typeof host.type !== "string") host = host.return;
            const group = host && objectOf(host);
            if (group) found.push({ group, store });
          } else if (fiber.child) walk(fiber.child);
        }
      };
      walk(root.current.child);
    }
    if (!found.length) return null;
    const { group, store } = found[0];
    group.updateWorldMatrix(true, false);
    const at = group.position.clone();
    group.getWorldPosition(at);
    return { ...toPage(at, store), count: found.length };
  };

  // The first store's camera: position then quaternion, 7 numbers.
  window.__camera = () => {
    const store = stores()[0].containerInfo.getState();
    const c = store.camera;
    return [c.position.x, c.position.y, c.position.z, c.quaternion.x, c.quaternion.y, c.quaternion.z, c.quaternion.w];
  };
}
```

### `scripts/spatial-pointer/harness.mjs`
```js
// Shared by every proof: the dev server, the browser, opening a demo page, pressing a 3D control with the real
// mouse, and reading what the page shows. Uses the pre-installed Playwright (never `playwright install`).
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { installHook } from "./browser-hook.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

export const REPO = fileURLToPath(new URL("../../", import.meta.url));
export const PORT = 4185;
export const VIEWPORT = { width: 1280, height: 900 };

/** Throws, which is how a proof fails. */
export function check(condition, message) {
  if (!condition) throw new Error(message);
}

/** Starts the vite dev server of the repo on PORT. SPATIAL_POINTER_URL=http://localhost:4184/cozy-ui/ reuses a running one instead. */
export async function startServer() {
  const external = process.env.SPATIAL_POINTER_URL;
  if (external) return { base: external.replace(/\/?$/, "/"), close: async () => {} };
  const server = await createServer({ root: REPO, logLevel: "silent", server: { port: PORT, strictPort: true } });
  await server.listen();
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
  return { page, errors };
}

/** The page coordinates of the nth pressable object for spec ({ label } or { marker }), polled until `ms` has passed; null if none. */
export async function waitWhere(page, spec, nth = 0, ms = 20000) {
  const started = Date.now();
  for (;;) {
    const at = await page.evaluate(([s, n]) => window.__where(s, n), [spec, nth]);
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
  return at;
}

/** The demo's status line (SpatialDemoFrame's aria-live span); a sentence saying so when the page has no such line (the app crashed). */
export const status = (page) =>
  page.evaluate(() => {
    const line = document.querySelector('div.ml-auto.text-xs > span[aria-live="polite"]');
    return line ? line.textContent : "(no status line: the page is blank, the app crashed)";
  });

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

### `scripts/spatial-pointer/proofs-select.mjs`
```js
import { check, mirror, mirrorNode, press, status } from "./harness.mjs";

export const proofs = [
  {
    name: "select-single",
    page: "spatial-select",
    async run({ page }) {
      const before = await status(page);
      check(before.startsWith("Crop: rice."), `unexpected status before the press: "${before}"`);
      const riceBefore = await mirrorNode(page, '[role="option"]', "Rice");
      const cornBefore = await mirrorNode(page, '[role="option"]', "Corn");
      check(riceBefore.selected === "true" && cornBefore.selected === "false", "Rice should start selected and Corn not");
      const cropBefore = await mirrorNode(page, '[role="combobox"]', "Crop");
      check(cropBefore.expanded === "true", `the Crop board should start open, aria-expanded is ${cropBefore.expanded}`);
      await press(page, { label: "Corn" });
      const after = await status(page);
      check(after === "Crop: corn.", `status after pressing Corn is "${after}", expected "Crop: corn."`);
      // A single select closes its board when a row is chosen: the options leave the mirror and the trigger collapses.
      const options = await mirror(page, '[role="option"]');
      const crop = await mirrorNode(page, '[role="combobox"]', "Crop");
      check(crop.expanded === "false", `the Crop trigger should have collapsed, aria-expanded is ${crop.expanded}`);
      check(options.every((o) => !["Rice", "Corn", "Sweet potato"].includes(o.text)), "the Crop board is still in the mirror after a row was chosen");
      return `status "Crop: rice. ..." -> "${after}"; Crop trigger aria-expanded ${cropBefore.expanded} -> ${crop.expanded}; Corn aria-selected ${cornBefore.selected} before the press`;
    },
  },
  {
    name: "select-multiple",
    page: "spatial-select",
    async run({ page }) {
      const trigger = () => mirrorNode(page, '[role="combobox"]', "Toppings");
      const closed = await trigger();
      check(closed.expanded === "false", `Toppings trigger should start collapsed, aria-expanded is ${closed.expanded}`);
      await press(page, { label: "Toppings" });
      const open = await trigger();
      check(open.expanded === "true", `pressing the Toppings trigger did not open it, aria-expanded is ${open.expanded}`);
      await press(page, { label: "Mushrooms" });
      const first = await status(page);
      check(first === "Toppings: eggs, mushrooms.", `status after Mushrooms is "${first}"`);
      await press(page, { label: "Cheese" });
      const second = await status(page);
      check(second === "Toppings: eggs, mushrooms, cheese.", `status after Cheese is "${second}"`);
      const still = await trigger();
      check(still.expanded === "true", "the board closed after a row was pressed; a multiple select stays open");
      const mushrooms = await mirrorNode(page, '[role="option"]', "Mushrooms");
      return `Toppings aria-expanded ${closed.expanded} -> ${open.expanded}; status -> "${first}" -> "${second}"; board still open; Mushrooms aria-selected ${mushrooms.selected}`;
    },
  },
];
```

### `scripts/spatial-pointer-proof.mjs`
```js
// Pointer proofs of the Spatial components: real mouse presses on the real canvas of the docs pages, read back from
// the page. Usage: pnpm spatial:pointer [outDir]. Prints PASS/FAIL per proof, writes a screenshot per proof into
// outDir (default: a new temp directory), exits 1 if any proof fails.
// SPATIAL_POINTER_ONLY=name,name runs only those proofs; SPATIAL_POINTER_URL reuses a running dev server.
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { launchBrowser, openDemo, startServer } from "./spatial-pointer/harness.mjs";
import { proofs as selectProofs } from "./spatial-pointer/proofs-select.mjs";
import { proofs as menuProofs } from "./spatial-pointer/proofs-menu.mjs";
import { proofs as facetProofs } from "./spatial-pointer/proofs-facet.mjs";
import { proofs as scrollerProofs } from "./spatial-pointer/proofs-scroller.mjs";
import { proofs as mapProofs } from "./spatial-pointer/proofs-map.mjs";

const all = [...selectProofs, ...menuProofs, ...facetProofs, ...scrollerProofs, ...mapProofs];
const only = process.env.SPATIAL_POINTER_ONLY ? process.env.SPATIAL_POINTER_ONLY.split(",") : null;
const out = process.argv[2] ? resolve(process.argv[2]) : mkdtempSync(join(tmpdir(), "spatial-pointer-"));
mkdirSync(out, { recursive: true });

const known = new Set(all.map((proof) => proof.name));
for (const name of only ?? []) if (!known.has(name)) console.log(`WARN unknown proof name in SPATIAL_POINTER_ONLY: ${name}`);

let failed = 0;
let ran = 0;
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const proof of all) {
    if (only && !only.includes(proof.name)) continue;
    ran += 1;
    let page = null;
    try {
      const opened = await openDemo(browser, server.base, proof.page);
      page = opened.page;
      const evidence = await proof.run({ page, errors: opened.errors });
      console.log(`PASS ${proof.name}: ${evidence}`);
    } catch (error) {
      failed += 1;
      console.log(`FAIL ${proof.name}: ${error.message.split("\n")[0]}`);
    } finally {
      if (page) {
        await page.screenshot({ path: join(out, `${proof.name}.png`) }).catch(() => {});
        await page.close().catch(() => {});
      }
    }
  }
} finally {
  await browser.close();
  await server.close();
}
console.log(`${ran - failed} of ${ran} proofs passed. Screenshots: ${out}`);
process.exitCode = failed || ran === 0 ? 1 : 0;
```

## Acceptance checks
Run each one. All must pass.
- [ ] `node -e "JSON.parse(require('fs').readFileSync('package.json','utf8'))" && grep -n spatial:pointer package.json`: prints one line, `"spatial:pointer": "node scripts/spatial-pointer-proof.mjs",`
- [ ] `for f in scripts/spatial-pointer-proof.mjs scripts/spatial-pointer/*.mjs; do node --check $f || echo BAD $f; done`: prints nothing
- [ ] `SPATIAL_POINTER_ONLY=select-single,select-multiple pnpm spatial:pointer /tmp/sp-shots`: exit code 0 and exactly these lines (the last line ends with the path):
```
PASS select-single: status "Crop: rice. ..." -> "Crop: corn."; Crop trigger aria-expanded true -> false; Corn aria-selected false before the press
PASS select-multiple: Toppings aria-expanded false -> true; status -> "Toppings: eggs, mushrooms." -> "Toppings: eggs, mushrooms, cheese."; board still open; Mushrooms aria-selected true
2 of 2 proofs passed. Screenshots: /tmp/sp-shots
```
- [ ] `ls /tmp/sp-shots`: lists `select-multiple.png` and `select-single.png`. Open `select-single.png` (Read it): the Crop board is closed and the Toppings trigger is visible.
- [ ] Negative check (see below): in `proofs-select.mjs` change the first `{ label: "Corn" }` to `{ label: "Cornn" }`; `SPATIAL_POINTER_ONLY=select-single pnpm spatial:pointer /tmp/sp-shots` prints `FAIL select-single: nothing pressable found for {"label":"Cornn"} (nth 0) after 20000 ms` and the process exits 1 (`echo $?` prints 1). Restore the file.
- [ ] Negative check for the lookup count (F2): `cp scripts/spatial-pointer/proofs-select.mjs /tmp/proofs-select.bak`; `sed -i '0,/{ label: "Corn" }/s//{ label: "Crop" }/' scripts/spatial-pointer/proofs-select.mjs`; `SPATIAL_POINTER_ONLY=select-single pnpm spatial:pointer /tmp/sp-shots` prints `FAIL select-single: {"label":"Crop"} matched 10 objects; expected exactly 1` and exits 1. Restore from the backup; `diff` prints nothing.
- [ ] Negative check for a page that cannot open (F1): `sed -i '0,/page: "spatial-select"/s//page: "spatial-selectx"/' scripts/spatial-pointer/proofs-select.mjs`; `SPATIAL_POINTER_ONLY=select-single,select-multiple,typo pnpm spatial:pointer /tmp/sp-shots` prints, in this order, `WARN unknown proof name in SPATIAL_POINTER_ONLY: typo`, `FAIL select-single: page.waitForSelector: Timeout 20000ms exceeded.`, a `PASS select-multiple: ...` line and `1 of 2 proofs passed. ...`, and exits 1 (no stack trace, the run reaches its summary). Restore from the backup; `diff` prints nothing.
- [ ] `git status --short`: only `package.json`, `scripts/spatial-pointer-proof.mjs`, `scripts/spatial-pointer/` (and `.claude/`) are listed.

### How to run a negative check
A proof must be able to fail. Back the file up outside the repo, apply the one-line break, run the named proof, see `FAIL`, then restore from the backup and run `diff` (it must print nothing).

```
cp scripts/spatial-pointer/proofs-select.mjs /tmp/proofs-select.bak
sed -i '0,/{ label: "Corn" }/s//{ label: "Cornn" }/' scripts/spatial-pointer/proofs-select.mjs
SPATIAL_POINTER_ONLY=select-single pnpm spatial:pointer /tmp/sp-shots; echo "exit $?"
cp /tmp/proofs-select.bak scripts/spatial-pointer/proofs-select.mjs && diff /tmp/proofs-select.bak scripts/spatial-pointer/proofs-select.mjs
```

## Do not touch
- `src/**`, `tests/**`, `public/**`, `packages/**`, `registry.json`, `pnpm-lock.yaml`, any other `package.json` line.

## Commit
Leave uncommitted. Opus commits (author `trou <109982124+0xtrou@users.noreply.github.com>`, Conventional Commits, trailers).

## Amendments
- Review follow-up (architect): the entry now opens each page inside the per-proof `try` and closes it in `finally` (a page that cannot open is one FAIL line, the run goes on); `press` asserts the lookup count (exactly 1, or more than `nth` when `nth` is given); `SPATIAL_POINTER_ONLY` warns on unknown names; the `// FILE:` header lines are gone from the code blocks (the code blocks are now the files, byte for byte); the double blank line in `proofs-menu.mjs` is gone. Two negative checks added.
