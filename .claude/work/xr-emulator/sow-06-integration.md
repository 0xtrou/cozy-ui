# SOW 06: integration, every gate, and a look at the screenshots

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 01 to 05, 07 to 10 (05 if kept) · Parallel-safe: no (touches whatever does not line up)_
_Status: todo · Assignee: implementer_

## Goal
Run every repository gate and the emulator check from a clean state, confirm nothing of the emulator reached the published kit, and fix only what does not line up between the SOWs. Closes "All existing gates still pass" and "done is proven by the check passing in this container".

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify (only if a check below fails) | any file created or edited by the other SOWs | the smallest fix; list each in your report |

## API (exact)
None.

## Steps
1. `git status --short`: expect only files of the other SOWs (plus `.claude/work/`). A tracked file rewritten by a build (for example `packages/cozy-ui-mcp/data.json`) is a side effect: `git checkout` that file only.
2. Run the gates below in this order; after builds run `git status --short` again and revert side effects as in step 1.
3. Run `pnpm xr` twice in a row; both must pass. If the second fails on the blank thresholds, report the printed colors and top share; do not edit thresholds.
4. Read `xr-shots/desktop.png`, `vr.png`, `ar.png`; describe each in one line.
5. Fix only misalignments between SOWs (a wrong filename, a doc naming something the script lacks, a test substring the script lost). Do not redesign.

## Acceptance checks
Run each one. All must pass.
- [ ] `pnpm spatial:check` prints `everything is in step`
- [ ] `pnpm contrast` exits 0
- [ ] `pnpm test` exits 0
- [ ] `pnpm typecheck` exits 0
- [ ] `pnpm build` exits 0
- [ ] `pnpm build:package` exits 0
- [ ] `pnpm build:xr-emulator` exits 0
- [ ] `pnpm xr; echo "exit $?"` ends with `xr check passed` and `exit 0`, twice
- [ ] The published kit is clean: `grep -rl "iwer\|cozy-ui-xr-emulator" packages/cozy-ui/dist | wc -l` prints `0`
- [ ] The kit source is clean: `grep -rIl "iwer\|cozy-ui-xr-emulator" src --include=*.ts --include=*.tsx` prints only `src/docs/xr-flag.ts`
- [ ] The emulator package is clean: `grep -c "three" packages/cozy-ui-xr-emulator/dist/index.js` prints `0`; `cd packages/cozy-ui-xr-emulator && npm pack --dry-run` lists `dist/index.js`, `dist/index.d.ts`, `README.md`, `LICENSE`, `package.json`. NEVER run `npm publish`
- [ ] `git diff --stat HEAD -- src` lists only: `src/spatial/PLAYBOOK.md`, `src/spatial/xr.tsx`, `src/spatial/index.ts`, `src/spatial/session-origin.ts` (new), `src/docs/spatial/demo-stage.tsx`, `src/docs/spatial/pump-station-scene.tsx`, `src/docs/xr-flag.ts` (new), `src/main.tsx`, and generated READMEs under `src/spatial/`; `git diff HEAD -- src/spatial/xr.tsx | grep -c "emulate"` prints `0` (useCozyXR is untouched)
- [ ] `git check-ignore xr-shots dist packages/cozy-ui-xr-emulator/dist` prints all three; `git status --short` lists none of them
- [ ] `ls dist/assets | grep -c "^xr-flag-"` prints `1`; `ls dist/assets | grep -c "^emulate-"` prints `1` (the pre-existing, never-loaded `@pmndrs/xr` chunk; report it, do not remove it)
- [ ] If `.github/workflows/xr.yml` exists: `python3 -c "import yaml;print(yaml.safe_load(open('.github/workflows/xr.yml'))['jobs']['xr']['continue-on-error'])"` prints `True`

## Do not touch
- `scripts/release.mjs`, `vite.lib.config.ts`, the version of any dependency, PR metadata, branch protection. No `npm publish`, no push.

## Commit
Leave staged; report the final `git status --short`. The main session commits with identity `trou <109982124+0xtrou@users.noreply.github.com>` and the two trailers.

## Amendments
Amended 2026-12-12: added the new SOWs 07 to 10 to the dependencies and the gates: `pnpm spatial:check`, `pnpm build:xr-emulator`, package purity and `npm pack --dry-run` (never publish), the kit-clean greps (now allowing only the docs flag file in `src/`), and the `useCozyXR` untouched check.
