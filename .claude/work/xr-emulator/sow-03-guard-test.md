# SOW 03: guard tests `tests/xr-emulator.test.mjs`

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 02, SOW 07, SOW 10 · Parallel-safe: yes with SOW 04 and SOW 05 (creates one new file nobody else touches)_
_Status: todo · Assignee: implementer_

## Goal
Add a dependency-free test that keeps the emulator out of the kit: `@0xtrou/cozy-ui` never imports the emulator package or `iwer`, the emulator package never imports three, `useCozyXR` keeps `emulate: false`, and the runner keeps its key assertions. Serves "the library stays dependency-free" and "single three is asserted".

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `tests/xr-emulator.test.mjs` | tests below. Header comment, imports (`node:test`, `node:assert/strict`, `node:fs`, `node:path`) and `read` helper style copied from `tests/spatial-boundary.test.mjs` |

## API (exact)
Imports only `node:` modules. No `playwright`, `vite`, `iwer`, no repo module (the PR workflow runs tests without `node_modules`; `tests/dependency-free.test.mjs` checks).

```js
// Walker: recursive readdirSync(dir, { withFileTypes: true }), skipping directories named node_modules, dist, .git.
// Source files = names ending .ts .tsx .js .mjs .json  (not .md: PLAYBOOK and the README name the emulator on purpose).

// Test 1: "the kit never imports the emulator package or iwer"
//   kit = every entry of src/ EXCEPT the directory src/docs and the files src/main.tsx, src/entry-server.tsx,
//         plus packages/cozy-ui/ (excluding dist, node_modules, package-lock.json)
//   for each source file: assert text does not match /@0xtrou\/cozy-ui-xr-emulator|from\s+["']iwer|["']iwer["']|@iwer\//
//   collect offending paths in an array, assert.deepEqual(problems, [], "the kit names the emulator:")
// Test 2: "the emulator package depends on iwer alone and never imports three"
//   packages/cozy-ui-xr-emulator/package.json: dependencies deep-equals { iwer: "2.9.2" } ... use: Object.keys(dependencies) deep-equals ["iwer"] and /^\d+\.\d+\.\d+$/.test(dependencies.iwer);
//     peerDependencies undefined; name === "@0xtrou/cozy-ui-xr-emulator"; "private" is not true (it is meant to be publishable)
//   every source file under packages/cozy-ui-xr-emulator/src: text has no import/require/from of "three" or "@react-three/..." or "@iwer/"
//     (regex /from\s+["'](three|@react-three\/|@iwer\/)|require\(["'](three|@react-three\/|@iwer\/)/)
// Test 3: "iwer is an exact devDependency of the repo and not a dependency"
//   package.json: devDependencies.iwer matches /^\d+\.\d+\.\d+$/, dependencies.iwer is undefined,
//   devDependencies.iwer === dependencies of the emulator package .iwer (one version everywhere),
//   scripts.xr === "node scripts/xr-check.mjs", scripts["build:xr-emulator"] startsWith "tsc -p packages/cozy-ui-xr-emulator"
//   packages/cozy-ui/package.json: no "iwer" and no "cozy-ui-xr-emulator" in dependencies, peerDependencies, devDependencies
// Test 4: "useCozyXR is unchanged: it never starts an emulator"
//   src/spatial/xr.tsx contains "createXRStore({ emulate: false })" exactly once, and does not contain "emulate:" anywhere else
//   (count of the substring "emulate" in that file must equal the count in the string 'createXRStore({ emulate: false })' i.e. 1)
// Test 5: "the docs flag is opt-in"
//   src/docs/xr-flag.ts contains 'get("xr") === "emulate"' and 'import("@0xtrou/cozy-ui-xr-emulator")' (dynamic, not a top-level import: it has no line starting with "import {" naming the package)
//   src/main.tsx contains "xrEmulateRequested(" and "else mount()"
// Test 6: "the runner keeps its assertions"
//   scripts/xr-check.mjs contains each of: "immersive-vr", "immersive-ar", "xr=emulate", "Multiple instances of Three", "/emulate-", "pageerror", "swiftshader", "MIN_COLORS", "Offer superseded"
//   and does NOT contain: "position" (the headset is never moved), "forceInstall", "iwer"
```

## Steps
1. Create the file with a header comment (what it guards, `Run: pnpm test`).
2. Write the walker and the helpers once at the top.
3. Implement the six tests exactly as the API block says. Use `assert.deepEqual(problems, [], message)` so a failure lists every offending file.
4. Run it alone, then the whole suite.

## Acceptance checks
Run each one. All must pass.
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/xr-emulator.test.mjs` passes, 6 tests
- [ ] `pnpm test` passes (including `tests/dependency-free.test.mjs`)
- [ ] Mutation 1: `echo '// iwer' >> src/spatial/index.ts; pnpm test; git checkout src/spatial/index.ts` fails naming `src/spatial/index.ts`. CAUTION: if SOW 10 left `src/spatial/index.ts` only staged, `git checkout` would drop its work: instead use a scratch copy: `cp src/spatial/index.ts /tmp/index.bak; echo 'import "iwer";' >> src/spatial/index.ts; pnpm test; cp /tmp/index.bak src/spatial/index.ts` and confirm `git diff --stat src/spatial/index.ts` is as before
- [ ] Mutation 2: add the line `import "three";` to the end of `packages/cozy-ui-xr-emulator/src/index.ts` (copy first, restore after): the suite fails in Test 2
- [ ] `grep "from \"" tests/xr-emulator.test.mjs | grep -vc "node:"` prints `0`
- [ ] Without `node_modules`: `mv node_modules node_modules.bak; node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs; mv node_modules.bak node_modules` passes

## Do not touch
- Any other test file, `src/`, `scripts/`, `packages/`, `package.json`.

## Commit
Leave staged. Suggested: `test(xr): keep the emulator out of the kit and the package off three`.

## Amendments
Amended 2026-12-12: rewritten for Decision 2 (emulator is a separate package used by tests and apps). The old rule "nothing under src names iwer" became "the kit never imports the emulator or iwer" (the docs site may); added the package-purity, `useCozyXR` and docs-flag tests; the runner test no longer allows `forceInstall` or headset moves. Dependencies are now 02, 07, 10.
