# SOW 12: the wallet bar is a role=group named Wallet on the mirror

_Plan: ./plan.md · Stream A (./stream-A.md) · Depends on: SOW 11, SOW 07 (the component) and SOW 09 (its proofs file) · Parallel-safe: no (it edits files SOW 07, 08 and 09 created; run it in the stream order)_
_Status: todo · FINAL: its code was written and run by the architect (observed outputs below)_

## Goal
`CurrencyBar` is `role="group" aria-label="Wallet"` in 2D. After SOW 11 the twin can say it: the bar registers a group named by `labels.label`, its chips are notes (statuses) or buttons inside it. Closes the gap the page names (batch-1 review, Decision 5).

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `src/spatial/components/spatial-currency-bar.tsx` | the patch (group, `ChipNote`, no direct `registerMirror`) |
| modify | `src/docs/entries/spatial-currency-bar.ts` | the patch (the notes say the group is carried) |
| modify | `tests/spatial-currency-bar.test.mjs` | the patch (two assertions) |
| modify | `scripts/spatial-pointer/proofs-economy.mjs` | add the proof `currency-bar-group` (patch) |

## Steps
Apply the four patches (each is the difference from the file as SOW 05, 07, 08, 09 left it).
```diff
--- a/src/spatial/components/spatial-currency-bar.tsx
+++ b/src/spatial/components/spatial-currency-bar.tsx
@@ -27,7 +27,7 @@
 } from "../currency-bar-state";
 import { ChipBody, useCount, type ChipProps } from "../currency-bar-parts";
 import { formatAmount } from "../economy-state";
-import { useOptionalSpatialContext, useSpatialControl } from "../input";
+import { SpatialGroupContext, useSpatialControl, useSpatialGroup, useSpatialNote } from "../input";
 import { prefersReducedMotion, type CozySpatialMaterial } from "../material";
 import { useSpatialPlacement, type SpatialBox } from "../surface";
 import { useSpatialMeasure } from "../text";
@@ -79,12 +79,15 @@
   lift?: number;
 };
 
+/** The status a chip says, as a note of the bar's group. */
+function ChipNote({ id, text }: { id: string; text: string }) {
+  useSpatialNote(id, "status", text);
+  return null;
+}
+
 /** A chip: counts, floats its deltas, announces what settled; given a control when it is a button. */
 function Chip(props: ChipProps) {
   const { barId, id, currency, value, cap, labels, onSelect } = props;
-  const spatial = useOptionalSpatialContext();
-  const registerMirror = spatial?.registerMirror;
-  const unregisterMirror = spatial?.unregisterMirror;
   const shown = useCount(value);
   const [deltas, setDeltas] = React.useState<CurrencyDelta[]>([]);
   const [said, setSaid] = React.useState("");
@@ -119,21 +122,16 @@
   );
 
   const text = chipText(labels, currency.label, value, cap);
-  const statusId = `${barId}-${id}-status`;
-  // A chip that is no button is read as a status that says its amount, and what just changed once it has settled; a button's
-  // change is a status of its own.
-  React.useEffect(() => {
-    if (!registerMirror || !unregisterMirror) return;
-    if (onSelect && !said) {
-      unregisterMirror(statusId);
-      return;
-    }
-    registerMirror({ id: statusId, kind: "status", label: onSelect ? said : said || text });
-    return () => unregisterMirror(statusId);
-  }, [statusId, text, said, onSelect, registerMirror, unregisterMirror]);
+  // A chip that is no button is read as a status that says its amount, and what just changed once it has settled; a
+  // button's change is a status of its own.
+  const note = !onSelect || said ? <ChipNote id={`${barId}-${id}-status`} text={onSelect ? said : said || text} /> : null;
 
-  if (!onSelect) return <ChipBody {...props} shown={shown} deltas={deltas} />;
-  return <SelectableChip {...props} shown={shown} deltas={deltas} label={text} />;
+  return (
+    <>
+      {onSelect ? <SelectableChip {...props} shown={shown} deltas={deltas} label={text} /> : <ChipBody {...props} shown={shown} deltas={deltas} />}
+      {note}
+    </>
+  );
 }
 
 function SelectableChip(props: ChipProps & { shown: number; deltas: CurrencyDelta[]; label: string }) {
@@ -172,9 +170,11 @@
   lift = 0,
 }: SpatialCurrencyBarProps) {
   const barId = id ?? `spatial-currency-bar-${React.useId()}`;
+  const labels = React.useMemo(() => ({ ...CURRENCY_LABELS, ...labelsProp }), [labelsProp]);
+  // .cz-currency-bar: role="group" aria-label="Wallet": the chips are read inside it.
+  const group = useSpatialGroup(`${barId}-group`, labels.label, "group");
   const { tokens, px } = useCozySpatialTheme(material);
   const measure = useSpatialMeasure();
-  const labels = React.useMemo(() => ({ ...CURRENCY_LABELS, ...labelsProp }), [labelsProp]);
   const r = CURRENCY_RULE;
   const u = CURRENCY_FONT[size];
   const each = px(1);
@@ -223,31 +223,33 @@
 
   return (
     <group position={placed.at} rotation={rotation} scale={scale} name={barId}>
-      {ids.map((key, i) => {
-        const cell = flow.at[i];
-        // The bar's top-left corner is at (-width / 2, height / 2): a chip's centre is half its size in from there.
-        const at: [number, number, number] = [(-flow.width / 2 + cell.x + cell.width / 2) * each, (flow.height / 2 - cell.y - cell.height / 2) * each, 0];
-        return (
-          <Chip
-            key={key}
-            barId={barId}
-            id={key}
-            currency={currencies[key] ?? { label: key }}
-            value={wallet[key] ?? 0}
-            cap={caps?.[key]}
-            compact={compact}
-            size={size}
-            alert={alert?.id === key ? alert.n : null}
-            canAdd={inputs[i].add}
-            onAdd={onAdd}
-            onSelect={onCurrencySelect}
-            labels={labels}
-            layout={layouts[i]}
-            at={at}
-            material={material}
-          />
-        );
-      })}
+      <SpatialGroupContext.Provider value={group}>
+        {ids.map((key, i) => {
+          const cell = flow.at[i];
+          // The bar's top-left corner is at (-width / 2, height / 2): a chip's centre is half its size in from there.
+          const at: [number, number, number] = [(-flow.width / 2 + cell.x + cell.width / 2) * each, (flow.height / 2 - cell.y - cell.height / 2) * each, 0];
+          return (
+            <Chip
+              key={key}
+              barId={barId}
+              id={key}
+              currency={currencies[key] ?? { label: key }}
+              value={wallet[key] ?? 0}
+              cap={caps?.[key]}
+              compact={compact}
+              size={size}
+              alert={alert?.id === key ? alert.n : null}
+              canAdd={inputs[i].add}
+              onAdd={onAdd}
+              onSelect={onCurrencySelect}
+              labels={labels}
+              layout={layouts[i]}
+              at={at}
+              material={material}
+            />
+          );
+        })}
+      </SpatialGroupContext.Provider>
     </group>
   );
 }
```
```diff
--- a/src/docs/entries/spatial-currency-bar.ts
+++ b/src/docs/entries/spatial-currency-bar.ts
@@ -51,7 +51,7 @@
     "Built from the same numbers as the 2D `.cz-currency`: every length the rule writes in em is held in `currency-bar-state.ts` and resolved against the bar's font size (--cb-fs), the chip is 2.75em tall at least, and the icon is 1.7em.",
     "A chip is as wide as its final amount: the count runs inside it, so the bar does not shift while a number counts (the 2D chip grows with its digits). Under `prefers-reduced-motion` the amount is simply the new one.",
     "Each animation is the rule's own shorthand read by `kitAnimation`: `cz-currency-rise` for the delta pill, `cz-currency-shake-a` and `-b` for the alert.",
-    "On the SpatialA11yMirror a chip is a status that says its amount and, once the changes have settled, what changed (\"Coins up 50, now 1,300\"); a chip with onCurrencySelect is a button, the + a button named \"Get more Coins\". The 2D bar's role=\"group\" name \"Wallet\" is not carried yet: the mirror's groups hold controls only.",
+    "On the SpatialA11yMirror the bar is a `role=\"group\"` named \"Wallet\" (`labels.label`) and each chip in it is a status that says its amount and, once the changes have settled, what changed (\"Coins up 50, now 1,300\"); a chip with onCurrencySelect is a button, the + a button named \"Get more Coins\".",
     "Chips wrap and centre as the 2D bar's do: a horizontal row that would pass `maxWidth` (or the width of the `box` it stands in) begins a new line, the chips of a line are centred on it, and a vertical bar stacks them. With neither `maxWidth` nor `box` the row is one line.",
     "The wallet is a bar of a few chips, not a `SpatialList` in a `SpatialScroller` (PLAYBOOK section 4): it is not a list a player scrolls, and a wallet holds a handful of currencies. A game with a long list of currencies shows them in a list of its own.",
     "The + button carries the rule's drop (3px hovered, none pressed) but not its 1px lift and 2px sink.",
```
```diff
--- a/tests/spatial-currency-bar.test.mjs
+++ b/tests/spatial-currency-bar.test.mjs
@@ -228,7 +228,8 @@
   }
   assert.ok(!spatial.includes("SpatialList"), "the bar is a row of a handful of chips, not a list the length of a bag");
   assert.ok(spatial.includes("useSpatialControl") && parts.includes("useSpatialControl"), "the chip button and the + are controls on the mirror");
-  assert.ok(spatial.includes('kind: "status"'), "a chip that is no button is read as a status on the mirror");
+  assert.ok(spatial.includes('useSpatialNote(id, "status", text)'), "a chip that is no button is read as a status note on the mirror");
+  assert.ok(spatial.includes('useSpatialGroup(`${barId}-group`, labels.label, "group")'), "inside the bar's role=group named Wallet, as the 2D bar is");
   assert.ok(parts.includes("SpatialIcon"), "the currency's icon is drawn by SpatialIcon");
   assert.ok(parts.includes("CURRENCY_ANIMATION.rise") && parts.includes("CURRENCY_ANIMATION.shake"), "the deltas and the alert play the rules' animations");
   assert.ok(parts.includes("shadow={GLASS_FLOAT}"), "a glass chip casts the float of glass.css, the one the portrait's rule names too");
```
```diff
--- a/scripts/spatial-pointer/proofs-economy.mjs
+++ b/scripts/spatial-pointer/proofs-economy.mjs
@@ -47,4 +47,19 @@
       return `+ buttons: ${pluses.map((n) => n.text).join(", ")}; capped chip "${energy.text}"`;
     },
   },
+  {
+    name: "currency-bar-group",
+    page: "spatial-currency-bar",
+    async run({ page }) {
+      const held = await page.evaluate(() => {
+        const group = document.querySelector('[role="group"][aria-label="Wallet"]');
+        return group ? [...group.querySelectorAll("button")].map((node) => node.textContent) : null;
+      });
+      check(held, 'the mirror has no role="group" named "Wallet"');
+      check(held.includes("Coins: 1,250") && held.includes("Get more Gems") && held.includes("Energy: 35 of 60"), `the Wallet group should hold the chips and the + buttons, it holds ${JSON.stringify(held)}`);
+      const outside = await page.evaluate(() => [...document.querySelectorAll('button[data-spatial-mirror^="demo-wallet-"]')].filter((node) => /^(Coins|Gems|Energy):|^Get more /.test(node.textContent ?? "") && !node.closest('[role="group"][aria-label="Wallet"]')).map((node) => node.textContent));
+      check(outside.length === 0, `no wallet button may stand outside the group, ${JSON.stringify(outside)} do`);
+      return `Wallet group holds ${held.length} buttons: ${held.join(" | ")}`;
+    },
+  },
 ];
```

Known traps: (a) The proofs select `button[data-spatial-mirror^="demo-wallet-"]` (SOW 09 already does): the group node's id is `demo-wallet-group` and its text would otherwise read as one button. (b) A pressable chip registers a button, not a note; its announcement is a note only once there is one (`ChipNote` renders only then).

## Acceptance checks
- [ ] `npx tsc -b` prints nothing; `node --import ./tests/resolve-ts.mjs --test tests/spatial-currency-bar.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 12`, `# pass 12`, `# fail 0` (observed).
- [ ] `node tools/dom.cjs http://localhost:4191/cozy-ui/docs/components/spatial-currency-bar "[data-spatial-mirror]" "Earn 50 coins"` prints `<div role=group label="Wallet">` holding `Get more Coins`, `Coins: 1,300`, `Get more Gems`, `Gems: 40`, `Energy: 35 of 60` and `<div role=status> "Coins up 50, now 1,300"` (observed).
- [ ] `SPATIAL_POINTER_URL=http://localhost:4191/cozy-ui/ SPATIAL_POINTER_ONLY=currency-bar-group node scripts/spatial-pointer-proof.mjs /tmp/g` prints `PASS currency-bar-group: Wallet group holds 5 buttons: Get more Coins | Coins: 1,250 | Get more Gems | Gems: 40 | Energy: 35 of 60` (observed).
- [ ] Negative: change `<SpatialGroupContext.Provider value={group}>` to `value={null}`: the proof prints `FAIL currency-bar-group: the Wallet group should hold the chips and the + buttons, it holds []` (observed). Put it back.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
