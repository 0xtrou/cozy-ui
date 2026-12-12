# Plan: a VR/AR emulator package and a check that proves Cozy Spatial enters WebXR (`pnpm xr`)

_Conviction: ./conviction.md · Repo: Cozy-UI-Framework/cozy-ui · Branch: chore/conviction-workflow-plugin (draft PR #37)_

## Approach
Serves the conviction's Goal, Done means, and the owner's four answers recorded under "Decisions" (2026-12-12).

- **One emulator, its own package (Decision 2).** New package `@0xtrou/cozy-ui-xr-emulator` in `packages/cozy-ui-xr-emulator/`, depending only on core `iwer` (exact `2.9.2`; no `@iwer/devui`, `@iwer/sem`, `three`). Tiny API: `installXREmulator(options?)`. Apps and the test runner use the same code. `@0xtrou/cozy-ui` never imports it and `useCozyXR` stays `createXRStore({ emulate: false })` with no new option.
- **Tests use the app path (Decision 2).** The docs site gets an opt-in flag `?xr=emulate` that dynamically imports the package and installs the emulator before React mounts. `pnpm xr` loads the docs page with that flag and presses the docs stage's own "Enter WebXR VR/AR" buttons, so tests and apps exercise one emulator and one code path. Without the flag the docs behave exactly as today.
- **`pnpm xr` is a check, not a demo (Done means).** Serves the prerendered `dist/` with Vite `preview`, Chromium on SwiftShader, assertions below, screenshots in the git-ignored `xr-shots/`, exit code 0/1/2. It does not build (Decision 3): it says `run "pnpm build"` when `dist/` is missing.
- **The scene is in front of the user at session start (Decision 4).** Real cause found (below), fixed in the kit by a new opt-in `SpatialSessionOrigin` component with a tested pure module. The runner then needs no headset move and asserts the scene is in view at the default pose: the regression guard.
- **CI is non-blocking (Decision 1).** `.github/workflows/xr.yml` with `continue-on-error: true`. Done is proven by `pnpm xr` passing in this container.
- **Honest about limits.** SwiftShader proves sessions, rendering and errors, not frame rate, optics, multiview or a GPU.

### Real cause of "the scene is not in front of the user" (investigated)
- `@react-three/xr` `<XR>` swaps R3F's camera for `gl.xr.getCamera()` when a session starts; the session reference space is `local-floor`, so the user's feet are the XR origin, which is `camera.parent ?? scene` (`@pmndrs/xr` `store.js`: `const origin = camera.parent ?? scene`), that is the world origin (0, 0, 0).
- Every docs scene is modelled around the world origin and viewed from a desktop camera 2.5-3 m away (`CozyConsole`: console at y 0.25, shelf at z 0.04; Pump Station at the origin). In a session the user therefore stands at the scene's centre, eyes at 1.6 m, looking down -z: the scene is under and behind them. Measured on the emulated Quest 3 at the default pose: only the two controller models are in view (90 colours, top share 0.962); after moving the headset to (0, 1.2, 2.2) the console and the AR ring appear.
- `SpatialSessionContext` and the layers' "put down in the world" logic (`src/spatial/layer.tsx`) place floating *boards*, not the scene. `SpatialArPlacementRig` (`src/spatial/xr.tsx`) positions content through `arPlacement.position`, in world coordinates, and has no notion of where the user stands. Nothing moves the XR origin.
- Fix chosen: move the user, not the scene. `<XROrigin position>` from `@react-three/xr` parents the XR camera to a group, i.e. sets the player's feet. Standing at `[aim.x, 0, aim.z + distance]` (distance 2.0 m VR, 1.8 m AR) puts the scene's aim point straight ahead (the user looks down -z). Prototype (2026-12-12, temporary edit of `demo-stage.tsx`, reverted): default pose, VR 311 colours / top share 0.862, AR 302 / 0.901, no errors, tap-to-place coordinates unchanged (the scene never moves, so `arPlacement.position` keeps meaning world coordinates).
- Rejected: shifting the scene (breaks the AR tap plane's `e.point` -> `movePreview` coordinates and every scene-space constant); changing `useCozyXR` (the owner wants it untouched; a hook cannot know the scene's aim point anyway).

## Architecture

```
packages/cozy-ui-xr-emulator/            NEW package, own package.json, not a pnpm workspace member (like cozy-ui-mcp)
  package.json  tsconfig.json  README.md  LICENSE  src/index.ts        (dist/ built by `pnpm build:xr-emulator`, git-ignored)
src/spatial/session-origin.ts            NEW dependency-free pure module (kit foundation): where the user stands
src/spatial/xr.tsx                       + SpatialSessionOrigin component (uses XROrigin)
src/spatial/index.ts                     + exports
src/docs/xr-emulate.ts                   NEW docs-only: installs the emulator when ?xr=emulate
src/main.tsx                             + flag check before mount
src/docs/spatial/demo-stage.tsx, pump-station-scene.tsx   + <SpatialSessionOrigin>
vite.config.ts, tsconfig.json            + alias for the package source (docs build and type check only)
scripts/xr-check.mjs                     NEW runner
tests/spatial-session-origin.test.mjs, tests/xr-emulator.test.mjs   NEW
.github/workflows/xr.yml                 NEW, non-blocking
```

Dependencies between pieces: `xr-check.mjs` -> built `dist/` (docs with flag) -> `src/docs/xr-emulate.ts` -> `packages/cozy-ui-xr-emulator/src/index.ts` -> `iwer`. Nothing in `src/spatial`, `src/components`, `src/lib`, `src/index.ts` or `packages/cozy-ui/` may import the package or `iwer` (guard test).

Why a standalone package (not a pnpm workspace member): `pnpm-workspace.yaml` has no `packages:` list today; `packages/cozy-ui` and `packages/cozy-ui-mcp` are plain folders built and published by hand (`scripts/release.mjs`, `scripts/pack-assets.mjs`). Adding a workspace would rewrite the lockfile and change install behaviour for every contributor. The package's `iwer` dependency resolves from the root `node_modules/iwer` (root devDependency, same exact version) for the docs build and the package build.

Why the package source is built with plain `tsc` (ESM + `.d.ts` into `dist/`): one file, no bundler needed, `iwer` stays an external dependency of the published package; apps' bundlers tree-shake it. `scripts/release.mjs` is NOT changed: publishing is the owner's later release decision; no SOW publishes (the package is made publishable: name, version `0.1.0`, `exports`, `files`, `publishConfig.access: public`, README, LICENSE).

Docs flag justification (`?xr=emulate`): the docs site is the repo's only place a contributor without a headset can try VR/AR; a query flag is invisible to real users, needs no UI, and is the same path the check uses. Cost: the docs `dist/` gains a lazy chunk holding `iwer` (about 400 kB minified), fetched only when the flag is present. (`dist/` already ships an unused lazy `assets/emulate-*.js` from `@pmndrs/xr`'s own emulator, never loaded because `emulate: false`.) The published npm package contains none of it.

### Public API

New package `@0xtrou/cozy-ui-xr-emulator`:
```ts
export type XREmulatorDevice = "metaQuest3" | "metaQuestPro" | "metaQuest2";
export type InstallXREmulatorOptions = {
  /** Headset to emulate. Default "metaQuest3". */
  device?: XREmulatorDevice;
  /** Where the headset starts, in metres in the reference space: [x, y, z]. Default: the headset's own start pose. */
  pose?: [number, number, number];
};
export type XREmulatorHandle = {
  /** The IWER device: move the headset or controllers (device.position, device.controllers). */
  device: import("iwer").XRDevice;
  /** Restores navigator.xr and the other globals IWER replaced; the next install starts afresh. */
  uninstall: () => void;
};
/** Installs an emulated headset as navigator.xr. Call it BEFORE the app's XR store is created or used. Idempotent: a second call returns the first handle and ignores its options. Throws if there is no navigator. */
export function installXREmulator(options?: InstallXREmulatorOptions): XREmulatorHandle;
```

Kit (`@0xtrou/cozy-ui/spatial`) public surface changes, all additive (the owner approved the behaviour change for this PR; a release/version decision stays with the owner):
```ts
// src/spatial/session-origin.ts (new, dependency-free; registry item spatial-core gains spatial/session-origin.ts)
export type SessionKind = "vr" | "ar";
export const SESSION_DISTANCE: Record<SessionKind, number>;          // { vr: 2, ar: 1.8 } metres
export function sessionOriginPosition(aim: [number, number, number], kind: SessionKind, distance?: number): [number, number, number];
// src/spatial/xr.tsx (new component, inside <XR>)
export type SpatialSessionOriginProps = { session: CozyXRSessionState["sessionMode"]; aim?: [number, number, number]; distance?: number };
export function SpatialSessionOrigin(props: SpatialSessionOriginProps): JSX.Element | null;
```
Unchanged and named so: `useCozyXR` (still `emulate: false`, same return type), `SpatialArPlacementRig`, `SpatialProvider`, `SpatialSessionContext`. Existing apps get the fix only by mounting `<SpatialSessionOrigin session={xrState.sessionMode} aim={[x, 0, z]} />` inside `<XR>`; the docs stages do. `registry.json`, `public/r/*` and the generated READMEs change through `pnpm spatial:collect`.

Command: `"xr": "node scripts/xr-check.mjs"`, `"build:xr-emulator": "tsc -p packages/cozy-ui-xr-emulator/tsconfig.json"`. Usage `pnpm build && pnpm xr [outDir]` (default `xr-shots`). Exit 0 pass, 1 an assertion failed, 2 setup problem.

### What `pnpm xr` asserts (exact)
Target `http://localhost:4181/cozy-ui/docs/components/spatial-button/?xr=emulate` (toggle items with role `radio` "Desktop 3D", "VR", "AR"; buttons "Enter WebXR VR" / "Enter WebXR AR"; the VR button text becomes "In VR" in session; stage `[data-slot="spatial-stage"]`).

| # | Assertion | Method |
|---|---|---|
| 0 | Without the flag nothing changes | a first page load of the same URL without `?xr=emulate`: `navigator.xr` is missing or `isSessionSupported` is false for both modes |
| 1 | The emulator is installed | with the flag: `isSessionSupported("immersive-vr")` and `("immersive-ar")` both true |
| 2 | VR session starts | after "Enter WebXR VR": recorded sessions length 1, `[0].mode === "immersive-vr"`, not ended; button named "In VR" visible |
| 3 | AR session starts | VR ended, mode AR, "Enter WebXR AR": length 2, `[1].mode === "immersive-ar"`, not ended |
| 4 | Scene in view at the default pose, three times | stage screenshot decoded in the page: not blank if `colors < 150` or `topShare > 0.97` (colors = distinct 4-bit-per-channel colours; topShare = share of the commonest). Measured: desktop 347 / 0.358; VR 311 / 0.862; AR 302 / 0.901 (with the fix). Without the fix: 90 / 0.962 (controllers only), which fails: this is the Decision 4 regression guard. The headset is not moved |
| 5 | No page error | `pageerror` empty; `console.error` empty after the allowlist `/Offer superseded by a new offerSession call/` (benign, printed when a session ends and the next is offered) |
| 6 | One copy of three | no console warning `/Multiple instances of Three\.js/`; `typeof window.__THREE__ === "string"`; no request matching `/\/emulate-[^/]*\.js/` (`@pmndrs/xr`'s own emulator chunk with `@iwer/devui`, `@iwer/sem`, `three@0.165`) |

## Repository rules that apply
| Rule | Where it is enforced | How this plan meets it |
|---|---|---|
| Conventional Commits | `.husky/commit-msg` -> `scripts/check-commit.mjs` | subjects like `build(xr): ...`, `feat(xr-emulator): ...`, `fix(spatial): ...`, `test(xr): ...`, `docs(spatial): ...`, `ci(xr): ...` |
| Commit identity DEC-010 + trailers | conviction | `trou <109982124+0xtrou@users.noreply.github.com>`, `Co-Authored-By:` and `Claude-Session:` trailers; implementers leave work staged, the main session commits |
| PR template + `scripts/check-pr.mjs` | `pr.yml` job `template` | PR #37 body: tick "Tooling, CI or build", "Docs or demos" and "New component or feature" (fill "Feature details" with the API above); main session's job |
| Husky pre-commit `pnpm contrast`, `pnpm test` | `.husky/pre-commit` | both stay green in every SOW |
| Husky pre-push `pnpm typecheck`, `pnpm build:package` | `.husky/pre-push` | SOW 06 runs both; `typecheck` also covers `src/docs/xr-emulate.ts` and the package source through the alias |
| `tests/dependency-free.test.mjs` | `pnpm test`; PR job without `node_modules` | new tests import only `node:` modules and the pure `src/spatial/session-origin.ts` (imports nothing) |
| `tests/spatial-boundary.test.mjs` | `pnpm test` | `session-origin.ts` and `xr.tsx` are foundation files (the component rules apply to `src/spatial/components/` only); no drei; the registry must carry the new file: SOW 09/10 run `pnpm spatial:collect` |
| PLAYBOOK 9, 10, 11 | `src/spatial/PLAYBOOK.md` | arithmetic in a dependency-free `<name>.ts` with tests; collect after any change under `src/spatial`; gates in the order collect, typecheck, test, build |
| Kit stays free of the emulator | `vite.lib.config.ts` externals; entries `src/index.ts`, `src/spatial/index.ts` | guard test (SOW 03): kit sources and `packages/cozy-ui/` never name `iwer` or the emulator package; the emulator package never imports three |
| Dependencies exact, dev-only where possible | conviction | root `iwer` 2.9.2 devDependency (SOW 01); the emulator package's own `dependencies.iwer` 2.9.2 (it is a runtime dependency of that package) |
| Never install another browser | brief | locally the pre-installed Chromium; CI installs one (a runner has none) |
| `.gitignore` | repo | `xr-shots/` and `packages/cozy-ui-xr-emulator/dist/` added |
| Release | `scripts/release.mjs` lists two packages | untouched; no SOW publishes or edits it |

## Risks and judgment calls
- **Flag in the docs vs injected UMD (changed by Decision 2).** The earlier test-only design (Playwright `addInitScript` of `iwer.min.js`) is dropped: the owner wants one emulator for tests and apps, so the runner uses the app path. Cost: the docs bundle gains a lazy iwer chunk (above). Benefit: the check covers the package's real entry point and the flag wiring.
- **Riskiest assumption: `XROrigin` moves the emulated user as the prototype showed.** It worked on IWER Quest 3 (numbers above). On a real headset `local-floor` + a parent group is the documented use of `XROrigin`, but I did not test hardware. If `session` flips to "none" the component unmounts and the camera goes back to R3F's.
- **Chunk naming.** The docs emulator chunk must not match `/emulate-[^/]*\.js/` (that is the unwanted `@pmndrs/xr` chunk). The module is named `xr-emulate.ts`, so Vite may name its chunk `xr-emulate-<hash>.js`, which WOULD match. Therefore name the docs module `xr-flag.ts` (chunk `xr-flag-<hash>.js`); SOW 08 and 02 use that name. The shared `iwer` chunk is named by Vite from its content; assertion 6 is checked in SOW 02.
- **`installXREmulator` before the store is used.** `useCozyXR` reads `navigator.xr` in an effect after mount and `createXRStore({emulate:false})` never injects; installing before `createRoot` is sufficient. README says so.
- **Thresholds** (150 colors, 0.97) from SwiftShader runs; loosen to 120 / 0.98 at the top of `xr-check.mjs` if flaky.
- **Preview of prerendered `dist/`** (not dev server, not plain `vite build`): both log React hydration errors on this page. Requires `pnpm build` first (about 10 s); `pnpm build` rewrites tracked `packages/cozy-ui-mcp/data.json`: `git checkout` it.
- **Assertion 0 assumes headless Chromium has no WebXR device** (`isSessionSupported` false). Seen in practice; if some build reports true, drop assertion 0.
- **No Playwright dependency added**; CI installs `playwright@1.63.0` globally and sets `NODE_PATH`.
- **`SpatialSessionOrigin` is opt-in**, because `useCozyXR` must not change. Distances 2.0 m (VR) and 1.8 m (AR) are chosen so the 2.4 m wide console fits a 90 degree view; they are constants in one place.
- **Not added to husky**: a browser run on every push is too slow.
- **CI must never be a required check** (Decision 1): the job has `continue-on-error: true`; do NOT add `XR emulator` to branch protection / required status checks. Done = `pnpm xr` passes in the container.

## Open questions
Switchable and for the owner/Opus:
1. Package name/scope `@0xtrou/cozy-ui-xr-emulator` and version `0.1.0`: confirm. Publishing it and adding it to `scripts/release.mjs` is a later release decision (not planned here).
2. Docs flag spelling `?xr=emulate`: fine, or `?emulate=quest3`?
3. Version bump for the kit's new `SpatialSessionOrigin` surface (minor, 0.12.0?) is a release decision, not in any SOW.
4. Should `useCozyXR` ever offer the session origin itself (e.g. an `origin` option)? Not done: the owner said no change to `useCozyXR`.
5. `device` option names: `metaQuest3 | metaQuestPro | metaQuest2` only (IWER also has `oculusQuest1`, `metaVRGlasses`); add on request.

## SOW index
Numbers 01-06 keep their original places; 07-10 are new. Run order follows "Depends on".

| # | Title | Depends on | Parallel-safe | Size |
|---|---|---|---|---|
| 01 | `iwer` devDependency, scripts, `.gitignore` | none | yes (first; owns `package.json`, lockfile, `.gitignore`) | S |
| 07 | The emulator package `packages/cozy-ui-xr-emulator` | 01 | yes with 09 (no shared file) | M |
| 09 | Kit: pure `session-origin.ts` + test + collect | none (collect needs `node_modules`: run after 01) | yes with 07 | S |
| 08 | Docs: `?xr=emulate` flag (alias, `xr-flag.ts`, `main.tsx`) | 07 | no (owns `vite.config.ts`, `tsconfig.json`, `main.tsx`) | S |
| 10 | Kit: `SpatialSessionOrigin` + exports + docs stages + collect | 09 | no (owns `xr.tsx`, `index.ts`, both docs stages, generated files) | M |
| 02 | The runner `scripts/xr-check.mjs` | 01, 08, 10 | no | M |
| 03 | Guard tests `tests/xr-emulator.test.mjs` | 02, 07, 10 | yes with 04 and 05 | S |
| 04 | Docs: PLAYBOOK, CONTRIBUTING | 02, 10 | yes with 03 and 05 | S |
| 05 | CI `xr.yml`, non-blocking | 02 | yes with 03 and 04 | S |
| 06 | Integration: every gate, `pnpm xr` twice | all | no | S |

Amended 2026-12-12: owner's answers (Decisions 1-4) incorporated: standalone emulator package used by tests and apps, docs flag `?xr=emulate`, `useCozyXR` untouched, session-origin fix in the kit with the runner asserting the default pose, CI non-blocking, `pnpm xr` does not build. The injected-UMD design, `scripts/xr-bootstrap.js`, headset move and test-only guard are removed.
