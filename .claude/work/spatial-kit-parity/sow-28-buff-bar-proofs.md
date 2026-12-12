# SOW 28: buff bar: pointer proofs

_Plan: ./plan.md · Stream B (./stream-B.md) · Depends on: SOW 27, parity SOW 09 (the glob entry) · Parallel-safe: no (stream order)_
_Status: todo · FINAL: its code was written and run by the architect (observed outputs below)_

## Goal
Real-mouse proofs: press a chip, rest the pointer for its tag, fold the bar.

## Files
create `scripts/spatial-pointer/proofs-buffs.mjs` (stream B's proof module; the entry loads it by glob).

## Steps
```js
import { check, mirror, press, status, waitWhere } from "./harness.mjs";

export const proofs = [
  {
    name: "buff-bar-select",
    page: "spatial-buff-bar",
    async run({ page }) {
      await press(page, { label: "Rainy day" });
      const said = await status(page);
      check(said === "Selected Rainy day", `status after pressing the Rainy day chip is "${said}", expected "Selected Rainy day"`);
      return `status "${said}"`;
    },
  },
  {
    name: "buff-bar-tag",
    page: "spatial-buff-bar",
    async run({ page }) {
      const before = await mirror(page, '[role="tooltip"]');
      check(before.length === 0, `no tag should be open before the pointer rests, ${before.length} are`);
      const at = await waitWhere(page, { label: "Rainy day" });
      check(at, "the Rainy day chip was not found");
      await page.mouse.move(at.x, at.y);
      // The tag comes in 150 ms after the pointer rests, and its text is on the mirror once it has.
      const tag = await page
        .waitForFunction(() => [...document.querySelectorAll('[role="tooltip"]')].map((node) => node.textContent).find((text) => text?.includes("Rice cannot dry on the road.")), null, { timeout: 8000 })
        .then((handle) => handle.jsonValue())
        .catch(() => null);
      check(tag, "resting the pointer on the Rainy day chip did not open its tag");
      await page.mouse.move(2, 2);
      await page.waitForFunction(() => document.querySelectorAll('[role="tooltip"]').length === 0, null, { timeout: 8000 }).catch(() => {});
      const after = await mirror(page, '[role="tooltip"]');
      check(after.length === 0, "the tag did not close when the pointer left");
      return `tag read "${tag}"; closed after the pointer left`;
    },
  },
  {
    name: "buff-bar-fold",
    page: "spatial-buff-bar",
    async run({ page }) {
      await page.getByText("Fold after 2", { exact: true }).click();
      await page.waitForTimeout(1200);
      const more = (await mirror(page, "button[data-spatial-mirror]")).find((node) => /more effects$/.test(node.text ?? ""));
      check(more?.text === "2 more effects", `folding after 2 should leave a "2 more effects" chip, got ${JSON.stringify(more?.text)}`);
      const items = await mirror(page, '[role="listitem"]');
      check(items.length === 3, `the list should hold 2 chips and the fold, it holds ${items.length}`);
      return `"${more.text}" in a list of ${items.length} items`;
    },
  },
];
```

## Acceptance checks
- [ ] `SPATIAL_POINTER_URL=http://localhost:4192/cozy-ui/ SPATIAL_POINTER_ONLY=buff-bar-select,buff-bar-tag,buff-bar-fold node scripts/spatial-pointer-proof.mjs /tmp/bb-proof` prints `PASS buff-bar-select: status "Selected Rainy day"`, `PASS buff-bar-tag: tag read "Rainy day DEBUFF. Rice cannot dry on the road.. <n>s left"; closed after the pointer left`, `PASS buff-bar-fold: "2 more effects" in a list of 3 items` and `3 of 3 proofs passed.` (observed).
- [ ] Negative: change `onPress: () => onSelect?.(buff)` to `onPress: () => undefined` in `spatial-buff-bar.tsx` (specified, not run): `FAIL buff-bar-select: status after pressing the Rainy day chip is "Rest the pointer on a chip for its tag"`.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
