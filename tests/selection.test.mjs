// Pure unit tests for SelectionProvider helpers (selectedId sync across scene, schematic, chart and panel).
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { isEntitySelected, toggleSelection } from "../src/lib/selection.ts";

test("toggleSelection selects entities and optionally toggles off the active id", () => {
  assert.equal(toggleSelection(null, "V-101"), "V-101");
  assert.equal(toggleSelection("V-101", "V-101", false), "V-101");
  assert.equal(toggleSelection("V-101", "V-101", true), null);
  assert.equal(toggleSelection("V-101", "V-102", true), "V-102");
});

test("isEntitySelected safely handles null and undefined ids", () => {
  assert.equal(isEntitySelected("V-102", "V-102"), true);
  assert.equal(isEntitySelected("V-102", "V-101"), false);
  assert.equal(isEntitySelected(null, "V-101"), false);
  assert.equal(isEntitySelected("V-102", null), false);
  assert.equal(isEntitySelected("V-102", undefined), false);
});
