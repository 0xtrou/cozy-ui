# SOW 09: the wallet bar's pointer proofs (after the handoff's `pnpm spatial:pointer` exists)

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 08, and the handoff track's SOW 01 (`scripts/spatial-pointer-proof.mjs`, `scripts/spatial-pointer/harness.mjs`) merged into the base · Parallel-safe: no: it edits the harness's entry file, which every proof SOW edits; run it alone, after the other twins' proof modules, or let SOW 10 wire the entry_
_Status: todo · Assignee: implementer_

## Goal
The conviction's "each interactive twin has a pointer proof in `pnpm spatial:pointer`": real mouse presses through R3F's own raycaster on the demo's canvas, read back from the page. Three proofs: the + button adds and the amount and the announcement follow; a press on a chip is its `onCurrencySelect`; and only the addable currencies carry a +, the capped chip reads "35 of 60".

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `scripts/spatial-pointer/proofs-economy.mjs` | below, verbatim |
| modify | `scripts/spatial-pointer-proof.mjs` | two lines (import, and the array) |

## API (exact)
A proof module exports `proofs = [{ name, page, run }]` (see the handoff plan's "Public API"). `press(page, { label }, { nth })`, `mirror`, `status`, `check` come from `./harness.mjs`.

## Steps
1. Create `scripts/spatial-pointer/proofs-economy.mjs` with exactly:
```js
import { check, mirror, press, status } from "./harness.mjs";

/** The wallet's mirror nodes, as the demo draws them: a button for each chip (the demo gives onCurrencySelect), and the + buttons. */
const chips = (page) => mirror(page, '[data-spatial-mirror^="demo-wallet-"]');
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
      const live = (await mirror(page, '[role="status"]')).map((node) => node.text).filter((text) => text?.includes("up 100"));
      check(live.length === 1 && live[0] === "Coins up 100, now 1,350", `the settled change should be announced once, got ${JSON.stringify(live)}`);
      return `"${before.text}" -> "${after.text}"; status "${said}"; announced "${live[0]}"`;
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
2. In `scripts/spatial-pointer-proof.mjs`: after the last `import { proofs as ... } from "./spatial-pointer/proofs-....mjs";` line add `import { proofs as economyProofs } from "./spatial-pointer/proofs-economy.mjs";`, and add `, ...economyProofs` before the closing `]` of the `const all = [...]` array.

Known traps: (a) `Gems: 40` matches TWO objects: the chip's own hit volume and the + button inside it, which carries the chip's label in its subtree. The walk meets the + first, so the chip is `nth: 1`; a bare `press(page, { label: "Gems: 40" })` fails with `matched 2 objects; expected exactly 1`, and `nth: 0` presses the + (status `Added to Gems`): both observed. (b) The chip's label includes the amount: `Coins: 1,250` becomes `Coins: 1,350` after the +, so read it by prefix. (c) The press must not land under the demo's toolbar: `openDemo` scrolls the canvas to the middle first.

## Acceptance checks
- [ ] With your server of SOW 08 on 4191: `SPATIAL_POINTER_URL=http://localhost:4191/cozy-ui/ SPATIAL_POINTER_ONLY=currency-bar-add,currency-bar-select,currency-bar-capped-has-no-plus node scripts/spatial-pointer-proof.mjs /tmp/cb-proof` prints these three lines and exits 0 (observed on the architect's run):
  `PASS currency-bar-add: "Coins: 1,250" -> "Coins: 1,350"; status "Added to Coins"; announced "Coins up 100, now 1,350"`
  `PASS currency-bar-select: status "Opened the shop on Gems"`
  `PASS currency-bar-capped-has-no-plus: + buttons: Get more Coins, Get more Gems; capped chip "Energy: 35 of 60"`
  then `3 of 3 proofs passed.`
- [ ] Negative: in `spatial-currency-bar.tsx` change `onPress: () => onSelect?.(id) }` to `onPress: () => undefined }` and rerun with `SPATIAL_POINTER_ONLY=currency-bar-select`: `FAIL currency-bar-select: status after pressing the gem chip is "Press a chip, a +, or a button below"` and exit 1 (observed). Put it back.
- [ ] Read `/tmp/cb-proof/currency-bar-add.png`: the coin chip reads 1,350.

## Do not touch
Any other proof module, `harness.mjs`, `browser-hook.mjs`, `src/`.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 10).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
