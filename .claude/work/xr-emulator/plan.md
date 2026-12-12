# Plan: a VR/AR emulator check for Cozy Spatial (`pnpm xr`)

_Conviction: ./conviction.md · Repo: Cozy-UI-Framework/cozy-ui · Branch: chore/conviction-workflow-plugin (draft PR #37)_

## Approach
- **Goal / Done means.** `pnpm xr` (script `scripts/xr-check.mjs`) serves the built docs (`dist/`) with Vite's `preview`, opens the Spatial Button page in headless Chromium with an emulated Meta Quest 3, presses the page's own "Enter WebXR VR" and "Enter WebXR AR" buttons, and exits non-zero if a session does not start, the page throws, a canvas is blank, or two copies of three load. It writes desktop, VR and AR screenshots to the git-ignored `xr-shots/` and prints their paths.
- **Why it matters.** Today nothing enters a session. The check turns "renders in VR and AR" into a fact on every run.
- **Taste: a check, not a demo; same conventions as `scripts/screenshots.mjs` and `scripts/make-og.mjs`.** Same `createRequire` + `require("playwright")` pattern with the `/opt/node22/lib/node_modules/playwright` fallback, same `preview()` from `vite`, never installs a browser (locally the pre-installed one in `/opt/pw-browsers` is used).
- **Honest about limits.** SwiftShader proves sessions, rendering and errors, not frame rate, optics, multiview or a GPU. The doc (SOW 04) says so, and the script prints a one-line reminder at the end.
- **Non-negotiable: the library stays dependency-free.** Nothing under `src/` changes. The emulator is injected from outside the page by Playwright, so `useCozyXR` (`emulate: false`) is untouched, and `iwer` is a devDependency that only `scripts/` reads.
- **Non-negotiable: exact dependency, only what is needed.** One new devDependency: `iwer` 2.9.2 (the version already in the lockfile through `@react-three/xr`), exact.

## Architecture
Decision (open question 2, test-only emulator): **inject the prebuilt IWER UMD file with Playwright `addInitScript`; no bundling, no test page.**

Why this over a bundled test page (the ad-hoc prototype's way):
- `node_modules/iwer/build/iwer.min.js` is a self-contained UMD (413 kB; carries `gl-matrix` and the layers polyfill, no `three`; it sets `window.IWER`). Core `iwer` alone is enough: no `@iwer/devui`, no `@iwer/sem`, so the second `three@0.165` never enters the page. The `material.onBuild is not a function` trap cannot occur because only `three@0.187` is loaded.
- The docs stage's own buttons are exercised, so the check covers the real `useCozyXR` -> `store.enterVR()/enterAR()` path as it ships.
- No new Vite entry, no esbuild, no docs route: the published package and the docs build are untouched.
- Verified by prototype (2026-12-12, Playwright 1.63.0, Chromium 1243): with the UMD + `installRuntime({ forceInstall: true })` the page reports `isSessionSupported` true for both modes, "Enter WebXR VR" gives one `immersive-vr` session and "Enter WebXR AR" one `immersive-ar` session, `window.__THREE__ === "187"`.

`forceInstall: true` is needed because headless Chromium already has a native `navigator.xr` and IWER otherwise logs "a native WebXR runtime is already available ... skipping installRuntime". It replaces `--disable-features=WebXR`, so that flag is not used.

Files:
```
scripts/xr-check.mjs        Node runner: preview server, Chromium, steps, assertions, screenshots (SOW 02)
scripts/xr-bootstrap.js     Browser-side init script, plain JS, read as text by Playwright, never imported (SOW 02)
tests/xr-emulator.test.mjs  Dependency-free guard test (SOW 03)
.github/workflows/xr.yml    CI on PRs touching src/spatial/** (SOW 05, droppable)
xr-shots/                   Output, git-ignored (SOW 01)
```
Depends on: `scripts/xr-check.mjs` -> `vite` (preview), `playwright` (not a repo dependency, found as in make-og.mjs), `iwer/build/iwer.min.js` (devDependency), `dist/` (from `pnpm build`, prerendered; a plain `vite build` without prerender logs React error 418, so the check requires the prerendered `dist/`).

Target page: `http://localhost:4181/cozy-ui/docs/components/spatial-button/` (the `SpatialDemoFrame` of `src/docs/spatial/demo-stage.tsx`: toggle items "Desktop 3D", "VR", "AR" with role `radio`, buttons "Enter WebXR VR" (visible in VR mode, text becomes "In VR" in session) and "Enter WebXR AR" (visible in AR mode); stage element `[data-slot="spatial-stage"]`).

### Public API
No public API of the package changes. The only interfaces are the command and the page global the bootstrap defines.
```ts
// npm script (package.json)
"xr": "node scripts/xr-check.mjs"      // usage: pnpm build && pnpm xr [outDir]   (outDir default: xr-shots)
// exit code: 0 pass, 1 an assertion failed, 2 setup problem (no dist/, no iwer, no browser)

// scripts/xr-bootstrap.js defines, before any page script:
interface XrProbe {
  device: IWER.XRDevice;                               // the emulated Quest 3
  sessions: { mode: XRSessionMode; session: XRSession; ended: boolean }[]; // every requestSession call, in order
}
declare global { interface Window { __xr: XrProbe } }
```

### What is asserted (exact)
| # | Assertion | Method |
|---|---|---|
| 1 | Both session types are supported | in page: `navigator.xr.isSessionSupported("immersive-vr")` and `("immersive-ar")` both `true` |
| 2 | VR session starts | after clicking "Enter WebXR VR": `window.__xr.sessions` has length 1, `sessions[0].mode === "immersive-vr"`, `ended === false`; the button with accessible name "In VR" is visible |
| 3 | AR session starts | after ending VR, mode AR, click "Enter WebXR AR": `sessions` has length 2, `sessions[1].mode === "immersive-ar"`, `ended === false` |
| 4 | Not blank, three times | screenshot of `[data-slot="spatial-stage"]` for desktop, VR, AR; decoded in the page; blank if `colors < 150` or `topShare > 0.97` (colors = distinct 4-bit-per-channel colours, topShare = share of pixels in the most common one). Measured on 2026-12-12: desktop 347 / 0.358, VR 294 / 0.876, AR 259 / 0.928. In VR/AR the headset is first moved to `(0, 1.2, 2.2)` (so the scene at the origin is in view); at the default pose only the controllers show (90 colors / 0.962) and the check would rightly fail |
| 5 | No page error | `page.on("pageerror")` empty; `console.error` empty after dropping the allowlist (below) |
| 6 | One copy of three | no console warning matching `/Multiple instances of Three\.js/` (three prints it on the second import), `typeof window.__THREE__ === "string"`, and no request for a script whose URL matches `/\/emulate-[^/]*\.js/` (that chunk is `@pmndrs/xr`'s own emulator with `@iwer/devui`, `@iwer/sem` and their `three@0.165`; it must never load) |

Console-error allowlist (one entry): `/Offer superseded by a new offerSession call/`. IWER/@pmndrs/xr print it as `console.error` when a session ends and the next one is offered; it is benign and observed on every run.

## Repository rules that apply
| Rule | Where it is enforced | How this plan meets it |
|---|---|---|
| Conventional Commits | `.husky/commit-msg` -> `scripts/check-commit.mjs`; types list in that file | subjects like `build(xr): ...`, `test(xr): ...`, `docs(spatial): ...`, `ci(xr): ...` |
| Commit identity DEC-010 + trailers | conviction | author/committer `trou <109982124+0xtrou@users.noreply.github.com>`; trailers `Co-Authored-By:` and `Claude-Session:`. Implementers leave work staged; the main session commits |
| PR template + `scripts/check-pr.mjs` | `.github/workflows/pr.yml` job `template` | PR #37 body must tick "Tooling, CI or build" and "Docs or demos" and fill the Summary; main session's job, not a SOW |
| Husky pre-commit: `pnpm contrast`, `pnpm test` | `.husky/pre-commit` | all SOWs keep both green; the new test (SOW 03) is dependency-free |
| Husky pre-push: `pnpm typecheck`, `pnpm build:package` | `.husky/pre-push` | nothing under `src/` changes; SOW 06 runs both |
| `tests/dependency-free.test.mjs` | `pnpm test`; PR workflow runs tests with no `node_modules` | the new test imports only `node:` modules; `scripts/xr-check.mjs` is not imported by any test |
| `tests/spatial-boundary.test.mjs` | `pnpm test` | no file under `src/spatial/` changes |
| Package stays free of the emulator | `vite.lib.config.ts` externalizes `/^@react-three\//`, `three`; entries are `src/index.ts`, `src/spatial/index.ts` | the guard test asserts no file under `src/` or `packages/cozy-ui/` names `iwer`; SOW 06 greps `packages/cozy-ui/dist` |
| Dependencies: exact versions, devDependencies only | conviction | `pnpm add -D --save-exact iwer@2.9.2` (SOW 01) |
| Never install another browser | brief | script uses the pre-installed Chromium; CI (SOW 05) installs one because a runner has none, which is not this machine |
| `.gitignore` | repo | `xr-shots/` added (SOW 01) |

## Risks and judgment calls
- **Injected UMD vs bundled page (chosen: injected).** A bundled page would be one more Vite entry or an esbuild step, would need three deduped, and would not press the docs stage's own buttons. Cost of the choice: the bootstrap relies on `window.IWER` from the UMD and on IWER's `forceInstall` option (both present in 2.9.2; the exact pin guards against change).
- **Preview of prerendered `dist/` vs dev server.** The dev server logs a React hydration error on this page and a plain `vite build` logs React error 418, which would trip the "no page error" rule. `dist/` from `pnpm build` is clean and is what ships. Cost: `pnpm build` (about 10 s) first; the script says so when `dist/` is missing and does not build by itself (a build rewrites `packages/cozy-ui-mcp/data.json`, a tracked file, and the script must not touch tracked files).
- **Moving the emulated headset.** Without it the VR/AR frame shows only the controller models and the kit's scene stands around the headset's feet, out of view. Moving to `(0, 1.2, 2.2)` is a test-pose choice, not a fix. Side finding for the owner (not in scope): at the default pose in a real or emulated session the kit's scene is not in front of the user; `SpatialSessionContext` / the session start placement may deserve a look.
- **Pre-existing:** `dist/` already contains `assets/emulate-*.js` (IWER + devui + sem + a second `three`) because `@pmndrs/xr` lazy-imports it even with `emulate: false`. It is never fetched; assertion 6 keeps it that way. The published package does not contain it (`@react-three/*` is external). "The docs build does not include IWER" is therefore false today and stays so; the plan only guarantees nothing new is added and the chunk is never loaded.
- **Thresholds** (150 colors, 0.97 share) are set from one SwiftShader run with margins (259-347 vs 90 for a scene-less frame). If a CI run is flaky, loosen to 120 / 0.98 in one place (top of `xr-check.mjs`).
- **No Playwright dependency added.** The repo's other scripts already assume a global Playwright; CI installs `playwright@1.63.0` (the version here) globally and exposes it with `NODE_PATH`.
- **Not added to husky.** A 20 s browser run on every push is too slow; local command plus CI instead.

## Open questions
Switchable picks, each isolated so Opus/owner can flip it:
1. CI on PRs touching `src/spatial/**` (Opus's pick): isolated in SOW 05 (`.github/workflows/xr.yml` only). Drop SOW 05 to go local-only; nothing else depends on it (SOW 04's doc mentions CI in one sentence marked "if SOW 05 ships").
2. Test-only emulator (Opus's pick): the `emulate` option on `useCozyXR` would be a later, separate PR; this plan changes no API. Switching means a new plan.
3. Same PR #37 (Opus's pick): no SOW touches PR metadata.
4. New, for the owner: the headset-pose side finding above (is the scene meant to be in front of a user at session start?).
5. New: should `pnpm xr` also build `dist/` when missing? Default here: no (see risks).

## SOW index
| # | Title | Depends on | Parallel-safe | Size |
|---|---|---|---|---|
| 01 | `iwer` devDependency, `xr` script entry, `.gitignore` | none | yes (first) | S |
| 02 | The runner: `scripts/xr-check.mjs` + `scripts/xr-bootstrap.js` | 01 | no (needs 01 installed) | M |
| 03 | Guard test `tests/xr-emulator.test.mjs` | 01, 02 | yes with 04 and 05 (shares no file) | S |
| 04 | Docs: PLAYBOOK + CONTRIBUTING | 02 | yes with 03 and 05 | S |
| 05 | CI workflow `xr.yml` (droppable) | 02 | yes with 03 and 04 | S |
| 06 | Integration: run every gate, fix what does not line up | 01-05 (05 if kept) | no | S |
