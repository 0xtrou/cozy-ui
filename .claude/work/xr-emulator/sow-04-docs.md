# SOW 04: docs (PLAYBOOK and CONTRIBUTING)

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 02, SOW 10 · Parallel-safe: yes with SOW 03 and SOW 05 (edits `src/spatial/PLAYBOOK.md` and `CONTRIBUTING.md` only)_
_Status: todo · Assignee: implementer_

## Goal
Say, where a contributor looks, how to run the emulator check, what the emulator package is and how an app uses it in development, what it does and does not prove, and where the user stands in a session. Serves the "doc says how to run it and what it proves" item and keeps PLAYBOOK section 14 honest.

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `src/spatial/PLAYBOOK.md` section "## 14. Not carried yet" | last sentence |
| modify | `src/spatial/PLAYBOOK.md` end of file | append "## 16. Proving a WebXR session: `pnpm xr`" (section 15 is the last now) |
| modify | `CONTRIBUTING.md` "## Develop" code block | one new line |
| modify | `CONTRIBUTING.md` "## Project layout" table | one new row |
| modify | `CONTRIBUTING.md` "## Adding a Cozy Spatial component" | one new paragraph at its end |

## API (exact)
Texts verbatim.

1. PLAYBOOK section 14, last sentence. Old: `` `prefers-reduced-motion` and a real WebXR session have not been exercised in a browser. `` New: `` `prefers-reduced-motion` has not been exercised in a browser. A WebXR session is exercised on an emulated Meta Quest 3 (section 16), not on a real headset. ``

2. PLAYBOOK, new last section (plain Markdown, one normal ```bash block):
```md
## 16. Proving a WebXR session: `pnpm xr`

`pnpm xr` enters an immersive VR and an immersive AR session on the Spatial Button docs page, so "renders in VR and AR" is checked, not assumed.

    pnpm build      # once: the check serves the prerendered dist/ and never builds
    pnpm xr         # about 20 s; screenshots in xr-shots/ (git-ignored)

(Write those two lines as a normal ```bash fenced block in the file.)

What it does: serves `dist/`, opens `/cozy-ui/docs/components/spatial-button/?xr=emulate` in the pre-installed headless Chromium on SwiftShader, where the docs install an emulated Meta Quest 3 from `@0xtrou/cozy-ui-xr-emulator` before React mounts, presses the stage's own "Enter WebXR VR" and "Enter WebXR AR" buttons, and writes `desktop.png`, `vr.png` and `ar.png`. It exits non-zero when a session does not start (`immersive-vr`, then `immersive-ar`), when the page throws or logs a console error, when a stage screenshot is blank (the scene must be in view at the headset's default pose), or when a second copy of three or the `@pmndrs/xr` emulator chunk is loaded (that pair threw `material.onBuild is not a function` on every frame).

What it does not prove: frame rate, real optics, multiview, controller or hand input on a headset, or anything a GPU does differently from SwiftShader. Look at the three screenshots after a change to a foundation module; a pass says the scene is drawn, not that it looks right.

The emulator is its own package, `packages/cozy-ui-xr-emulator` (`installXREmulator()`, depends only on `iwer`). `@0xtrou/cozy-ui` never imports it and `useCozyXR` never starts an emulator (`tests/xr-emulator.test.mjs`). An app enables it in development only, behind `import.meta.env.DEV`; the package README shows how. The docs site opens it with `?xr=emulate`; without that flag nothing is loaded.

Where the user stands. In a session the user's feet are the XR origin, the world origin unless moved, so a scene modelled around the origin would surround them. Mount `<SpatialSessionOrigin session={xrState.sessionMode} aim={[x, 0, z]} />` inside `<XR>`: it puts the user 2 m (VR) or 1.8 m (AR) from the scene's aim point, facing it, and never moves the scene (`src/spatial/session-origin.ts`, with tests). The docs stages do this; `useCozyXR` does not, so an app that wants it mounts the component.
```
3. CONTRIBUTING "## Develop" code block, new line after the `pnpm build:package` line:
`pnpm xr         # after pnpm build: an emulated Quest 3 enters VR and AR on a Spatial docs page (screenshots in xr-shots/)`
4. CONTRIBUTING "## Project layout" table, new row after the `scripts/` row:
`| `packages/cozy-ui-xr-emulator/` | An emulated Meta Quest headset (IWER) as its own package, for tests and apps. Not part of `@0xtrou/cozy-ui`. |`
5. CONTRIBUTING "## Adding a Cozy Spatial component", new paragraph after the last numbered item:
`After a change under src/spatial, run `pnpm build && pnpm xr` as well: it proves the kit still enters a WebXR VR and AR session on an emulated headset (see src/spatial/PLAYBOOK.md, section 16). If `.github/workflows/xr.yml` exists it also runs for pull requests that touch src/spatial, but it is informational: it is not a required check.` (drop the second sentence if the workflow file does not exist when you finish.)

## Steps
1. Edit the PLAYBOOK sentence (text 1); append text 2 at the end (file ends with one newline).
2. Edit `CONTRIBUTING.md` (texts 3, 4, 5).
3. Re-read both files once for broken fences.

## Acceptance checks
Run each one. All must pass.
- [ ] `grep -c "pnpm xr" src/spatial/PLAYBOOK.md CONTRIBUTING.md` prints at least 2 for each file
- [ ] `grep -n "have not been exercised in a browser" src/spatial/PLAYBOOK.md` prints nothing
- [ ] `grep -c '^```' src/spatial/PLAYBOOK.md` prints an even number
- [ ] `grep -c "xr=emulate" src/spatial/PLAYBOOK.md` prints at least 1 and `grep -c "cozy-ui-xr-emulator" CONTRIBUTING.md` at least 1
- [ ] `pnpm spatial:check` prints "everything is in step"
- [ ] `pnpm test` passes
- [ ] `git status --short` shows only `src/spatial/PLAYBOOK.md` and `CONTRIBUTING.md` from this SOW

## Do not touch
- Any other file under `src/spatial/`; `README.md`; `src/docs/**`; `registry.json`; the package README (SOW 07).

## Commit
Leave staged. Suggested: `docs(spatial): say how to run pnpm xr, what the emulator package is and where the user stands`.

## Amendments
Amended 2026-12-12: rewritten for Decisions 2 and 4: names the emulator package and the `?xr=emulate` flag, removes the headset-pose sentence, adds the session-origin paragraph and a CONTRIBUTING layout row; CI is described as informational. Dependencies now 02 and 10.
