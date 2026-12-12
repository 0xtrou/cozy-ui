# SOW 05: CI workflow `xr.yml` (droppable)

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 02 · Parallel-safe: yes with SOW 03 and SOW 04 (creates one new file)_
_Status: todo · Assignee: implementer_

## Goal
Run `pnpm xr` on pull requests that touch Cozy Spatial, uploading the screenshots as an artifact. This is open question 1; deleting this one file removes it with no other effect.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `.github/workflows/xr.yml` | Exact content below. Copy structure and action versions from `.github/workflows/pr.yml` (job `build`) |

## API (exact)
```yaml
name: XR emulator

# An emulated Meta Quest 3 (IWER) enters immersive VR and AR on the Spatial Button docs page: scripts/xr-check.mjs.
# Runs only for changes that can affect it. SwiftShader on the runner: it proves sessions, rendering and errors,
# not frame rate or optics.
on:
  pull_request:
    types: [opened, synchronize, reopened, ready_for_review]
    paths:
      - "src/spatial/**"
      - "src/docs/spatial/**"
      - "src/docs/examples/spatial-*"
      - "scripts/xr-check.mjs"
      - "scripts/xr-bootstrap.js"
      - ".github/workflows/xr.yml"
      - "package.json"
      - "pnpm-lock.yaml"

permissions:
  contents: read

jobs:
  xr:
    name: Emulated VR and AR
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      # The repo does not depend on Playwright (scripts/make-og.mjs and screenshots.mjs use a global one). A runner has
      # no browser, so this job installs the version used in development and exposes it through NODE_PATH.
      - run: npm install -g playwright@1.63.0
      - run: playwright install --with-deps chromium
      - run: pnpm xr
        env:
          NODE_PATH: /usr/local/lib/node_modules
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: xr-shots
          path: xr-shots/
          if-no-files-found: ignore
```

## Steps
1. Create the file with the exact content above (it is a complete file).
2. Check the global module path on ubuntu runners is `/usr/local/lib/node_modules` for `actions/setup-node` Node 22; it is the value above. To be independent of it, you may instead replace the `pnpm xr` step's `env` with `NODE_PATH: $(npm root -g)` using a shell step: `- run: NODE_PATH="$(npm root -g)" pnpm xr`. Use this second form (it is the robust one) and drop the `env:` block.
3. Validate YAML locally: `node -e "const y=require('node:fs').readFileSync('.github/workflows/xr.yml','utf8');if(/\t/.test(y))throw new Error('tab');console.log('no tabs, '+y.split('\n').length+' lines')"` and `python3 -c "import yaml,sys;yaml.safe_load(open('.github/workflows/xr.yml'));print('yaml ok')"`.

## Acceptance checks
Run each one. All must pass.
- [ ] `python3 -c "import yaml;d=yaml.safe_load(open('.github/workflows/xr.yml'));print(sorted(d['jobs']['xr'].keys()))"` prints a list containing `runs-on`, `steps`, `timeout-minutes`
- [ ] `grep -c "NODE_PATH" .github/workflows/xr.yml` prints at least `2` (comment mention and the step)
- [ ] `grep -n "playwright@1.63.0" .github/workflows/xr.yml` prints one line
- [ ] `git status --short` shows only `.github/workflows/xr.yml` from this SOW
- [ ] `pnpm test` passes (the PR template tests do not read this file; this proves nothing broke)
- [ ] Not runnable locally: say so in your report; the first real run is the draft PR's check.

## Do not touch
- `.github/workflows/pr.yml` and `pages.yml`, `package.json`, `scripts/`.

## Commit
Leave staged. Suggested: `ci(xr): run the emulator check on pull requests that touch src/spatial`.

## Amendments
_none_
