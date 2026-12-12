// An icon's box need not be square: a sky of 5 by 3 is drawn into 5 by 3 (icon-source.ts: iconSvg's `tall`,
// icon.tsx: the `height` prop). Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-icon-box.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { iconSvg } from "../src/spatial/icon-source.ts";

const icon = readFileSync(new URL("../src/spatial/icon.tsx", import.meta.url), "utf8");
const SKY = '<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" class="x"><rect width="200" height="120"/></svg>';

test("the document is as wide and as high as the box, in its own viewBox and its own fitting", () => {
  const root = (svg) => svg.slice(0, svg.indexOf(">") + 1);
  assert.match(root(iconSvg(SKY, 300, null, 180)), /\swidth="300"\sheight="180"\sviewBox="0 0 200 120"/);
  assert.match(root(iconSvg(SKY, 300, null, 180)), /preserveAspectRatio="xMidYMid slice"/, "the svg's own fitting is kept");
  assert.match(root(iconSvg(SKY, 64, "#000")), /\swidth="64"\sheight="64"/, "square when no height is given, as before");
});

test("SpatialIcon takes a height and draws into a box that high", () => {
  assert.ok(icon.includes("height?: number;") && icon.includes("const tall = height ?? size;"));
  assert.ok(icon.includes("createCanvas(side * k, sideTall * k)") && icon.includes("<planeGeometry args={[side * px(1), sideTall * px(1)]} />"));
});

test("negative: a box drawn square would be 300 by 300", () => {
  assert.doesNotMatch(iconSvg(SKY, 300, null, 180).slice(0, 200), /height="300"/);
});
