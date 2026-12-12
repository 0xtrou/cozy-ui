# Plan: an IWER-based VR/AR emulator package and `pnpm xr`, a check that Cozy Spatial enters WebXR

_Conviction: ./conviction.md (binding) · Repo: Cozy-UI-Framework/cozy-ui · Branch: `feat/xr-emulator` from main 60addfa (after PR #38) · Re-planned 2026-12-12 against the current tree_
_Superseded: `sow-01..10-*.md` were written before PR #38 and are kept for history only. By the owner's word (2026-12-12) no Haiku briefs were written: the Sonnet architect built it directly. The streams table below is the record of the split. Status: built and verified in the worktree; `pnpm xr` passes (desktop 348 colours, VR 314, AR 299); with the session-origin fix removed it fails (VR 90 / 0.962, AR 94 / 0.962)._

## Approach
Serves the conviction's Goal, Done means and Decisions 1-4 plus the 2026-12-12 decision "emulator first, on IWER, from the proven harness".

- **Built on what is proven.** The harness (`prototypes/paper/demo-src/xr.jsx`, branch feat/paper-material) uses `@pmndrs/xr`'s `emulate`, which is only `new XRDevice(metaQuest3)`, `ipd = 0`, `installRuntime()` from IWER plus DevUI/SEM. Our package does the same core steps from `iwer` alone (`installRuntime({ forceInstall: true })`, because Chromium already has a native `navigator.xr`), and drops `@iwer/devui` and `@iwer/sem`, the two packages that carry a second `three@0.165` (the `material.onBuild is not a function` trap). No runtime of our own.
- **Own package, kit untouched (Decision 2).** `packages/cozy-ui-xr-emulator` (`@0xtrou/cozy-ui-xr-emulator`, `installXREmulator()`), one dependency `iwer` 2.9.2. `useCozyXR` keeps `createXRStore({ emulate: false })`; nothing in the kit or in `packages/cozy-ui` names `iwer` or the package (guard test). Apps and the check use the same entry.
- **Tests use the app path.** The docs site installs the package when the URL has `?xr=emulate` (`src/docs/xr-flag.ts`, called from `src/main.tsx` before React mounts). `pnpm xr` opens that URL and presses the docs stage's own "Enter WebXR VR/AR" buttons.
- **`pnpm xr` is a check (Done means).** Prerendered `dist/` served by `vite preview`, Chromium on SwiftShader, assertions below, screenshots in git-ignored `xr-shots/`, exit 0 pass / 1 assertion failed / 2 `dist/` missing. It never builds (Decision 3).
- **Scene in front of the user (Decision 4).** In a session the user's feet are the XR origin (`local-floor`) = world origin, so every docs scene (modelled around the origin) surrounds them. New opt-in kit component `SpatialSessionOrigin` (`<XROrigin position>` from `@react-three/xr`, position from a pure tested module `session-origin.ts`) puts the user 2.0 m (VR) / 1.8 m (AR) in front of the scene's aim point. The scene never moves, so AR placement coordinates keep their meaning. Mounted in both docs stages; `pnpm xr` asserts the scene is in view at the headset's default pose (regression guard).
- **CI non-blocking (Decision 1).** `.github/workflows/xr.yml`, `continue-on-error: true`, never a required check. Done = `pnpm xr` passing in the container.
- **Honest limits.** SwiftShader proves sessions, rendering, errors; not frame rate, optics, multiview, a GPU.

### `pnpm xr` assertions
Target `http://localhost:${XR_PORT||4181}/cozy-ui/docs/components/spatial-button/?xr=emulate`. (0) without the flag no WebXR runtime supports either mode; (1) with it both `immersive-vr` and `immersive-ar` are supported; (2) VR session starts (recorded `requestSession`, mode, not ended, button reads "In VR"); (3) AR session starts; (4) desktop, VR and AR stage screenshots are not blank (>= 150 colours at 4 bits per channel, commonest colour <= 97 %), headset never moved; (5) no `pageerror`, no `console.error` apart from `/Offer superseded by a new offerSession call/`; (6) one copy of three: no "Multiple instances of Three.js" warning, `window.__THREE__` is a string, no request for `/emulate-*.js` (the `@pmndrs/xr` emulator chunk).

## Parallel briefs (disjoint files)
| Brief | Stream | Owns | Waits |
|---|---|---|---|
| `implementer-A.md` | the emulator package and the docs flag | `packages/cozy-ui-xr-emulator/**`, `src/docs/xr-flag.ts`, `src/main.tsx`, `vite.config.ts`, `tsconfig.json` | Step 0 only |
| `implementer-B.md` | kit: `SpatialSessionOrigin` + pure module + docs stages; owns all generated files (`registry.json`, `public/r/*`, READMEs by `pnpm spatial:collect`) | `src/spatial/session-origin.ts`, `tests/spatial-session-origin.test.mjs`, `src/spatial/xr.tsx`, `src/spatial/index.ts`, `src/docs/spatial/demo-stage.tsx`, `src/docs/spatial/pump-station-scene.tsx`, generated files | Step 0 only |
| `implementer-C.md` | the runner | `scripts/xr-check.mjs` | Step 0; its full run (Phase 2) waits until Opus merges A and B into C's worktree |
| `implementer-D.md` | guard tests, CI, docs | `tests/xr-emulator.test.mjs`, `.github/workflows/xr.yml`, `src/spatial/PLAYBOOK.md`, `CONTRIBUTING.md` | Step 0; final `pnpm test` waits until Opus merges A, B, C into D's worktree |

Ports: A 4201, B 4202, C 4203 (`XR_PORT=4203`), D 4204. Worktrees `/home/user/wt-xr-A` .. `-D`, from the Step 0 commit.

**Step 0 (Opus, before cutting worktrees), in `/home/user/wt-xr`:** `pnpm install`; `pnpm add -D --save-exact iwer@2.9.2` (already in the lockfile through `@react-three/xr`, so only the importer entry changes; if `git diff pnpm-lock.yaml` exceeds ~20 changed lines, stop); in `package.json` scripts after `"shots"` add `"xr": "node scripts/xr-check.mjs",` and `"build:xr-emulator": "tsc -p packages/cozy-ui-xr-emulator/tsconfig.json",`; append `xr-shots/` and `packages/cozy-ui-xr-emulator/dist/` to `.gitignore`; commit `build(xr): add iwer as an exact devDependency and the xr scripts`; create the four worktrees; `pnpm install --frozen-lockfile` in each. Nobody else edits `package.json`, `pnpm-lock.yaml`, `.gitignore`.

**Merge order for Opus:** A and B first (independent); merge both into C's worktree and tell C to run Phase 2; then C into D's. Re-run `pnpm spatial:check` after merging (B owns the generated files; `public/r/*` may conflict only if two streams ran collect: only B does).

## Repository rules that apply
Conventional Commits (`scripts/check-commit.mjs`; subjects `feat(xr-emulator)`, `fix(spatial)`, `test(xr)`, `ci(xr)`, `docs(spatial)`, `build(xr)`); commit identity DEC-010 and the two trailers (implementers leave work staged, Opus commits); PR template + `scripts/check-pr.mjs` (Opus ticks Tooling/CI, Docs, New feature); husky gates `pnpm contrast`, `pnpm test`, `pnpm typecheck`, `pnpm build:package`; `tests/dependency-free.test.mjs` (new tests import only `node:` modules and dependency-free `.ts`); `tests/spatial-boundary.test.mjs` and PLAYBOOK 9-11 (pure arithmetic module with tests, `pnpm spatial:collect` after any change under `src/spatial`: it appends `spatial/session-origin.ts` to the `spatial-core` registry item and rebuilds `public/r`); no drei; exact dependency versions; no new browser (`playwright install` never); `pnpm build` rewrites tracked `packages/cozy-ui-mcp/data.json`: `git checkout` it afterwards; nothing published or merged without the owner.

## Risks and judgment calls
- **Riskiest assumption: `XROrigin` moves the emulated user as the earlier prototype showed, and the thresholds (150 / 0.97) from that run still hold on the post-#38 docs stage.** The numbers were measured on the pre-#38 tree. Phase 2 of brief C recalibrates and reports; it must not silently loosen them.
- `ipd` defaults to 0 as in the proven harness (cheaper on SwiftShader, identical eyes); `installXREmulator({ ipd: 0.063 })` for a real stereo split.
- `installRuntime` without `forceInstall` skips when Chromium has a native `navigator.xr`: the package always forces; the no-flag control page proves the native one reports no support.
- Chunk naming: the docs module is `xr-flag.ts` so its chunk (`xr-flag-*.js`) cannot match `/emulate-/`.
- Preview of prerendered `dist/` may log React hydration errors on this page; if so C reports it before any allowlist is added.
- Orbit controls keep updating the (XR) camera in a session; the WebXR pose overwrites it at render, and the prototype showed no effect. Not changed.
- Not in husky (browser run too slow).

## Open questions (owner)
1. Package name/scope `@0xtrou/cozy-ui-xr-emulator`, version `0.1.0`; adding it to `scripts/release.mjs` and publishing is a later release decision.
2. Docs flag spelling `?xr=emulate`.
3. Version bump for the kit's new `SpatialSessionOrigin` surface (release decision).
4. Should `useCozyXR` ever offer the session origin itself (an option)? Not done: the owner said no change to `useCozyXR`.
5. Device list `metaQuest3 | metaQuestPro | metaQuest2` (IWER also has `oculusQuest1`, `metaVRGlasses`).
6. IWER's GitHub star count was not read (conviction); the npm download figure stands.
