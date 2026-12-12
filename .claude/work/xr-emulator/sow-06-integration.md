# SOW 06: integration, every gate, and a look at the screenshots

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 01, 02, 03, 04 (and 05 if kept) · Parallel-safe: no (touches whatever does not line up)_
_Status: todo · Assignee: implementer_

## Goal
Run every repository gate and the emulator check from a clean state, confirm nothing of the emulator reached the package or the docs build, and fix only what does not line up between SOWs 01 to 05. This closes "All existing gates still pass".

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify (only if a check below fails) | any file created by SOWs 01 to 05 | the smallest fix; list each in your report |

## API (exact)
None.

## Steps
1. `git status --short`: expect only the files of SOWs 01 to 05 (plus `.claude/work/`). Anything else (for example `packages/cozy-ui-mcp/data.json`) is a build side effect: `git checkout` that file.
2. Run the gates below in this order. After `pnpm build` and `pnpm build:package` run `git status --short` and `git checkout` any tracked file they rewrote that is not part of SOWs 01 to 05.
3. Run `pnpm xr` twice in a row; both must pass (checks for flakiness). If the second run fails on the blank thresholds, report the printed colors and top share, do not edit thresholds.
4. Look at `xr-shots/desktop.png`, `xr-shots/vr.png`, `xr-shots/ar.png` with the Read tool and describe each in one line in the report.
5. Fix only misalignments between the SOWs (a wrong filename, a doc that names a flag the script does not have, a test substring the script lost). Do not redesign.

## Acceptance checks
Run each one. All must pass.
- [ ] `pnpm contrast` exits 0
- [ ] `pnpm test` exits 0
- [ ] `pnpm typecheck` exits 0
- [ ] `pnpm build` exits 0
- [ ] `pnpm build:package` exits 0
- [ ] `pnpm xr; echo "exit $?"` ends with `xr check passed` and `exit 0`, twice
- [ ] `grep -rl "iwer" packages/cozy-ui/dist | wc -l` prints `0` (nothing of the emulator is in the published package)
- [ ] `grep -rIl "iwer" src --include=*.ts --include=*.tsx | wc -l` prints `0`
- [ ] `git diff --stat HEAD -- src` prints nothing except `src/spatial/PLAYBOOK.md` (only the docs edit)
- [ ] `git check-ignore xr-shots dist` prints both paths; `git status --short` lists neither
- [ ] `ls dist/assets | grep -c '^emulate-'` prints `1` (the pre-existing lazy `@pmndrs/xr` chunk; expected, never loaded); report it, do not try to remove it
- [ ] If `.github/workflows/xr.yml` exists: `python3 -c "import yaml;yaml.safe_load(open('.github/workflows/xr.yml'))"` exits 0

## Do not touch
- `src/` apart from the PLAYBOOK edit SOW 04 made; `vite.config.ts`, `vite.lib.config.ts`; the version of any dependency; PR metadata.

## Commit
Leave staged; report the final `git status --short`. The main session commits with identity `trou <109982124+0xtrou@users.noreply.github.com>` and the two trailers.

## Amendments
_none_
