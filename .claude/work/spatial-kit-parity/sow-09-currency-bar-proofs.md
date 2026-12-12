# SOW 09: the pointer-proof entry loads `proofs-*.mjs` by glob, and the wallet bar's proofs

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 08, and the handoff track's SOW 01 (`scripts/spatial-pointer-proof.mjs`, `scripts/spatial-pointer/harness.mjs`) merged into the base · Parallel-safe: no: it OWNS `scripts/spatial-pointer-proof.mjs` for the whole programme (SOW 01b of the handoff owns `harness.mjs`, the handoff's SOW 02 to 04 own their own `proofs-*.mjs`); run it before any other twin's proof SOW_
_Status: todo · Assignee: implementer_

## Goal
Two things. (1) The entry stops naming the proof modules: it loads every `scripts/spatial-pointer/proofs-*.mjs` by file name, so a twin's proof SOW only adds a file and no proof SOW ever edits the entry again (Decision 2 of the conviction). The handoff's five modules (`proofs-select`, `-menu`, `-facet`, `-scroller`, `-map`) keep loading, and a module that is not a `proofs` array, or a name used twice, fails the run at once with a message. (2) The conviction's "each interactive twin has a pointer proof": real mouse presses through R3F's own raycaster on the demo's canvas, three proofs for the wallet.

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `scripts/spatial-pointer-proof.mjs` | replace the five `import` lines of proof modules and the `const all = [...]` line by the block below, and the two imports at its head |
| create | `scripts/spatial-pointer/proofs-economy.mjs` | below, verbatim |

## Steps
1. In `scripts/spatial-pointer-proof.mjs`: change `import { mkdirSync, mkdtempSync } from "node:fs";` to `import { mkdirSync, mkdtempSync, readdirSync } from "node:fs";`; after the `import { join, resolve } from "node:path";` line add `import { fileURLToPath } from "node:url";`; delete the five lines `import { proofs as selectProofs } ...` to `import { proofs as mapProofs } ...` and the line `const all = [...selectProofs, ...menuProofs, ...facetProofs, ...scrollerProofs, ...mapProofs];`, and put this where the deleted lines were (after the `harness.mjs` import):
```js
const modules = readdirSync(fileURLToPath(new URL("./spatial-pointer/", import.meta.url)))
  .filter((file) => /^proofs-[a-z0-9-]+\.mjs$/.test(file))
  .sort();
/** Every proof of every `scripts/spatial-pointer/proofs-*.mjs`, in the order of the file names: a module is added by adding a file, and nothing here is edited. */
const all = [];
for (const file of modules) {
  const { proofs } = await import(`./spatial-pointer/${file}`);
  if (!Array.isArray(proofs)) throw new Error(`${file} does not export \`proofs\` as an array`);
  all.push(...proofs);
}
const seen = new Set();
for (const proof of all) {
  if (seen.has(proof.name)) throw new Error(`two proofs are named "${proof.name}"`);
  seen.add(proof.name);
}
```
   The whole file after the change is `ref/scripts/spatial-pointer-proof.mjs` (compare with `diff`).
2. Create `scripts/spatial-pointer/proofs-economy.mjs` with exactly:
```js
import { check, mirror, press, status } from "./harness.mjs";

/** The wallet's mirror nodes, as the demo draws them: a button for each chip (the demo gives onCurrencySelect), and the + buttons. */
const chips = (page) => mirror(page, 'button[data-spatial-mirror^="demo-wallet-"]');
const chip = async (page, prefix) => (await chips(page)).find((node) => node.text?.startsWith(prefix));

export const proofs = [
  {
    name: "currency-bar-add",
    page: "spatial-currency-bar",
    async run({ page }) {
      const before = await chip(page, "Coins:");
      check(before?.text === "Coins: 1,250", `the coin chip should start at "Coins: 1,250", it reads "${before?.text}"`);
      await press(page, { label: "Get more Coins" });
      const said = await status(page);
      check(said === "Added to Coins", `status after the + is "${said}", expected "Added to Coins"`);
      const after = await chip(page, "Coins:");
      check(after?.text === "Coins: 1,350", `the coin chip should read "Coins: 1,350" after the + (100 coins), it reads "${after?.text}"`);
      // The announcement comes once the changes have settled (500 ms in the component): wait for it, as a slow machine makes it late.
      const heard = await page
        .waitForFunction(() => [...document.querySelectorAll('[role="status"]')].map((node) => node.textContent).find((text) => text?.includes("up 100")), null, { timeout: 15000 })
        .then((handle) => handle.jsonValue())
        .catch(() => null);
      check(heard === "Coins up 100, now 1,350", `the settled change should be announced once as "Coins up 100, now 1,350", got ${JSON.stringify(heard)}`);
      return `"${before.text}" -> "${after.text}"; status "${said}"; announced "${heard}"`;
    },
  },
  {
    name: "currency-bar-select",
    page: "spatial-currency-bar",
    async run({ page }) {
      // The chip holds the + button, which is a pressable of its own under the same label: nth 1 is the chip's own hit volume: the walk meets the + button first (it is drawn before the chip's hit volume).
      await press(page, { label: "Gems: 40" }, { nth: 1 });
      const said = await status(page);
      check(said === "Opened the shop on Gems", `status after pressing the gem chip is "${said}"`);
      return `status "${said}"`;
    },
  },
  {
    name: "currency-bar-capped-has-no-plus",
    page: "spatial-currency-bar",
    async run({ page }) {
      const pluses = (await chips(page)).filter((node) => node.text?.startsWith("Get more"));
      check(pluses.length === 2 && pluses.every((node) => /Coins|Gems/.test(node.text)), `only coin and gems carry a + (addable), got ${JSON.stringify(pluses.map((n) => n.text))}`);
      const energy = await chip(page, "Energy:");
      check(energy?.text === "Energy: 35 of 60", `the capped chip reads "${energy?.text}"`);
      return `+ buttons: ${pluses.map((n) => n.text).join(", ")}; capped chip "${energy.text}"`;
    },
  },
];
```

Known traps: (a) The modules load in the order of their file names (`proofs-economy`, `-facet`, `-map`, `-menu`, `-scroller`, `-select`), not in the order the handoff listed them; the run prints the same lines, in that order. (b) `Gems: 40` matches TWO objects: the chip's own hit volume and the + button inside it. The walk meets the + first, so the chip is `nth: 1`; a bare `press(page, { label: "Gems: 40" })` fails with `matched 2 objects; expected exactly 1`, and `nth: 0` presses the + (status `Added to Gems`). (c) The chip's label includes the amount (`Coins: 1,250` becomes `Coins: 1,350`): read it by prefix. (d) The wallet's mirror now has a group node `demo-wallet-group` (batch 2): the proofs select `button[data-spatial-mirror^="demo-wallet-"]` so the group's text is not read as a button. (e) The announcement comes 500 ms after the change settles: the proof waits for it (15 s), it does not read once (a slow machine made a single read fail).

## Acceptance checks
- [ ] With your server of SOW 08 on 4191: `SPATIAL_POINTER_URL=http://localhost:4191/cozy-ui/ SPATIAL_POINTER_ONLY=currency-bar-add,currency-bar-select,currency-bar-capped-has-no-plus,select-single node scripts/spatial-pointer-proof.mjs /tmp/cb-proof` prints these four lines (observed) and `4 of 4 proofs passed.`, exit 0:
  `PASS currency-bar-add: "Coins: 1,250" -> "Coins: 1,350"; status "Added to Coins"; announced "Coins up 100, now 1,350"`
  `PASS currency-bar-select: status "Opened the shop on Gems"`
  `PASS currency-bar-capped-has-no-plus: + buttons: Get more Coins, Get more Gems; capped chip "Energy: 35 of 60"`
  `PASS select-single: status "Crop: rice. ..." -> "Crop: corn."; Crop trigger aria-expanded true -> false; Corn aria-selected false before the press` (a handoff proof, loaded by the glob).
- [ ] An unknown name still warns: adding `,nope` to `SPATIAL_POINTER_ONLY` prints `WARN unknown proof name in SPATIAL_POINTER_ONLY: nope` (observed).
- [ ] Negative 1 (the glob checks its modules): `cp scripts/spatial-pointer/proofs-economy.mjs scripts/spatial-pointer/proofs-zz.mjs`, run the entry: it throws `Error: two proofs are named "currency-bar-add"` (observed); then `echo 'export const proofs = 5;' > scripts/spatial-pointer/proofs-zz.mjs`: `Error: proofs-zz.mjs does not export `proofs` as an array` (observed). Delete `proofs-zz.mjs`.
- [ ] Negative 2 (the proof can fail): in `spatial-currency-bar.tsx` change `onPress: () => onSelect?.(id) }` to `onPress: () => undefined }` and rerun with `SPATIAL_POINTER_ONLY=currency-bar-select`: `FAIL currency-bar-select: status after pressing the gem chip is "Press a chip, a +, or a button below"` and exit 1 (observed). Put it back.
- [ ] Read `/tmp/cb-proof/currency-bar-add.png`: the coin chip reads 1,350.

## Do not touch
`harness.mjs`, `browser-hook.mjs`, the handoff's proof modules, `src/` (except the temporary edit of Negative 2).

## Commit
Leave uncommitted.

## Amendments
2026-12-12: the entry change replaces the hand-edit of two lines (review of batch 1, finding 1); the add proof polls for the announcement (finding 3).

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 10).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
