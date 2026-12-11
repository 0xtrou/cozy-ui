// The kit's glyphs (components/ui/glyphs.tsx: CloseGlyph, ChevronGlyph, DotsGlyph...) as the scene draws them
// (GLYPHS and paintGlyph in paint.ts): every glyph is there, with the strokes its <svg> holds, exactly as it
// writes them, and the painter strokes them where that <svg> does, as wide, and fills nothing.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GLYPH, GLYPHS, paintGlyph } from "../src/spatial/paint.ts";

const source = readFileSync(new URL("../src/components/ui/glyphs.tsx", import.meta.url), "utf8");

/** The name a glyph's component gives it: CloseGlyph is "close", ArrowUpGlyph is "arrow-up". */
const nameOf = (component) => component.slice(0, -"Glyph".length).replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();

/** Every glyph of glyphs.tsx: its name, the width its <svg> strokes with, and its shapes in their order. */
function readGlyphs() {
  const base = source.match(/const base = \{([^}]*)\}/)?.[1];
  assert.ok(base, "glyphs.tsx defines the base attributes of its <svg>");
  assert.match(base, /viewBox: "0 0 24 24"/);
  assert.match(base, /fill: "none"/);
  assert.match(base, /stroke: "currentColor"/);
  assert.match(base, /strokeLinecap: "round"/);
  assert.match(base, /strokeLinejoin: "round"/);
  const strokeWidth = Number(base.match(/strokeWidth: ([\d.]+)/)?.[1]);
  const out = [];
  for (const [, component, body] of source.matchAll(/export const (\w+) = \(p: P\) => \(\s*<svg \{\.\.\.base\}([\s\S]*?)<\/svg>/g)) {
    const close = body.indexOf(">");
    const own = body.slice(0, close);
    const width = Number(own.match(/strokeWidth=\{([\d.]+)\}/)?.[1] ?? strokeWidth);
    const shapes = [];
    for (const [, kind, attributes] of body.slice(close + 1).matchAll(/<(path|circle|rect)\b([^]*?)\/>/g)) {
      const attribute = (name) => attributes.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
      const shape = { width: Number(attributes.match(/strokeWidth=\{([\d.]+)\}/)?.[1] ?? width) };
      if (kind === "path") shape.path = attribute("d");
      else if (kind === "circle") shape.circle = ["cx", "cy", "r"].map((name) => Number(attribute(name)));
      else {
        shape.rect = ["x", "y", "width", "height"].map((name) => Number(attribute(name)));
        shape.radius = Number(attribute("rx") ?? 0);
      }
      shapes.push(shape);
    }
    out.push({ name: nameOf(component), width, shapes });
  }
  return { strokeWidth, glyphs: out };
}

/** A shape as plain data, with the width it is stroked: its own where it has one, its <svg>'s where it has none. */
const plain = (shape, width) => {
  const out = { width: shape.width ?? width };
  if ("path" in shape) out.path = shape.path;
  if ("circle" in shape) out.circle = [...shape.circle];
  if ("rect" in shape) {
    out.rect = [...shape.rect];
    out.radius = shape.radius ?? 0;
  }
  return out;
};

/** A canvas context that records every call made on it and every property put on it. */
function recorder() {
  const calls = [];
  const ctx = new Proxy(
    {},
    {
      get: (_, key) => (...args) => {
        calls.push([key, ...args]);
      },
      set: (_, key, value) => {
        calls.push([`=${String(key)}`, value]);
        return true;
      },
    },
  );
  return { ctx, calls };
}

// The canvas reads a path's `d` itself; under node there is no Path2D, so one is stood in that keeps the string.
globalThis.Path2D = class {
  constructor(d) {
    this.d = d;
  }
};

test("every glyph of the kit is there, by name, stroked as its <svg> strokes it", () => {
  const { strokeWidth, glyphs } = readGlyphs();
  assert.equal(glyphs.length, 18, "glyphs.tsx defines eighteen glyphs");
  // The kit's box and its stroke: what a glyph is drawn with where its <svg> says no other.
  assert.deepEqual([GLYPH.box, GLYPH.stroke], [24, strokeWidth]);
  // Every glyph, in the order the file defines them, and none the file does not have.
  assert.deepEqual(Object.keys(GLYPHS), glyphs.map((glyph) => glyph.name));
  for (const glyph of glyphs) {
    const drawn = GLYPHS[glyph.name];
    assert.ok(drawn, `GLYPHS has ${glyph.name}`);
    // The stroke of its <svg>, where it is not the kit's own.
    assert.equal(drawn.width, glyph.width, `${glyph.name} is stroked ${glyph.width}`);
    assert.deepEqual(
      drawn.shapes.map((shape) => plain(shape, drawn.width)),
      glyph.shapes,
      `${glyph.name} is drawn with the strokes its <svg> holds, as it writes them`,
    );
  }
  // No path is retyped by hand into line segments: each is the string the kit wrote.
  for (const glyph of Object.values(GLYPHS)) for (const shape of glyph.shapes) assert.ok(!("points" in shape), "a glyph's strokes are its `d` strings");
});

test("a glyph is stroked in its own units about its centre, as wide as its <svg> makes it, and filled with nothing", () => {
  // SearchGlyph at 24 design px in a 2 px to 1 canvas: its ring, then its handle, both 3.2 units wide.
  const search = recorder();
  paintGlyph(search.ctx, 2, "search", 12, 10, 24, "#5A3A28");
  assert.deepEqual(search.calls, [
    ["save"],
    // The centre of the box, then the glyph's 24 units, which are 24 design px here and 48 canvas px.
    ["translate", 24, 20],
    ["scale", 2, 2],
    ["translate", -12, -12],
    ["=lineCap", "round"],
    ["=lineJoin", "round"],
    ["=strokeStyle", "#5A3A28"],
    ["=lineWidth", 3.2],
    ["beginPath"],
    ["arc", 10.5, 10.5, 5.5, 0, Math.PI * 2],
    ["stroke"],
    ["=lineWidth", 3.2],
    ["stroke", new Path2D("m15 15 4.5 4.5")],
    ["restore"],
  ]);
  // InfoGlyph: its ring is stroked 2.6 by its own <circle>, its stem and its dot by the <svg>'s 3.2.
  const info = recorder();
  paintGlyph(info.ctx, 1, "info", 8, 8, 16, "#5A3A28");
  assert.deepEqual(
    info.calls.filter(([call]) => call === "=lineWidth"),
    [["=lineWidth", 2.6], ["=lineWidth", 3.2]],
  );
  // A 16px glyph draws its 24 units in 16 design px: one unit is two thirds of a px.
  assert.deepEqual(info.calls.filter(([call]) => call === "scale"), [["scale", 2 / 3, 2 / 3]]);
  // ColumnsGlyph: a rounded rectangle is a path of its own, then the two lines that split it.
  const columns = recorder();
  paintGlyph(columns.ctx, 1, "columns", 12, 12, 24, "#5A3A28");
  const strokes = columns.calls.filter(([call]) => call === "stroke").length;
  assert.equal(strokes, 2, "the rectangle and the path are stroked apart");
  assert.ok(columns.calls.some(([call, x, y]) => call === "moveTo" && x === 4 + 2.5 && y === 5), "the rectangle's path is traced with its rounded corner");
  assert.deepEqual(columns.calls.filter(([call]) => call === "=lineWidth"), [["=lineWidth", 2.6], ["=lineWidth", 2.6]]);
  // A path is the canvas's to read, in a glyph of any shape: a cloud's arcs and a dot no wider than .01.
  assert.equal(GLYPHS.rain.shapes[0].path, "M7 14.5h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.2A2.9 2.9 0 0 0 7 14.5Z");
  assert.equal(GLYPHS.dots.shapes[0].path, "M6 12h.01M12 12h.01M18 12h.01");
  assert.equal(GLYPHS.dots.width, 4, "DotsGlyph is stroked 4");
  // Turned about its centre: the chevron of a select points down while it is open.
  const turned = recorder();
  paintGlyph(turned.ctx, 1, "chevron", 12, 12, 24, "#5A3A28", 90);
  const turnedAt = turned.calls.findIndex(([call]) => call === "rotate");
  assert.ok(turnedAt > 0, "the glyph is turned");
  near(turned.calls[turnedAt][1], Math.PI / 2, "a quarter turn");
  assert.deepEqual(turned.calls.slice(turnedAt - 1, turnedAt + 1).map(([call]) => call), ["translate", "rotate"], "turned where it is centred, before it is scaled");
  // Nothing is filled, and no colour is typed for it: a glyph is its strokes, in the ink it is given.
  for (const { calls } of [search, info, columns, turned]) assert.ok(!calls.some(([call]) => call === "fill"), "no fill");
  for (const { calls } of [search, info, columns, turned]) assert.deepEqual(calls.filter(([call]) => call === "=fillStyle"), []);
});

function near(actual, expected, what) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} is not ${expected}`);
}
