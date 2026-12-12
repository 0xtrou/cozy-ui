# SOW 03: guard test `tests/xr-emulator.test.mjs`

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 01, SOW 02 · Parallel-safe: yes with SOW 04 and SOW 05 (creates one new file nobody else touches)_
_Status: todo · Assignee: implementer_

## Goal
Add a dependency-free test that keeps the emulator test-only: nothing that ships may name IWER, the dependency stays exact and dev-only, and the runner keeps its key assertions. This serves "the library stays dependency-free" and "single three is asserted".

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `tests/xr-emulator.test.mjs` | Three tests, see below. Style: copy the header comment, imports (`node:test`, `node:assert/strict`, `node:fs`) and `read`/`list` helpers from `tests/spatial-boundary.test.mjs` |

## API (exact)
The file imports only `node:test`, `node:assert/strict`, `node:fs`, `node:path`. It must not import `playwright`, `vite`, `iwer` or any repo module (the PR workflow runs tests without `node_modules`, and `tests/dependency-free.test.mjs` checks this).

```js
// Test 1: "nothing that ships names the emulator"
//   walk src/ (recursively) and packages/cozy-ui/ excluding packages/cozy-ui/dist and node_modules;
//   for every file ending .ts .tsx .js .mjs .json (not .md: PLAYBOOK.md names the emulator on purpose) except packages/cozy-ui/package-lock.json:
//   assert the text does not match /\b(iwer|@iwer\/)/  ->  message `${file} names the emulator`
// Test 2: "iwer is an exact devDependency of the repo and of nothing else"
//   package.json: devDependencies.iwer matches /^\d+\.\d+\.\d+$/ ; dependencies.iwer is undefined ;
//   packages/cozy-ui/package.json: neither dependencies, peerDependencies nor devDependencies contain "iwer" ;
//   scripts.xr === "node scripts/xr-check.mjs"
// Test 3: "the runner keeps its assertions"
//   read scripts/xr-check.mjs and scripts/xr-bootstrap.js as text and assert each of these substrings is present:
//   in xr-check.mjs:  "immersive-vr", "immersive-ar", "Multiple instances of Three", "/emulate-", "pageerror", "swiftshader", "forceInstall" must NOT be there (it belongs to the bootstrap)
//   in xr-bootstrap.js: "forceInstall: true", "metaQuest3", "window.__xr"
```

## Steps
1. Create the file with a header comment (what it guards, `Run: pnpm test`).
2. Write a small recursive walker with `readdirSync(dir, { withFileTypes: true })` that skips directories named `node_modules`, `dist`, `.git`.
3. Implement the three tests exactly as the API block says. Use `assert.deepEqual(problems, [], ...)` with a list of offending file paths for Test 1 so a failure names every file.
4. Test 3: use `assert.ok(text.includes(s), \`xr-check.mjs lost "${s}"\`)` for each required substring and `assert.ok(!text.includes("forceInstall"), ...)` for the one that must not be there.
5. Run it alone, then the whole suite.

## Acceptance checks
Run each one. All must pass.
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/xr-emulator.test.mjs` passes, 3 tests
- [ ] `pnpm test` passes (includes `tests/dependency-free.test.mjs`, which must still be green)
- [ ] Mutation check 1: run `echo '// iwer' >> src/spatial/index.ts; pnpm test; git checkout src/spatial/index.ts` -> the suite fails naming `src/spatial/index.ts`, and `git status --short src` is empty afterwards
- [ ] `grep -c "from \"" tests/xr-emulator.test.mjs` prints only imports of `node:` modules: `grep "from \"" tests/xr-emulator.test.mjs | grep -vc "node:"` prints `0`
- [ ] Running the suite with no `node_modules` still works: `mv node_modules node_modules.bak; pnpm test; mv node_modules.bak node_modules` (if pnpm refuses to run without node_modules use `node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs` instead) passes

## Do not touch
- Any other test file, `src/`, `scripts/`, `package.json`.

## Commit
Leave staged. Suggested: `test(xr): keep the emulator out of the package and the dependency exact`.

## Amendments
_none_
