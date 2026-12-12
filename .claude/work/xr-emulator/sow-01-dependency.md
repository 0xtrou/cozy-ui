# SOW 01: `iwer` devDependency, npm scripts, `.gitignore`

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: none · Parallel-safe: yes (it is first; it owns `package.json`, `pnpm-lock.yaml`, `.gitignore`; no other SOW edits them)_
_Status: todo · Assignee: implementer_

## Goal
Make `iwer` available to the repo's build (docs bundle and package build) as an exact devDependency and register the two commands `pnpm xr` and `pnpm build:xr-emulator`. Serves "one command" and keeps outputs out of git.

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `package.json` | `devDependencies` gains `"iwer": "2.9.2"` (exact, no caret). `scripts` gains, right after the `"shots"` line: `"xr": "node scripts/xr-check.mjs",` and `"build:xr-emulator": "tsc -p packages/cozy-ui-xr-emulator/tsconfig.json",` |
| modify | `pnpm-lock.yaml` | updated by pnpm only; never by hand |
| modify | `.gitignore` | append two lines: `xr-shots/` and `packages/cozy-ui-xr-emulator/dist/` |

## API (exact)
```json
"scripts": {
  "xr": "node scripts/xr-check.mjs",
  "build:xr-emulator": "tsc -p packages/cozy-ui-xr-emulator/tsconfig.json"
},
"devDependencies": { "iwer": "2.9.2" }
```

## Steps
1. From the repo root run `pnpm add -D --save-exact iwer@2.9.2`. Expected: it resolves to the version already in the lockfile, so only the importer entry changes.
2. Open `package.json`; confirm `iwer` is in `devDependencies` with exactly `2.9.2`. If pnpm wrote `^2.9.2`, edit to `2.9.2` and run `pnpm install` once more.
3. Add the two scripts after the line `"shots": "node scripts/screenshots.mjs",` (in the order above). Do not reorder other scripts.
4. Append the two `.gitignore` lines (keep the final newline).
5. Do not create `scripts/xr-check.mjs` or the package folder here (SOW 02 and 07 do).

## Acceptance checks
Run each one. All must pass.
- [ ] `node -e "const p=require('./package.json');console.log(p.devDependencies.iwer, p.dependencies?.iwer ?? 'none', p.scripts.xr, '|', p.scripts['build:xr-emulator'])"` prints `2.9.2 none node scripts/xr-check.mjs | tsc -p packages/cozy-ui-xr-emulator/tsconfig.json`
- [ ] `pnpm install --frozen-lockfile` exits 0
- [ ] `git diff --stat` lists only `package.json`, `pnpm-lock.yaml`, `.gitignore`
- [ ] `git diff pnpm-lock.yaml | grep -c '^[+-]'` prints under 20; if hundreds of lines change, stop and report
- [ ] `git check-ignore xr-shots/a.png packages/cozy-ui-xr-emulator/dist/index.js` prints both paths
- [ ] `ls node_modules/iwer/build/iwer.min.js node_modules/iwer/lib/index.js` both exist
- [ ] `pnpm test` passes

## Do not touch
- Any file under `src/`, `packages/`, `scripts/`, `tests/`, `.github/`, `vite*.ts`, `tsconfig*.json`.
- The version of any other dependency.

## Commit
Leave staged. Suggested message for the main session: `build(xr): add iwer as an exact devDependency and the xr scripts`.

## Amendments
Amended 2026-12-12: added the `build:xr-emulator` script and the package `dist/` ignore line for the new emulator package (owner Decision 2); the `xr` script is unchanged.
