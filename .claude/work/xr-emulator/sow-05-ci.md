# SOW 05: CI workflow `xr.yml` (non-blocking, droppable)

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 02 · Parallel-safe: yes with SOW 03 and SOW 04 (creates one new file)_
_Status: todo · Assignee: implementer_

## Goal
Run `pnpm xr` on pull requests that touch Cozy Spatial and upload the screenshots, as information only (owner Decision 1: "nothing depends on CI"). The job never blocks a PR; done is proven by `pnpm xr` passing in the container. Deleting this one file removes it with no other effect.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `.github/workflows/xr.yml` | exact content below. Structure and action versions copied from `.github/workflows/pr.yml` (job `build`) |

## API (exact)
```yaml
name: XR emulator

# Informational only. An emulated Meta Quest 3 (@0xtrou/cozy-ui-xr-emulator, through the docs flag ?xr=emulate)
# enters immersive VR and AR on the Spatial Button docs page: scripts/xr-check.mjs. SwiftShader on the runner: it
# proves sessions, rendering and errors, not frame rate or optics.
# NEVER add "XR emulator" to the required status checks / branch protection: nothing may depend on this job.
# The check that counts is `pnpm xr` passing locally or in the dev container.
on:
  pull_request:
    types: [opened, synchronize, reopened, ready_for_review]
    paths:
      - "src/spatial/**"
      - "src/docs/spatial/**"
      - "src/docs/xr-flag.ts"
      - "src/main.tsx"
      - "src/docs/examples/spatial-*"
      - "packages/cozy-ui-xr-emulator/**"
      - "scripts/xr-check.mjs"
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
    continue-on-error: true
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
      - run: NODE_PATH="$(npm root -g)" pnpm xr
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: xr-shots
          path: xr-shots/
          if-no-files-found: ignore
```

## Steps
1. Create the file with the exact content (a complete file).
2. Validate: `python3 -c "import yaml;d=yaml.safe_load(open('.github/workflows/xr.yml'));print(d['jobs']['xr']['continue-on-error'])"` prints `True`; `grep -c "	" .github/workflows/xr.yml` prints `0` (no tabs).

## Acceptance checks
Run each one. All must pass.
- [ ] `python3 -c "import yaml;d=yaml.safe_load(open('.github/workflows/xr.yml'));j=d['jobs']['xr'];print(j['continue-on-error'], j['timeout-minutes'], len(j['steps']))"` prints `True 15 8`
- [ ] `grep -c "NEVER add" .github/workflows/xr.yml` prints `1`
- [ ] `grep -n "playwright@1.63.0" .github/workflows/xr.yml` prints one line
- [ ] `git status --short` shows only `.github/workflows/xr.yml` from this SOW
- [ ] `pnpm test` passes
- [ ] Not runnable locally: say so in the report; CI is informational and is not what proves done.

## Do not touch
- `.github/workflows/pr.yml`, `pages.yml`, `package.json`, `scripts/`. Do not touch repository settings or branch protection.

## Commit
Leave staged. Suggested: `ci(xr): run the emulator check on pull requests that touch src/spatial, informational only`.

## Amendments
Amended 2026-12-12: owner Decision 1: added `continue-on-error: true` and the "never a required check" comment, dropped the `env: NODE_PATH` alternative (the shell form is the one), widened `paths` to the flag and the emulator package, and the paths no longer list `scripts/xr-bootstrap.js` (removed).
