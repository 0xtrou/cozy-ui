# SOW 01: `iwer` devDependency, `xr` script entry, `.gitignore`

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: none · Parallel-safe: yes (it is first; it owns `package.json`, `pnpm-lock.yaml`, `.gitignore`, and no later SOW edits those)_
_Status: todo · Assignee: implementer_

## Goal
Make the IWER runtime available to the repo's scripts as an exact-version devDependency and register the `pnpm xr` command. This serves "one command" and "nothing of the emulator reaches the published package" (devDependency only, ignored output folder).

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `package.json` | `devDependencies` gains `"iwer": "2.9.2"` (exact, no caret); `scripts` gains `"xr": "node scripts/xr-check.mjs"` placed right after the `"shots"` line |
| modify | `pnpm-lock.yaml` | updated by pnpm only; never edit by hand |
| modify | `.gitignore` | add a line `xr-shots/` at the end |

## API (exact)
```json
"scripts": { "xr": "node scripts/xr-check.mjs" },
"devDependencies": { "iwer": "2.9.2" }
```

## Steps
1. From the repo root run `pnpm add -D --save-exact iwer@2.9.2`. Expected: it resolves to the version already in the lockfile (2.9.2) so only the importer entry changes.
2. Open `package.json`. Confirm `iwer` is in `devDependencies` (alphabetical position is what pnpm chose; keep it) and the value is exactly `2.9.2`. If pnpm wrote `^2.9.2`, edit it to `2.9.2` and run `pnpm install` once more.
3. In `package.json` `scripts`, after the line `"shots": "node scripts/screenshots.mjs",` add `"xr": "node scripts/xr-check.mjs",`. Do not reorder other scripts.
4. Append `xr-shots/` as a new last line of `.gitignore` (keep the file's final newline).
5. Do not create `scripts/xr-check.mjs` here (SOW 02 does).

## Acceptance checks
Run each one. All must pass.
- [ ] `node -e "const p=require('./package.json');console.log(p.devDependencies.iwer, p.dependencies?.iwer ?? 'none', p.scripts.xr)"` prints `2.9.2 none node scripts/xr-check.mjs`
- [ ] `pnpm install --frozen-lockfile` exits 0 (lockfile is in step with package.json)
- [ ] `git diff --stat` lists only `package.json`, `pnpm-lock.yaml`, `.gitignore`
- [ ] `git diff pnpm-lock.yaml | grep -c '^[+-]'` prints a small number (under 20 changed lines); if it rewrites hundreds of lines, stop and report
- [ ] `git check-ignore xr-shots/a.png` prints `xr-shots/a.png`
- [ ] `ls node_modules/iwer/build/iwer.min.js` exists
- [ ] `pnpm test` passes

## Do not touch
- Any file under `src/`, `packages/`, `scripts/`, `tests/`, `.github/`.
- The version of any other dependency.

## Commit
Leave staged, do not commit. Suggested message for the main session: `build(xr): add iwer as an exact devDependency and the pnpm xr script`.

## Amendments
_none_
