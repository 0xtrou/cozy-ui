// The open state of a floating board as Radix's Root holds it (use-open.ts, on open-state.ts's askedOpen), for
// every board the kit opens from a trigger: a dialog, a sheet, a popover, a menu, a select, a tooltip. An ask is
// played on what the board is now — at what the app holds it, when the app holds it — so that a board the app
// opened itself can still be closed by the board's own means. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { askedOpen } from "../src/spatial/open-state.ts";
import { DIALOG_CLOSED, reduceSpatialDialog } from "../src/spatial/dialog-state.ts";
import { MENU_CLOSED, reduceMenuOpen } from "../src/spatial/menu-state.ts";
import { POPOVER_CLOSED, reducePopoverOpen } from "../src/spatial/popover-state.ts";
import { SELECT_CLOSED, reduceSelectOpen } from "../src/spatial/select-state.ts";
import { TOOLTIP_CLOSED, reduceTooltip } from "../src/spatial/tooltip-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const hook = source("../src/spatial/use-open.ts");
const component = (name) => source(`../src/spatial/components/${name}.tsx`);

test("an ask that turns the board says what it turns to, and one that changes nothing says nothing", () => {
  // A dialog: its close control, Escape or a press outside close an open one; a closed one is not closed again.
  assert.deepEqual(askedOpen(true, (state) => reduceSpatialDialog(state, { type: "close" })), { open: false });
  assert.equal(askedOpen(false, (state) => reduceSpatialDialog(state, { type: "close" })), null);
  // A press on its trigger toggles, as DialogTrigger does: it opens a closed one and closes an open one. While
  // the board is open the modal scrim holds the pointer's press and the focus stays inside for the keys, so the
  // open one is not closed by accident (read in the browser: Tab stays in the sheet, Escape leaves it).
  assert.deepEqual(askedOpen(false, (state) => reduceSpatialDialog(state, { type: "trigger" })), { open: true });
  assert.deepEqual(askedOpen(true, (state) => reduceSpatialDialog(state, { type: "trigger" })), DIALOG_CLOSED);
  // The layer's own ask is the state itself (its onOpenChange).
  assert.deepEqual(askedOpen(true, { open: false }), { open: false });
  assert.equal(askedOpen(true, { open: true }), null);
  assert.deepEqual(askedOpen(false, { open: true }), { open: true });
});

test("every board the kit opens from a trigger plays its asks the same way", () => {
  // A menu's trigger toggles both ways; a row chosen closes it; a popover's trigger toggles.
  assert.deepEqual(askedOpen(MENU_CLOSED.open, (state) => reduceMenuOpen(state, { type: "trigger" })), { open: true });
  assert.deepEqual(askedOpen(true, (state) => reduceMenuOpen(state, { type: "trigger" })), MENU_CLOSED);
  assert.deepEqual(askedOpen(true, (state) => reduceMenuOpen(state, { type: "select" })), MENU_CLOSED);
  assert.equal(askedOpen(false, (state) => reduceMenuOpen(state, { type: "select" })), null);
  assert.deepEqual(askedOpen(POPOVER_CLOSED.open, (state) => reducePopoverOpen(state, { type: "trigger" })), { open: true });
  assert.deepEqual(askedOpen(true, (state) => reducePopoverOpen(state, { type: "trigger" })), POPOVER_CLOSED);
  // A single select closes on its choice; a multiple one stays open.
  assert.deepEqual(askedOpen(true, (state) => reduceSelectOpen(state, { type: "commit", multiple: false })), SELECT_CLOSED);
  assert.equal(askedOpen(true, (state) => reduceSelectOpen(state, { type: "commit", multiple: true })), null);
  // A tooltip the pointer leaves closes if it was open, and is not closed again when it is closed.
  assert.deepEqual(askedOpen(true, (state) => reduceTooltip(state, { type: "hover", on: false })), TOOLTIP_CLOSED);
  assert.equal(askedOpen(TOOLTIP_CLOSED.open, (state) => reduceTooltip(state, { type: "hover", on: false })), null);
});

test("the hook plays an ask on what the board is now, and tells the app when it turns", () => {
  for (const line of [
    "const now = React.useRef(held ?? wanted.open);",
    "now.current = held ?? wanted.open;",
    "const after = askedOpen(now.current, next);",
    "if (after === null) return;",
    "now.current = after.open;",
    "setWanted(after);",
    "told.current?.(after.open);",
    "return [wanted, ask];",
  ]) {
    assert.ok(hook.includes(line), `use-open.ts no longer says "${line}"`);
  }
});

test("the dialog, the sheet, the popover, the menu, the select and the tooltip hold their open state through it", () => {
  const boards = [
    ["spatial-dialog", "useOpenState(open, { open: defaultOpen }, onOpenChange);"],
    ["spatial-popover", "useOpenState<PopoverState>(controlledOpen, defaultOpen ? { open: true } : POPOVER_CLOSED, onOpenChange);"],
    ["spatial-dropdown-menu", "useOpenState<MenuState>(controlledOpen, defaultOpen ? { open: true } : MENU_CLOSED, onOpenChange);"],
    ["spatial-select", "useOpenState<SelectState>(controlledOpen, defaultOpen ? { open: true } : SELECT_CLOSED, onOpenChange);"],
    ["spatial-tooltip", "useOpenState(controlledOpen, { open: defaultOpen }, onOpenChange);"],
  ];
  for (const [name, line] of boards) {
    const text = component(name);
    assert.ok(text.includes(line), `${name} no longer holds its open state through useOpenState`);
    assert.ok(text.includes('import { useOpenState } from "../use-open";'), `${name} imports the hook`);
    // Nothing decides afterwards whether the app had already been told: that is what kept a board the app had
    // opened itself from being closed by the board's own means.
    assert.ok(!text.includes("React.useRef(wanted.open)"), `${name} no longer compares the board's own state with itself`);
  }
  // The sheet's state is the dialog's hook.
  assert.ok(component("spatial-sheet").includes("useBoardOpen(boardTrigger, controlledOpen, defaultOpen, onOpenChange);"), "the sheet opens as the dialog does");
});
