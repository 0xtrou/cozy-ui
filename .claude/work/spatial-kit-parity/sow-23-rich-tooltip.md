# SOW 23: `SpatialTooltip` takes rows and a max-width (the rich tag)

_Plan: ./plan.md · Stream B (./stream-B.md) · Depends on: none · Parallel-safe: yes (it OWNS `spatial-tooltip.tsx` and `tooltip-state.ts` for the programme)_
_Status: todo · FINAL: its code was written and run by the architect (observed outputs below)_

## Goal
A tag with a head, details and a meta line (`.cz-buffs__tipbody`, the shop's and quest log's cards later) laid out in design px; `content` may be a string (as before) or rows of parts with their own type, gap and strength.

## Files
modify `src/spatial/tooltip-state.ts` (`layoutTip`, types), `src/spatial/components/spatial-tooltip.tsx`, `tests/spatial-tooltip.test.mjs` (patches).

## Steps
```diff
diff --git a/src/spatial/tooltip-state.ts b/src/spatial/tooltip-state.ts
index 295c504..c3d8743 100644
--- a/src/spatial/tooltip-state.ts
+++ b/src/spatial/tooltip-state.ts
@@ -47,3 +47,36 @@ export function reduceTooltip(state: TooltipState, event: TooltipEvent, delayMs:
       return TOOLTIP_CLOSED;
   }
 }
+
+/** A piece of a line of a tag with several lines: its text, the type it is set in (a rule's own: size, weight, line) and how strong it is drawn (opacity 0.85 on a meta line). */
+export type TipPart = { text: string; style: { size: number; weight: number; lineHeight: number }; dim?: number };
+/** A line of a tag: parts side by side with `gap` between them (the head: name, count, tag), or one text that may wrap. */
+export type TipRow = { parts: TipPart[]; gap?: number };
+export type TipMeasure = (text: string, style: TipPart["style"], maxWidth?: number) => { width: number; height: number };
+export type TipPlaced = { text: string; style: TipPart["style"]; dim: number; x: number; y: number; width: number; height: number };
+
+/**
+ * The lines of a rich tag laid out in design px from the top-left of its content: each row's parts in a line with
+ * their gap, a row of one part wrapped at `room`, the rows `rowGap` apart. The tag is as wide as its widest row (never
+ * wider than `room`) and as tall as the rows stacked. `measure` is the component's own text measure, so the same
+ * numbers are tested without a canvas.
+ */
+export function layoutTip(rows: TipRow[], measure: TipMeasure, room: number, rowGap: number): { width: number; height: number; placed: TipPlaced[] } {
+  let y = 0;
+  let wide = 0;
+  const placed: TipPlaced[] = [];
+  rows.forEach((row, at) => {
+    let x = 0;
+    let tall = 0;
+    const single = row.parts.length === 1;
+    for (const part of row.parts) {
+      const block = measure(part.text, part.style, single ? room : undefined);
+      placed.push({ text: part.text, style: part.style, dim: part.dim ?? 1, x, y, width: block.width, height: block.height });
+      x += block.width + (row.gap ?? 0);
+      tall = Math.max(tall, block.height);
+    }
+    wide = Math.max(wide, x - (row.gap ?? 0));
+    y += tall + (at < rows.length - 1 ? rowGap : 0);
+  });
+  return { width: Math.min(wide, room), height: y, placed };
+}
```
```diff
diff --git a/src/spatial/components/spatial-tooltip.tsx b/src/spatial/components/spatial-tooltip.tsx
index f92d2f2..2f48847 100644
--- a/src/spatial/components/spatial-tooltip.tsx
+++ b/src/spatial/components/spatial-tooltip.tsx
@@ -13,7 +13,8 @@ import { LAYER_RULE } from "../layer-rule";
 import type { SpatialLayerSide } from "../layer-layout";
 import { spatialBorderPx } from "../surface";
 import { useCozySpatialTheme } from "../theme";
-import { reduceTooltip, TOOLTIP } from "../tooltip-state";
+import { layoutTip, reduceTooltip, TOOLTIP, type TipRow } from "../tooltip-state";
+import { SpatialDimContext } from "../materials";
 import { useOpenState } from "../use-open";
 import { SpatialText, useSpatialMeasure } from "../text";
 
@@ -23,8 +24,14 @@ export type SpatialTooltipProps = {
    * useSpatialControl, which tells the tooltip what it is doing. It stands where it would without the tooltip.
    */
   children: React.ReactElement;
-  /** What the tooltip says. Assistive technology reads it as the control's tooltip. */
-  content: string;
+  /**
+   * What the tooltip says. Assistive technology reads it as the control's tooltip. A string is one wrapped line in
+   * the kit's tooltip type; rows are lines of a rule's own (a name, a description, a meta line), laid out by
+   * layoutTip, as a tag with a head and details has them (.cz-buffs__tipbody).
+   */
+  content: string | TipRow[];
+  /** The widest the tag may be: .cz-tooltip's 260px, or what a rule gives its own (.cz-buffs__tip: 280px). */
+  maxWidth?: number;
   /** The side of the control the tag stands on. The 2D default: "top". */
   side?: SpatialLayerSide;
   open?: boolean;
@@ -48,7 +55,7 @@ function useOnChange<T>(value: T, effect: (value: T) => void) {
   }, [value]);
 }
 
-function SpatialTooltip({ children, content, side = "top", open: controlledOpen, defaultOpen = false, onOpenChange, delay = TOOLTIP.delay, material }: SpatialTooltipProps) {
+function SpatialTooltip({ children, content, maxWidth = TOOLTIP.maxWidth, side = "top", open: controlledOpen, defaultOpen = false, onOpenChange, delay = TOOLTIP.delay, material }: SpatialTooltipProps) {
   // What the control is doing, told through the context it is given below.
   const trigger = useSpatialTrigger();
   const { tokens, colors } = useCozySpatialTheme(material);
@@ -82,12 +89,15 @@ function SpatialTooltip({ children, content, side = "top", open: controlledOpen,
   const { padding } = LAYER_RULE.tooltip;
   const border = spatialBorderPx("tag", colors.isGlass, tokens);
   const round = 2 * border + padding.left + padding.right;
-  const room = TOOLTIP.maxWidth - round;
-  const line = measure(content, "tooltip");
+  const room = maxWidth - round;
+  const rows = typeof content === "string" ? null : content;
+  const label = typeof content === "string" ? content : content.map((row) => row.parts.map((part) => part.text).join(" ")).join(". ");
+  const rich = React.useMemo(() => (rows ? layoutTip(rows, measure, room, 3) : null), [rows, measure, room]);
+  const line = typeof content === "string" ? measure(content, "tooltip") : { width: 0, height: 0 };
   const fits = line.width <= room;
   // One that does not wraps inside the full width of the tag.
-  const text = fits ? line : measure(content, "tooltip", room);
-  const width = fits ? line.width + round : TOOLTIP.maxWidth;
+  const text = typeof content === "string" ? (fits ? line : measure(content, "tooltip", room)) : { width: rich?.width ?? 0, height: rich?.height ?? 0 };
+  const width = rich ? rich.width + round : fits ? line.width + round : maxWidth;
 
   return (
     <>
@@ -102,13 +112,23 @@ function SpatialTooltip({ children, content, side = "top", open: controlledOpen,
         side={side}
         open={open}
         onOpenChange={(next) => setWanted({ open: next })}
-        label={content}
+        label={label}
         material={material}
       >
-        {/* .cz-tooltip: size-sm on a line 1.4 times its size, in --cz-tooltip-text (the ink of the tag). */}
-        <SpatialText variant="tooltip" box={{ x: 0, y: 0, width: width - round, height: text.height }} maxWidth={width - round}>
-          {content}
-        </SpatialText>
+        {typeof content === "string" ? (
+          // .cz-tooltip: size-sm on a line 1.4 times its size, in --cz-tooltip-text (the ink of the tag).
+          <SpatialText variant="tooltip" box={{ x: 0, y: 0, width: width - round, height: text.height }} maxWidth={width - round}>
+            {content}
+          </SpatialText>
+        ) : (
+          rich?.placed.map((part, i) => (
+            <SpatialDimContext.Provider key={i} value={part.dim}>
+              <SpatialText variant={part.style} box={{ x: part.x, y: part.y, width: part.width, height: part.height }} maxWidth={part.width}>
+                {part.text}
+              </SpatialText>
+            </SpatialDimContext.Provider>
+          ))
+        )}
       </SpatialLayer>
     </>
   );
```
```diff
diff --git a/tests/spatial-tooltip.test.mjs b/tests/spatial-tooltip.test.mjs
index c8cfb66..a5a453a 100644
--- a/tests/spatial-tooltip.test.mjs
+++ b/tests/spatial-tooltip.test.mjs
@@ -106,10 +106,10 @@ test("the tag is the floating layer's, stood beside the control, as wide as what
   assert.ok(spatial.includes('<SpatialLayer') && spatial.includes('kind="tooltip"'), "the tag is a SpatialLayer of kind tooltip");
   assert.ok(spatial.includes('size={{ width, height: "auto" }}'), "as tall as what it says");
   assert.ok(spatial.includes("anchor={control}"), "stood beside the control it explains");
-  assert.ok(spatial.includes("label={content}"), "and read by its words");
+  assert.ok(spatial.includes("label={label}"), "and read by its words");
   // .cz-tooltip: as wide as its line, up to 260px; a longer line wraps inside the full width.
-  assert.ok(spatial.includes("const width = fits ? line.width + round : TOOLTIP.maxWidth;"), "as wide as what it says, up to the max-width");
-  assert.ok(spatial.includes("const text = fits ? line : measure(content, \"tooltip\", room);"), "a longer line wraps inside the room");
+  assert.ok(spatial.includes("const width = rich ? rich.width + round : fits ? line.width + round : maxWidth;"), "as wide as what it says, up to the max-width");
+  assert.ok(spatial.includes("(fits ? line : measure(content, \"tooltip\", room))"), "a longer line wraps inside the room");
   // The side the 2D one stands on, and the open state in both hands: the app's, or the pointer's and the keyboard's.
   assert.ok(spatial.includes('side = "top"'), "above the control, as Radix's default");
   assert.ok(spatial.includes("const open = controlledOpen ?? wanted.open;"), "controlled when the app says, by the trigger's doing otherwise");
@@ -136,3 +136,38 @@ test("the docs page says what the tag is and what it is still missing", () => {
   assert.ok(entry.includes("The control is not yet given `aria-describedby` on the mirror"), "the gap is written down");
   assert.ok(!input.includes("describedby"), "…and it is still a gap");
 });
+
+import { layoutTip } from "../src/spatial/tooltip-state.ts";
+
+test("a tag with rows lays them out in design px: parts side by side with their gap, a lone part wrapped at the room, rows 3px apart", () => {
+  // A measure with a known answer: 6px a character, a line as high as its style says, a wrap at 20 characters.
+  const measure = (text, style, maxWidth) => {
+    const wide = text.length * 6;
+    const lines = maxWidth ? Math.ceil(wide / maxWidth) : 1;
+    return { width: Math.min(wide, maxWidth ?? wide), height: lines * style.size * style.lineHeight };
+  };
+  const head = { size: 14, weight: 700, lineHeight: 1.35 };
+  const small = { size: 13, weight: 400, lineHeight: 1.35 };
+  const tip = layoutTip(
+    [
+      { parts: [{ text: "Jade tonic", style: head }, { text: "x2", style: head }, { text: "DEBUFF", style: small, dim: 0.85 }], gap: 6 },
+      { parts: [{ text: "Slows the rice by a third for a while", style: small }] },
+      { parts: [{ text: "4m 30s left", style: small, dim: 0.85 }] },
+    ],
+    measure,
+    120,
+    3,
+  );
+  assert.deepEqual(tip.placed.map((p) => [p.text, p.x, Math.round(p.y * 10) / 10]), [["Jade tonic", 0, 0], ["x2", 66, 0], ["DEBUFF", 84, 0], ["Slows the rice by a third for a while", 0, 21.9], ["4m 30s left", 0, 60]]);
+  assert.equal(tip.width, 120, "never wider than the room (the description wrapped at it)");
+  assert.equal(tip.placed[2].dim, 0.85);
+  assert.equal(tip.placed[0].dim, 1);
+  assert.ok(Math.abs(tip.height - (18.9 + 3 + 35.1 + 3 + 17.55)) < 1e-9, `height ${tip.height}`);
+  assert.deepEqual(layoutTip([], measure, 100, 3), { width: 0, height: 0, placed: [] });
+});
+
+test("the tooltip takes rows and a max-width, and a plain string is what it was", () => {
+  assert.ok(spatial.includes("content: string | TipRow[];") && spatial.includes("maxWidth?: number;"));
+  assert.ok(spatial.includes("maxWidth = TOOLTIP.maxWidth"), "the 2D default of 260px stands");
+  assert.ok(spatial.includes("<SpatialDimContext.Provider"), "a dimmed part is drawn at its own strength");
+});
```

Known traps: a part with `dim` is drawn at that share of its strength through `SpatialDimContext` (opacity has no other 3D form); a row of one part wraps at the room, a row of several does not; the layer's `label` for a screen reader is the rows' texts joined.

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-tooltip.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 8`, `# pass 8`, `# fail 0` (observed). `npx tsc -b` prints nothing.
- [ ] Negative: change `x += block.width + (row.gap ?? 0);` to `x += block.width;` in `layoutTip`: `not ok 7 - a tag with rows lays them out in design px ...`, `# pass 7`, `# fail 1` (observed). Put it back.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
