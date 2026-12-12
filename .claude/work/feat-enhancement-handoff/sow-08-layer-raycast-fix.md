# SOW 08: a layer declared inside its own anchor no longer recurses on every pointer move

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: 07 (same generated files, run after it), 01-04 for the pointer check · Parallel-safe: no (rewrites the generated `public/r/*` files; run 06, then 07, then 08)_
_Status: todo · Assignee: implementer_

## Goal
Stop `Maximum call stack size exceeded` on every pointer move over the Spatial game map while its place sheet is open (it is open when the demo loads). The scrim's raycast asked the ray about its trigger, which contains the scrim itself, and so asked itself again without end. Serves "PR A must not ship a page that throws on pointer move"; the proof `game-map-no-errors` turns from FAIL to PASS.

## Rules for this SOW (read first)
- This SOW edits `src/spatial/**` and one test file; the edits are given as exact old/new text. Use the Edit tool with the old text copied exactly; each old text occurs exactly once unless the SOW says `replace_all`. Do not change anything else, not even whitespace.
- Generated files change on purpose: `pnpm -s spatial:collect` rewrites `public/r/*.json` (and may rewrite `registry.json`); that is expected and is part of this SOW. Do not edit them by hand.
- SOWs 06, 07 and 08 are run one after the other, never together (they share the generated files).
- Write the file contents below **exactly as given**. Do not rename, reorder, "improve", add comments, or change a number or a string. If something looks wrong, stop and report it; do not fix it.
- Leave everything **uncommitted** (no `git add`, no `git commit`). Opus commits.
- Never write a file into the repository root. Scratch files go in `/tmp`.
- Pointer proofs need SOWs 01 to 04 done (`ls scripts/spatial-pointer/proofs-*.mjs` lists five files, none a one-line stub). If they are not, skip the `pnpm spatial:pointer` checks and say so.
- Touch only the files in this SOW's Files table. Do not stop or restart the dev server on port 4184 (it is the owner's).
- The dev-only React error "Hydration failed ..." is noise. The harness already filters it; do not add code for it.
- Port 4185 must be free (`curl -s -o /dev/null -w "%{http_code}" http://localhost:4185/` prints `000`) before a run; the script starts and stops its own server there.
- A full run takes minutes; give long commands a timeout of at least 300000 ms (or run them in the background and wait).
- Known traps (each one is already handled in the code below, which is why you must not edit it): in R3F 9.8.2 a host fiber's `stateNode` is an instance and the THREE object is `.object`; the canvas is scrolled into view before anything is projected (off-screen y misses silently); `mouse.move` comes before `mouse.down` so pointerover fires; a board is given time to open before a row is pressed.

## Root cause (found with a stack trace, verified)
- Trace of the error (`Error.stackTraceLimit = Infinity`, bottom of the stack): `handleRaycast` (R3F) -> `Raycaster.intersectObject` -> `Mesh.veilRaycast` (`src/spatial/layer.tsx`) -> `intersect` ... -> `Raycaster.intersectObject` -> `Mesh.veilRaycast` -> ... 8266 frames.
- `veilRaycast` is the `raycast` of a layer's scrim (veil). To decide whether the ray belongs to the layer's own trigger it calls `raycaster.intersectObject(trigger, true, VEIL_HITS)`, and likewise for the boards of layers opened over it. The game map declares its place sheet **inside the map's own group** and anchors the layer to that group (`anchor={boardAnchor}`), so the trigger object contains the scrim: `intersectObject(trigger, true)` reaches the scrim, runs `veilRaycast` again, which calls `intersectObject(trigger, true)` again. The scene graph has no cycle (checked: 175 objects, no object is its own descendant); the cycle is in the raycast calls.
- Fix: one function `meets(raycaster, object)` does the asking and sets a flag `asking`; `veilRaycast` returns at once while the flag is set. A scrim met inside the question is not what is asked (it is full-frame and would always answer yes). The shared `VEIL_HITS` array also stops being reset by a nested call.

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `src/spatial/layer.tsx` | replace `veilRaycast` and add `asking` and `meets` above its doc comment |
| modify | `tests/spatial-layer.test.mjs` | append one test at the end of the file |
| generated | `public/r/spatial-core.json` | by `pnpm -s spatial:collect` |

## Steps
1. In `src/spatial/layer.tsx`, directly above the doc comment that starts `/**\n * How the scrim of a layer is hit`, insert (the comment above `veilRaycast` stays where it is):
```tsx
/**
 * True while a scrim asks whether the ray meets an object (its trigger, the board of a layer over it). That object
 * may hold the scrim itself: a map declares its sheet inside the map's own group, and the sheet's anchor is that group.
 * The scrim's own raycast was then asked again from inside the question, which asked it again, with no end.
 */
let asking = false;
/** Whether the ray meets anything of `object`, its scrims left out of the answer (see `asking`). */
function meets(raycaster: THREE.Raycaster, object: THREE.Object3D): boolean {
  asking = true;
  try {
    VEIL_HITS.length = 0;
    return raycaster.intersectObject(object, true, VEIL_HITS).length > 0;
  } finally {
    asking = false;
  }
}
```
2. Replace the whole function `veilRaycast`, from `function veilRaycast(this: THREE.Mesh, raycaster: THREE.Raycaster, hits: THREE.Intersection[]) {` to its closing `}` (the line before `/** Says of a filter that Cozy Spatial installed it`), which is now:
```tsx
function veilRaycast(this: THREE.Mesh, raycaster: THREE.Raycaster, hits: THREE.Intersection[]) {
  const layer = layerMarkOf(this);
  if (!layer || !this.parent?.visible) return;
  const trigger = TRIGGER_OF.get(this);
  if (trigger) {
    VEIL_HITS.length = 0;
    if (raycaster.intersectObject(trigger, true, VEIL_HITS).length > 0) return;
  }
  for (const other of ON_STAGE) {
    const board = other.userData.spatialBoard as THREE.Object3D | undefined;
    const over = layerMarkOf(other);
    if (!board || !over || over.order < layer.order || !other.visible) continue;
    VEIL_HITS.length = 0;
    if (raycaster.intersectObject(board, true, VEIL_HITS).length > 0) return;
  }
  const first = hits.length;
  THREE.Mesh.prototype.raycast.call(this, raycaster, hits);
  // Before every hit that stands in no layer and in no layer opened over this one: no distance is negative otherwise.
  for (let i = first; i < hits.length; i++) hits[i].distance = -layer.order;
}
```
   with:
```tsx
function veilRaycast(this: THREE.Mesh, raycaster: THREE.Raycaster, hits: THREE.Intersection[]) {
  // A scrim met while another one asks what the ray meets is not what is asked (and is full-frame: it would always say yes).
  if (asking) return;
  const layer = layerMarkOf(this);
  if (!layer || !this.parent?.visible) return;
  const trigger = TRIGGER_OF.get(this);
  if (trigger && meets(raycaster, trigger)) return;
  for (const other of ON_STAGE) {
    const board = other.userData.spatialBoard as THREE.Object3D | undefined;
    const over = layerMarkOf(other);
    if (!board || !over || over.order < layer.order || !other.visible) continue;
    if (meets(raycaster, board)) return;
  }
  const first = hits.length;
  THREE.Mesh.prototype.raycast.call(this, raycaster, hits);
  // Before every hit that stands in no layer and in no layer opened over this one: no distance is negative otherwise.
  for (let i = first; i < hits.length; i++) hits[i].distance = -layer.order;
}
```
3. Append this test to the end of `tests/spatial-layer.test.mjs` (after a blank line):
```js
test("a scrim's raycast does not ask itself: a layer declared inside its own anchor (a map's sheet) is not an endless question", () => {
  const layer = source("../src/spatial/layer.tsx");
  // veilRaycast asks the ray about its trigger and about the boards of the layers over it through one function, which
  // sets `asking`, and a scrim met while it is set answers nothing: the trigger of the map's sheet holds the sheet's own scrim.
  assert.ok(layer.includes("let asking = false;") && layer.includes("function meets(raycaster: THREE.Raycaster, object: THREE.Object3D): boolean {"), "the question is one function with a flag");
  assert.ok(/function veilRaycast[^]*?\{\s*\/\/[^\n]*\n\s*if \(asking\) return;/.test(layer), "a scrim met inside the question returns at once");
  assert.ok(layer.includes("if (trigger && meets(raycaster, trigger)) return;") && layer.includes("if (meets(raycaster, board)) return;"), "the trigger and the boards are asked through it");
  assert.ok(!layer.includes("raycaster.intersectObject(trigger, true, VEIL_HITS)") && !layer.includes("raycaster.intersectObject(board, true, VEIL_HITS)"), "nothing asks the ray about them outside it");
  assert.ok(/finally \{\s*asking = false;/.test(layer), "the flag is let go however the question ends");
});
```
4. Run `pnpm -s spatial:collect`.

## Acceptance checks
- [ ] `pnpm -s typecheck`: exit 0, prints only `$ tsc -b`
- [ ] `pnpm -s spatial:collect`: ends with `√ Building registry.`; then `git status --short` lists the files of this SOW and of the earlier fix SOWs, and nothing else
- [ ] `pnpm -s test 2>&1 | grep -E "^# (pass|fail)"`: `# fail 0` (see Observed below for the pass count)
- [ ] `pnpm -s spatial:collect && git status --short | wc -l`: same number as before the second run (the collect is idempotent)
- [ ] Observed in the scratch run after SOWs 06, 07 and 08: `# pass 597`, `# fail 0`; `git status --short` lists `public/r/spatial-core.json`, `public/r/spatial-data-table.json`, `public/r/spatial-game-map.json`, `src/spatial/components/spatial-data-table.tsx`, `src/spatial/components/spatial-game-map.tsx`, `src/spatial/layer.tsx`, `tests/spatial-data-table.test.mjs`, `tests/spatial-game-map.test.mjs`, `tests/spatial-layer.test.mjs` (plus the SOW 01 files and `.claude/`).
- [ ] `SPATIAL_POINTER_ONLY=game-map-no-errors pnpm spatial:pointer /tmp/sp-shots`: exit 0 and `PASS game-map-no-errors: no uncaught page error while the pointer moved over the map`.
- [ ] Layers elsewhere still work (they share the changed function): `SPATIAL_POINTER_ONLY=select-single,select-multiple,menu-trigger,menu-plain-row,menu-checkbox-row,menu-radio-row,data-table-facet pnpm spatial:pointer /tmp/sp-shots`: exit 0, `7 of 7 proofs passed`.
- [ ] Negative check: `cp src/spatial/layer.tsx /tmp/layer.bak && git show HEAD:src/spatial/layer.tsx > src/spatial/layer.tsx`; `SPATIAL_POINTER_ONLY=game-map-no-errors pnpm spatial:pointer /tmp/sp-shots` prints `FAIL game-map-no-errors: 6 uncaught errors while the pointer moved over the map, first: Maximum call stack size exceeded` and exits 1; `pnpm -s test 2>&1 | grep "^not ok"` lists `a scrim's raycast does not ask itself: ...`. Restore with `cp /tmp/layer.bak src/spatial/layer.tsx`. (If SOW 08 is uncommitted, `git show HEAD:` is the pre-fix file; that is intended.)

## Do not touch
- Everything else in `layer.tsx` (the `TRIGGER_OF`, `ON_STAGE`, `VEIL_HITS` declarations stay as they are), other files.

## Commit
Leave uncommitted.

## Amendments
_none_
