# SOW 02: the runner `scripts/xr-check.mjs`

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 01, SOW 08, SOW 10 · Parallel-safe: no (owns `scripts/xr-check.mjs`; needs the flag and the session-origin fix to pass)_
_Status: todo · Assignee: implementer_

## Goal
Write the command that serves the built docs, opens the Spatial Button page with `?xr=emulate` in headless Chromium, enters VR then AR through the docs stage's own buttons, and fails on the conditions of the plan's assertion table. The headset is not moved: the scene must be in view at the default pose (owner Decision 4's regression guard).

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `scripts/xr-check.mjs` | the Node runner, below. Copy the header, the Playwright lookup and `preview()` use from `scripts/make-og.mjs` and `scripts/screenshots.mjs` |

There is no bootstrap file and no direct `iwer` use: the emulator comes from the page's own flag (SOW 08).

## API (exact)
Constants and helpers (exact names):
```js
const PORT = 4181;                                   // screenshots.mjs uses 4179; never reuse it
const PAGE = "/cozy-ui/docs/components/spatial-button/";
const STAGE = '[data-slot="spatial-stage"]';
const CHROMIUM_ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const MIN_COLORS = 150;                              // blank if fewer distinct colours
const MAX_TOP_SHARE = 0.97;                          // blank if more of the pixels are one colour
const ALLOWED_ERRORS = [/Offer superseded by a new offerSession call/];
const failures = [];                                 // strings; the process exits 1 if not empty
const check = (ok, message) => { console.log(`${ok ? "ok  " : "FAIL"} ${message}`); if (!ok) failures.push(message); };
```

## Steps
1. Header comment: what it proves (an emulated Meta Quest 3, installed by `@0xtrou/cozy-ui-xr-emulator` through the docs flag `?xr=emulate`, enters immersive-vr and immersive-ar on the Spatial Button docs page, the scene is in view at the default pose, nothing throws, one copy of three) and what it does not (frame rate, optics, multiview, a real GPU); usage `pnpm build && pnpm xr [outDir]`.
2. Imports: `createRequire` (`node:module`); `existsSync`, `mkdirSync` (`node:fs`); `dirname`, `join`, `resolve` (`node:path`); `fileURLToPath` (`node:url`); `preview` from `vite`. `const root = join(dirname(fileURLToPath(import.meta.url)), "..");`
3. Playwright lookup exactly as `scripts/make-og.mjs`: `const require = createRequire(join(root, "package.json")); let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }` (`require("playwright")` also honours `NODE_PATH`, which CI uses).
4. Setup check, ends with `process.exit(2)` after `console.error(...)`: `existsSync(join(root, "dist/index.html"))` false -> `dist/ is missing: run "pnpm build" first.` The script never builds.
5. `const outDir = resolve(process.argv[2] ?? join(root, "xr-shots")); mkdirSync(outDir, { recursive: true });` and `const files = [];`
6. `const server = await preview({ root, preview: { port: PORT, strictPort: true }, logLevel: "error" });` Wrap the rest in `try { ... } finally { await browser?.close(); await server.close(); }`, set `process.exitCode = failures.length ? 1 : 0` at the end. Watchdog: `const watchdog = setTimeout(() => { console.error("xr check timed out after 120 s"); process.exit(1); }, 120_000); watchdog.unref();`
7. `browser = await chromium.launch({ args: CHROMIUM_ARGS })`; `const url = \`http://localhost:${PORT}${PAGE}\`;`
8. Control page (assertion 0): `const plain = await browser.newPage({ viewport: { width: 1280, height: 800 } }); await plain.goto(url, { waitUntil: "networkidle" }); const native = await plain.evaluate(async () => navigator.xr ? [await navigator.xr.isSessionSupported("immersive-vr").catch(() => false), await navigator.xr.isSessionSupported("immersive-ar").catch(() => false)] : [false, false]); await plain.close();` then `check(!native[0] && !native[1], "without ?xr=emulate the page has no WebXR runtime")`.
9. Main page: `const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });` Listeners before navigation:
   - `page.on("pageerror", (e) => pageErrors.push(e.message))`
   - `page.on("console", (m) => { const text = m.text(); if (m.type() === "error" && !ALLOWED_ERRORS.some((re) => re.test(text))) consoleErrors.push(text); if (/Multiple instances of Three\.js/.test(text)) threeCopies.push(text); })`
   - `page.on("request", (r) => { if (/\/emulate-[^/]*\.js/.test(r.url())) emulatorChunks.push(r.url()); })`
   (declare the four arrays first)
10. Navigate: `await page.goto(url + "?xr=emulate", { waitUntil: "networkidle" }); await page.waitForSelector(\`${STAGE} canvas\`, { timeout: 20000 }); await page.waitForTimeout(2500);`
11. Record sessions (after the page is up, so it wraps the emulator's `navigator.xr`): 
```js
await page.evaluate(() => {
  const xr = navigator.xr;
  const request = xr.requestSession.bind(xr);
  window.__xrSessions = [];
  xr.requestSession = async (mode, init) => {
    const session = await request(mode, init);
    const record = { mode, session, ended: false };
    session.addEventListener("end", () => { record.ended = true; });
    window.__xrSessions.push(record);
    return session;
  };
});
```
12. Helper `async function shot(name)` (always `await` it): `const file = join(outDir, name + ".png"); const buffer = await page.locator(STAGE).screenshot({ path: file }); files.push(file);` then the blank check (step 13). Screenshot the stage element, not the canvas (in a session the canvas is not under the stage).
13. Blank check, in the page (no image library): `const { colors, topShare } = await page.evaluate(async (b64) => {...}, buffer.toString("base64"))` where the function: `const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();` draw on `document.createElement("canvas")` of the image size, `getContext("2d")`, read `getImageData(0, 0, w, h).data`; for each pixel key `((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4)` counted in a `Map`; return `{ colors: map.size, topShare: max count / (data.length / 4) }`. Then `check(colors >= MIN_COLORS && topShare <= MAX_TOP_SHARE, \`${name}: the scene is in view (colors ${colors}, top share ${topShare.toFixed(3)})\`)`.
14. Sequence (wrap all of it in `try { ... } catch (e) { check(false, "the run stopped: " + e.message.split("\n")[0]); await page.screenshot({ path: join(outDir, "failure.png") }).catch(() => {}); }` so a timeout is a reported failure, not a stack trace):
    1. `const supported = await page.evaluate(async () => [await navigator.xr.isSessionSupported("immersive-vr"), await navigator.xr.isSessionSupported("immersive-ar")]); check(supported[0] && supported[1], "with ?xr=emulate the headset supports immersive-vr and immersive-ar"); await shot("desktop");`
    2. VR: `await page.getByRole("radio", { name: "VR", exact: true }).click(); await page.getByRole("button", { name: "Enter WebXR VR" }).click(); await page.waitForFunction(() => window.__xrSessions.length === 1, null, { timeout: 15000 });` read `const vr = await page.evaluate(() => window.__xrSessions.map((s) => ({ mode: s.mode, ended: s.ended })));` `check(vr.length === 1 && vr[0].mode === "immersive-vr" && !vr[0].ended, "an immersive-vr session started");` `check((await page.getByRole("button", { name: "In VR" }).count()) === 1, 'the stage shows "In VR"');` `await page.waitForTimeout(2000); await shot("vr");` end it: `await page.evaluate(() => window.__xrSessions.at(-1).session.end()); await page.waitForFunction(() => window.__xrSessions.at(-1).ended, null, { timeout: 10000 });`
    3. AR: `await page.getByRole("radio", { name: "AR", exact: true }).click(); await page.getByRole("button", { name: "Enter WebXR AR" }).click(); await page.waitForFunction(() => window.__xrSessions.length === 2, null, { timeout: 15000 });` read as above; `check(ar.length === 2 && ar[1].mode === "immersive-ar" && !ar[1].ended, "an immersive-ar session started");` `await page.waitForTimeout(2000); await shot("ar");` end the session as above.
    4. Errors and three: `check(pageErrors.length === 0, "the page threw no error" + (pageErrors.length ? ": " + pageErrors[0] : ""))`; `check(consoleErrors.length === 0, "no console error" + (consoleErrors.length ? ": " + consoleErrors[0] : ""))`; `check(threeCopies.length === 0 && typeof (await page.evaluate(() => window.__THREE__)) === "string", "exactly one copy of three is loaded")`; `check(emulatorChunks.length === 0, "the @pmndrs/xr emulator chunk (devui, sem, a second three) was never loaded")`.
    Do NOT move the headset, set any pose, or touch `device.position`.
15. After the `finally`: print `screenshots:` and one absolute path per line from `files`; then `failures.length ? "xr check FAILED (" + failures.length + ")" : "xr check passed"`; then `SwiftShader, no GPU: proves sessions, rendering and errors, not frame rate, optics or multiview.`
16. If an assertion fails for a real reason, do not change thresholds or the allowlist: report the printed numbers.

## Acceptance checks
Run each one. All must pass.
- [ ] `pnpm build` exits 0 (then `git checkout packages/cozy-ui-mcp/data.json` if changed)
- [ ] `pnpm xr; echo "exit $?"` prints `ok   without ?xr=emulate the page has no WebXR runtime`, `ok   an immersive-vr session started`, `ok   an immersive-ar session started`, three `the scene is in view` lines, ends `xr check passed` and `exit 0`; under 60 s
- [ ] `ls xr-shots` lists `ar.png desktop.png vr.png`
- [ ] Read `xr-shots/vr.png` and `xr-shots/ar.png`: the six-button console is in the middle of the view, in AR an orange ring on the ground; not only controller models. Read `desktop.png`: the same console. Describe each in your report
- [ ] Regression guard works (temporary): in `src/docs/spatial/demo-stage.tsx` comment out the `<SpatialSessionOrigin ... />` line, `pnpm build`, `pnpm xr; echo "exit $?"` prints `FAIL vr: the scene is in view` (and ar) and `exit 1`; then restore the line (`git checkout` is NOT enough if SOW 10 is only staged: re-add the line by hand and diff against `git diff --cached`), `pnpm build`, `pnpm xr` passes again. Report the failing numbers
- [ ] Failure path: `mv dist dist.bak; pnpm xr; echo "exit $?"; mv dist.bak dist` prints `dist/ is missing: run "pnpm build" first.` and `exit 2`
- [ ] Failure path: temporarily change `"Enter WebXR VR"` to `"Enter WebXR VRX"`, `pnpm xr; echo "exit $?"` prints `FAIL the run stopped:` and `exit 1` (click times out after 30 s); revert; `grep -c VRX scripts/xr-check.mjs` prints `0`
- [ ] `git status --short` shows only `scripts/xr-check.mjs` from this SOW; `xr-shots/` and `dist/` do not appear
- [ ] `pnpm test` passes

## Do not touch
- Everything under `src/`, `packages/` (apart from the temporary regression-guard edit, which must be restored), `package.json`, `.gitignore`, `tests/`, docs, `.github/`.
- Do not run `playwright install`; do not add `--disable-features=WebXR` to the Chromium args.

## Commit
Leave staged. Suggested: `test(xr): add pnpm xr, an emulated Quest 3 enters VR and AR on the Spatial Button page`.

## Amendments
Amended 2026-12-12: rewritten for owner Decisions 2 and 4. Removed `scripts/xr-bootstrap.js`, the `iwer.min.js` init script, `forceInstall` in the runner, the `HEADSET_POSE` move and the `iwer` lookup; the page now installs the emulator itself through `?xr=emulate` (SOW 08). Added the no-flag control (assertion 0), the session recorder installed after load, and the default-pose regression guard (needs SOW 10). Dependencies are now 01, 08, 10.
