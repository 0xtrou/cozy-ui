# SOW 01: SpatialIcon writes out the kit's `var(--cz-*)` before it rasterises

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: none · Parallel-safe: yes: shares no file with SOW 02 or 03 (it owns icon-source.ts, icon.tsx and its own test)_
_Status: todo · Assignee: implementer_

## Goal
The kit's own art (`src/docs/art/*`, the currency icons of `economy-core.tsx`) draws with `stroke="var(--cz-outline)"`, which a browser reads in a page but not in the image `SpatialIcon` makes of the icon's document, so every outline of that art vanishes in 3D (found by looking at `spatial-inventory`: the pumpkin, the gem and the coin have no outline). This SOW writes the variables out from the theme first, so every new twin that shows game art (currencies, buffs, rewards, perks) is drawn as the 2D one is. It serves the conviction's "the same tactile, toy-like kit in every mode".

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `src/spatial/icon-source.ts` | append `resolveSvgVars` at the end of the file |
| modify | `src/spatial/icon.tsx` | four small edits (import, destructure, call, effect dependencies) |
| create | `tests/spatial-icon-vars.test.mjs` | the test below, verbatim |

## API (exact)
```ts
// icon-source.ts (dependency-free)
export function resolveSvgVars(svg: string, resolve: (name: string) => string | null | undefined): string;
```
`resolve` is the theme's own reader (`useCozySpatialTheme().read`, a `CssRead`), which answers `--cz-outline` with `#5A3A28` and a name it does not know with `undefined`.

## Steps
1. Append this to the end of `src/spatial/icon-source.ts` (after `iconSvg`), exactly:
```ts

/**
 * The same document with every `var(--name)` of it written out: the kit's own art draws with the palette's roles
 * (`stroke="var(--cz-outline)"`), which a browser reads in a page but not in an image made from a document of its own,
 * where a stroke it cannot read is no stroke. `resolve` answers for a property name; `var(--name, fallback)` keeps its
 * fallback where `resolve` has none, and a property neither can give is left as written.
 */
export function resolveSvgVars(svg: string, resolve: (name: string) => string | null | undefined): string {
  return svg.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*?)\s*)?\)/g, (whole, name: string, fallback?: string) => resolve(name) ?? fallback ?? whole);
}
```
2. In `src/spatial/icon.tsx` make exactly these four edits.
   - `import { iconSvg, svgIn } from "./icon-source";` becomes `import { iconSvg, resolveSvgVars, svgIn } from "./icon-source";`
   - In `SpatialIcon`, `const { colors, px, scale } = theme;` becomes `const { colors, px, scale, read } = theme;`
   - `.then((markup) => rasterise(iconSvg(markup, Math.max(1, Math.round(size * k)), ink)))` becomes `.then((markup) => rasterise(iconSvg(resolveSvgVars(markup, read), Math.max(1, Math.round(size * k)), ink)))`
   - the effect's dependency list `}, [icon, size, k, ink]);` becomes `}, [icon, size, k, ink, read]);`
3. Create `tests/spatial-icon-vars.test.mjs` with exactly:
```js
// The kit's own art draws with the palette's roles (stroke="var(--cz-outline)": src/docs/art), which a browser reads in
// a page and not in the image it makes of an icon's document. resolveSvgVars (icon-source.ts) writes them out from the
// theme before the document is rasterised, and icon.tsx hands it the theme's own reader.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-icon-vars.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { theme } from "./kit-css.mjs";
import { resolveSvgVars } from "../src/spatial/icon-source.ts";

const icon = readFileSync(new URL("../src/spatial/icon.tsx", import.meta.url), "utf8");
const COIN = '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12.5" fill="#F2C14E" stroke="var(--cz-outline)" stroke-width="2.6"/></svg>';

test("a var() of the palette is written out as the colour the theme reads for it", () => {
  const out = resolveSvgVars(COIN, theme);
  assert.equal(theme("--cz-outline"), "#5A3A28", "the theme reads the outline role");
  assert.ok(out.includes('stroke="#5A3A28"'), out);
  assert.ok(!out.includes("var("), "nothing is left to a browser that cannot read it");
  // Everything else of the document is untouched.
  assert.equal(out.replace("#5A3A28", "var(--cz-outline)"), COIN);
});

test("a fallback stands where the theme has no answer, and what nothing answers is left as written", () => {
  const svg = '<svg><path stroke="var(--cz-text, #000)"/><path stroke="var(--no-such, red)"/><path stroke="var( --no-such )"/></svg>';
  const out = resolveSvgVars(svg, theme);
  assert.ok(out.includes(`stroke="${theme("--cz-text")}"`), "the theme's answer wins over the fallback");
  assert.ok(out.includes('stroke="red"'), "the fallback stands where there is no answer");
  assert.ok(out.includes('stroke="var( --no-such )"'), "an unanswerable property is left as it was written");
});

test("negative: a resolver that answers nothing changes nothing", () => {
  assert.equal(resolveSvgVars(COIN, () => null), COIN);
});

test("SpatialIcon resolves the document with the theme's reader before it is rasterised", () => {
  assert.ok(icon.includes("iconSvg(resolveSvgVars(markup, read), Math.max(1, Math.round(size * k)), ink)"), "the rasteriser is handed the resolved markup");
  assert.ok(icon.includes("}, [icon, size, k, ink, read]);"), "a change of theme rasterises the icon again");
});
```

Known traps: (a) the regex must accept `var( --name , fallback )` with spaces and a fallback that holds no parenthesis; do not "simplify" it. (b) `read` changes identity when the theme or material changes: it must be in the effect's dependencies, or an icon keeps the colours of the material it was first drawn in. (c) Do not touch `rasterise`'s cache: it is keyed by the final document, so a resolved document is a new key by itself.

## Acceptance checks
Run each one. All must pass.
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-icon-vars.test.mjs tests/spatial-icon.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 7`, `# pass 7`, `# fail 0` (observed).
- [ ] `npx tsc -b` prints nothing (exit 0).
- [ ] Negative (the test can fail): `sed -i 's/iconSvg(resolveSvgVars(markup, read),/iconSvg(markup,/' src/spatial/icon.tsx`, then the first command prints `not ok 4 - SpatialIcon resolves the document with the theme's reader before it is rasterised`, `# pass 6`, `# fail 1` (observed: the command runs the 3 tests of `spatial-icon.test.mjs` too). Put the edit back (`git diff src/spatial/icon.tsx` shows the four edits again) and run the first command once more: `# pass 7`.
- [ ] Visual: copy `tools/vite.sow.config.ts` (in `.claude/work/spatial-kit-parity/`) to your worktree root, start `VITE_CONFIG_NATIVE_IGNORE_WARNING=true pnpm exec vite --config vite.sow.config.ts --port 4191 --strictPort &`, then `node /home/user/cozy-ui/.claude/work/spatial-kit-parity/tools/shoot.cjs http://localhost:4191/cozy-ui/docs/components/spatial-inventory /tmp/sow01.png 1280` prints `no page errors`. Read `/tmp/sow01.png`: every item in the backpack (pumpkin, gem, coin, tree, teapot, hoe) has a dark brown outline round its shapes. Before the change they were flat shapes with no outline. Stop your server and delete `vite.sow.config.ts`.
- [ ] Full suite, check-only collect (protocol step 3): `# fail 0`.

## Do not touch
`tests/spatial-icon.test.mjs`, any other file of `src/spatial`, any generated file.

## Commit
Leave uncommitted. Opus commits with the DEC-010 identity and trailers.

## Amendments
_none_

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 10).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
