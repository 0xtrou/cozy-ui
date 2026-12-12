var e=`// What a node of the DOM mirror says for what it is — aria-checked, -selected, -pressed, -expanded, -haspopup
// and -current — as the element of the 2D component says it, and the order the nodes are read in. Read from what
// Radix renders in the kit (react-select 2.4.2, react-menu 2.2.2, react-popover 1.3.2) and from the kit's own
// pagination and breadcrumb, and kept here, apart from the mirror that draws it, so that it is run by
// tests/spatial-mirror.test.mjs.
import type { SpatialHaspopup } from "./input";
import type { SpatialListRow } from "./list-context";

/** What a control is, as far as the state it wears goes. */
export type MirrorMarked = {
  kind: string;
  /** On for a choice control, for a marked checkbox or radio row of a menu, for a chosen option or tab. */
  checked?: boolean;
  /** Whether what the control opens is open now: its board, a sub-menu, the thing an accordion trigger opens. */
  expanded?: boolean;
  /** What the control opens, where its kind does not already say it. */
  haspopup?: SpatialHaspopup;
  /** The page the user is on. */
  current?: boolean;
  /** The DOM id of the layer the control opens, while it is open (mirrorLayerDom): what Radix's trigger names in aria-controls. */
  controls?: string;
  /** The DOM ids of the nodes that describe the control, while a tooltip of it is open: aria-describedby. */
  describedby?: string;
};

/** The state attributes of one mirror node; the ones it does not wear are left out. */
export type MirrorMarks = {
  "aria-checked"?: "true" | "false";
  "aria-selected"?: "true" | "false";
  "aria-pressed"?: "true" | "false";
  "aria-expanded"?: "true" | "false";
  "aria-haspopup"?: SpatialHaspopup;
  "aria-current"?: "page";
  "aria-controls"?: string;
  "aria-describedby"?: string;
};

/** The DOM id of a layer's mirror node: what a trigger names in aria-controls (Radix writes it on the trigger while the content is open). */
export const mirrorLayerDom = (layer: string): string => \`mirror-layer-\${layer}\`;

/** The id of a sub-menu's board: its trigger row's id with this suffix, so that the two are never one mirror node. */
export const SUB_BOARD_SUFFIX = "-board";

/** The trigger row of a sub-menu's board (its id without the suffix), or null when the layer is no sub-menu's board. */
export function subTriggerOf(layer: string): string | null {
  return layer.startsWith("spatial-menu-sub-") && layer.endsWith(SUB_BOARD_SUFFIX) ? layer.slice(0, -SUB_BOARD_SUFFIX.length) : null;
}

/** What a key does on a trigger or in a menu, as the installed Radix does it. */
export type MirrorKeyAction = "open-first" | "open-last" | "open-sub-first" | "close-sub" | null;

/**
 * The action of a key on a node of the mirror, from its role, what it opens and whether that is open.
 * - A menu's trigger (DropdownMenuTrigger, react-dropdown-menu 2.2.2): Enter and Space toggle it, ArrowDown opens it
 *   (the focus goes to the first row). It has no ArrowUp.
 * - A select's trigger (SelectTrigger, react-select 2.4.2, OPEN_KEYS): Enter, Space, ArrowDown open it on its first
 *   option; ArrowUp opens it on the last.
  * - A sub-menu's row (SubTrigger, react-menu 2.2.2, SUB_OPEN_KEYS): ArrowRight, Enter and Space open the sub-menu on its first row.
 * - A sub-menu's board (SUB_CLOSE_KEYS): ArrowLeft closes it, and the focus goes back to its trigger row.
 * Enter and Space on a closed trigger are the button's own click, which opens it; the action only says where the focus goes.
 */
export function menuKeyAction(key: string, role: string, haspopup: SpatialHaspopup | undefined, open: boolean): MirrorKeyAction {
  if (role === "menu") return key === "ArrowLeft" ? "close-sub" : null;
  if (open) return null;
  if (role === "combobox") {
    if (key === "ArrowUp") return "open-last";
    return key === "ArrowDown" || key === "Enter" || key === " " ? "open-first" : null;
  }
  if (haspopup !== "menu") return null;
  // SUB_OPEN_KEYS: the selection keys and ArrowRight open a sub-menu's row (Enter and Space are its click).
  if (role === "menuitem") return key === "ArrowRight" || key === "Enter" || key === " " ? "open-sub-first" : null;
  return key === "ArrowDown" || key === "Enter" || key === " " ? "open-first" : null;
}

/** Marked with aria-checked: the choice controls, and a checkbox or radio row of a menu (menuitemcheckbox, menuitemradio). */
const CHECKED = new Set(["checkbox", "switch", "radio", "menuitemcheckbox", "menuitemradio"]);

/** Marked with aria-selected: a tab, and an option of a listbox. */
const SELECTED = new Set(["tab", "option"]);

/**
 * The state attributes of a mirror node, as the 2D element wears them.
 *
 * A select's trigger is a combobox and says whether its listbox is open both ways (aria-expanded="false" while
 * closed, as Radix's does); it writes no aria-haspopup, for a combobox opens a listbox by its name, and Radix
 * Select writes none. The trigger of a menu says aria-haspopup="menu", the row that opens a sub-menu the same,
 * the trigger of a popover aria-haspopup="dialog"; they, an accordion trigger and a disclosure say
 * aria-expanded while what they open is open. An option says aria-selected while it is the chosen one — Radix
 * writes it on the chosen option only while that one is highlighted, which tells a screen reader nothing about
 * the options it is not on. The page of a pager and of a breadcrumb trail says aria-current="page".
 *
 * A trigger that opens a layer of its own (haspopup) says aria-expanded both ways: Radix's Popover, Menu and Select
 * triggers write \`aria-expanded={open}\`, false while shut. Radix writes aria-controls on them only while open
 * (\`controls\`, the id of the layer, mirrorLayerDom).
 */
export function mirrorMarks(item: MirrorMarked): MirrorMarks {
  const on = item.checked ? "true" : "false";
  return {
    ...(CHECKED.has(item.kind) ? { "aria-checked": on } : {}),
    ...(SELECTED.has(item.kind) ? { "aria-selected": on } : {}),
    ...(item.kind === "toggle" ? { "aria-pressed": on } : {}),
    ...(item.expanded !== undefined && (item.kind === "combobox" || item.haspopup || item.expanded) ? { "aria-expanded": item.expanded ? "true" : "false" } : {}),
    ...(item.haspopup ? { "aria-haspopup": item.haspopup } : {}),
    ...(item.current ? { "aria-current": "page" } : {}),
    ...(item.controls ? { "aria-controls": item.controls } : {}),
    ...(item.describedby ? { "aria-describedby": item.describedby } : {}),
  };
}

/**
 * The place of a row in the set it is read in. \`weights\` says how many members of the set each row of the list holds:
 * 1 for an option or a menu item, the number of items for a radio group (its items are read one by one), 0 for a
 * label or a separator, which no screen reader counts (aria-posinset, aria-setsize). The place is the members
 * before \`index\`, the set's size all of them.
 */
export function setPlace(weights: readonly number[], index: number): { row: number; count: number } {
  let row = 0;
  let count = 0;
  weights.forEach((weight, at) => {
    if (at < index) row += weight;
    count += weight;
  });
  return { row, count };
}

/** The set a list row is read in: the set the list gives it, or the list's own rows (SpatialListRow.set). */
export function listSetOf(list: { row: number; count: number; set?: { row: number; count: number } }): { row: number; count: number } {
  return list.set ?? { row: list.row, count: list.count };
}

/** What the mirror needs to know of an item to place it: what it is, the layer it sits in, the row of a list it is. */
export type MirrorOrdered = { kind: string; layer?: string; list?: SpatialListRow };

/** The row of a list a mirror item is in, when it is in one. */
export const rowOf = (item: MirrorOrdered): SpatialListRow | undefined => ("list" in item ? item.list : undefined);

/**
 * The items in the order the page reads them: as they registered, except for the rows of a list that mounts only
 * some of them, which come and go and are read in the order of the list.
 */
export function inReadingOrder<I extends MirrorOrdered>(items: readonly I[]): I[] {
  return items
    .map((item, at) => ({ item, at, row: rowOf(item) }))
    .sort((a, b) => (a.row && b.row && a.row.list === b.row.list ? a.row.row - b.row.row : a.at - b.at))
    .map(({ item }) => item);
}

/**
 * What stands directly inside a layer — or on the page, when no layer is named: the controls, the sets and the
 * layers that name it, in reading order, and the layers among them last. The 2D content stands in a portal at the
 * end of the page, after the trigger that opens it; here a board can be registered before its own trigger (the
 * select's board is a child of the select, and its trigger is the select itself), so it would be read, and
 * reached by Tab, first.
 */
export function insideLayer<I extends MirrorOrdered>(items: readonly I[], layer?: string): I[] {
  const own = items.filter((item) => item.layer === layer);
  return [...inReadingOrder(own.filter((item) => item.kind !== "layer")), ...inReadingOrder(own.filter((item) => item.kind === "layer"))];
}

/** One row of a grid's set on the mirror: the members of a row of a list, or one member that is in no row. \`index\` is the row's place in the list, from 1 (aria-rowindex); nothing for a row of the set's own. */
export type MirrorRow<I> = { index: number | undefined; items: I[] };

/**
 * The members of a grid's set, in the rows a grid is read in: the members of one row of a list go together (a
 * week of days, a row of a table with its checkbox), and a member that is in no row — a head's sort button, the
 * select-all above the rows — is a row of its own. A list that mounts only the rows it shows says each row's
 * place in the whole of it.
 */
export function gridRows<I extends MirrorOrdered>(items: readonly I[]): MirrorRow<I>[] {
  const rows: (MirrorRow<I> & { key: string | null })[] = [];
  for (const item of items) {
    const row = rowOf(item);
    const key = row ? \`\${row.list} \${row.row}\` : null;
    const last = rows[rows.length - 1];
    if (key === null || !last || last.key !== key) rows.push({ key, index: row ? row.row + 1 : undefined, items: [item] });
    else last.items.push(item);
  }
  return rows;
}

/** What a note of the mirror is: the statement of a component that is no control, in the role its 2D element has. */
export type MirrorNoteRole = "status" | "timer" | "img" | "listitem" | "text";

/** What the mirror draws for a note: the role (none for plain text), the name it carries and the text it reads. */
export type MirrorNoteView = { role: Exclude<MirrorNoteRole, "text"> | undefined; ariaLabel: string | undefined; text: string };

/**
 * A note as one DOM node: a picture (role img) is its name alone, as the 2D element is; a status and a timer read
 * their text (the name when there is none); a list item and plain text read their text.
 */
export function noteView(note: { role: MirrorNoteRole; label: string; text?: string }): MirrorNoteView {
  if (note.role === "img") return { role: "img", ariaLabel: note.label, text: "" };
  return { role: note.role === "text" ? undefined : note.role, ariaLabel: note.role === "timer" ? note.label : undefined, text: note.text ?? note.label };
}

/**
 * What a group holds, in reading order: its controls, its notes and the groups that name it as theirs, in the layer
 * the group is in. A group inside a group is how a list holds its items (role list, then listitem) and how a timer
 * holds its button.
 */
export function membersOf<I extends MirrorOrdered & { group?: string }>(items: readonly I[], group: string, layer?: string): I[] {
  return inReadingOrder(items.filter((item) => item.group === group && item.layer === layer));
}
`;export{e as default};