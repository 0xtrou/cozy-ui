// The DOM mirror's groups hold any kind of member, not only controls: a note (a status, a timer, a picture, a list
// item) and a group inside a group, so a list holds its items and a wallet its amounts, as the 2D elements' roles do
// (mirror-state.ts: membersOf, noteView; input.tsx: useSpatialGroup, useSpatialNote, the node that draws them).
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-mirror-roles.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { membersOf, noteView } from "../src/spatial/mirror-state.ts";

const input = readFileSync(new URL("../src/spatial/input.tsx", import.meta.url), "utf8");

test("a note is one node in the role its 2D element has", () => {
  assert.deepEqual(noteView({ role: "status", label: "Coins: 1,250" }), { role: "status", ariaLabel: undefined, text: "Coins: 1,250" });
  assert.deepEqual(noteView({ role: "status", label: "Coins", text: "Coins up 50, now 1,300" }).text, "Coins up 50, now 1,300");
  assert.deepEqual(noteView({ role: "timer", label: "Rice paddy: 4m 32s left" }), { role: "timer", ariaLabel: "Rice paddy: 4m 32s left", text: "Rice paddy: 4m 32s left" });
  assert.deepEqual(noteView({ role: "img", label: "Jade tonic, 4:32 left" }), { role: "img", ariaLabel: "Jade tonic, 4:32 left", text: "" });
  assert.deepEqual(noteView({ role: "text", label: "Hello" }), { role: undefined, ariaLabel: undefined, text: "Hello" });
});

const items = [
  { id: "list", kind: "group", role: "list", label: "Active effects" },
  { id: "i2", kind: "group", role: "listitem", label: "", group: "list" },
  { id: "i1", kind: "group", role: "listitem", label: "", group: "list" },
  { id: "b1", kind: "button", label: "Tonic", group: "i1" },
  { id: "n1", kind: "note", role: "img", label: "Tonic", group: "i1" },
  { id: "x", kind: "button", label: "elsewhere", group: "other" },
  { id: "inlayer", kind: "note", role: "status", label: "in a layer", group: "list", layer: "L" },
];

test("a group holds the controls, notes and groups that name it, in the layer it is in, in the order they registered", () => {
  assert.deepEqual(membersOf(items, "list").map((m) => m.id), ["i2", "i1"], "a list holds its items");
  assert.deepEqual(membersOf(items, "i1").map((m) => m.id), ["b1", "n1"], "an item holds its control and its picture");
  assert.deepEqual(membersOf(items, "list", "L").map((m) => m.id), ["inlayer"], "a layer is a world of its own");
  assert.deepEqual(membersOf(items, "nothing"), []);
});

test("the mirror draws a group's members and no longer draws a held item beside its group", () => {
  assert.ok(input.includes('| "list" | "listitem" | "region" | "timer"'), "the roles a 2D list and timer have");
  assert.ok(input.includes('kind: "note";'), "the note kind");
  assert.ok(input.includes("export function useSpatialNote("), "and its hook");
  assert.ok(input.includes("const parent = React.useContext(SpatialGroupContext)?.id;"), "a group made inside another is held by it");
  assert.ok(input.includes('if ("group" in m && m.group !== undefined) return null;'), "a held item is not drawn at the top");
  assert.ok(input.includes("membersOf(mirrors"), "a group draws what it holds");
  assert.ok(input.includes('["tablist", "grid", "group", "dialog", "list", "listitem", "region", "timer", "navigation"].includes(role)'), "no arrow stepping in a list, a timer or a landmark");
});

test("negative: a member of another group is not read as this group's", () => {
  assert.equal(membersOf(items, "list").some((m) => m.id === "x"), false);
});
