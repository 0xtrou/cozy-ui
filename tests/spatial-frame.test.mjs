// The frames of a face (src/spatial/frame.ts): the one rule for where a piece of a board stands. Ten components
// built on the kit placed a row inside a group already moved to the row's box, and every piece of the row again
// by the board's frame: each landed twice as far from the centre as it should. These tests hold the two frames
// that make the right placement the short one.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { innerFrame, offsetFrame } from "../src/spatial/frame.ts";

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
