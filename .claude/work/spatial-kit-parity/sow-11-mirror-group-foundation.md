# SOW 11: the DOM mirror's groups hold any kind of member (notes, lists, timers, groups in groups)

_Plan: ./plan.md · Stream A (./stream-A.md) · Depends on: none (the batch-1 SOWs do not touch `input.tsx` or `mirror-state.ts`) · Parallel-safe: yes with every SOW of the other streams; it OWNS `src/spatial/input.tsx` and `mirror-state.ts` for the whole programme_
_Status: todo · FINAL: its code was written and run by the architect (observed outputs below)_

## Goal
The 2D elements have roles the mirror cannot say: a `role="group"` of statuses (the wallet), a `list` of `listitem`s each holding a button or a picture (the buff bar), a `timer` holding a button. The mirror's group node holds press controls only. This SOW lets a group hold notes (a status, a timer, a picture, a list item, plain text) and groups, so every twin of the programme says its 2D role, name and state through `useSpatialGroup` and the new `useSpatialNote`. It serves "the mirror carries the 2D role, name and state" and Decision 5 of the conviction (every 2D `role="group"` is carried before PR A). No other SOW edits `input.tsx` or `mirror-state.ts`.

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `src/spatial/mirror-state.ts` | append `MirrorNoteRole`, `MirrorNoteView`, `noteView`, `membersOf` (patch) |
| modify | `src/spatial/input.tsx` | the patch below |
| modify | `tests/spatial-mirror.test.mjs` | one line: the import it pins |
| create | `tests/spatial-mirror-roles.test.mjs` | below, verbatim |

## API (exact)
```ts
export type SpatialGroupRole = "radiogroup" | "group" | "tablist" | "listbox" | "grid" | "list" | "listitem" | "region" | "timer";
export type MirrorNoteRole = "status" | "timer" | "img" | "listitem" | "text";
export function useSpatialGroup(id: string, label: string, role: SpatialGroupRole, disabled?: boolean): { id: string };   // a group made inside another is held by it (SpatialGroupContext)
export function useSpatialNote(id: string, role: MirrorNoteRole, label: string, text?: string): void;   // registers { kind: "note" } in the group of the context, in the layer of the context
// mirror-state.ts
export function noteView(note: { role; label; text? }): { role: string | undefined; ariaLabel: string | undefined; text: string };
export function membersOf<I>(items: readonly I[], group: string, layer?: string): I[];   // what a group holds, in reading order
```
A component gives the controls and notes of a group `<SpatialGroupContext.Provider value={group}>` (already the pattern of radio groups).

## Steps
1. Apply the patch to `src/spatial/mirror-state.ts` and `src/spatial/input.tsx` (the patch lists both files; `git apply` works, or make each edit by hand):
```diff
diff --git a/src/spatial/mirror-state.ts b/src/spatial/mirror-state.ts
index f4ee359..0ae67f5 100644
--- a/src/spatial/mirror-state.ts
+++ b/src/spatial/mirror-state.ts
@@ -107,3 +107,27 @@ export function gridRows<I extends MirrorOrdered>(items: readonly I[]): MirrorRo
   }
   return rows;
 }
+
+/** What a note of the mirror is: the statement of a component that is no control, in the role its 2D element has. */
+export type MirrorNoteRole = "status" | "timer" | "img" | "listitem" | "text";
+
+/** What the mirror draws for a note: the role (none for plain text), the name it carries and the text it reads. */
+export type MirrorNoteView = { role: Exclude<MirrorNoteRole, "text"> | undefined; ariaLabel: string | undefined; text: string };
+
+/**
+ * A note as one DOM node: a picture (role img) is its name alone, as the 2D element is; a status and a timer read
+ * their text (the name when there is none); a list item and plain text read their text.
+ */
+export function noteView(note: { role: MirrorNoteRole; label: string; text?: string }): MirrorNoteView {
+  if (note.role === "img") return { role: "img", ariaLabel: note.label, text: "" };
+  return { role: note.role === "text" ? undefined : note.role, ariaLabel: note.role === "timer" ? note.label : undefined, text: note.text ?? note.label };
+}
+
+/**
+ * What a group holds, in reading order: its controls, its notes and the groups that name it as theirs, in the layer
+ * the group is in. A group inside a group is how a list holds its items (role list, then listitem) and how a timer
+ * holds its button.
+ */
+export function membersOf<I extends MirrorOrdered & { group?: string }>(items: readonly I[], group: string, layer?: string): I[] {
+  return inReadingOrder(items.filter((item) => item.group === group && item.layer === layer));
+}
```
```diff
diff --git a/src/spatial/input.tsx b/src/spatial/input.tsx
index 9716422..bff4fcb 100644
--- a/src/spatial/input.tsx
+++ b/src/spatial/input.tsx
@@ -18,7 +18,7 @@ import {
 import { SpatialListRowContext, type SpatialListRow } from "./list-context";
 import type { SpatialListStep } from "./list-state";
 import { MENU_TYPEAHEAD_RESET_MS, menuNextMatch, menuTypeaheadSearch } from "./menu-state";
-import { gridRows, inReadingOrder, insideLayer, mirrorMarks, rowOf } from "./mirror-state";
+import { gridRows, insideLayer, membersOf, mirrorMarks, noteView, rowOf, type MirrorNoteRole } from "./mirror-state";
 import type { SpatialCaret } from "./text-state";
 
 /** What a floating layer is to a screen reader, as the 2D overlays are: a dialog, a menu, a listbox (select content) or a tooltip. */
@@ -146,6 +146,18 @@ export type SpatialMirrorItem = (
       role: SpatialGroupRole;
       label: string;
       disabled?: boolean;
+      /** The group this one is held by, when it is inside one (a list item in a list, a timer's button in the timer). */
+      group?: string;
+    }
+  | {
+      id: string;
+      /** A statement of a component that is no control (a wallet's amount, a timer, a picture the 2D element draws role="img"), drawn in its 2D role inside the group that names it. */
+      kind: "note";
+      role: MirrorNoteRole;
+      label: string;
+      /** What it reads, when that is not its name. */
+      text?: string;
+      group?: string;
     }
   | {
       /** A floating layer: its node holds the nodes of the controls inside it. */
@@ -233,7 +245,7 @@ export type SpatialFieldHandle = {
 };
 
 /** The sets of options a control can belong to, as the roles the DOM mirror gives them. */
-export type SpatialGroupRole = "radiogroup" | "group" | "tablist" | "listbox" | "grid";
+export type SpatialGroupRole = "radiogroup" | "group" | "tablist" | "listbox" | "grid" | "list" | "listitem" | "region" | "timer";
 
 /**
  * What a pointer does over a control, told to what sits around it: a window that scrolls (SpatialScroller) is
@@ -911,13 +923,32 @@ export function useSpatialGroup(id: string, label: string, role: SpatialGroupRol
   const registerMirror = spatial?.registerMirror;
   const unregisterMirror = spatial?.unregisterMirror;
   const layer = React.useContext(SpatialLayerMirrorContext) ?? undefined;
+  // A group made inside another is held by it (a list item in a list).
+  const parent = React.useContext(SpatialGroupContext)?.id;
   React.useEffect(() => () => unregisterMirror?.(id), [id, unregisterMirror]);
   React.useEffect(() => {
-    registerMirror?.({ id, kind: "group", role, label, disabled, layer });
-  }, [id, role, label, disabled, layer, registerMirror]);
+    registerMirror?.({ id, kind: "group", role, label, disabled, layer, group: parent });
+  }, [id, role, label, disabled, layer, parent, registerMirror]);
   return React.useMemo(() => ({ id }), [id]);
 }
 
+/**
+ * A statement of a component that is no control, as one node of the mirror inside the group it stands in: an amount
+ * (role status), a countdown (timer), a picture (img), the item of a list (listitem). Nothing can focus it. Pass
+ * `text` when what it reads is not its name; the node is gone when the component is.
+ */
+export function useSpatialNote(id: string, role: MirrorNoteRole, label: string, text?: string) {
+  const spatial = useOptionalSpatialContext();
+  const registerMirror = spatial?.registerMirror;
+  const unregisterMirror = spatial?.unregisterMirror;
+  const layer = React.useContext(SpatialLayerMirrorContext) ?? undefined;
+  const group = React.useContext(SpatialGroupContext)?.id;
+  React.useEffect(() => () => unregisterMirror?.(id), [id, unregisterMirror]);
+  React.useEffect(() => {
+    registerMirror?.({ id, kind: "note", role, label, text, group, layer } as SpatialMirrorItem);
+  }, [id, role, label, text, group, layer, registerMirror]);
+}
+
 export type UseSpatialSliderOptions = {
   id: string;
   /** The accessible name of the slider; it shows no text of its own. */
@@ -1031,7 +1062,6 @@ type MirrorPress = Extract<SpatialMirrorItem, { onActivate: () => void }>;
 /** A choice control that is one of a set (useSpatialGroup): the mirror draws it inside the set's node. */
 type MirrorOption = Extract<MirrorPress, { group?: string }>;
 
-const isOptionOf = (item: SpatialMirrorItem, group: string): item is MirrorOption => "group" in item && item.group === group;
 
 /** Whether a focus came from the keyboard (:focus-visible), never from a pointer click. */
 function focusIsKeyboard(event: React.FocusEvent<HTMLElement>): boolean {
@@ -1078,7 +1108,7 @@ function typeaheadMenu(event: React.KeyboardEvent, search: { current: { word: st
 }
 
 /** Whether the arrows of a role step down and up (a menu, a listbox) or along (a tab list). */
-const stepsVertically = (role: SpatialGroupRole | SpatialLayerRole) => role !== "tablist" && role !== "grid" && role !== "group" && role !== "dialog";
+const stepsVertically = (role: SpatialGroupRole | SpatialLayerRole) => !["tablist", "grid", "group", "dialog", "list", "listitem", "region", "timer"].includes(role);
 
 /** The step a key asks for through the rows of a list: down, or along too where `sideways` steps (a tab list, a listbox); Home and End to the first and the last. */
 function listStepOf(key: string, sideways: boolean): SpatialListStep | 0 {
@@ -1366,10 +1396,28 @@ function SpatialA11yMirror({ className }: { className?: string }) {
   /** What stands directly inside a layer: the controls, the sets and the layers that name it, the layers last (mirror-state.ts). */
   const inside = (layer?: string) => insideLayer(mirrors, layer);
 
-  const draw = (layer?: string) =>
+  /** A note: one node that says its text in its role (mirror-state.ts, noteView). */
+  const note = (m: Extract<SpatialMirrorItem, { kind: "note" }>) => {
+    const view = noteView(m);
+    return (
+      <div key={m.id} data-spatial-mirror={m.id} role={view.role} aria-label={view.ariaLabel}>
+        {view.text}
+      </div>
+    );
+  };
+
+  const draw = (layer?: string): React.ReactNode =>
     inside(layer).map((m) => {
+      // What a group holds is drawn inside it (groupNode), never beside it.
+      if ("group" in m && m.group !== undefined) return null;
+      return drawItem(m, layer);
+    });
+
+  const drawItem = (m: SpatialMirrorItem, layer?: string): React.ReactNode => {
+      if (m.kind === "note") return note(m);
       if (m.kind === "group") {
-        const options = inReadingOrder(mirrors.filter((item): item is MirrorOption => isOptionOf(item, m.id) && item.layer === layer));
+        const members = membersOf(mirrors as (SpatialMirrorItem & { group?: string })[], m.id, layer);
+        const options = members.filter((item): item is MirrorOption => "onActivate" in item);
         const open = options.filter((item) => !item.disabled && !item.pending && !m.disabled);
         // A radio group, a tab list and a listbox are one tab stop: the chosen option, or the first that can be chosen.
         const one = m.role === "radiogroup" || m.role === "tablist" || m.role === "listbox";
@@ -1408,7 +1456,7 @@ function SpatialA11yMirror({ className }: { className?: string }) {
                     {row.items.map((item) => option(item, 0, false))}
                   </div>
                 ))
-              : options.map((item) => option(item, one ? (item === stop ? 0 : -1) : 0))}
+              : members.map((item) => (item.kind === "note" ? note(item) : item.kind === "group" ? drawItem(item, layer) : option(item as MirrorOption, one ? (item === stop ? 0 : -1) : 0)))}
           </div>
         );
       }
@@ -1419,8 +1467,6 @@ function SpatialA11yMirror({ className }: { className?: string }) {
           </LayerNode>
         );
       }
-      // An option is drawn inside its group.
-      if ("group" in m && m.group !== undefined) return null;
       if (m.kind === "textbox") return <MirrorField key={m.id} item={m} />;
       if (m.kind === "button") return option(m, 0);
       if ("onActivate" in m) return option(m, 0);
@@ -1535,7 +1581,7 @@ function SpatialA11yMirror({ className }: { className?: string }) {
           )}
         </div>
       );
-    });
+  };
 
   return (
     <div
```
2. Apply to `tests/spatial-mirror.test.mjs` (it pins the import line of `input.tsx`):
```diff
diff --git a/tests/spatial-mirror.test.mjs b/tests/spatial-mirror.test.mjs
index 5c650ab..ffff412 100644
--- a/tests/spatial-mirror.test.mjs
+++ b/tests/spatial-mirror.test.mjs
@@ -104,7 +104,7 @@ test("the 2D kit still says what the mirror is held to", () => {
 
 test("the mirror wears what mirrorMarks says on every node it draws a button for", () => {
   assert.ok(input.includes("{...mirrorMarks(m)}"), "the marks are spread on the node");
-  assert.ok(input.includes('import { gridRows, inReadingOrder, insideLayer, mirrorMarks, rowOf } from "./mirror-state";'));
+  assert.ok(input.includes('import { gridRows, insideLayer, membersOf, mirrorMarks, noteView, rowOf, type MirrorNoteRole } from "./mirror-state";'));
   // Nothing of it is written twice in the mirror: the attributes come from the one place, or not at all.
   for (const attribute of ["aria-checked", "aria-selected", "aria-pressed", "aria-haspopup", "aria-expanded", "aria-current"]) {
     assert.ok(!code(input).includes(`${attribute}=`), `the mirror writes no ${attribute} of its own`);
```
3. Create `tests/spatial-mirror-roles.test.mjs`:
```js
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
  assert.ok(input.includes('["tablist", "grid", "group", "dialog", "list", "listitem", "region", "timer"].includes(role)'), "no arrow stepping in a list or a timer");
});

test("negative: a member of another group is not read as this group's", () => {
  assert.equal(membersOf(items, "list").some((m) => m.id === "x"), false);
});
```

Known traps: (a) A held item (anything with `group` set) is drawn only inside its group: the top level skips it; a group whose parent is missing is therefore not drawn: register the parent first (a parent's effect runs after its children's; the mirror re-renders on registration, so order does not matter). (b) The group node's keyboard code still steps only press members (`options`); notes and groups are drawn in reading order beside them. (c) `list`, `listitem`, `region`, `timer` do not take arrow stepping (`stepsVertically`). (d) The patch does not touch the rows of a `SpatialList` (`list` of `SpatialListRow` is another thing from the `list` role).

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-mirror.test.mjs tests/spatial-mirror-roles.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 22`, `# pass 22`, `# fail 0` (observed).
- [ ] `npx tsc -b` prints nothing. Full suite, check-only collect: `# fail 0` (observed 654 with every batch applied).
- [ ] Negative: in `input.tsx` change `membersOf(mirrors as` to `membersOf([] as`: `not ok 3 - the mirror draws a group's members and no longer draws a held item beside its group`, `# pass 3`, `# fail 1` (observed on the roles file). Put it back.
- [ ] After SOW 12, `node tools/dom.cjs http://localhost:4191/cozy-ui/docs/components/spatial-currency-bar` prints a `<div role=group label="Wallet">` that holds the buttons (observed).

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
