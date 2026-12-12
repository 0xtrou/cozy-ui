# SOW 21: `SpatialIcon` takes a height (a box that is not square)

_Plan: ./plan.md · Stream B (./stream-B.md) · Depends on: batch-1 SOW 01 · Parallel-safe: yes (own files; it OWNS `icon.tsx` and `icon-source.ts` after SOW 01)_
_Status: todo · FINAL: its code was written and run by the architect (observed outputs below)_

## Goal
The day clock's sky is the kit's own `<svg viewBox="0 0 200 120">` (the first svg `DayClock` renders), 5 by 3. `SpatialIcon` draws only squares; with a `height` the sky, a map or a banner art is drawn by the browser from the 2D component itself, retracing nothing.

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `src/spatial/icon-source.ts`, `src/spatial/icon.tsx` | the patches |
| modify | `tests/spatial-icon-vars.test.mjs`, `tests/spatial-icon.test.mjs` | the patches (they pin source lines) |
| create | `tests/spatial-icon-box.test.mjs` | below |

## Steps
```diff
diff --git a/src/spatial/icon-source.ts b/src/spatial/icon-source.ts
index a469419..58ad344 100644
--- a/src/spatial/icon-source.ts
+++ b/src/spatial/icon-source.ts
@@ -11,11 +11,11 @@ export function svgIn(markup: string): string | null {
 }
 
 /**
- * The document the browser rasterises for an icon: its <svg> `px` square, its currentColor drawn in `color`.
+ * The document the browser rasterises for an icon: its <svg> `px` wide and `tall` high (square unless given), its currentColor drawn in `color`.
  * The root keeps what the icon draws with (its viewBox, the fill and stroke it hands its shapes) and loses what a
  * stylesheet or a page gave it (its class, its style, what assistive technology reads).
  */
-export function iconSvg(svg: string, px: number, color: string | null): string {
+export function iconSvg(svg: string, px: number, color: string | null, tall: number = px): string {
   const root = svg.slice(0, svg.indexOf(">") + 1);
   const attribute = (name: string) => root.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
   const side = (name: string) => Number(attribute(name)?.replace(/px$/, ""));
@@ -27,7 +27,7 @@ export function iconSvg(svg: string, px: number, color: string | null): string {
     .replace(/\s(?:class|style|aria-[\w-]+|data-[\w-]+|width|height|viewBox)="[^"]*"/g, "")
     // The namespace is written once below, whole: the icon may carry it already, as React writes it.
     .replace(/\sxmlns="[^"]*"/, "");
-  return `${kept} xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${viewBox}"${color ? ` color="${color}"` : ""}>${svg.slice(root.length)}`;
+  return `${kept} xmlns="http://www.w3.org/2000/svg" width="${px}" height="${tall}" viewBox="${viewBox}"${color ? ` color="${color}"` : ""}>${svg.slice(root.length)}`;
 }
 
 /**
```
```diff
diff --git a/src/spatial/icon.tsx b/src/spatial/icon.tsx
index 8691670..01820bf 100644
--- a/src/spatial/icon.tsx
+++ b/src/spatial/icon.tsx
@@ -18,6 +18,8 @@ export type SpatialIconProps = {
   icon: React.ReactNode;
   /** Width of the icon's box in design px, the size the 2D <svg> is given. */
   size: number;
+  /** Height of the box in design px when it is not square (a sky of 5 by 3): the <svg> is fitted to it as its own preserveAspectRatio says. `size` by default. */
+  height?: number;
   /** "auto" is the ink of the surface the icon sits on; otherwise the colour its currentColor is drawn in. */
   color?: "auto" | string;
   /** Turn about the centre, in degrees, clockwise as a 2D transform: a chevron points down while a list is open. */
@@ -65,54 +67,56 @@ function rasterise(svg: string): Promise<HTMLImageElement | null> {
 }
 
 /** An icon fitted to a box of `size` design px, centred where `at` says on the nearest surface: the 2D `<svg>` of the kit with its currentColor in the ink of the surface. */
-function SpatialIcon({ icon, size, color = "auto", rotation = 0, at, lift = 0, material, renderOrder }: SpatialIconProps) {
+function SpatialIcon({ icon, size, height, color = "auto", rotation = 0, at, lift = 0, material, renderOrder }: SpatialIconProps) {
   const theme = useCozySpatialTheme(material);
   const { colors, px, scale, read } = theme;
   const frame = useSpatialFrame();
   const surfaceInk = React.useContext(SpatialInkContext);
   const order = React.useContext(SpatialOrderContext);
   const ink = color === "auto" ? (surfaceInk ?? colors.text) : color;
+  const tall = height ?? size;
   const side = size + 2 * ICON_MARGIN;
-  const k = Math.max(0.5, Math.min(SPATIAL_FINE_PX_PER_METER * SPATIAL_METERS_PER_PX * scale, SPATIAL_TEXTURE_MAX_PX / side));
+  const sideTall = tall + 2 * ICON_MARGIN;
+  const k = Math.max(0.5, Math.min(SPATIAL_FINE_PX_PER_METER * SPATIAL_METERS_PER_PX * scale, SPATIAL_TEXTURE_MAX_PX / Math.max(side, sideTall)));
 
   // The icon rasterised at the density of its texture: its <svg> is `size` design px, `size * k` canvas px wide.
-  const [state, setState] = React.useState<{ icon: React.ReactNode; size: number; k: number; ink: string; image: HTMLImageElement | null } | null>(null);
+  const [state, setState] = React.useState<{ icon: React.ReactNode; size: number; tall: number; k: number; ink: string; image: HTMLImageElement | null } | null>(null);
   React.useEffect(() => {
     let live = true;
     iconMarkup(icon)
-      .then((markup) => rasterise(iconSvg(resolveSvgVars(markup, read), Math.max(1, Math.round(size * k)), ink)))
+      .then((markup) => rasterise(iconSvg(resolveSvgVars(markup, read), Math.max(1, Math.round(size * k)), ink, Math.max(1, Math.round(tall * k)))))
       .then(
         (image) => {
-          if (live) setState({ icon, size, k, ink, image });
+          if (live) setState({ icon, size, tall, k, ink, image });
         },
         (problem: unknown) => {
           // An icon that is no <svg> is named in the console and draws nothing, as one that cannot be drawn does.
           console.error(problem);
-          if (live) setState({ icon, size, k, ink, image: null });
+          if (live) setState({ icon, size, tall, k, ink, image: null });
         },
       );
     return () => {
       live = false;
     };
-  }, [icon, size, k, ink, read]);
-  const image = state && state.icon === icon && state.size === size && state.k === k && state.ink === ink ? state.image : null;
+  }, [icon, size, tall, k, ink, read]);
+  const image = state && state.icon === icon && state.size === size && state.tall === tall && state.k === k && state.ink === ink ? state.image : null;
 
   const texture = React.useMemo(() => {
     if (!image) return null;
-    const made = createCanvas(side * k, side * k);
+    const made = createCanvas(side * k, sideTall * k);
     if (!made) return null;
     // The icon's box in the middle of the canvas; the margin round it keeps in a stroke that overhangs the box.
-    made.ctx.drawImage(image, ((side - size) / 2) * k, ((side - size) / 2) * k, size * k, size * k);
+    made.ctx.drawImage(image, ICON_MARGIN * k, ICON_MARGIN * k, size * k, tall * k);
     return makeCanvasTexture(made.canvas);
-  }, [image, side, size, k]);
+  }, [image, side, sideTall, size, tall, k]);
   React.useEffect(() => () => texture?.dispose(), [texture]);
 
   if (!frame || !texture) return null;
   const centre = at ?? { x: frame.width / 2, y: frame.height / 2 };
-  const position = frame.place({ x: centre.x - side / 2, y: centre.y - side / 2, width: side, height: side }, lift);
+  const position = frame.place({ x: centre.x - side / 2, y: centre.y - sideTall / 2, width: side, height: sideTall }, lift);
   return (
     <mesh position={position} rotation={[0, 0, (-rotation * Math.PI) / 180]} renderOrder={renderOrder ?? order + 2}>
-      <planeGeometry args={[side * px(1), side * px(1)]} />
+      <planeGeometry args={[side * px(1), sideTall * px(1)]} />
       <SpatialUnlitMaterial map={texture} depthWrite={false} />
     </mesh>
   );
```
```diff
diff --git a/tests/spatial-icon-vars.test.mjs b/tests/spatial-icon-vars.test.mjs
index abf544a..6f01d94 100644
--- a/tests/spatial-icon-vars.test.mjs
+++ b/tests/spatial-icon-vars.test.mjs
@@ -33,6 +33,6 @@ test("negative: a resolver that answers nothing changes nothing", () => {
 });
 
 test("SpatialIcon resolves the document with the theme's reader before it is rasterised", () => {
-  assert.ok(icon.includes("iconSvg(resolveSvgVars(markup, read), Math.max(1, Math.round(size * k)), ink)"), "the rasteriser is handed the resolved markup");
-  assert.ok(icon.includes("}, [icon, size, k, ink, read]);"), "a change of theme rasterises the icon again");
+  assert.ok(icon.includes("iconSvg(resolveSvgVars(markup, read), Math.max(1, Math.round(size * k)), ink, Math.max(1, Math.round(tall * k)))"), "the rasteriser is handed the resolved markup");
+  assert.ok(icon.includes("}, [icon, size, tall, k, ink, read]);"), "a change of theme rasterises the icon again");
 });
```
```diff
diff --git a/tests/spatial-icon.test.mjs b/tests/spatial-icon.test.mjs
index 963ade3..a161a0a 100644
--- a/tests/spatial-icon.test.mjs
+++ b/tests/spatial-icon.test.mjs
@@ -54,11 +54,11 @@ test("the raster is the browser's own, asked for once for an icon, a size and an
   assert.ok(source.includes("const rasterised = new Map<string, Promise<HTMLImageElement | null>>();"));
   assert.ok(source.includes("image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;"));
   // The texture is the raster in the icon's box, at the density of the face; no path of it is traced by the kit.
-  assert.ok(source.includes("made.ctx.drawImage(image, ((side - size) / 2) * k, ((side - size) / 2) * k, size * k, size * k);"));
+  assert.ok(source.includes("made.ctx.drawImage(image, ICON_MARGIN * k, ICON_MARGIN * k, size * k, tall * k);"));
   assert.ok(!/Path2D|ctx\.stroke\(|ctx\.fill\(/.test(source), "no icon is retraced on the canvas");
   // Nothing is drawn until the raster is in, and only for the icon, the size and the ink that are current.
   assert.ok(source.includes("if (!frame || !texture) return null;"));
-  assert.ok(source.includes("state.icon === icon && state.size === size && state.k === k && state.ink === ink ? state.image : null"));
+  assert.ok(source.includes("state.icon === icon && state.size === size && state.tall === tall && state.k === k && state.ink === ink ? state.image : null"));
   // Where there is no page to rasterise on, nothing is drawn and nothing is thrown.
   assert.ok(source.includes('typeof document === "undefined"'));
 });
```
`tests/spatial-icon-box.test.mjs`
```js
// An icon's box need not be square: a sky of 5 by 3 is drawn into 5 by 3 (icon-source.ts: iconSvg's `tall`,
// icon.tsx: the `height` prop). Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-icon-box.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { iconSvg } from "../src/spatial/icon-source.ts";

const icon = readFileSync(new URL("../src/spatial/icon.tsx", import.meta.url), "utf8");
const SKY = '<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" class="x"><rect width="200" height="120"/></svg>';

test("the document is as wide and as high as the box, in its own viewBox and its own fitting", () => {
  const root = (svg) => svg.slice(0, svg.indexOf(">") + 1);
  assert.match(root(iconSvg(SKY, 300, null, 180)), /\swidth="300"\sheight="180"\sviewBox="0 0 200 120"/);
  assert.match(root(iconSvg(SKY, 300, null, 180)), /preserveAspectRatio="xMidYMid slice"/, "the svg's own fitting is kept");
  assert.match(root(iconSvg(SKY, 64, "#000")), /\swidth="64"\sheight="64"/, "square when no height is given, as before");
});

test("SpatialIcon takes a height and draws into a box that high", () => {
  assert.ok(icon.includes("height?: number;") && icon.includes("const tall = height ?? size;"));
  assert.ok(icon.includes("createCanvas(side * k, sideTall * k)") && icon.includes("<planeGeometry args={[side * px(1), sideTall * px(1)]} />"));
});

test("negative: a box drawn square would be 300 by 300", () => {
  assert.doesNotMatch(iconSvg(SKY, 300, null, 180).slice(0, 200), /height="300"/);
});
```

Note: the patches are against the files as batch-1 SOW 01 leaves them (they include `resolveSvgVars`); the context lines of `spatial-icon-vars.test.mjs` are SOW 01's.

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-icon.test.mjs tests/spatial-icon-vars.test.mjs tests/spatial-icon-box.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 10`, `# pass 10`, `# fail 0` (observed). `npx tsc -b` prints nothing.
- [ ] Negative: in `iconSvg` change `height="${tall}"` to `height="${px}"`: `spatial-icon-box` prints `not ok 1` (specified, not run). Put it back.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
