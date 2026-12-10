// The inset shadows of Cozy Spatial (shadows.ts): the kit's --cz-shadow-* tokens are read whole, a shadow is a
// band from the padding edge as a browser draws it, and each piece wears what its 2D rule lists. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GLASS_INSET, INSET_BLUR_START, castLayout, glassInset, parseInsetShadows, parseOuterShadows, paintInsetShadows, paintOuterShadows, plasticRecipe, premultipliedStops } from "../src/spatial/shadows.ts";
import { parseLinearGradient } from "../src/spatial/units.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const components = source("../src/styles/components.css");
const glass = source("../src/styles/glass.css");
const surface = source("../src/spatial/surface.tsx");
const paint = source("../src/spatial/paint.ts");

/** The body of the rule one of whose selectors is `selector`, as written: a rule may share its body with others. */
function rule(text, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const at = text.search(new RegExp(`\\n\\s+${escaped}(?=\\s*[{,])`));
  assert.ok(at >= 0, `${selector} { is not a rule of the stylesheet`);
  return text.slice(text.indexOf("{", at) + 1, text.indexOf("}", at));
}

function declares(text, selector, ...declarations) {
  const body = rule(text, selector);
  for (const declaration of declarations) assert.ok(body.includes(declaration), `${selector} no longer says "${declaration}". It says:${body}`);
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

/** A context that blurs what it draws, as a browser's does, recording what it is asked to draw. */
function blurring() {
  const calls = [];
  const ctx = {
    calls,
    filter: "",
    fillStyle: "",
    save: () => calls.push({ type: "save" }),
    restore: () => calls.push({ type: "restore" }),
    beginPath: () => calls.push({ type: "beginPath" }),
    rect: (...args) => calls.push({ type: "rect", args }),
    roundRect: (...args) => calls.push({ type: "roundRect", args }),
    fill: (how) => calls.push({ type: "fill", how, filter: ctx.filter, fillStyle: ctx.fillStyle }),
  };
  return { ctx, calls };
}

/** The alpha of an rgba() colour a stop names. */
const alphaOf = (color) => Number(color.match(/,\s*([\d.]+)\s*\)$/)[1]);

/* ------------------------------------------------------------------ reading the tokens */

test("every inset entry of the kit's three shadow tokens is read, its spread with it: a zero may come without its unit, as the kit writes it", () => {
  // The bug this holds: the parser asked for px on every length, and "inset 0 3px 0 …" matched nothing, so no
  // inset shadow of the kit was painted in 3D.
  assert.deepEqual(parseInsetShadows(tokens.shadow.well), [
    { x: 0, y: 3, blur: 0, spread: 0, color: "rgb(0 0 0 / 0.16)", alpha: 0.16 },
    { x: 0, y: 8, blur: 14, spread: -4, color: "rgb(0 0 0 / 0.15)", alpha: 0.15 },
    { x: 0, y: -1, blur: 0, spread: 0, color: "rgb(255 255 255 / 0.28)", alpha: 0.28 },
  ]);
  assert.deepEqual(parseInsetShadows(tokens.shadow.rim).map(({ y, blur, spread, alpha }) => [y, blur, spread, alpha]), [
    [2, 0, 0, 0.65],
    [6, 10, -4, 0.24],
  ]);
  assert.deepEqual(parseInsetShadows(tokens.shadow.bevel).map(({ y, blur, spread, alpha }) => [y, blur, spread, alpha]), [
    [-4, 0, 0, 0.18],
    [-10, 12, -8, 0.14],
  ]);
});

test("both spellings of a zero are read, a spread is read, and what carries no alpha to fade is skipped", () => {
  assert.deepEqual(parseInsetShadows("inset 0px 2px 0px rgb(255 255 255 / 0.65)"), [{ x: 0, y: 2, blur: 0, spread: 0, color: "rgb(255 255 255 / 0.65)", alpha: 0.65 }]);
  assert.deepEqual(parseInsetShadows("inset 0 8px 14px -4px rgb(0 0 0 / 0.15)"), [{ x: 0, y: 8, blur: 14, spread: -4, color: "rgb(0 0 0 / 0.15)", alpha: 0.15 }]);
  assert.deepEqual(parseInsetShadows("inset -2px 4px 6px 2px rgba(10, 20, 30, 0.5)"), [{ x: -2, y: 4, blur: 6, spread: 2, color: "rgba(10, 20, 30, 0.5)", alpha: 0.5 }]);
  assert.deepEqual(parseInsetShadows("inset 0 2px 0 #fff"), [{ x: 0, y: 2, blur: 0, spread: 0, color: "#fff", alpha: 1 }]);
  // .cz-card names a color-mix: there is no alpha to fade, and the card paints it where it paints its own rule.
  assert.deepEqual(parseInsetShadows("inset 0 3px 0 color-mix(in srgb, var(--cz-surface-top) 88%, #fff), inset 0 8px 14px -8px rgb(255 255 255 / 0.24)"), [
    { x: 0, y: 8, blur: 14, spread: -8, color: "rgb(255 255 255 / 0.24)", alpha: 0.24 },
  ]);
  assert.deepEqual(parseInsetShadows("0 4px 0 var(--cz-outline)"), [], "an outer shadow is no inset");
  assert.deepEqual(parseInsetShadows(null), []);
  assert.deepEqual(parseInsetShadows(undefined), []);
});

/* ------------------------------------------------------------------ painting a shadow */

test("a shadow without blur is a solid band from the edge of the box it is given, as deep as its offset", () => {
  const { ctx, bands } = recorder();
  paintInsetShadows(ctx, [{ x: 0, y: 3, blur: 0, spread: 0, color: "rgb(0 0 0 / 0.16)", alpha: 0.16 }], { x: 6, y: 6, w: 80, h: 20 }, 2);
  assert.deepEqual(bands(), [{ from: 6, to: 12, stops: [[0, "rgba(0, 0, 0, 0.16)"], [1, "rgba(0, 0, 0, 0.16)"]], fill: [6, 6, 80, 6] }]);
});

test("where a context rounds its rectangles, a shadow without blur is the box's own shape less the same shape moved by the offset: the band, and the crescents at its corners", () => {
  // The bug this holds: painted as a plain band along the top, the rim light of .cz-button had no crescent down
  // the sides of its corners, which in 2D it has (27 levels lighter there than the rest of the row 3px in).
  const { ctx, calls } = blurring();
  paintInsetShadows(ctx, [{ x: 0, y: 2, blur: 0, spread: 0, color: "rgb(255 255 255 / 0.65)", alpha: 0.65 }], { x: 0, y: 0, w: 96, h: 42 }, 1, 9);
  const fills = calls.filter((call) => call.type === "fill");
  assert.equal(fills.length, 1);
  assert.equal(fills[0].how, "evenodd", "the box less the moved one");
  assert.equal(fills[0].filter, "", "nothing to blur");
  assert.equal(fills[0].fillStyle, "rgba(255, 255, 255, 0.65)");
  assert.deepEqual(
    calls.filter((call) => call.type === "roundRect").map((call) => call.args),
    [
      [0, 0, 96, 42, 9],
      [0, 2, 96, 42, 9],
    ],
    "the padding box, and the same moved 2px down, its corners where the box's own are",
  );
  // From below, and with a spread: the hole is shrunk first, its corners the tighter by what was taken off each side.
  calls.length = 0;
  paintInsetShadows(ctx, [{ x: 0, y: -4, blur: 0, spread: 2, color: "rgb(0 0 0 / 0.18)", alpha: 0.18 }], { x: 0, y: 0, w: 96, h: 42 }, 1, 9);
  assert.deepEqual(
    calls.filter((call) => call.type === "roundRect").map((call) => call.args),
    [
      [0, 0, 96, 42, 9],
      [2, -2, 92, 38, 7],
    ],
  );
  // A spread alone is a frame: not this painter's (paintInsetFrame draws the kit's), and never was.
  calls.length = 0;
  paintInsetShadows(ctx, [{ x: 0, y: 0, blur: 0, spread: 4, color: "rgb(0 0 0 / 1)", alpha: 1 }], { x: 0, y: 0, w: 96, h: 42 }, 1, 9);
  assert.equal(calls.length, 0);
});

test("a shadow from below runs up from the bottom edge, and one with no offset paints no band", () => {
  const { ctx, bands } = recorder();
  paintInsetShadows(ctx, [{ x: 0, y: -1, blur: 0, spread: 0, color: "rgb(255 255 255 / 0.28)", alpha: 0.28 }, { x: 0, y: 0, blur: 0, spread: 0, color: "rgb(0 0 0 / 1)", alpha: 1 }], { x: 6, y: 6, w: 80, h: 20 }, 2);
  assert.deepEqual(bands(), [{ from: 26, to: 24, stops: [[0, "rgba(255, 255, 255, 0.28)"], [1, "rgba(255, 255, 255, 0.28)"]], fill: [6, 24, 80, 2] }]);
});

test("where a context cannot blur, a blurred shadow fades from INSET_BLUR_START of its alpha to nothing over offset + blur / 2, the depth the browser draws", () => {
  assert.equal(INSET_BLUR_START, 0.6);
  const { ctx, bands } = recorder();
  paintInsetShadows(ctx, [{ x: 0, y: -10, blur: 12, spread: -8, color: "rgb(0 0 0 / 0.14)", alpha: 0.14 }], { x: 6, y: 6, w: 80, h: 20 }, 2);
  const [band] = bands();
  assert.equal(band.from, 26, "the bottom edge of the box");
  assert.equal(band.to, -6, "10px of offset and 6px of blur, at scale 2, up from it");
  assert.equal(band.fill[1], -6);
  assert.equal(band.fill[3], 32);
  assert.ok(Math.abs(alphaOf(band.stops[0][1]) - 0.14 * INSET_BLUR_START) < 1e-9);
  assert.equal(alphaOf(band.stops[1][1]), 0);
  assert.match(band.stops[0][1], /^rgba\(0, 0, 0, /);
});

test("where a context blurs what it draws, a blurred shadow is the browser's own: the box's shape shrunk by the spread and moved by the offset, cut out of a field of its colour and blurred by half its radius", () => {
  // The bug this holds: drawn as a ramp along the top and the bottom alone, the soft lights of the rim, the bevel
  // and the well had no say along the sides of a piece, where a shadow with a negative spread shows.
  const { ctx, calls } = blurring();
  paintInsetShadows(ctx, [{ x: 0, y: 6, blur: 10, spread: -4, color: "rgb(255 255 255 / 0.24)", alpha: 0.24 }], { x: 6, y: 6, w: 80, h: 20 }, 2, 16);
  const drawn = calls.filter((call) => call.type === "fill");
  assert.equal(drawn.length, 1);
  assert.equal(calls[0].type, "save");
  assert.equal(calls.at(-1).type, "restore");
  assert.equal(drawn[0].how, "evenodd", "the field less the hole");
  // A box-shadow blur radius is a Gaussian of half that deviation, which is what a canvas blur of the half draws.
  assert.equal(drawn[0].filter, "blur(10px)", "a blur of 10 design px is one of 5, at scale 2");
  // The colour has to be one a canvas reads: "rgb(255, 255, 255 / 0.24)" is none, and a canvas keeps the colour
  // it had (the bug this holds: the rim's soft light was filled with the satin dome's own white).
  assert.equal(drawn[0].fillStyle, "rgba(255, 255, 255, 0.24)");
  // 33px of room on every side: the blur and the offset at scale 2, and one more; inside the box the shade is at its full strength up to the edge.
  assert.deepEqual(calls.find((call) => call.type === "rect").args, [-27, -27, 146, 86]);
  // The hole: grown 8px (a spread of -4 at scale 2) on every side, moved 12px down, its corners the rounder by what was added.
  assert.deepEqual(calls.find((call) => call.type === "roundRect").args, [-2, 10, 96, 36, 24]);
  assert.equal(calls.some((call) => call.type === "gradient"), false, "no ramp where the blur itself can be drawn");
});

/* ------------------------------------------------------------------ what each piece wears */

test("an outer shadow is read apart from the inset ones, and painted as the piece's own shape grown, moved and blurred, behind it", () => {
  // .cz-input: box-shadow: var(--cz-shadow-well), 0 2px 0 color-mix(in srgb, var(--cz-surface-top) 70%, transparent);
  assert.match(rule(components, ".cz-input"), /box-shadow: var\(--cz-shadow-well\), 0 2px 0 color-mix\(in srgb, var\(--cz-surface-top\) 70%, transparent\);/);
  assert.deepEqual(parseOuterShadows("inset 0 3px 0 rgb(0 0 0 / 0.16), 0 2px 0 rgb(255 250 240 / 0.7)"), [{ x: 0, y: 2, blur: 0, spread: 0, color: "rgb(255 250 240 / 0.7)", alpha: 0.7 }]);
  assert.deepEqual(parseOuterShadows("0 4px 0 var(--cz-outline)"), [], "a colour nothing can fade is not drawn");
  // .cz-badge: 0 7px 8px -4px var(--cz-contact)
  assert.deepEqual(parseOuterShadows("0 7px 8px -4px rgb(59 38 24 / 0.38)"), [{ x: 0, y: 7, blur: 8, spread: -4, color: "rgb(59 38 24 / 0.38)", alpha: 0.38 }]);

  const hard = blurring();
  paintOuterShadows(hard.ctx, [{ x: 0, y: 2, blur: 0, spread: 0, color: "rgb(255 250 240 / 0.7)", alpha: 0.7 }], { x: 8, y: 8, w: 200, h: 96 }, 2, 24);
  const [drawn] = hard.calls.filter((call) => call.type === "fill");
  assert.equal(drawn.filter, "", "nothing to blur");
  assert.equal(drawn.fillStyle, "rgba(255, 250, 240, 0.7)");
  assert.deepEqual(hard.calls.find((call) => call.type === "roundRect").args, [8, 12, 200, 96, 24], "the piece's own shape, two design px (four on the canvas) lower");

  const soft = blurring();
  paintOuterShadows(soft.ctx, [{ x: 0, y: 7, blur: 8, spread: -4, color: "rgb(59 38 24 / 0.38)", alpha: 0.38 }], { x: 8, y: 8, w: 200, h: 96 }, 2, 24);
  // A box-shadow blur radius is a Gaussian of half that deviation: a canvas blur of the half.
  assert.equal(soft.calls.find((call) => call.type === "fill").filter, "blur(8px)", "a blur of 8 design px is one of 4, at scale 2");
  // Grown 8px by a spread of -4 at scale 2, moved 14px down; its corners the tighter by what was taken off.
  assert.deepEqual(soft.calls.find((call) => call.type === "roundRect").args, [16, 30, 184, 80, 16]);
  // The plane that casts them: the piece in the middle, with room all round for how far its shadows reach.
  assert.deepEqual(castLayout(parseOuterShadows("0 2px 0 rgb(255 250 240 / 0.7)"), { width: 300, height: 48, radius: 12 }), { room: 4, box: { x: 4, y: 4, w: 300, h: 48 }, radius: 12 });
  assert.equal(castLayout(parseOuterShadows("0 7px 8px -4px rgb(59 38 24 / 0.38)"), { width: 60, height: 24, radius: 12 }).room, 17, "moved 7, blurred 8, and two for the line; a negative spread takes room from none");
  assert.deepEqual(castLayout([], { width: 60, height: 24, radius: 0 }).room, 2);
});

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

test("a piece sunk into Liquid Glass wears the shade of glass.css in place of the well: 12% on a switch, a track and a progress, 10% on the trays, 8% on a field", () => {
  declares(glass, ".cz-switch, .cz-slider__track, .cz-progress", "inset 0 2px 6px rgb(0 0 0 / 0.12);");
  declares(glass, ".cz-tabs__list, .cz-toggle-group", "inset 0 2px 6px rgb(0 0 0 / 0.1);");
  declares(glass, ".cz-input:where(:not(:disabled)), .cz-menu__search, .cz-dt__facet", "inset 0 2px 6px rgb(0 0 0 / 0.08);");
  assert.deepEqual([GLASS_INSET.y, GLASS_INSET.blur, GLASS_INSET.track, GLASS_INSET.tray, GLASS_INSET.field], [2, 6, 0.12, 0.1, 0.08]);
  assert.deepEqual(parseInsetShadows(glassInset(GLASS_INSET.track)).map(({ y, blur, spread, alpha }) => [y, blur, spread, alpha]), [[2, 6, 0, 0.12]]);
  for (const [file, piece] of [
    ["spatial-switch", "track"],
    ["spatial-slider", "track"],
    ["spatial-toggle-group", "tray"],
  ]) {
    const component = source(`../src/spatial/components/${file}.tsx`);
    assert.ok(component.includes(`glassShade={GLASS_INSET.${piece}}`), `${file} does not wear its share of the shade`);
  }
  // A field carries its own from its rule, in every state but disabled; with the focus, or invalid, the hairline alone is added, and no longer the plastic well's three shadows.
  assert.ok(surface.includes("if (!anatomy.disabled) paintGlassInset(ctx, face, anatomy.border, GLASS_INSET.field);"));
  assert.ok(surface.includes("paintFieldFocus(ctx, face, tokens, colours, anatomy.border, false, focus && !anatomy.invalid);"));
  assert.ok(surface.includes("if (sunk > 0) paintGlassInset(ctx, face, anatomy.border, sunk);"));
  assert.ok(surface.includes("paintGlassFace(face, painted, colors, tokens, glassFill, finish, anatomy, sheen, glassShade)"));
});

test("a surface paints its inset shadows from the padding edge with the face's corners, the dome before them, and the lip and the glint inside the border", () => {
  const painted = surface.indexOf("for (const inset of recipe.insets) shadows(tokens.shadow[inset]);");
  assert.ok(painted > 0);
  const shadowCalls = [...surface.matchAll(/paintInsetShadows\(ctx, parseInsetShadows\(([^)]*)\), padding, /g)];
  assert.ok(shadowCalls.length >= 2);
  // Every call is wrapped: the clip to the padding edge comes from insideBorder, or from the `shadows` helper that wraps it.
  for (const call of surface.matchAll(/paintInsetShadows\(ctx, /g)) {
    const before = surface.slice(Math.max(0, call.index - 140), call.index);
    assert.ok(/insideBorder\(face, padding, \(\) => $/.test(before), "paintInsetShadows is called outside insideBorder: " + before.slice(-60));
  }
  // The corners are the padding box's: the face's own less the border. Three painters hand them over: the
  // plastic shadows, the glass shade, and a field's focus.
  assert.equal([...surface.matchAll(/paintInsetShadows\(ctx, parseInsetShadows\([^\n]*Math\.max\(0, face\.radius - padding\.x\)/g)].length, 3, "every call hands the padding box's corners to the painter");
  const dome = surface.indexOf("if (recipe.dome && room) fillGradientToken(ctx, tokens.shadow.plastic, padding);");
  assert.ok(dome > 0 && dome < painted, "the satin dome is a background: it is painted before the shadows");
  const lip = surface.indexOf("ctx.fillRect(padding.x, padding.y + padding.h - depth, padding.w, depth);");
  assert.ok(lip > painted, "the lip is an inset shadow of its own: inside the border, after the tokens");
  assert.match(surface, /const padding = paddingBox\(face, anatomy\.border\);/);
  assert.match(surface, /const x = padding\.x \+ GLINT\.left \* k;/, ".cz-button::before is placed from the padding edge");
  assert.match(surface, /const y = padding\.y \+ GLINT\.top \* k;/);
});

test("a gradient token is handed to a canvas the way CSS interpolates it, in premultiplied space: the dome's white into black, the glint's white into transparent", () => {
  // The stops as [where, colour], with the stops it came with in their own spelling.
  const stops = (token) =>
    premultipliedStops(parseLinearGradient(token).stops).map(({ at, color }) => [Math.round(at * 1e6) / 1e6, color]);
  // --cz-shadow-plastic: the whites are left alone (a colour that only thins reads the same either way); the run into black is cut where its chords' readings come within half a level.
  assert.deepEqual(stops(tokens.shadow.plastic), [
    [0, "rgb(255 255 255 / 0.4)"],
    [0.32, "rgb(255 255 255 / 0.12)"],
    [0.56, "rgb(255 255 255 / 0.02)"],
    [0.615, "rgba(143, 143, 143, 0.03125)"],
    [0.67, "rgba(90, 90, 90, 0.0425)"],
    [0.78, "rgba(39, 39, 39, 0.065)"],
    [1, "rgb(0 0 0 / 0.11)"],
  ]);
  // --cz-shadow-specular: the glint's tail is a white that thins, never the grey a canvas would read into transparent.
  assert.deepEqual(stops(tokens.shadow.specular), [
    [0, "rgb(255 255 255 / 0.72)"],
    [0.72, "rgb(255 255 255 / 0.36)"],
    [0.86, "rgba(255, 255, 255, 0.18)"],
    [0.93, "rgba(255, 255, 255, 0.09)"],
    [0.965, "rgba(255, 255, 255, 0.045)"],
    [0.9825, "rgba(255, 255, 255, 0.0225)"],
    [0.99125, "rgba(255, 255, 255, 0.01125)"],
    [0.995625, "rgba(255, 255, 255, 0.005625)"],
    [1, "transparent"],
  ]);
  // At every point of a chord, what the canvas reads (the colour and the alpha each on their own) is within half a level of what CSS reads (premultiplied), and no chord is cut more than it needs.
  const rgba = (color) => (color === "transparent" ? [0, 0, 0, 0] : color.match(/[\d.]+/g).map(Number));
  const premultiplied = (a, b, t) => [0, 1, 2].map((c) => a[c] * a[3] + (b[c] * b[3] - a[c] * a[3]) * t);
  const straight = (a, b, t) => [0, 1, 2].map((c) => (a[c] + (b[c] - a[c]) * t) * (a[3] + (b[3] - a[3]) * t));
  let worst = 0;
  for (const list of [stops(tokens.shadow.plastic), stops(tokens.shadow.specular)]) {
    for (let i = 0; i + 1 < list.length; i++) {
      const a = rgba(list[i][1]);
      const b = rgba(list[i + 1][1]);
      for (let step = 0; step <= 100; step++) {
        const t = step / 100;
        worst = Math.max(worst, ...premultiplied(a, b, t).map((v, c) => Math.abs(v - straight(a, b, t)[c])));
      }
    }
  }
  assert.ok(worst <= 0.5, "the canvas's reading of a chord lies within half a level of the CSS one: " + worst);
  // Opaque colours, a colour that only thins, two stops on one point, and a colour this cannot read are handed over as they came.
  for (const list of [
    [{ at: 0, color: "#ffffff" }, { at: 1, color: "#000000" }],
    [{ at: 0, color: "rgba(255,255,255,0.5)" }, { at: 1, color: "rgba(255,255,255,0)" }],
    [{ at: 0, color: "currentColor" }, { at: 1, color: "transparent" }],
    [{ at: 0, color: "rgba(255, 0, 0, 0.5)" }, { at: 0, color: "transparent" }],
    [{ at: 0, color: "#f00" }],
  ]) {
    assert.deepEqual(premultipliedStops(list), list);
  }
  // Every gradient a face takes from a rule goes through it: the straight ones and the round ones.
  assert.ok(paint.includes("for (const stop of premultipliedStops(stops)) gradient.addColorStop(clamp01(stop.at), stop.color);"));
  assert.ok(paint.includes("for (const stop of premultipliedStops(jewel.stops)) gradient.addColorStop(clamp01(stop.at), adjust(stop.color));"));
  // The rounds of a repeating gradient too (.cz-progress__fill's stripes).
  assert.ok(paint.includes("for (const stop of premultipliedStops(rounds)) gradient.addColorStop(clamp01(stop.at), stop.color);"));
  // The rest are of one colour each (a glow, a jewel's catchlight, a mask): nothing to interpolate but the alpha.
  // The pending ring's mask is four of them: its texture is made in texture.ts, apart from the painters.
  assert.deepEqual([[...paint.matchAll(/addColorStop\(/g)].length, [...source("../src/spatial/texture.ts").matchAll(/addColorStop\(/g)].length], [8, 4]);
});
