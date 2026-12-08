// Pure unit tests for the GameShell LIFO layer stack.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { layerDepth, popEscapeLayer, pushLayer, removeLayer, topLayer } from "../src/lib/layer-stack.ts";

test("pushLayer appends in LIFO order and promotes re-pushed layers", () => {
  let stack = pushLayer([], { id: "inventory", kind: "panel", closeOnEscape: true, closeOnBackdrop: false });
  stack = pushLayer(stack, { id: "item-info", kind: "overlay", closeOnEscape: true, closeOnBackdrop: true });
  assert.deepEqual(stack.map((l) => l.id), ["inventory", "item-info"]);
  assert.equal(topLayer(stack)?.id, "item-info");
  assert.equal(layerDepth(stack, "inventory"), 0);
  assert.equal(layerDepth(stack, "item-info"), 1);

  // Promoting an existing layer moves it to the top without duplication
  stack = pushLayer(stack, { id: "inventory", kind: "panel", closeOnEscape: true, closeOnBackdrop: false });
  assert.deepEqual(stack.map((l) => l.id), ["item-info", "inventory"]);
});

test("popEscapeLayer closes strictly one top layer at a time and respects closeOnEscape", () => {
  const s0 = [
    { id: "inventory", kind: "panel", closeOnEscape: true, closeOnBackdrop: false },
    { id: "item-info", kind: "overlay", closeOnEscape: true, closeOnBackdrop: true },
  ];
  const r1 = popEscapeLayer(s0);
  assert.equal(r1.closed?.id, "item-info");
  assert.deepEqual(r1.next.map((l) => l.id), ["inventory"]);

  const r2 = popEscapeLayer(r1.next);
  assert.equal(r2.closed?.id, "inventory");
  assert.deepEqual(r2.next, []);

  const r3 = popEscapeLayer(r2.next);
  assert.equal(r3.closed, undefined);

  const locked = [{ id: "confirm", kind: "overlay", closeOnEscape: false, closeOnBackdrop: false }];
  const r4 = popEscapeLayer(locked);
  assert.equal(r4.closed, undefined);
  assert.equal(r4.next.length, 1);
});

test("removeLayer removes an arbitrary layer while preserving remaining order", () => {
  const s0 = [
    { id: "hud-panel", kind: "panel", closeOnEscape: true, closeOnBackdrop: false },
    { id: "inventory", kind: "panel", closeOnEscape: true, closeOnBackdrop: false },
    { id: "item-info", kind: "overlay", closeOnEscape: true, closeOnBackdrop: true },
  ];
  const s1 = removeLayer(s0, "inventory");
  assert.deepEqual(s1.map((l) => l.id), ["hud-panel", "item-info"]);
  assert.equal(layerDepth(s1, "inventory"), -1);
});
