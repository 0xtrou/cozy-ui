// An icon an app gives a component, as the scene draws it (icon-source.ts, icon.tsx): the one <svg> its element
// renders, found wherever the element holds it and made a document of its own, sized to its box and drawn in the
// ink of the surface; rasterised by the browser from that document, with no path of it retraced by the kit.
// Dependency-free, like every module a test imports: the PR workflow runs the tests without node_modules.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { iconSvg, svgIn } from "../src/spatial/icon-source.ts";

const source = readFileSync(new URL("../src/spatial/icon.tsx", import.meta.url), "utf8");

/** A lucide icon as lucide writes one, with what a page and a stylesheet give it: a 24-unit box, stroked 2 in currentColor. */
const CHEVRON_DOWN =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-4" aria-hidden="true" data-slot="chevron-down"><path d="m6 9 6 6 6-6"></path></svg>';

test("the one <svg> an icon renders is found wherever the element that holds it put it", () => {
  assert.equal(svgIn(CHEVRON_DOWN), CHEVRON_DOWN, "an icon that is the <svg> itself");
  // Held in a span by its element, with text beside it: still that <svg> alone, from its opening tag to its close.
  assert.equal(svgIn(`<span class="wrap">label${CHEVRON_DOWN}after</span>`), CHEVRON_DOWN);
  // Not an icon: no <svg>, or one that is never closed.
  assert.deepEqual([svgIn('<img src="x.png">'), svgIn("no icon"), svgIn("<svg><path/></path>")], [null, null, null]);
});

test("the document the browser draws is the icon, square, in the ink of the surface, with nothing of the page on it", () => {
  const svg = iconSvg(CHEVRON_DOWN, 64, "#5A3A28");
  const root = svg.slice(0, svg.indexOf(">") + 1);
  // 64 canvas px square (the icon at the density of its texture), in its own viewBox, its currentColor in the ink.
  assert.match(root, /\swidth="64"/);
  assert.match(root, /\sheight="64"/);
  assert.match(root, /\sviewBox="0 0 24 24"/);
  assert.match(root, /\scolor="#5A3A28"/);
  // Its namespace once, and what it draws with: its fill, its stroke and the width of it.
  assert.equal(root.match(/\sxmlns="http:\/\/www.w3.org\/2000\/svg"/g).length, 1);
  for (const attribute of ['fill="none"', 'stroke="currentColor"', 'stroke-width="2"', 'stroke-linecap="round"']) assert.ok(root.includes(attribute), `the root keeps ${attribute}`);
  // Not what a stylesheet or a page gave it: its class, what assistive technology reads, a data attribute, and the size it had.
  for (const gone of ["class=", "aria-hidden", "data-slot", 'width="24"', 'height="24"']) assert.ok(!root.includes(gone), `the root has lost ${gone}`);
  // The shapes are the icon's own, untouched.
  assert.ok(svg.endsWith('<path d="m6 9 6 6 6-6"></path></svg>'), svg);
  // Without a viewBox an icon is drawn in the width and height it declares, in px or bare; with neither, in a 24-unit box.
  const plain = (attributes) => iconSvg(`<svg ${attributes}><circle cx="12" cy="12" r="10"/></svg>`, 32, "rgba(255, 255, 255, 0.8)");
  assert.match(plain('width="20px" height="20px"'), /\sviewBox="0 0 20 20"/);
  assert.match(plain(""), /\sviewBox="0 0 24 24"/);
  assert.match(plain(""), /\scolor="rgba\(255, 255, 255, 0.8\)"/);
  // No ink given: the icon keeps whatever colour its own attributes give it.
  assert.ok(!iconSvg('<svg viewBox="0 0 10 10"><path d="M0 0h10v10z" fill="#ff0000"/></svg>', 10, null).includes("color="));
});

test("the raster is the browser's own, asked for once for an icon, a size and an ink, and nothing is drawn until it comes", () => {
  // The renderer that writes the element out is loaded when an icon is first drawn, not carried by every app.
  assert.ok(source.includes('await import("react-dom/server")'), "react-dom/server is loaded on first use");
  assert.ok(!/^import .*(react-dom)/m.test(source), "and never at the top of the module");
  // Rasterised from the document by an Image, and kept by it: a hundred rows showing one icon ask for it once.
  assert.ok(source.includes("const rasterised = new Map<string, Promise<HTMLImageElement | null>>();"));
  assert.ok(source.includes("image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;"));
  // The texture is the raster in the icon's box, at the density of the face; no path of it is traced by the kit.
  assert.ok(source.includes("made.ctx.drawImage(image, ICON_MARGIN * k, ICON_MARGIN * k, size * k, tall * k);"));
  assert.ok(!/Path2D|ctx\.stroke\(|ctx\.fill\(/.test(source), "no icon is retraced on the canvas");
  // Nothing is drawn until the raster is in, and only for the icon, the size and the ink that are current.
  assert.ok(source.includes("if (!frame || !texture) return null;"));
  assert.ok(source.includes("state.icon === icon && state.size === size && state.tall === tall && state.k === k && state.ink === ink ? state.image : null"));
  // Where there is no page to rasterise on, nothing is drawn and nothing is thrown.
  assert.ok(source.includes('typeof document === "undefined"'));
});
