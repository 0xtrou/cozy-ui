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
