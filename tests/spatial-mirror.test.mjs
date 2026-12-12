// What a node of the DOM mirror says for what it is (mirror-state.ts, worn by input.tsx's SpatialA11yMirror),
// held against what the 2D kit's own elements say: Radix's select (react-select 2.4.2), menu (react-menu
// 2.2.2), popover (react-popover 1.3.2) and dialog as src/components/ui/*.tsx render them, and the kit's own
// pagination and breadcrumb. The rows of a board hand their role and their state to the mirror through the
// components (menu, select, layer, popover, dialog, pager, breadcrumb). Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gridRows, inReadingOrder, insideLayer, mirrorMarks } from "../src/spatial/mirror-state.ts";
import { LAYER_RULE } from "../src/spatial/layer-rule.ts";
import { MENU_CLOSED, reduceMenuOpen } from "../src/spatial/menu-state.ts";
import { POPOVER_CLOSED, reducePopoverOpen } from "../src/spatial/popover-state.ts";
import { DIALOG_CLOSED, reduceSpatialDialog } from "../src/spatial/dialog-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
/** A source without its comments: what it says is what it does. */
const code = (text) => text.replace(/\/\/.*$/gm, "").replace(/\/\*[^]*?\*\//g, "");
const input = source("../src/spatial/input.tsx");
const layer = source("../src/spatial/layer.tsx");
const menu = source("../src/spatial/components/spatial-dropdown-menu.tsx");
const select = source("../src/spatial/components/spatial-select.tsx");
const popover = source("../src/spatial/components/spatial-popover.tsx");
const dialog = source("../src/spatial/components/spatial-dialog.tsx");
const pager = source("../src/spatial/components/spatial-pagination.tsx");
const button = source("../src/spatial/components/spatial-button.tsx");
const breadcrumb = source("../src/spatial/components/spatial-breadcrumb.tsx");
const barrel = source("../src/spatial/index.ts");

test("a choice control is on or off with aria-checked, and a toggle is pressed or not", () => {
  for (const kind of ["checkbox", "switch", "radio"]) {
    assert.deepEqual(mirrorMarks({ kind, checked: true }), { "aria-checked": "true" }, `${kind} on`);
    assert.deepEqual(mirrorMarks({ kind, checked: false }), { "aria-checked": "false" }, `${kind} off`);
  }
  assert.deepEqual(mirrorMarks({ kind: "toggle", checked: true }), { "aria-pressed": "true" });
  assert.deepEqual(mirrorMarks({ kind: "toggle", checked: false }), { "aria-pressed": "false" });
  // A plain button wears none of it, whatever is handed to it.
  assert.deepEqual(mirrorMarks({ kind: "button", checked: true }), {});
  assert.deepEqual(mirrorMarks({ kind: "gauge", checked: false, expanded: false, current: false }), {});
});

test("a menu's rows are what Radix names them: menuitem, menuitemcheckbox and menuitemradio", () => {
  // Radix's Item is role="menuitem" and says no state; its CheckboxItem and RadioItem carry aria-checked.
  assert.deepEqual(mirrorMarks({ kind: "menuitem", checked: true }), {}, "a plain row wears no state, even when one is handed to it");
  assert.deepEqual(mirrorMarks({ kind: "menuitemcheckbox", checked: true }), { "aria-checked": "true" });
  assert.deepEqual(mirrorMarks({ kind: "menuitemcheckbox", checked: false }), { "aria-checked": "false" });
  assert.deepEqual(mirrorMarks({ kind: "menuitemradio", checked: true }), { "aria-checked": "true" });
  assert.deepEqual(mirrorMarks({ kind: "menuitemradio", checked: false }), { "aria-checked": "false" });
  // None of them is marked chosen: that is an option's or a tab's.
  for (const kind of ["menuitem", "menuitemcheckbox", "menuitemradio"]) assert.equal(mirrorMarks({ kind, checked: true })["aria-selected"], undefined);
});

test("an option of a listbox is chosen or not with aria-selected, as a tab is", () => {
  // Radix's SelectItem is role="option" with aria-selected and aria-disabled: never aria-checked.
  assert.deepEqual(mirrorMarks({ kind: "option", checked: true }), { "aria-selected": "true" });
  assert.deepEqual(mirrorMarks({ kind: "option", checked: false }), { "aria-selected": "false" });
  assert.deepEqual(mirrorMarks({ kind: "tab", checked: true }), { "aria-selected": "true" });
  assert.deepEqual(mirrorMarks({ kind: "tab", checked: false }), { "aria-selected": "false" });
});

test("the select's trigger is a combobox and says whether its listbox is open both ways", () => {
  // Radix Select 2.4.2: role="combobox", aria-expanded={open}, and no aria-haspopup — a combobox opens a
  // listbox by its name.
  assert.deepEqual(mirrorMarks({ kind: "combobox", expanded: false }), { "aria-expanded": "false" });
  assert.deepEqual(mirrorMarks({ kind: "combobox", expanded: true }), { "aria-expanded": "true" });
  assert.equal(mirrorMarks({ kind: "combobox", expanded: false })["aria-haspopup"], undefined);
});

test("a trigger says what it opens, and the others say whether it is open while it is", () => {
  // Radix: the trigger of a menu aria-haspopup="menu" (DropdownMenuTrigger), of a popover "dialog", and the
  // row that opens a sub-menu a menuitem with aria-haspopup="menu" again.
  assert.deepEqual(mirrorMarks({ kind: "button", haspopup: "menu", expanded: false }), { "aria-haspopup": "menu" });
  assert.deepEqual(mirrorMarks({ kind: "button", haspopup: "menu", expanded: true }), { "aria-haspopup": "menu", "aria-expanded": "true" });
  assert.deepEqual(mirrorMarks({ kind: "button", haspopup: "dialog", expanded: true }), { "aria-haspopup": "dialog", "aria-expanded": "true" });
  assert.deepEqual(mirrorMarks({ kind: "menuitem", haspopup: "menu", expanded: true }), { "aria-haspopup": "menu", "aria-expanded": "true" });
  assert.deepEqual(mirrorMarks({ kind: "menuitem", haspopup: "menu", expanded: false }), { "aria-haspopup": "menu" });
  // An accordion trigger or a disclosure opens no layer of a kind: it says only whether it is open.
  assert.deepEqual(mirrorMarks({ kind: "button", expanded: false }), {});
  assert.deepEqual(mirrorMarks({ kind: "button", expanded: true }), { "aria-expanded": "true" });
});

test("the page the user is on says aria-current=\"page\"", () => {
  assert.deepEqual(mirrorMarks({ kind: "button", current: true }), { "aria-current": "page" });
  assert.deepEqual(mirrorMarks({ kind: "button", current: false }), {});
  assert.deepEqual(mirrorMarks({ kind: "button" }), {});
});

test("the 2D kit still says what the mirror is held to", () => {
  // Radix's own parts, as the kit renders them: a combobox trigger, an option, a listbox, a menu's rows. The
  // parts are written one to a line, so they are told from the kit's other parts of nearly the same name.
  const renders = (text, part) => new RegExp(`<${part}\\b`).test(text);
  const twoDSelect = source("../src/components/ui/select.tsx");
  for (const part of ["SelectPrimitive.Trigger", "SelectPrimitive.Item", "SelectPrimitive.Content", "SelectPrimitive.Group"]) {
    assert.ok(renders(twoDSelect, part), `the 2D select no longer renders ${part}`);
  }
  const twoDMenu = source("../src/components/ui/dropdown-menu.tsx");
  for (const part of ["DropdownMenuPrimitive.Trigger", "DropdownMenuPrimitive.Item", "DropdownMenuPrimitive.CheckboxItem", "DropdownMenuPrimitive.RadioItem"]) {
    assert.ok(renders(twoDMenu, part), `the 2D menu no longer renders ${part}`);
  }
  assert.ok(renders(source("../src/components/ui/popover.tsx"), "PopoverPrimitive.Trigger"), "the 2D popover is Radix's trigger");
  // The kit's own two: the page of a pager and the page of a trail.
  assert.ok(source("../src/components/ui/pagination.tsx").includes('aria-current={isActive ? "page" : undefined}'));
  assert.ok(source("../src/components/ui/breadcrumb.tsx").includes('role="link" aria-disabled="true" aria-current="page"'));
});

test("the mirror wears what mirrorMarks says on every node it draws a button for", () => {
  assert.ok(input.includes("{...mirrorMarks(m)}"), "the marks are spread on the node");
  assert.ok(input.includes('import { gridRows, insideLayer, membersOf, mirrorMarks, noteView, rowOf, type MirrorNoteRole } from "./mirror-state";'));
  // Nothing of it is written twice in the mirror: the attributes come from the one place, or not at all.
  for (const attribute of ["aria-checked", "aria-selected", "aria-pressed", "aria-haspopup", "aria-expanded", "aria-current"]) {
    assert.ok(!code(input).includes(`${attribute}=`), `the mirror writes no ${attribute} of its own`);
  }
  assert.ok(!input.includes("CHECKED_ROLES"), "the roles marked with aria-checked are named in one place");
  // The kinds a row of a layer's can be.
  assert.ok(input.includes('kind: "menuitem" | "menuitemcheckbox" | "menuitemradio" | "option";'), "the rows are the roles Radix names");
  assert.ok(input.includes("export type SpatialHaspopup = \"menu\" | \"dialog\";"));
  assert.ok(barrel.includes("SpatialTriggerOpensContext,") && barrel.includes("SpatialHaspopup,"), "the context and the type are exported");
});

test("a control hands the mirror its state, and what the component wrapping it says it opens", () => {
  for (const line of [
    "const opens = React.useContext(SpatialTriggerOpensContext);",
    // The whole run of state the control hands on, on the lines it is written: take one out and its node stops saying it.
    "expanded: expanded ?? opens?.expanded,\n      haspopup: haspopup ?? opens?.haspopup,\n      current,\n      group: group ?? scope?.id,",
    "}, [id, label, role, checked, expanded, haspopup, current, opens, scope, group, disabled, pending, sound, playSfx, tellActivated, registerMirror, dispatch, layer, row, rowControl]);",
    "export const SpatialTriggerOpensContext = React.createContext<{ haspopup?: SpatialHaspopup; expanded?: boolean; onActivate?: () => void } | null>(null);",
  ]) {
    assert.ok(input.includes(line), `input.tsx no longer says "${line}"`);
  }
  assert.ok(input.includes("  haspopup?: SpatialHaspopup;\n  /** The page the user is on"), "the options of a control take haspopup and current");
});

test("a layer is read as its rule's role, or as the role the component that opens it gives", () => {
  assert.deepEqual([LAYER_RULE.menu.role, LAYER_RULE.popover.role, LAYER_RULE.select?.role], ["menu", "dialog", undefined]);
  for (const line of ["  role?: SpatialLayerRole;", "  role: roleGiven,", "const role = roleGiven ?? rule.role;", "registerMirror({ id, kind: \"layer\", role, label: label ?? kind"]) {
    assert.ok(layer.includes(line), `the layer no longer says "${line}"`);
  }
  // The select's board is the menu's to look at and a listbox to be read as, with options for rows.
  assert.ok(select.includes('kind="menu"\n        role="listbox"'), "the board is read as a listbox");
  assert.ok(select.includes('<SpatialMenuCheckboxItem\n      role="option"'), "an option is an option, not a checkbox row");
  assert.ok(select.includes("checked={select ? select.isSelected(value) : false}"), "chosen or not, from the select's own value");
  assert.ok(select.includes('role: "combobox"') && select.includes("expanded: open"), "the trigger is a combobox that says whether the board is open");
  assert.ok(!select.includes('haspopup'), "the combobox says no aria-haspopup, as Radix Select's trigger does");
});

test("the menu's rows and its trigger say what they are", () => {
  // One row, built for all: its role and its state go to the mirror; a row that opens a sub-menu is Radix's
  // sub-trigger, a menuitem that says what it opens and whether it is open.
  assert.ok(
    menu.includes(
      "useSpatialControl({ id, label, disabled, role, checked, onPress, haspopup: chevron ? \"menu\" : undefined, expanded: chevron ? open : undefined });",
    ),
    "the row registers with its role, its state and what it opens",
  );
  assert.ok(menu.includes("onPress, role = \"menuitem\", checked, indicator, chevron = false, open = false }: MenuRowProps)"), "a row is a menuitem by default");
  assert.ok(menu.includes("shortcut, box, material, role = \"menuitemcheckbox\" }: SpatialMenuCheckboxItemProps)"), "a checkbox row by default");
  assert.ok(menu.includes("shortcut={shortcut}\n      role={role}\n      checked={on}"), "the checkbox row is marked while on, or an option while chosen");
  assert.ok(menu.includes("shortcut={shortcut}\n      role=\"menuitemradio\"\n      checked={group?.selected === value}"), "the radio row is marked while it is the chosen one of its set");
  // The trigger: what it opens and whether it is open, and the board opens by key as by pointer.
  for (const line of [
    '() => ({ haspopup: "menu" as const, expanded: open, onActivate: () => setWanted((state) => reduceMenuOpen(state, { type: "trigger" })) }),',
    "<SpatialTriggerOpensContext.Provider value={opens}>",
  ]) {
    assert.ok(menu.includes(line), `the menu no longer says "${line}"`);
  }
  assert.deepEqual(reduceMenuOpen(MENU_CLOSED, { type: "trigger" }), { open: true }, "what Enter on the trigger asks the state");
});

test("the popover's and the dialog's triggers say what they open, and open their boards by key", () => {
  for (const line of [
    '() => ({ haspopup: "dialog" as const, expanded: open, onActivate: () => setWanted((state) => reducePopoverOpen(state, { type: "trigger" })) }),',
    "<SpatialTriggerOpensContext.Provider value={opens}>",
  ]) {
    assert.ok(popover.includes(line), `the popover no longer says "${line}"`);
  }
  // The sheet opens through the same hook.
  for (const board of [dialog, source("../src/spatial/components/spatial-sheet.tsx")]) {
    for (const line of [
      'const opens = React.useMemo(() => ({ onActivate: () => setWanted((state) => reduceSpatialDialog(state, { type: "trigger" })) }), [setWanted]);',
      "<SpatialTriggerOpensContext.Provider value={opens}>\n        <SpatialTriggerContext.Provider value={boardTrigger.context}>{trigger}</SpatialTriggerContext.Provider>\n      </SpatialTriggerOpensContext.Provider>",
    ]) {
      assert.ok(board.includes(line), `a dialog or a sheet no longer says "${line.slice(0, 70)}"`);
    }
  }
  assert.ok(source("../src/spatial/components/spatial-sheet.tsx").includes("useBoardOpen(boardTrigger, controlledOpen, defaultOpen, onOpenChange)"), "the sheet's open state is the dialog's hook");
  assert.deepEqual(reducePopoverOpen(POPOVER_CLOSED, { type: "trigger" }), { open: true });
  assert.deepEqual(reduceSpatialDialog(DIALOG_CLOSED, { type: "trigger" }), { open: true });
  // Radix's DialogTrigger opens by the click of its own button: Enter and Space click it.
  assert.ok(source("../src/components/ui/dialog.tsx").includes("<DialogPrimitive.Trigger "), "the 2D dialog is Radix's trigger");
});

test("a mirror activation is told to the board the control opens, through a context of its own", () => {
  for (const line of [
    "const opens = React.useContext(SpatialTriggerOpensContext);",
    "const tellActivated = opens?.onActivate;",
    "dispatch({ type: \"keyActivate\" });\n        // The board this control opens is told it was activated from the mirror, as a Radix trigger is told by its click.\n        tellActivated?.();",
  ]) {
    assert.ok(input.includes(line), `input.tsx no longer says "${line}"`);
  }
  // It is no part of what a tooltip is told: a tooltip round the same control stands nearer to it, and took
  // what was meant for the board when both were told through one context (read in the browser: Enter on a menu's
  // trigger with a tooltip opened nothing).
  assert.ok(input.includes("export const SpatialTriggerContext = React.createContext<{ onChange?: (state: SpatialTriggerState) => void } | null>(null);"), "the tooltip's context carries the state alone");
  assert.ok(!input.includes("activations"), "no count of activations is kept");
  assert.ok(source("../src/spatial/components/spatial-tooltip.tsx").includes("<SpatialTriggerContext.Provider value={trigger.context}>{children}</SpatialTriggerContext.Provider>"), "the tooltip gives its control the state's context alone");
});

test("the nodes are read as they registered, by row inside a list, and a layer's come after its trigger", () => {
  const item = (id, extra = {}) => ({ id, kind: "button", ...extra });
  const SET = { list: "rows", count: 9 };
  // The select's own case: its board (a child of it) is registered before its trigger (the select itself).
  const items = [
    item("board", { kind: "layer" }),
    item("combobox"),
    item("row-2", { list: { ...SET, row: 2 } }),
    item("row-0", { list: { ...SET, row: 0 } }),
    item("option", { kind: "option", layer: "board" }),
    item("after"),
  ];
  // Registration order, except for the rows of one list, which come in the order of the list.
  assert.deepEqual(inReadingOrder(items).map((one) => one.id), ["board", "combobox", "row-0", "row-2", "option", "after"]);
  // On the page: what stands on it, its layers last, as the 2D content stands in its portal after its trigger.
  assert.deepEqual(insideLayer(items, undefined).map((one) => one.id), ["combobox", "row-0", "row-2", "after", "board"], "the trigger is read, and reached by Tab, before the board it opens");
  // Inside the layer: only what it holds.
  assert.deepEqual(insideLayer(items, "board").map((one) => one.id), ["option"]);
  // Layers among layers, inside the board, keep their order among what the board holds.
  const nested = [item("toast", { layer: "board" }), item("sheet", { kind: "layer", layer: "board" }), item("close", { layer: "board" }), item("menu", { kind: "layer", layer: "board" })];
  assert.deepEqual(insideLayer(nested, "board").map((one) => one.id), ["toast", "close", "sheet", "menu"]);
  assert.ok(input.includes("const inside = (layer?: string) => insideLayer(mirrors, layer);"), "the mirror draws each level in that order");
});

test("a group holds the controls of the component that named it, without each saying so", () => {
  // useSpatialGroup gives the component what the controls of the set are to find above them (SpatialGroupContext);
  // a control that names its own group keeps it.
  for (const line of [
    "export const SpatialGroupContext = React.createContext<{ id: string } | null>(null);",
    "  return React.useMemo(() => ({ id }), [id]);\n}",
    "const scope = React.useContext(SpatialGroupContext);",
    "group: group ?? scope?.id,",
  ]) {
    assert.ok(input.includes(line), `input.tsx no longer says "${line}"`);
  }
  assert.ok(barrel.includes("SpatialGroupContext,"), "the context is exported");
  // The component stands it round the controls of the set: a control of the set is written inside it…
  const scopeOf = (name) => source(`../src/spatial/components/${name}`);
  for (const [name, inside] of [
    ["spatial-pagination.tsx", 'variant={piece.page === page ? "primary" : "outline"}'],
    ["spatial-breadcrumb.tsx", '<BreadcrumbPage key="page"'],
    ["spatial-table.tsx", "<TableHeads columns={columns}"],
    ["spatial-calendar.tsx", "<CalendarDay"],
    ["spatial-gallery.tsx", "<GalleryCard"],
    ["spatial-data-table.tsx", "<HeadStrip at={contentY}"],
  ]) {
    const text = scopeOf(name);
    const open = text.indexOf("<SpatialGroupContext.Provider value={");
    const close = text.indexOf("</SpatialGroupContext.Provider>", open);
    assert.ok(open !== -1 && close > open && text.indexOf(inside) > open && text.indexOf(inside) < close, `${name}: the control "${inside}" stands inside the group's scope`);
  }
  // …and not round what is no member: the data table's toolbar, its pager and its selection bar.
  const dataTable = scopeOf("spatial-data-table.tsx");
  const [open, close] = [dataTable.indexOf("<SpatialGroupContext.Provider value={grid}>"), dataTable.indexOf("</SpatialGroupContext.Provider>")];
  for (const outside of ['label={`Search ${label}`}', '<SpatialSelect label="Rows per page"', "showBar && <SelectBar", 'label="Last page"']) {
    assert.ok(dataTable.indexOf(outside) < open || dataTable.indexOf(outside) > close, `the data table's "${outside}" is not inside the grid`);
  }
});

test("a grid's set is read in rows: a row of the list together, a member of no row on its own", () => {
  const item = (id, row, list = "rows") => ({ id, kind: "button", ...(row === undefined ? {} : { list: { list, row, count: 10 } }) });
  // The data table's: a select-all and the sort buttons in no row, then each row with its checkbox and itself.
  const all = [item("all"), item("sort"), item("c1", 0), item("r1", 0), item("c2", 1), item("r2", 1)];
  assert.deepEqual(
    gridRows(all).map((row) => [row.index, row.items.map((one) => one.id)]),
    [
      [undefined, ["all"]],
      [undefined, ["sort"]],
      [1, ["c1", "r1"]],
      [2, ["c2", "r2"]],
    ],
  );
  // A calendar's: a week of seven days is one row, at its place among the weeks — the list mounts only some.
  const weeks = [4, 5].flatMap((week) => [0, 1, 2].map((day) => item(`w${week}d${day}`, week, "weeks")));
  assert.deepEqual(gridRows(weeks).map((row) => [row.index, row.items.length]), [[5, 3], [6, 3]], "the fifth and sixth week say so, though the first four are not mounted");
  // Two lists side by side are never one row, and two rows of one list that hold the same members twice are two.
  assert.deepEqual(gridRows([item("a", 0, "one"), item("b", 0, "two")]).map((row) => row.items.map((one) => one.id)), [["a"], ["b"]]);
  // A grid draws its rows; the other sets draw their members as they are.
  assert.ok(input.includes("gridRows(options).map((row, at) => (") && input.includes('<div key={at} role="row" aria-rowindex={row.index}>'), "a grid's node holds rows");
  // A member of one of those rows says no place in a set — the row says its own — where any other member of a
  // list still says where its row stands in the whole of it.
  assert.ok(input.includes("{row.items.map((item) => option(item, 0, false))}"), "a member of a grid's row is not placed in a set");
  assert.ok(input.includes("aria-posinset={placed && m.list ? m.list.row + 1 : undefined}") && input.includes("aria-setsize={placed && m.list ? m.list.count : undefined}"), "the others are");
});

test("a layer gives the focus back to what had it when it closes, in development too", () => {
  // React runs an effect twice on its mount in development (StrictMode): the second run found the node holding
  // the focus the first one gave it, took it for a pointer already inside, and left — registering nothing for
  // the close. Read in the browser: after Escape the focus fell to the body and never came back to the trigger.
  for (const line of [
    "const hadFocus = React.useRef<HTMLElement | null>(null);",
    "const mine = React.useRef(false);",
    'if (node.contains(document.activeElement) && !mine.current) return;',
    "hadFocus.current = document.activeElement as HTMLElement | null;",
    "node.focus({ preventScroll: true });\n        mine.current = true;",
    "const before = hadFocus.current;",
    // What had the focus has let it: the body has it, nothing has, or the browser still names the node that is
    // gone from the page (a guard: in the browser this was read in, the body had it by then).
    "const letGo = active === null || active === document.body || !active.isConnected;",
    "if (gone && before?.isConnected && letGo) before.focus({ preventScroll: true });",
  ]) {
    assert.ok(input.includes(line), `input.tsx no longer says "${line}"`);
  }
});

test("the page the user is on is marked in a pager and at the end of a trail", () => {
  assert.ok(pager.includes("current={piece.page === page}"), "the pager's page of the user is marked");
  assert.ok(button.includes("  current,\n") && button.includes("useSpatialControl({ id: controlId, label, disabled, pending, sound, current, onPress })"), "the button hands it to the mirror");
  assert.ok(button.includes("  current?: boolean;"), "the button takes it");
  assert.ok(breadcrumb.includes("useSpatialControl({ id, label, disabled: true, current: true })"), "the trail's page is marked, and nothing activates it");
});
