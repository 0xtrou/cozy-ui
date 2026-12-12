// The frames of a face (src/spatial/frame.ts): the one rule for where a piece of a board stands. Ten components
// built on the kit placed a row inside a group already moved to the row's box, and every piece of the row again
// by the board's frame: each landed twice as far from the centre as it should. These tests hold the two frames
// that make the right placement the short one, and read every component for the placement that is wrong.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { centredFrame, innerFrame, offsetFrame } from "../src/spatial/frame.ts";

const PX = 0.00375;
const near = (a, b) => Math.abs(a - b) < 1e-12;
/** The frame a 400 x 200 design px face gives its children, as surface.tsx builds it. */
const face = {
  width: 400,
  height: 200,
  px: PX,
  place: ({ x, y, width, height }, lift = 0) => [(x + width / 2 - 200) * PX, (100 - y - height / 2) * PX, lift * PX],
};

test("a frame places the centre of a box from the top-left corner of the face, y down in and y up out", () => {
  const [x, y, z] = face.place({ x: 20, y: 30, width: 40, height: 10 });
  assert.ok(near(x, (20 + 20 - 200) * PX) && near(y, (100 - 30 - 5) * PX) && z === 0);
  const [cx, cy] = face.place({ x: 0, y: 0, width: 400, height: 200 });
  assert.ok(near(cx, 0) && near(cy, 0), "the whole face is centred on itself");
});

test("innerFrame: a row laid out from its own top-left corner lands where the row's box stands", () => {
  // The tools row of a board: a box of the face, and inside it pieces given from the row's corner (x: 0, y: 0).
  const row = { x: 16, y: 52, width: 368, height: 42 };
  const inRow = innerFrame(face, row);
  assert.deepEqual([inRow.width, inRow.height, inRow.px], [368, 42, PX], "the frame is the row's own size, at the face's scale");
  const first = { x: 0, y: 0, width: 90, height: 34 };
  const last = { x: 278, y: 4, width: 90, height: 34 };
  const [a, b] = inRow.place(first);
  assert.ok(near(a, (16 + 45 - 200) * PX) && near(b, (100 - 52 - 17) * PX), "a tab at the row's corner stands at the row's top-left corner on the face");
  const [c, d, e] = inRow.place(last, 2);
  assert.ok(near(c, (16 + 278 + 45 - 200) * PX) && near(d, (100 - 52 - 4 - 17) * PX) && near(e, 2 * PX), "a piece further along the row, its lift kept");
  // The same places the face's own frame gives the boxes moved into the row.
  const [fa, fb] = face.place({ ...first, x: 16, y: 52 });
  assert.ok(near(fa, a) && near(fb, b));
});

test("offsetFrame: inside a group already put at a box, the face's own coordinates still land right", () => {
  // The stats block of a card: a group put at the block's box, and inside it rows given in the card's coordinates.
  const block = { x: 16, y: 120, width: 308, height: 64 };
  const origin = face.place(block);
  const inBlock = offsetFrame(face, origin);
  const row = { x: 24, y: 124, width: 60, height: 14 };
  const [x, y, z] = inBlock.place(row, 1);
  const [fx, fy, fz] = face.place(row, 1);
  // Where the group stands plus where the row stands in the group is where the row stands on the face.
  assert.ok(near(x + origin[0], fx) && near(y + origin[1], fy) && near(z, fz));
  assert.deepEqual([inBlock.width, inBlock.height, inBlock.px], [400, 200, PX], "it is still the face: its size and scale");
});

test("centredFrame: a face a group carries at its centre places what it holds from its own corner", () => {
  // The stage of a gallery's viewer and the art that pops in over it: a 220px square carried at the centre of
  // the stage's group, its art 78% of it, centred.
  const stage = centredFrame(220, 220, PX);
  assert.deepEqual([stage.width, stage.height, stage.px], [220, 220, PX]);
  const art = { x: 24.2, y: 24.2, width: 171.6, height: 171.6 };
  const [x, y, z] = stage.place(art);
  assert.ok(near(x, (24.2 + 85.8 - 110) * PX) && near(y, (110 - 24.2 - 85.8) * PX) && z === 0, "the art, centred in the stage, stands at the group's origin");
  // A part that places itself by the frame it stands in, at the centre of the face, lands there too.
  const [cx, cy] = stage.place({ x: 110 - 40, y: 110 - 40, width: 80, height: 80 });
  assert.ok(near(cx, 0) && near(cy, 0), "the centre of the face is the group's origin");
  const [lx, ly, lz] = stage.place({ x: 0, y: 0, width: 40, height: 20 }, 2);
  assert.ok(near(lx, (20 - 110) * PX) && near(ly, (110 - 10) * PX) && near(lz, 2 * PX), "a box from the face's corner, its lift kept");
});

test("a piece placed by a group and by a box both lands twice as far", () => {
  // What went wrong: the group at the row's box, and the piece placed by the face's frame inside it.
  const row = { x: 16, y: 52, width: 368, height: 42 };
  const [, groupY] = face.place(row);
  const [, pieceY] = face.place({ x: 16, y: 52, width: 90, height: 34 });
  assert.ok(Math.abs(groupY + pieceY - pieceY) > 0.05, "the piece stands a whole row further up than it should");
  // With the row's frame the same piece lands where the face puts it.
  const [, rightY] = innerFrame(face, row).place({ x: 0, y: 0, width: 90, height: 34 });
  assert.ok(near(rightY, pieceY));
});

test("the built components place a row through a frame, never a group and a box both", () => {
  const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
  // The rows of the inventory and the stats of the item card: where the bug was found.
  const inventory = source("../src/spatial/components/spatial-inventory.tsx");
  assert.ok(inventory.includes("<SpatialSurfaceFrameContext.Provider value={innerFrame(frame, box)}>{row}</SpatialSurfaceFrameContext.Provider>"), "the inventory's tools row is placed by the frame of its box");
  assert.ok(!inventory.includes("<group position={frame.place(box)}>{row}</group>"), "not by a group and a box both");
  const itemInfo = source("../src/spatial/components/spatial-item-info.tsx");
  assert.ok(itemInfo.includes("offsetFrame(frame, frame.place(layout.stats") && itemInfo.includes("<SpatialSurfaceFrameContext.Provider value={inStats}>"), "the item card's stats keep the card's coordinates inside their block");
  // A floating layer is a world of its own: no window of the scene cuts its board.
  const layer = source("../src/spatial/layer.tsx");
  const scroller = source("../src/spatial/scroller.tsx");
  assert.ok(layer.includes("<SpatialWindowContext.Provider value={null}>"), "the board of a layer starts a window of its own");
  assert.ok(scroller.includes("if (node !== content && node.userData.spatialLayer) return false;"), "and the window the layer was declared in does not cut it");
});

/** Parts that place themselves by the frame they stand in when given a box (or `at`). */
const PLACED_BY_FRAME = new Set(["SpatialText", "SpatialButton", "SpatialGlyph", "SpatialIcon", "SpatialImage", "SpatialCheckbox", "SpatialSwitch", "SpatialInput", "SpatialBadge", "SpatialAvatar", "SpatialProgress", "SpatialSeparator", "SpatialSlider"]);
/** What starts a frame of its own inside a group: what stands under it is placed by that frame. */
const OWN_FRAME = /^<(SpatialSurface|SpatialSurfaceFrameContext\.Provider|SpatialScroller|SpatialWindow)\b/;
/** The frame of a box, as innerFrame makes it: its pieces land on the face the box stands on, in the face's own space — never inside a group already put at the box. */
const FRAME_OF_A_BOX = /^<SpatialSurfaceFrameContext\.Provider[^>]*value=\{innerFrame\(/;

/**
 * Reads a component's JSX as tags and says where a piece is placed twice: inside a `<group position={frame.place(…)}>`,
 * before anything that starts a frame of its own, a tag that places itself by the frame it stands in (a part
 * given a box, or a function of the file that places its own root so) or is placed by the frame in its own
 * attributes. Each finding is "line N: <Tag> inside the group placed at line M".
 */
function placedTwice(raw) {
  // The lines stay where they are: comments are blanked, and an arrow's ">" no longer ends a tag.
  const text = raw.replace(/\{\/\*[\s\S]*?\*\/\}/g, (comment) => comment.replace(/[^\n]/g, " ")).replace(/=>/g, "= ");
  const self = new Set();
  for (const found of text.matchAll(/function (\w+)\([^)]*\)\s*\{[\s\S]*?\n\}/g)) {
    if (/useSpatialFrame\(\)/.test(found[0]) && /<group position=\{frame\.place\(/.test(found[0])) self.add(found[1]);
  }
  const stack = [];
  const found = [];
  for (const tag of text.matchAll(/<(\/?)([A-Za-z][\w.]*)([^<>]*?)(\/?)>/g)) {
    const [, closing, name, attrs, selfClosing] = tag;
    const line = text.slice(0, tag.index).split("\n").length;
    if (closing) {
      const at = stack.map((entry) => entry.name).lastIndexOf(name);
      if (at >= 0) stack.length = at;
      continue;
    }
    const group = stack.findLastIndex((entry) => entry.placed && !entry.ownFrame);
    const inside = group >= 0 && !stack.slice(group + 1).some((entry) => entry.ownFrame);
    // Placed by the frame in its own attributes — or given the face as seen from where its group stands (offsetFrame).
    const byFrame = /frame\.place\(/.test(attrs) && !/value=\{offsetFrame\(/.test(attrs);
    const placesItself = self.has(name) || (PLACED_BY_FRAME.has(name) && /\b(box|at)=/.test(attrs));
    const frameOfABox = FRAME_OF_A_BOX.test(tag[0]);
    if (inside && (placesItself || byFrame || frameOfABox)) found.push(`line ${line}: <${name}> inside the group placed at line ${stack[group].line}`);
    if (!selfClosing) stack.push({ name, line, placed: byFrame && name === "group", ownFrame: OWN_FRAME.test(tag[0]) });
  }
  return found;
}

test("no piece of any component is placed by a group and by a frame both", () => {
  // The bug this holds: the gallery's head stood above its board, the name at the end of a breadcrumb a second
  // time as far along the trail, and the rarity chip of a character sheet away from its chip: each was a piece
  // the frame places, inside a group already put at the piece's box (PLAYBOOK section 3: one frame, once).
  const dir = (path) => readdirSync(new URL(path, import.meta.url)).filter((file) => file.endsWith(".tsx")).sort();
  for (const [folder, files] of [
    ["../src/spatial/components/", dir("../src/spatial/components/")],
    ["../src/spatial/", dir("../src/spatial/")],
  ]) {
    assert.ok(files.length > 0, `${folder} has components`);
    const twice = files.flatMap((file) => placedTwice(readFileSync(new URL(folder + file, import.meta.url), "utf8")).map((where) => `${file}: ${where}`));
    assert.deepEqual(twice, []);
  }
  // What it holds: the piece is found in a group at its box, and not when the piece's frame starts inside it.
  const twice = (inner) => placedTwice(`function Row({ frame }) {\n  return (\n    <group position={frame.place(box)}>\n${inner}\n    </group>\n  );\n}\n`);
  assert.deepEqual(twice(`      <SpatialText box={piece} children="Name" />`), ["line 4: <SpatialText> inside the group placed at line 3"]);
  assert.deepEqual(twice(`      <group position={frame.place(piece)} />\n`), ["line 4: <group> inside the group placed at line 3"]);
  assert.deepEqual(twice(`      <SpatialSurface size={size}>\n        <SpatialText box={piece} children="Name" />\n      </SpatialSurface>`), [], "placed by the face of the surface it stands on");
  // The frame of a box (innerFrame) lands its pieces on the face itself: inside a group at the box they land twice.
  assert.deepEqual(twice(`      <SpatialSurfaceFrameContext.Provider value={innerFrame(frame, box)}>\n        <SpatialText box={piece} children="Name" />\n      </SpatialSurfaceFrameContext.Provider>`), ["line 4: <SpatialSurfaceFrameContext.Provider> inside the group placed at line 3"]);
  // The same face seen from where the group stands (offsetFrame) is the frame for pieces inside it.
  assert.deepEqual(twice(`      <SpatialSurfaceFrameContext.Provider value={offsetFrame(frame, frame.place(piece))}>\n        <SpatialText box={onFace} children="Name" />\n      </SpatialSurfaceFrameContext.Provider>`), [], "placed by the face as seen from the group");
});
