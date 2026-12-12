# Plan: repeatable pointer proof (`pnpm spatial:pointer`)

_Conviction: ./conviction.md · Repo: /home/user/cozy-ui · Branch: feat/enhancement_

## Approach
- **"A proof is repeatable: a script in the repo, not a one-off probe"** (Taste). One entry, `scripts/spatial-pointer-proof.mjs`, helpers in `scripts/spatial-pointer/`. It starts its own vite dev server (port 4185, strictPort), launches the pre-installed Playwright Chromium with the WebGL flags, installs the devtools hook before each page loads, runs one fresh page per proof, prints `PASS <name>: <evidence>` / `FAIL <name>: <message>`, writes `<name>.png` per proof into argv[2] (default `mkdtemp` under the OS temp dir, never the repo), exits 1 if any proof fails (or none ran).
- **"The proven recipe"** is implemented as is: hook injected with `addInitScript`; R3F roots found through `containerInfo.getState()`; fiber walk to the labelled component and its first descendant host with `onPointerDown`; `.object` of the host `stateNode`; bounding-box centre projected with the store camera; Playwright's real mouse (`move`, wait, `down`, `up`). Where a control has no `label` prop the lookup is by another prop: map pins by `marker.label`, the scrollbar thumb by its SpatialSurface signature (see Architecture).
- **"Truth first: failed is failed"**: every proof reads an observable that the press itself changes (status line, mirror `aria-*`, camera pose, thumb position) and asserts the *intended* behaviour. Three proofs failed before SOW 06 to 08 because of real faults in `src/` (Findings). They are not weakened.
- **"No app code change to make a probe possible"**: nothing in `src/` is touched; the hook is page-side only. `git grep "DBG\|__dbg"` stays empty.
- **"`tests/*.test.mjs` must keep running with no node_modules"**: the proof is under `scripts/`, not `tests/`. No new dependency; Playwright is `createRequire(import.meta.url)("playwright")` as in `scripts/screenshots.mjs`; vite is already a dependency.

## Architecture
```
scripts/spatial-pointer-proof.mjs          entry: server + browser + loop over proofs, prints, exit code
scripts/spatial-pointer/browser-hook.mjs   installHook(): runs IN the page (serialised); window.__rootCount/__where/__thumbWhere/__camera
scripts/spatial-pointer/harness.mjs        node side: startServer, launchBrowser, openDemo, waitWhere, press, status, mirror, mirrorNode, poseDelta, check
scripts/spatial-pointer/proofs-select.mjs  select-single, select-multiple
scripts/spatial-pointer/proofs-menu.mjs    menu-trigger, menu-plain-row, menu-checkbox-row, menu-radio-row
scripts/spatial-pointer/proofs-facet.mjs   data-table-facet
scripts/spatial-pointer/proofs-scroller.mjs scroller-thumb-drag, scroller-camera-control
scripts/spatial-pointer/proofs-map.mjs     game-map-no-errors, game-map-pin, game-map-pin-no-subtitle, game-map-waypoint
package.json                               + "spatial:pointer": "node scripts/spatial-pointer-proof.mjs"
```
Dependencies: entry -> harness, hook (through harness), five proof modules; proof modules -> harness only. The proof modules share no file, so SOW 02, 03, 04 are parallel-safe once SOW 01 exists; the entry imports all five modules statically, which is why SOW 01 creates the four stubs.

### Public API
```js
// proofs-*.mjs
export const proofs = [{ name: string, page: string /* slug under /docs/components/ */, run: async ({ page, errors }) => string }]
// harness.mjs
check(cond, message): void                      // throws = FAIL
startServer(): Promise<{ base, close }>         // env SPATIAL_POINTER_URL reuses a running server
openDemo(browser, base, slug): Promise<{ page, errors }>   // errors: uncaught page errors except "Hydration failed"
press(page, spec, { nth, settle = 1200, wait = 20000 }): Promise<{ x, y, count }>
//   spec = { label } | { marker };  fails if nothing is pressable, or if the lookup matches other than exactly 1 object (with nth: not more than nth)
status(page): Promise<string>                   // SpatialDemoFrame's aria-live span
mirror(page, selector): Promise<{ role, text, label, checked, selected, expanded, pressed }[]>
// in the page: __where(spec, nth) -> { x, y, count } | null, __thumbWhere() -> { x, y, count } | null, __camera() -> number[7]
```
Env switches: `SPATIAL_POINTER_ONLY=a,b` runs those proofs only; `SPATIAL_POINTER_URL` skips the own server.

### Lookups, as verified
| Control | Lookup | Verified count | Evidence the proof reads |
|---|---|---|---|
| select row Corn | `{label:"Corn"}` | 1 | status `Crop: rice. ...` -> `Crop: corn.`; Crop combobox `aria-expanded` true -> false |
| select trigger/rows | `{label:"Toppings"}`, `"Mushrooms"`, `"Cheese"` (rows mount only after the trigger opens) | 1 each | combobox `aria-expanded`; status `Toppings: eggs, mushrooms[, cheese].`; board stays open |
| menu trigger/rows | `Menu`, `Decorate`, `Music`, `Fast`, `Market (opens at dawn)` (disabled control) | 1 each | status `The menu is closed./open.`; mirror `menuitem` count 5 -> 0 -> 5; `aria-checked` read after reopening (a row press closes the menu and the same commit overwrites the row's own status line) |
| facet | `Status` nth 0 (2 on page: demo table and states table), then `Ripe` | 2 / 1 | trigger `aria-expanded`; checkbox `Ripe` `aria-checked`; mirrored table rows all `Ripe` |
| scrollbar thumb | no label, no handler: component fiber with props `tone:"reward"`, `shade`, `relief:"flat"`, `finish:"plain"`, `border:0`, `band:0`, `animate:false`; its nearest host ancestor is the thumb's group, moved each frame | 1 on `spatial-table` | thumb page y 328 -> 424; first body row `Plot 3` -> `Plot 6`; camera pose delta 0; control: empty-space drag moves camera 2.43 |
| map pin | `{marker:"Morning market"}` (pins carry `marker`, not `label`) | 1 | status `Morning market`; mirror button `Morning market, Shops` `aria-pressed` true |
| map Waypoint | DOM toggle button `Waypoint` (real mouse click through Playwright) | – | status `... · waypoint set`; `role=img` `Waypoint` appears in the mirror |

## Repository rules that apply
| Rule | Where enforced | How this plan meets it |
|---|---|---|
| No change under `src/` for a probe; no `__dbg` | conviction, `git grep` | hook is page-side only; SOW 05 greps `src scripts tests` |
| No new dependency; Playwright pre-installed, never `playwright install` | conviction | `createRequire` as `scripts/screenshots.mjs`; vite already present |
| CI tests run without node_modules | conviction | script lives in `scripts/`, not in `tests/` |
| Only `scripts/spatial-pointer-proof.mjs`, `scripts/spatial-pointer/*`, one `package.json` line | brief | SOW file tables; SOW 05 checks `git status` and the `package.json` diff |
| Commits by Opus, DEC-010 identity, trailers | conviction | every SOW says "leave uncommitted" |
| `pnpm test` stays green | CONTRIBUTING gates | SOW 05 runs it: 597 tests, 0 fail (observed) |
| No files in the repo root | brief | screenshots go to argv[2] or a temp dir; SOW rules forbid root files |

## Findings: real faults the proofs found, and their fixes (SOW 06 to 08)
Four faults made three proofs fail on the source as it stood. The owner decided they are fixed before PR A; each fix was applied and run in a scratch copy of the repo under /tmp (never in the repo) with typecheck, `spatial:collect`, the whole test suite and the pointer proofs, and the result is pasted in the SOW.
1. **Facet options were the wrong column** (`spatial-data-table.tsx`): `countsOf(index)` passed the facet's position in `facets` where `facetCounts` wants a column index, so Status listed plot ids. Fix `countsOf(at(facet.column))` (SOW 06). A test pinned the faulty text; it is updated.
2. **Facet option rows were stacked** (same file): `SpatialList` hands each row a `box`; `FacetBoard` dropped it and `FacetOptionRow` placed every row at `y: 0`. Fix: pass `box` through (SOW 06). Logic cannot be unit-tested (the component imports three and react; `tests/dependency-free.test.mjs`); source-text pins were added in the file's existing style and the pointer proof is the behavioural check.
3. **Game map: `Maximum call stack size exceeded` on every pointer move while the place sheet is open.** Root cause (stack trace, bottom frames): `veilRaycast` in `src/spatial/layer.tsx` asks the ray whether it meets the layer's trigger with `raycaster.intersectObject(trigger, true)`; the map declares its sheet inside the map's own group and anchors it to that group, so the trigger contains the scrim itself, whose `raycast` is `veilRaycast` again: endless. The scene graph has no cycle (175 objects checked). Fix (SOW 08): one `meets()` function sets a flag `asking`; a scrim met while it is set answers nothing. Verified: `game-map-no-errors` FAIL -> PASS; select, menu and facet proofs (which use layers and triggers) still PASS; all tests pass.
4. **Game map: pressing the Tea house pin blanked the page**: `PlaceSheetBoard` read `rows[hasImage ? 3 : 2]` for the description whatever blocks exist; with no second line it is one row earlier. Fix `rows[(hasImage ? 3 : 2) - (line ? 0 : 1)]` (SOW 07), which is how the 2D panel behaves (each block drawn only when the marker has it). Verified: proof PASS, screenshot read.

With SOW 06 to 08 applied `pnpm spatial:pointer` prints 13 of 13 and exits 0 (`ref/expected-run-all-fixed.txt`). Without them it prints 10 of 13 (`ref/expected-run-on-head.txt`).

## Risks and judgment calls
- **Waypoint has no pointer path in 3D.** In the demo it is a DOM toggle above the stage; the map draws the flag from a prop and has no control that sets it. I made `game-map-waypoint` a real mouse click on that toggle and say so in the code and the SOW, and added `game-map-pin` for the real 3D press on the map. Alternative (invent a map press that sets a waypoint) rejected: it does not exist.
- **Menu row evidence is indirect for plain rows.** A press on a row runs `onSelect` and closes the menu in the same commit, so the row's own message (`Decorate: chosen.`) is overwritten by `The menu is closed.`. The plain-row proof therefore shows: a disabled row press changes nothing (control), a `Decorate` press closes the menu. Checkbox and radio rows are proven by `aria-checked` after reopening, which is a state the press caused.
- **Facet proof asserts the intended behaviour** (options Ripe/Growing/Wilted/Empty, stacked-row check, only-Ripe rows afterwards), so it failed before SOW 06. Alternative (press `P-004` and accept any change) rejected: it passed a broken board.
- **Review follow-ups (F1 to F5)** are in SOW 01's code: a page that cannot open is one FAIL line; `press` asserts the lookup count; unknown names in `SPATIAL_POINTER_ONLY` warn.
- **Own vite server vs the owner's 4184**: port 4185 strictPort, `logLevel: "silent"` (otherwise dev prints the hydration error). A cold vite cache can make the first page slow; `openDemo` waits for `[data-spatial-mirror]` up to 60 s.
- **Run time about 3.5 minutes** (13 pages, three proofs waiting out 20 s lookups when they fail). Acceptable for a manual gate, not for `pnpm test`.
- **Camera control threshold 0.5**: a zero-length drag drifts 0.03, a real orbit gives 2.4.
- **Riskiest assumption**: the fiber walk depends on component prop names (`label`, `marker`, and the thumb's SpatialSurface props `tone`/`shade`/`relief`/`finish`/`border`/`band`/`animate`). A refactor of `SpatialScroller` or the map pin renames them and the lookup silently finds nothing; the proofs then FAIL with "nothing pressable found" / "expected exactly one scrollbar thumb", not pass.
- `pnpm spatial:pointer <dir>` relies on pnpm forwarding the argument (not exercised before the script exists); if it does not, `node scripts/spatial-pointer-proof.mjs <dir>` is identical.
- Viewport is fixed at 1280x900; the pixel numbers in the SOWs hold for it only.

## Open questions
- Decided: the four faults are fixed first (SOW 06 to 08). Left open: SOW 08 changes a function every layer uses. The select, menu and facet pointer proofs and all 597 tests pass with it, but no pointer proof exists for a dialog or popover scrim dismissal; a look at those pages by Opus is advised.
- Should `pnpm spatial:pointer` be added to CONTRIBUTING's gates? Not done; the brief allows only one `package.json` line.

## SOW index
| # | Title | Depends on | Parallel-safe | Size |
|---|---|---|---|---|
| 01 | Harness, entry script, select proofs, package.json line | – | no (creates the shared files) | M (~340 lines) |
| 02 | Menu proofs and data-table facet proof | 01 | yes (own two files) | S |
| 03 | Scrollbar thumb drag and camera control | 01 | yes (own file) | S |
| 04 | Game map pin, no-errors, no-subtitle, Waypoint | 01 | yes (own file) | S |
| 05 | Integration run (13 of 13 after 06 to 08), repo-clean checks | 01-04 (06-08 for 13 of 13) | no | S (no code) |
| 06 | Facet fix: column index and row box (+ test pins) | 01-04 | no (rewrites `public/r/*`) | S (~8 lines) |
| 07 | Place sheet: description row when there is no second line (+ test pin) | 06 | no | S (1 line) |
| 08 | Scrim raycast no longer asks itself (+ test pin) | 07 | no | S (~30 lines) |

Order: 01 -> 02, 03, 04 (parallel) -> 06 -> 07 -> 08 -> 05. SOW 05 runs last so that it sees 13 of 13.

Reference copies of the exact code, verified by running them, are in `ref/scripts/` (identical to the SOW code blocks, byte for byte). `ref/expected-run-on-head.txt` is the full run without SOWs 06 to 08 (10 of 13); `ref/expected-run-all-fixed.txt` is the full run with them (13 of 13).
