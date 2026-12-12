# SOW 02: the runner (`scripts/xr-check.mjs` and `scripts/xr-bootstrap.js`)

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 01 · Parallel-safe: no (needs 01's install; owns both files below, no other SOW edits them)_
_Status: todo · Assignee: implementer_

## Goal
Write the command that starts the built docs, drives headless Chromium with an emulated Meta Quest 3 through the docs stage's own Enter WebXR buttons, and fails on the conditions in the plan's assertion table. It serves every "Done means" item except the doc.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `scripts/xr-bootstrap.js` | Browser-side init script, plain JS (not an ES module, no imports), see "bootstrap" below. Read as text by Playwright |
| create | `scripts/xr-check.mjs` | The Node runner, see "runner" below. Copy the header, the `createRequire`/Playwright lookup and the `preview()` use from `scripts/make-og.mjs` and `scripts/screenshots.mjs` |

## API (exact)

### `scripts/xr-bootstrap.js` (exact content)
```js
// Runs in the page before any page script (Playwright addInitScript), after IWER's UMD build has set window.IWER.
// Test-only: installs an emulated Meta Quest 3 and records every XR session the page asks for.
(() => {
  const device = new window.IWER.XRDevice(window.IWER.metaQuest3);
  // Headless Chromium already has a native navigator.xr; IWER skips installing unless forced.
  device.installRuntime({ forceInstall: true });
  const probe = { device, sessions: [] };
  const xr = navigator.xr;
  const request = xr.requestSession.bind(xr);
  xr.requestSession = async (mode, init) => {
    const session = await request(mode, init);
    const record = { mode, session, ended: false };
    session.addEventListener("end", () => { record.ended = true; });
    probe.sessions.push(record);
    return session;
  };
  window.__xr = probe;
})();
```

### `scripts/xr-check.mjs` constants and helpers (exact names)
```js
const PORT = 4181;                                   // screenshots.mjs uses 4179; never reuse it
const PAGE = "/cozy-ui/docs/components/spatial-button/";
const STAGE = '[data-slot="spatial-stage"]';
const CHROMIUM_ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const HEADSET_POSE = { x: 0, y: 1.2, z: 2.2 };       // moved here in VR and AR so the scene at the origin is in view
const MIN_COLORS = 150;                              // blank if fewer distinct colours
const MAX_TOP_SHARE = 0.97;                          // blank if more of the pixels are one colour
const ALLOWED_ERRORS = [/Offer superseded by a new offerSession call/];
const failures = [];                                 // strings; the process exits 1 if not empty
const check = (ok, message) => { console.log(`${ok ? "ok  " : "FAIL"} ${message}`); if (!ok) failures.push(message); };
```

## Steps
1. Create `scripts/xr-bootstrap.js` with the exact content above.
2. Create `scripts/xr-check.mjs`. Header comment: what it proves (a Meta Quest 3 emulated by IWER enters immersive-vr and immersive-ar on the Spatial Button docs page, nothing throws, canvases are not blank, one copy of three) and what it does not (frame rate, optics, multiview, a real GPU), and the usage `pnpm build && pnpm xr [outDir]`.
3. Imports: `createRequire` from `node:module`; `existsSync`, `mkdirSync` from `node:fs`; `dirname`, `join`, `resolve` from `node:path`; `fileURLToPath` from `node:url`; `preview` from `vite`. Define `root = join(dirname(fileURLToPath(import.meta.url)), "..")`.
4. Playwright lookup exactly as `scripts/make-og.mjs`: `const require = createRequire(join(root, "package.json")); let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }`. (`require("playwright")` also honours `NODE_PATH`, which CI uses.)
5. Setup checks, each ends with `process.exit(2)` after `console.error(...)`:
   - `existsSync(join(root, "dist/index.html"))` false -> message `dist/ is missing: run "pnpm build" first.`
   - Resolve IWER: `const iwerFile = join(dirname(require.resolve("iwer/package.json")), "build/iwer.min.js");` inside try/catch; on throw -> `iwer is not installed: run "pnpm install".` Also `existsSync(iwerFile)` must be true, same message.
6. `const outDir = resolve(process.argv[2] ?? join(root, "xr-shots")); mkdirSync(outDir, { recursive: true });`
7. Start `const server = await preview({ root, preview: { port: PORT, strictPort: true }, logLevel: "error" });`. Wrap everything that follows in `try { ... } finally { await browser?.close(); await server.close(); }` and set `process.exitCode = failures.length ? 1 : 0` at the end. Also arm a watchdog: `const watchdog = setTimeout(() => { console.error("xr check timed out after 120 s"); process.exit(1); }, 120_000); watchdog.unref();`.
8. Launch: `browser = await chromium.launch({ args: CHROMIUM_ARGS })`; `page = await browser.newPage({ viewport: { width: 1280, height: 800 } })`.
9. Listeners, before navigation:
   - `page.on("pageerror", (e) => pageErrors.push(e.message))`
   - `page.on("console", (m) => { if (m.type() === "error" && !ALLOWED_ERRORS.some((re) => re.test(m.text()))) consoleErrors.push(m.text()); if (/Multiple instances of Three\.js/.test(m.text())) threeCopies.push(m.text()); })`
   - `page.on("request", (r) => { if (/\/emulate-[^/]*\.js/.test(r.url())) emulatorChunks.push(r.url()); })`
10. Init scripts, in this order: `await page.addInitScript({ path: iwerFile });` then `await page.addInitScript({ path: join(root, "scripts/xr-bootstrap.js") });`
11. Navigate: `await page.goto(\`http://localhost:${PORT}${PAGE}\`, { waitUntil: "networkidle" });` then `await page.waitForSelector(\`${STAGE} canvas\`, { timeout: 20000 });` then `await page.waitForTimeout(2500);`
12. Helper `async function shot(name)` (always `await` it): `const file = join(outDir, name + ".png"); const buffer = await page.locator(STAGE).screenshot({ path: file }); files.push(file);` then run the blank check on `buffer` (step 13) and `check(...)` it. Use the stage element, not the canvas element (in a session the canvas is not under the stage).
13. Blank check, executed in the page so no image library is needed: `await page.evaluate(async (b64) => {...}, buffer.toString("base64"))` returning `{ colors, topShare }` where the function does: create `new Image()`, `img.src = "data:image/png;base64," + b64`, `await img.decode()`, draw on a `document.createElement("canvas")` of the image size with `getContext("2d")`, read `getImageData(0, 0, w, h).data`, for each pixel build key `((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4)`, count in a `Map`; `colors = map.size`; `topShare = max count / (data.length / 4)`. Then `check(colors >= MIN_COLORS && topShare <= MAX_TOP_SHARE, \`${name} is not blank (colors ${colors}, top share ${topShare.toFixed(3)})\`)`.
14. Sequence (each line is one `check` unless said):
    1. desktop: `const supported = await page.evaluate(async () => [await navigator.xr.isSessionSupported("immersive-vr"), await navigator.xr.isSessionSupported("immersive-ar")]);` `check(supported[0] && supported[1], "the emulated headset supports immersive-vr and immersive-ar")`; `shot("desktop")`.
    2. VR: `await page.getByRole("radio", { name: "VR", exact: true }).click();` `await page.getByRole("button", { name: "Enter WebXR VR" }).click();` `await page.waitForFunction(() => window.__xr.sessions.length === 1, null, { timeout: 15000 });` then read `const vr = await page.evaluate(() => window.__xr.sessions.map((s) => ({ mode: s.mode, ended: s.ended })));` `check(vr.length === 1 && vr[0].mode === "immersive-vr" && !vr[0].ended, "an immersive-vr session started")`; `check((await page.getByRole("button", { name: "In VR" }).count()) === 1, 'the stage shows "In VR"')`; then `await page.evaluate((p) => { window.__xr.device.position.x = p.x; window.__xr.device.position.y = p.y; window.__xr.device.position.z = p.z; }, HEADSET_POSE); await page.waitForTimeout(2000); await shot("vr");` Then end it: `await page.evaluate(() => window.__xr.sessions.at(-1).session.end()); await page.waitForFunction(() => window.__xr.sessions.at(-1).ended, null, { timeout: 10000 });`
    3. AR: `await page.getByRole("radio", { name: "AR", exact: true }).click();` `await page.getByRole("button", { name: "Enter WebXR AR" }).click();` `await page.waitForFunction(() => window.__xr.sessions.length === 2, null, { timeout: 15000 });` read as above; `check(ar.length === 2 && ar[1].mode === "immersive-ar" && !ar[1].ended, "an immersive-ar session started")`; move the headset to `HEADSET_POSE` again (the same evaluate), wait 2000 ms, `shot("ar")`, end the session as above.
    4. Errors and three: `check(pageErrors.length === 0, "the page threw no error" + (pageErrors.length ? ": " + pageErrors[0] : ""))`; `check(consoleErrors.length === 0, "no console error" + (consoleErrors.length ? ": " + consoleErrors[0] : ""))`; `check(threeCopies.length === 0 && typeof (await page.evaluate(() => window.__THREE__)) === "string", "exactly one copy of three is loaded")`; `check(emulatorChunks.length === 0, "the @pmndrs/xr emulator chunk (devui, sem, a second three) was never loaded")`.
15. Any exception inside a step (for example a `waitForFunction` timeout, i.e. the session did not start) must become a failure, not a crash with a stack: wrap the whole sequence of step 14 in `try { ... } catch (e) { check(false, "the run stopped: " + e.message.split("\n")[0]); }` and still take a best-effort `await page.screenshot({ path: join(outDir, "failure.png") }).catch(() => {})` in the catch.
16. After the `finally` setup prints: the list `files` (one absolute path per line, preceded by `screenshots:`), then `failures.length ? "xr check FAILED (" + failures.length + ")" : "xr check passed"`, then the line `SwiftShader, no GPU: proves sessions, rendering and errors, not frame rate, optics or multiview.`
17. Run it (see checks). If an assertion fails for a real reason (not a typo), do not change thresholds or the allowlist: report the numbers printed.

## Acceptance checks
Run each one. All must pass.
- [ ] `pnpm build` exits 0 (needed once; afterwards run `git checkout packages/cozy-ui-mcp/data.json` if `git status` shows it modified: the build rewrites it)
- [ ] `pnpm xr; echo "exit $?"` prints a line `ok   an immersive-vr session started`, a line `ok   an immersive-ar session started`, ends with `xr check passed` and `exit 0`; takes under 60 s
- [ ] `ls xr-shots` lists `ar.png desktop.png vr.png`
- [ ] Open `xr-shots/ar.png` and `xr-shots/vr.png` (Read tool): the kit's six-button console stands in the scene; in AR an orange ring is on the ground; the stage frame is a dark rounded border. `desktop.png` shows the same console in the stage.
- [ ] Failure path 1: `mv dist dist.bak; pnpm xr; echo "exit $?"; mv dist.bak dist` prints `dist/ is missing: run "pnpm build" first.` and `exit 2`
- [ ] Failure path 2: temporarily change `"Enter WebXR VR"` in the script to `"Enter WebXR VRX"`, run `pnpm xr; echo "exit $?"`: prints a `FAIL the run stopped:` line and `exit 1` (the click times out after 30 s; that is expected). Revert the edit. `grep -c "VRX" scripts/xr-check.mjs` prints `0`
- [ ] `git status --short` shows only `scripts/xr-check.mjs`, `scripts/xr-bootstrap.js` (and SOW 01's files if still uncommitted); `xr-shots/` and `dist/` do not appear
- [ ] `pnpm test` passes

## Do not touch
- Everything under `src/` (the emulator must stay out of `useCozyXR`, the docs stage and the package).
- `package.json`, `.gitignore` (SOW 01), `tests/` (SOW 03), docs (SOW 04), `.github/` (SOW 05).
- Do not run `playwright install` or install any browser.
- Do not add `--disable-features=WebXR` to the Chromium args (`forceInstall` replaces it).

## Commit
Leave staged. Suggested: `test(xr): add pnpm xr, an emulated Quest 3 enters VR and AR on the Spatial Button page`.

## Amendments
_none_
