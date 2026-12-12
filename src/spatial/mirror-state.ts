// What a node of the DOM mirror says for what it is — aria-checked, -selected, -pressed, -expanded, -haspopup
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
};

/** The state attributes of one mirror node; the ones it does not wear are left out. */
export type MirrorMarks = {
  "aria-checked"?: "true" | "false";
  "aria-selected"?: "true" | "false";
  "aria-pressed"?: "true" | "false";
  "aria-expanded"?: "true" | "false";
  "aria-haspopup"?: SpatialHaspopup;
  "aria-current"?: "page";
};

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
 */
export function mirrorMarks(item: MirrorMarked): MirrorMarks {
  const on = item.checked ? "true" : "false";
  return {
    ...(CHECKED.has(item.kind) ? { "aria-checked": on } : {}),
    ...(SELECTED.has(item.kind) ? { "aria-selected": on } : {}),
    ...(item.kind === "toggle" ? { "aria-pressed": on } : {}),
    ...(item.expanded !== undefined && (item.kind === "combobox" || item.expanded) ? { "aria-expanded": item.expanded ? "true" : "false" } : {}),
    ...(item.haspopup ? { "aria-haspopup": item.haspopup } : {}),
    ...(item.current ? { "aria-current": "page" } : {}),
  };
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

/** One row of a grid's set on the mirror: the members of a row of a list, or one member that is in no row. `index` is the row's place in the list, from 1 (aria-rowindex); nothing for a row of the set's own. */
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
    const key = row ? `${row.list} ${row.row}` : null;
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
