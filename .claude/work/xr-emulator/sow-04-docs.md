# SOW 04: docs (PLAYBOOK and CONTRIBUTING)

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 02 · Parallel-safe: yes with SOW 03 and SOW 05 (edits `src/spatial/PLAYBOOK.md` and `CONTRIBUTING.md` only)_
_Status: todo · Assignee: implementer_

## Goal
Say, in the two places a contributor looks, how to run the emulator check and what it does and does not prove. This serves the "a doc says how to run it and what it does and does not prove" item and keeps the PLAYBOOK's section 14 honest.

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `src/spatial/PLAYBOOK.md` section "## 14. Not carried yet" | last sentence |
| modify | `src/spatial/PLAYBOOK.md` end of file | append the new section "## 16. Proving a WebXR session: `pnpm xr`" (section 15 is the last one now) |
| modify | `CONTRIBUTING.md` "## Develop" code block | one new line |
| modify | `CONTRIBUTING.md` "## Adding a Cozy Spatial component" | one new sentence at its end |

## API (exact)
Texts to use verbatim.

1. PLAYBOOK section 14, last sentence. Old: `` `prefers-reduced-motion` and a real WebXR session have not been exercised in a browser. `` New: `` `prefers-reduced-motion` has not been exercised in a browser. A WebXR session is exercised on an emulated Meta Quest 3 (section 16), not on a real headset. ``

2. PLAYBOOK, new last section (append at end of file):
```md
## 16. Proving a WebXR session: `pnpm xr`

`pnpm xr` enters an immersive VR and an immersive AR session on the Spatial Button docs page, so "renders in VR and AR" is checked and not assumed.

```bash
pnpm build      # once: the check serves the prerendered dist/
pnpm xr         # about 20 s; screenshots in xr-shots/ (git-ignored)
```

What it does: serves `dist/`, opens `/cozy-ui/docs/components/spatial-button/` in the pre-installed headless Chromium on SwiftShader, installs an emulated Meta Quest 3 (IWER, injected by `scripts/xr-bootstrap.js`; nothing in `src/` knows about it), presses the stage's own "Enter WebXR VR" and "Enter WebXR AR" buttons, and writes `desktop.png`, `vr.png` and `ar.png`. It exits non-zero when a session does not start (`immersive-vr`, then `immersive-ar`), when the page throws or logs a console error, when a stage screenshot is blank, or when a second copy of three or the `@pmndrs/xr` emulator chunk is loaded (that pair caused `material.onBuild is not a function` on every frame).

What it does not prove: frame rate, real optics, multiview, controller or hand input on a headset, or anything a GPU does differently from SwiftShader. Look at the three screenshots after a change to a foundation module; a pass says the scene is drawn, not that it looks right. The emulated headset is moved to (0, 1.2, 2.2) so the scene is in view; at the default pose the scene stands around the headset and is not in sight.

IWER (`iwer`, an exact devDependency) is test-only: it must not appear in `src/` or in the package, and `tests/xr-emulator.test.mjs` fails if it does. Apps do not get the emulator through `useCozyXR`.
```
(In this SOW the section is shown inside a fence; in PLAYBOOK.md it is plain Markdown with one normal ```bash block.)

3. CONTRIBUTING "## Develop" code block, new line after the `pnpm build:package` line:
```
pnpm xr         # after pnpm build: an emulated Quest 3 enters VR and AR on a Spatial docs page (screenshots in xr-shots/)
```
4. CONTRIBUTING "## Adding a Cozy Spatial component", append after the last numbered item as a new paragraph:
`After a change under src/spatial, run `pnpm build && pnpm xr` as well: it proves the kit still enters a WebXR VR and AR session on an emulated headset (see src/spatial/PLAYBOOK.md, section 16). CI runs it for pull requests that touch src/spatial.` — keep the CI sentence only if `.github/workflows/xr.yml` exists when you finish (SOW 05); otherwise omit that sentence.

## Steps
1. Edit PLAYBOOK section 14 sentence (text 1).
2. Append text 2 at the end of the PLAYBOOK file; make sure the file ends with one newline.
3. Edit `CONTRIBUTING.md` (texts 3, 4). Keep the existing column alignment style of the code block (comments aligned with a `#`; alignment need not be perfect).
4. Re-read both files once for broken fences.

## Acceptance checks
Run each one. All must pass.
- [ ] `grep -c "pnpm xr" src/spatial/PLAYBOOK.md CONTRIBUTING.md` prints a count of at least 2 for each file
- [ ] `grep -n "have not been exercised in a browser" src/spatial/PLAYBOOK.md` prints nothing
- [ ] `grep -c '^```' src/spatial/PLAYBOOK.md` prints an even number (fences balanced)
- [ ] `pnpm spatial:check` prints "everything is in step" (PLAYBOOK is not generated; this proves nothing else moved)
- [ ] `pnpm test` passes
- [ ] `git status --short` shows only `src/spatial/PLAYBOOK.md` and `CONTRIBUTING.md` from this SOW

## Do not touch
- Any other file under `src/spatial/` (the boundary and collect tests watch it; PLAYBOOK.md is the only file here that is prose).
- `README.md`, `src/docs/**`, `registry.json`.

## Commit
Leave staged. Suggested: `docs(spatial): say how to run pnpm xr and what it proves`.

## Amendments
_none_
