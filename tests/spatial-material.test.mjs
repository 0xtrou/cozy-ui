// Unit tests for Cozy Spatial Liquid Glass material resolution and colour math.
// Run: pnpm test
// Imports only the dependency-free src/spatial/material.ts: .github/workflows/pr.yml runs this suite without node_modules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  colorWithAlpha,
  computeSpatialGlassSwatch,
  mixHexColors,
  resolveSpatialMaterial,
  SPATIAL_FALLBACK_COLORS,
} from "../src/spatial/material.ts";

test("material.ts stays dependency-free so the PR template job can run the suite without node_modules", () => {
  const source = readFileSync(new URL("../src/spatial/material.ts", import.meta.url), "utf8");
  const imports = [...source.matchAll(/^\s*import\s[^;]*?from\s+["']([^"']+)["']/gm)].map((m) => m[1]);
  assert.deepEqual(imports, []);
});

test("resolveSpatialMaterial honors override > context > DOM and reducedTransparency fallback", () => {
  assert.deepEqual(resolveSpatialMaterial({}), {
    requested: "plastic",
    effective: "plastic",
    isGlass: false,
  });

  assert.deepEqual(resolveSpatialMaterial({ domMaterial: "glass" }), {
    requested: "glass",
    effective: "glass",
    isGlass: true,
  });

  assert.deepEqual(
    resolveSpatialMaterial({ domMaterial: "glass", contextMaterial: "plastic" }),
    { requested: "plastic", effective: "plastic", isGlass: false },
  );

  assert.deepEqual(
    resolveSpatialMaterial({ domMaterial: "plastic", contextMaterial: "plastic", override: "glass" }),
    { requested: "glass", effective: "glass", isGlass: true },
  );

  // Accessibility: prefers-reduced-transparency or prefers-contrast: more forces solid opaque fallback.
  assert.deepEqual(
    resolveSpatialMaterial({ override: "glass", reducedTransparency: true }),
    { requested: "glass", effective: "plastic", isGlass: false },
  );
});

test("mixHexColors and colorWithAlpha produce exact sRGB blends", () => {
  assert.equal(mixHexColors("#ffffff", "#000000", 0.5), "#808080");
  assert.equal(mixHexColors("#b04a2c", "#3b2618", 1), "#b04a2c");
  assert.equal(mixHexColors("#b04a2c", "#3b2618", 0), "#3b2618");
  assert.equal(colorWithAlpha("#FBF4E2", 0.74), "rgba(251, 244, 226, 0.74)");
});

test("computeSpatialGlassSwatch deepens prominent light-scheme glass tints and dims dark-scheme surfaces", () => {
  const light = {
    ...SPATIAL_FALLBACK_COLORS,
    material: "glass",
    scheme: "light",
    reducedTransparency: false,
    isGlass: true,
  };
  const primary = computeSpatialGlassSwatch(light, "primary");
  assert.notEqual(primary.tintHex.toLowerCase(), light.primary.toLowerCase(), "light primary glass should deepen toward --cz-text for WCAG AA");
  assert.ok(primary.fillRgba.startsWith("rgba(") && primary.fillRgba.endsWith("0.82)"));
  assert.equal(primary.fg, light.primaryText);

  const reward = computeSpatialGlassSwatch(light, "reward");
  assert.equal(reward.tintHex, light.reward);
  assert.ok(reward.fillRgba.endsWith("0.68)"));

  const dark = {
    ...light,
    scheme: "dark",
    surface: "#2C2740",
    text: "#F3E7C9",
    primary: "#E9A23B",
    primaryText: "#24160A",
  };
  const darkSurface = computeSpatialGlassSwatch(dark, "surface");
  assert.notEqual(darkSurface.tintHex.toLowerCase(), "#2c2740", "dark glass surface should apply dimming blend");
  assert.ok(darkSurface.fillRgba.endsWith("0.74)"));

  const solidFallback = computeSpatialGlassSwatch({ ...light, reducedTransparency: true }, "surface");
  assert.equal(solidFallback.meshOpacity, 1);
  assert.ok(solidFallback.fillRgba.endsWith(", 1)"));
});
