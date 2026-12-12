# Conviction: a VR/AR emulator that proves Cozy Spatial works in WebXR

_Slug: xr-emulator · Opened: 2026-12-12 · Owner confirmed: pending (plan first, 2026-12-12)_

## Goal
- In the owner's words: "đưa giả lập này vào trong repo (sắp tới luôn em nhé)", then "plan trước luôn nhé. và đưa giả lập vr/ar vào luôn em nhé".
- Restated: put the WebXR emulator that was used ad hoc (IWER, emulating a Meta Quest 3 in headless Chromium) into the cozy-ui repo as a repeatable check, so that from now on every change to Cozy Spatial can be proven to enter an immersive VR and an immersive AR session and render without errors, without a headset. Plan first, build after the owner reads the plan.

## Why it matters
Cozy Spatial promises "renders in WebGL, VR and AR" (src/spatial/PLAYBOOK.md). Today nothing in the repo checks the VR and AR half: `useCozyXR` creates its store with `emulate: false`, the docs stage only logs "No WebXR headset found", and no test enters a session. A one-off emulator run already found a real trap (below). Making it a standing check turns "should work in VR/AR" into "is proven to enter VR/AR on every run".

## What the ad-hoc run showed (evidence, 2026-12-12)
- Chromium ships `navigator.xr` with no runtime, so `@react-three/xr`'s `emulate` never kicks in. WebXR has to be disabled in the browser (`--disable-features=WebXR`) or the emulated runtime installed before the page's scripts.
- `@react-three/xr`'s emulator path pulls `@iwer/devui` and `@iwer/sem`, each with its own `three@0.165`. In a bundle that also has the app's `three@0.187`, every frame throws `material.onBuild is not a function` (366 times in 10 s), with or without any custom material. One copy of three (alias/dedupe) removes it.
- With one three, the emulated Quest 3 entered `immersive-vr` and `immersive-ar`, the kit's `XR` and `SpatialArPlacementRig` rendered, and no page error was thrown. Rendering ran on SwiftShader (no GPU).

## Taste and principles
- A check, not a demo: pass/fail from commands, with screenshots kept as evidence for a person to look at.
- Same conventions as the repo's other browser scripts (`scripts/screenshots.mjs`, `scripts/make-og.mjs`): the pre-installed Playwright/Chromium, never install another browser.
- Honest about its limits: an emulator on SwiftShader proves sessions, rendering and errors, not frame rate, real optics, multiview or a real GPU.
- The library stays dependency-free for 2D users; nothing of the emulator reaches the published package unless the owner asks for it.

## Non-negotiables
- Repo rules: Conventional Commits (scripts/check-commit.mjs), the PR template and `scripts/check-pr.mjs`, the husky gates (`pnpm contrast`, `pnpm test`, `pnpm typecheck`, `pnpm build:package`), `tests/spatial-boundary.test.mjs` and `tests/dependency-free.test.mjs` stay green.
- Commit identity (DEC-010): author and committer `trou <109982124+0xtrou@users.noreply.github.com>`, trailers `Co-Authored-By:` and `Claude-Session:` on every commit.
- No secrets, no user data in the repo or in screenshots.
- No change to the public API of `@0xtrou/cozy-ui` without the owner's yes (it is a release decision).
- Dependencies: only what the emulator needs (`iwer`, already in the lockfile through `@react-three/xr`), as devDependencies, exact versions.
- Nothing merged, released or deployed without the owner's yes.

## Done means
- [ ] One command (e.g. `pnpm xr`) starts the docs site, opens a Spatial page in headless Chromium with an emulated Quest 3, enters VR, then AR, and exits non-zero if a session does not start, if the page throws, or if the canvas is blank.
- [ ] It writes screenshots of desktop, VR and AR to a git-ignored folder and prints their paths.
- [ ] Exactly one copy of three is loaded during the check (asserted, so the `onBuild` trap cannot come back silently).
- [ ] A doc (PLAYBOOK or CONTRIBUTING) says how to run it and what it does and does not prove.
- [ ] All existing gates still pass: `pnpm test`, `pnpm contrast`, `pnpm typecheck`, `pnpm build`.

## Out of scope
- Paper material (it lives outside this repo for now).
- Real headset testing, performance budgets, multiview.
- Changing how the docs stage behaves for real users.

## Open questions
1. Run it in CI on every PR (slower, ~1–2 min, SwiftShader on the runner) or locally only (`pnpm xr`, plus the husky pre-push)? Opus's pick: CI on PRs that touch `src/spatial/**`, plus the local command.
2. Should apps get the emulator too, through an `emulate` option on `useCozyXR` (public API, a release), or should the emulator stay test-only (injected by the script, no API change)? Opus's pick: test-only now; the API option later as its own PR.
3. Same PR as the plugin settings (#37) or a separate PR? Opus's pick: the same draft PR, as the owner asked ("đưa ... vào luôn").

## Decisions
- 2026-12-12: plan before building (by owner).
- 2026-12-12: work on branch `chore/conviction-workflow-plugin` / draft PR #37 (by owner: "đưa giả lập vr/ar vào luôn").

## Outcome
_pending_
