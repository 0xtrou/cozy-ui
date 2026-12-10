// The inset shadows of Cozy Spatial (shadows.ts): the kit's --cz-shadow-* tokens are read whole, a shadow is a
// band from the padding edge as the browser draws it, and each piece wears what its 2D rule lists. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { INSET_BLUR_START, parseInsetShadows, paintInsetShadows, plasticRecipe } from "../src/spatial/shadows.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const components = source("../src/styles/components.css");
const surface = source("../src/spatial/surface.tsx");

/** The body of the rule one of whose selectors is `selector`, as written: a rule may share its body with others. */
function rule(text, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const at = text.search(new RegExp(`\\n\\s+${escaped}(?=\\s*[{,])`));
  assert.ok(at >= 0, `${selector} { is not a rule of the stylesheet`);
  return text.slice(text.indexOf("{", at) + 1, text.indexOf("}", at));
}

/** A canvas context that only records, with every gradient and the stops put on it. */
function recorder() {
  const calls = [];
  const ctx = {
    calls,
    createLinearGradient(...args) {
      const gradient = { type: "gradient", args, stops: [] };
      gradient.addColorStop = (at, color) => gradient.stops.push([at, color]);
      calls.push(gradient);
      return gradient;
    },
    fillRect(...args) {
      calls.push({ type: "fillRect", args });
    },
    set fillStyle(value) {
      calls.push({ type: "fillStyle", value });
    },
  };
  const bands = () => calls.filter((call) => call.type === "gradient").map((gradient) => ({ from: gradient.args[1], to: gradient.args[3], stops: gradient.stops, fill: calls[calls.indexOf(gradient) + 2].args }));
  return { ctx, bands };
}

/** The alpha of an rgba() colour a stop names. */
const alphaOf = (color) => Number(color.match(/,\s*([\d.]+)\s*\)$/)[1]);

/* ------------------------------------------------------------------ reading the tokens */

test("every inset entry of the kit's three shadow tokens is read: a zero may come without its unit, as the kit writes it", () => {
  // The bug this holds: the parser asked for px on every length, and "inset 0 3px 0 …" matched nothing, so no
  // inset shadow of the kit was painted in 3D.
  assert.deepEqual(parseInsetShadows(tokens.shadow.well), [
    { x: 0, y: 3, blur: 0, color: "rgb(0 0 0 / 0.16)", alpha: 0.16 },
    { x: 0, y: 8, blur: 14, color: "rgb(0 0 0 / 0.15)", alpha: 0.15 },
    { x: 0, y: -1, blur: 0, color: "rgb(255 255 255 / 0.28)", alpha: 0.28 },
  ]);
  assert.deepEqual(parseInsetShadows(tokens.shadow.rim).map(({ y, blur, alpha }) => [y, blur, alpha]), [
    [2, 0, 0.65],
    [6, 10, 0.24],
  ]);
  assert.deepEqual(parseInsetShadows(tokens.shadow.bevel).map(({ y, blur, alpha }) => [y, blur, alpha]), [
    [-4, 0, 0.18],
    [-10, 12, 0.14],
  ]);
});

test("both spellings of a zero are read, a spread is read past, and what carries no alpha to fade is skipped", () => {
  assert.deepEqual(parseInsetShadows("inset 0px 2px 0px rgb(255 255 255 / 0.65)"), [{ x: 0, y: 2, blur: 0, color: "rgb(255 255 255 / 0.65)", alpha: 0.65 }]);
  assert.deepEqual(parseInsetShadows("inset 0 8px 14px -4px rgb(0 0 0 / 0.15)"), [{ x: 0, y: 8, blur: 14, color: "rgb(0 0 0 / 0.15)", alpha: 0.15 }]);
  assert.deepEqual(parseInsetShadows("inset -2px 4px 6px 2px rgba(10, 20, 30, 0.5)"), [{ x: -2, y: 4, blur: 6, color: "rgba(10, 20, 30, 0.5)", alpha: 0.5 }]);
  assert.deepEqual(parseInsetShadows("inset 0 2px 0 #fff"), [{ x: 0, y: 2, blur: 0, color: "#fff", alpha: 1 }]);
  // .cz-card names a color-mix: there is no alpha to fade, and the card paints it where it paints its own rule.
  assert.deepEqual(parseInsetShadows("inset 0 3px 0 color-mix(in srgb, var(--cz-surface-top) 88%, #fff), inset 0 8px 14px -8px rgb(255 255 255 / 0.24)"), [
    { x: 0, y: 8, blur: 14, color: "rgb(255 255 255 / 0.24)", alpha: 0.24 },
  ]);
  assert.deepEqual(parseInsetShadows("0 4px 0 var(--cz-outline)"), [], "an outer shadow is no inset");
  assert.deepEqual(parseInsetShadows(null), []);
  assert.deepEqual(parseInsetShadows(undefined), []);
});

/* ------------------------------------------------------------------ painting a shadow */

test("a shadow without blur is a solid band from the edge of the box it is given, as deep as its offset", () => {
  const { ctx, bands } = recorder();
  paintInsetShadows(ctx, [{ x: 0, y: 3, blur: 0, color: "rgb(0 0 0 / 0.16)", alpha: 0.16 }], { x: 6, y: 6, w: 80, h: 20 }, 2);
  assert.deepEqual(bands(), [{ from: 6, to: 12, stops: [[0, "rgba(0, 0, 0, 0.16)"], [1, "rgba(0, 0, 0, 0.16)"]], fill: [6, 6, 80, 6] }]);
});

test("a shadow from below runs up from the bottom edge, and one with no offset paints no band", () => {
  const { ctx, bands } = recorder();
  paintInsetShadows(ctx, [{ x: 0, y: -1, blur: 0, color: "rgb(255 255 255 / 0.28)", alpha: 0.28 }, { x: 0, y: 0, blur: 0, color: "rgb(0 0 0 / 1)", alpha: 1 }], { x: 6, y: 6, w: 80, h: 20 }, 2);
  assert.deepEqual(bands(), [{ from: 26, to: 24, stops: [[0, "rgba(255, 255, 255, 0.28)"], [1, "rgba(255, 255, 255, 0.28)"]], fill: [6, 24, 80, 2] }]);
});

test("a blurred shadow fades from INSET_BLUR_START of its alpha to nothing over offset + blur / 2, the depth the browser draws", () => {
  assert.equal(INSET_BLUR_START, 0.6);
  const { ctx, bands } = recorder();
  paintInsetShadows(ctx, [{ x: 0, y: -10, blur: 12, color: "rgb(0 0 0 / 0.14)", alpha: 0.14 }], { x: 6, y: 6, w: 80, h: 20 }, 2);
  const [band] = bands();
  assert.equal(band.from, 26, "the bottom edge of the box");
  assert.equal(band.to, -6, "10px of offset and 6px of blur, at scale 2, up from it");
  assert.equal(band.fill[1], -6);
  assert.equal(band.fill[3], 32);
  assert.ok(Math.abs(alphaOf(band.stops[0][1]) - 0.14 * INSET_BLUR_START) < 1e-9);
  assert.equal(alphaOf(band.stops[1][1]), 0);
  assert.match(band.stops[0][1], /^rgba\(0, 0, 0, /);
});

/* ------------------------------------------------------------------ what each piece wears */

test("a button wears the rim and the bevel, pressed the well in their place, and disabled nothing over its colour", () => {
  assert.deepEqual(plasticRecipe("button", "raised", "rest"), { dome: true, insets: ["rim", "bevel"] });
  assert.deepEqual(plasticRecipe("button", "raised", "hover"), { dome: true, insets: ["rim", "bevel"] });
  assert.deepEqual(plasticRecipe("button", "raised", "pressed"), { dome: true, insets: ["well"] });
  assert.deepEqual(plasticRecipe("button", "raised", "disabled"), { dome: false, insets: [] });
});

test("a field and every sunken piece sit in the well; a toggle, a checked checkbox and a toast take the rim alone; the round pieces none", () => {
  assert.deepEqual(plasticRecipe("field", "sunken", "rest"), { dome: false, insets: ["well"] });
  assert.deepEqual(plasticRecipe("field", "sunken", "disabled"), { dome: false, insets: ["well"] }, ".cz-input:disabled keeps the shadows of .cz-input");
  assert.deepEqual(plasticRecipe("plain", "sunken", "rest"), { dome: false, insets: ["well"] });
  assert.deepEqual(plasticRecipe("well", "raised", "rest"), { dome: true, insets: ["well"] }, ".cz-toggle[data-state=\"on\"]");
  assert.deepEqual(plasticRecipe("plastic", "raised", "rest"), { dome: true, insets: ["rim"] });
  assert.deepEqual(plasticRecipe("plastic", "raised", "disabled"), { dome: true, insets: ["rim"] }, ".cz-toggle:disabled keeps its face and takes opacity");
  assert.deepEqual(plasticRecipe("toast", "raised", "rest"), { dome: true, insets: ["rim"] });
  assert.deepEqual(plasticRecipe("jewel", "raised", "rest"), { dome: false, insets: [] }, "the thumbs and the radio dot paint their radial gradient");
  assert.deepEqual(plasticRecipe("card", "raised", "rest"), { dome: false, insets: [] }, "a card carries the three shadows of its own rule");
  assert.deepEqual(plasticRecipe("popover", "raised", "rest"), { dome: false, insets: ["rim"] });
  assert.deepEqual(plasticRecipe("plain", "flat", "rest"), { dome: false, insets: [] });
});

test("what the recipe gives is what the 2D rules list, piece by piece", () => {
  const listed = (selector) => {
    const shadow = rule(components, selector).match(/box-shadow:([^;]*);/)?.[1] ?? "";
    return [...shadow.matchAll(/var\(--cz-shadow-(well|rim|bevel)\)|\binset [^,]+/g)].map((m) => m[1] ?? "own");
  };
  assert.deepEqual(listed(".cz-button"), ["rim", "bevel"]);
  assert.deepEqual(listed('.cz-button[data-force="active"]'), ["well"]);
  assert.ok(!/\binset/.test(rule(components, '.cz-button:disabled:not([data-loading="true"]):not([data-pending="true"])')), ".cz-button:disabled has no inset shadow");
  assert.deepEqual(listed(".cz-input"), ["well"]);
  assert.deepEqual(listed(".cz-switch"), ["well"]);
  assert.deepEqual(listed(".cz-slider__track"), ["well"]);
  assert.deepEqual(listed(".cz-radio"), ["well"]);
  assert.deepEqual(listed(".cz-toggle"), ["rim"]);
  assert.deepEqual(listed('.cz-toggle[data-state="on"]'), ["well"]);
  assert.deepEqual(listed('.cz-checkbox[data-state="checked"]'), ["rim", "own"]);
  assert.deepEqual(listed(".cz-toast"), ["rim", "own"]);
});

test("a surface paints its inset shadows from the padding edge, the dome before them, and the lip and the glint inside the border", () => {
  const painted = surface.indexOf("for (const inset of recipe.insets) shadows(tokens.shadow[inset]);");
  assert.ok(painted > 0);
  const shadowCalls = [...surface.matchAll(/paintInsetShadows\(ctx, parseInsetShadows\(([^)]*)\), padding, /g)];
  assert.ok(shadowCalls.length >= 2);
  // Every call is wrapped: the clip to the padding edge comes from insideBorder, or from the `shadows` helper that wraps it.
  for (const call of surface.matchAll(/paintInsetShadows\(ctx, /g)) {
    const before = surface.slice(Math.max(0, call.index - 140), call.index);
    assert.ok(/insideBorder\(face, padding, \(\) => $/.test(before), "paintInsetShadows is called outside insideBorder: " + before.slice(-60));
  }
  const dome = surface.indexOf("if (recipe.dome && room) fillGradientToken(ctx, tokens.shadow.plastic, padding);");
  assert.ok(dome > 0 && dome < painted, "the satin dome is a background: it is painted before the shadows");
  const lip = surface.indexOf("ctx.fillRect(padding.x, padding.y + padding.h - depth, padding.w, depth);");
  assert.ok(lip > painted, "the lip is an inset shadow of its own: inside the border, after the tokens");
  assert.match(surface, /const padding = paddingBox\(face, anatomy\.border\);/);
  assert.match(surface, /const x = padding\.x \+ GLINT\.left \* k;/, ".cz-button::before is placed from the padding edge");
  assert.match(surface, /const y = padding\.y \+ GLINT\.top \* k;/);
});
