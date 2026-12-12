# SOW 02: SpatialText takes a rule's own type, not only a named role

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: none · Parallel-safe: yes: shares no file with SOW 01 or 03 (it owns text-style.ts, text.tsx and its own test)_
_Status: todo · Assignee: implementer_

## Goal
The Game kit writes its type in numbers of its own (a wallet amount at weight 800 on a 1.2 line, a delta at 0.85em, a score at weight 900), which none of the 15 named roles of `SpatialTextVariant` stands for. This SOW lets `SpatialText` and its measure take `{ size, weight, lineHeight }` in place of a role, so a twin writes the rule's numbers (read once, in a state module, from tokens and the rule) and never a literal in a component. It serves "nothing designed in 3D, nothing retyped by hand" (PLAYBOOK section 1).

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `src/spatial/text-style.ts` | the type `SpatialTextSpec` and a first line in `resolveTextStyle` |
| modify | `src/spatial/text.tsx` | the import, the prop type, the measure's parameter type |
| create | `tests/spatial-text-spec.test.mjs` | the test below, verbatim |

## API (exact)
```ts
// text-style.ts
export type SpatialTextSpec = SpatialTextVariant | SpatialTextStyle;   // SpatialTextStyle = { size: number; weight: number; lineHeight: number } (design px), already exported
export function resolveTextStyle(tokens: SpatialTokens, variant: SpatialTextSpec): SpatialTextStyle;   // an object is returned as it is
// text.tsx
SpatialTextProps["variant"]  : SpatialTextSpec | undefined
useSpatialMeasure()          : (text: string, variant: SpatialTextSpec, maxWidth?: number) => { width: number; height: number; ... }
```

## Steps
1. In `src/spatial/text-style.ts` replace the two lines
```ts
export function resolveTextStyle(tokens: SpatialTokens, variant: SpatialTextVariant): SpatialTextStyle {
  const f = tokens.font;
```
with
```ts
/**
 * What a piece of text is set in: a named role of the ramp above, or the style a rule writes of its own (a score at
 * weight 800, a title at the size its rule gives): `{ size, weight, lineHeight }` in design px, as the rule says it.
 */
export type SpatialTextSpec = SpatialTextVariant | SpatialTextStyle;

export function resolveTextStyle(tokens: SpatialTokens, variant: SpatialTextSpec): SpatialTextStyle {
  if (typeof variant === "object") return variant;
  const f = tokens.font;
```
2. In `src/spatial/text.tsx`, three replacements: `import { resolveTextStyle, type SpatialTextVariant } from "./text-style";` becomes `import { resolveTextStyle, type SpatialTextSpec } from "./text-style";`; the prop line `  variant?: SpatialTextVariant;` becomes `  variant?: SpatialTextSpec;`; and in `useSpatialMeasure`, `(text: string, variant: SpatialTextVariant, maxWidth?: number)` becomes `(text: string, variant: SpatialTextSpec, maxWidth?: number)`.
3. Create `tests/spatial-text-spec.test.mjs` with exactly:
```js
// A rule's own type (a score at weight 800, a title at the size its rule writes) is given to SpatialText and to
// the measure as `{ size, weight, lineHeight }`, in place of a named role of the ramp: resolveTextStyle hands it back
// untouched. Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-text-spec.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolveTextStyle } from "../src/spatial/text-style.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const text = readFileSync(new URL("../src/spatial/text.tsx", import.meta.url), "utf8");

test("a style given whole is the style, and a named role is still the role's own", () => {
  const own = { size: 16, weight: 800, lineHeight: 1.2 };
  assert.deepEqual(resolveTextStyle(tokens, own), own);
  assert.equal(resolveTextStyle(tokens, own), own, "the very object: nothing is copied or rounded");
  assert.deepEqual(resolveTextStyle(tokens, "label"), { size: 16, weight: 400, lineHeight: 1.2 });
  assert.deepEqual(resolveTextStyle(tokens, "strong"), { size: 16, weight: 700, lineHeight: 1.2 });
  assert.equal(tokens.font.weightHeavy, 800, "the token the 2D 800 is: no number of its own is typed in a component");
});

test("SpatialText and its measure take the wider type, and nothing else of them changed", () => {
  assert.ok(text.includes("variant?: SpatialTextSpec;"), "the prop takes a role or a style");
  assert.ok(text.includes("(text: string, variant: SpatialTextSpec, maxWidth?: number) => measureTextBlock(text, resolveTextStyle(tokens, variant), family, maxWidth)"), "so does the measure");
  assert.ok(!text.includes("SpatialTextVariant"), "text.tsx names the wider type alone");
});

test("negative: a role that is not on the ramp still falls to the smallest permitted text, not to a style", () => {
  assert.deepEqual(resolveTextStyle(tokens, "no-such-role"), { size: 12, weight: 700, lineHeight: 1.45 });
});
```

Known traps: `SpatialTextVariant` stays exported and unchanged (other modules import it: `avatar-state.ts`); do not rename it. The returned object is the caller's own: never copy or round it, a test pins that.

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-text-spec.test.mjs tests/spatial-text.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 7`, `# pass 7`, `# fail 0` (observed).
- [ ] `npx tsc -b` prints nothing.
- [ ] `grep -c "SpatialTextVariant" src/spatial/text.tsx` prints `0`.
- [ ] Negative: delete the line `  if (typeof variant === "object") return variant;` from `text-style.ts`; the first command then prints `not ok 1 - a style given whole is the style, and a named role is still the role's own` and `# fail 1` (observed). Put the line back.
- [ ] Full suite, check-only collect: `# fail 0`.

## Do not touch
Any other file of `src/spatial`; `tests/spatial-text.test.mjs`; generated files. Do not add a `letterSpacing` or a font family to the style: not in this SOW.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 10).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
