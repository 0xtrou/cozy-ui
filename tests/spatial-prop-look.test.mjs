// The paint of a prop is decided in the foundation from the palette's roles: these invariants hold in all five palettes.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-prop-look.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadTokens, camelCase } from "../scripts/tokens.mjs";
import { treePaint } from "../src/spatial/prop-look.ts";
import { parseHexRgb } from "../src/spatial/material.ts";

const tokens = loadTokens();
const NAMES = ["village", "meadow", "lotus", "river", "lantern"];
const palette = (name) => Object.fromEntries(Object.entries(tokens.palettes[name].colors).map(([k, v]) => [camelCase(k), v]));

const channels = (hex) => {
  const rgb = parseHexRgb(hex);
  assert.ok(rgb, `not a hex colour: ${hex}`);
  return rgb;
};

test("the village tone 0 leaf is the mix of its greens, and trunk and shadow are its outlines", () => {
  const p = palette("village");
  const paint = treePaint(p, 0);
  const want = channels("#6e963d");
  const got = channels(paint.leaf);
  for (let i = 0; i < 3; i++) assert.ok(Math.abs(got[i] - want[i]) <= 2, `channel ${i}: ${got[i]} vs ${want[i]}`);
  assert.equal(paint.trunk, p.outlineSoft);
  assert.equal(paint.shadow, p.outline);
});

test("in every palette the tones give three leaves, wrap for any integer and round the tone", () => {
  for (const name of NAMES) {
    const p = palette(name);
    const leaves = [0, 1, 2].map((t) => treePaint(p, t).leaf);
    assert.equal(new Set(leaves).size, 3, `${name}: tones must differ`);
    assert.equal(treePaint(p, 3).leaf, treePaint(p, 0).leaf, `${name}: tone 3 wraps to 0`);
    assert.equal(treePaint(p, -1).leaf, treePaint(p, 2).leaf, `${name}: tone -1 wraps to 2`);
    assert.deepEqual(treePaint(p, 4.4), treePaint(p, 1), `${name}: 4.4 rounds to 4, tone 1`);
  }
});

test("in every palette each leaf channel lies between success and successBright, and tone 2 is nearer success", () => {
  const dist = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0);
  for (const name of NAMES) {
    const p = palette(name);
    const s = channels(p.success);
    const b = channels(p.successBright);
    for (const t of [0, 1, 2]) {
      const leaf = channels(treePaint(p, t).leaf);
      for (let i = 0; i < 3; i++) {
        const lo = Math.min(s[i], b[i]);
        const hi = Math.max(s[i], b[i]);
        assert.ok(leaf[i] >= lo && leaf[i] <= hi, `${name} tone ${t} channel ${i}: ${leaf[i]} outside ${lo}..${hi}`);
      }
    }
    assert.ok(dist(channels(treePaint(p, 2).leaf), s) < dist(channels(treePaint(p, 1).leaf), s), `${name}: tone 2 nearer success than tone 1`);
  }
});

test("the source holds no colour literal and imports only ./material and ./tokens", () => {
  const raw = readFileSync(join(process.cwd(), "src/spatial/prop-look.ts"), "utf8");
  const code = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.equal(code.includes('"#'), false, "no hex literal");
  assert.equal(code.includes("rgb("), false, "no rgb() literal");
  const specifiers = [...code.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(specifiers)].sort(), ["./material", "./tokens"]);
});
