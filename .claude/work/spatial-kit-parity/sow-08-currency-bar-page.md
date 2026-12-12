# SOW 08: the wallet bar's docs page: entry and demo

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 07 (and so 01 to 06) · Parallel-safe: no: it needs the component_
_Status: todo · Assignee: implementer_

## Goal
The page of `spatial-currency-bar` in the Game kit section of the docs: its entry (what it is, props, notes that say what is carried and what is not) and its demo, framed as PLAYBOOK section 11 says: the bar and three buttons placed by hand on the wall's band, at 1.5 m, readable at 390 px and at 1280 px in plastic and Liquid Glass. It serves "demos framed as PLAYBOOK section 11 says" and "the page says what is still missing".

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/docs/entries/spatial-currency-bar.ts` | below, verbatim |
| create | `src/docs/examples/spatial-currency-bar-demo.tsx` | below, verbatim |

## Steps
1. `src/docs/entries/spatial-currency-bar.ts`
```ts
import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-currency-bar",
  title: "Spatial Currency Bar",
  file: "spatial-currency-bar",
  section: "Game kit",
  order: 90,
  short: "3D Cozy wallet bar: a sunken pill chip per currency with its icon and a heavy amount that counts to its new value, optional caps, a + button, rising deltas and a not-enough shake.",
  card: {
    what: "The kit's wallet in depth: sunken pill chips on a 3px drop, the amount counting up while a delta pill rises off the chip.",
    props: "wallet, currencies, caps, onAdd, onCurrencySelect, highlight, compact, size, orientation, maxWidth",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Cozy wallet, the .cz-currency-bar of the kit with real depth: one pill chip for each currency in the wallet, with the currency's icon and its amount in the kit's heaviest weight. An amount that changes counts to its new value while a delta pill rises off the chip; a capped currency shows \"35 / 60\" and a thin bar; a chip is a button when you give onCurrencySelect, and carries a green + when you give onAdd. highlight turns one chip danger and shakes it, for \"not enough\". It reads to screen readers as a status that says each amount.",
  examples: [
    {
      id: "spatial-currency-bar-demo",
      description: "Earn and spend coins and watch the amount count and the delta rise; press a + to add to a currency, press a chip, and press Not enough to shake the gems. Switch Vertical for the column.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialCurrencyBar } from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialCurrencyBar wallet={{ coin: 1250, gem: 40 }} caps={{ gem: 100 }} onAdd={(id) => buyMore(id)} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "wallet", type: "Record<string, number>", default: "required", description: "How much of each currency the player has: { coin: 1250, gem: 40 }." },
    { name: "currencies", type: "Record<string, Currency>", default: "coin and gem", description: "Currency definitions by id: label, icon (a React node that renders one <svg>, or an image URL) and color. The kit's own art, which draws with var(--cz-outline), keeps its outline." },
    { name: "show", type: "string[]", default: "the wallet's keys", description: "Which currencies to show, in this order." },
    { name: "onAdd / addable", type: "(id) => void / string[]", default: "", description: "Puts a green + on each chip (or those in addable). Gets the currency id." },
    { name: "caps", type: "Record<string, number>", default: "", description: "Upper limit per currency: shows \"35 / 60\" and a thin bar, which turns success-green when full." },
    { name: "highlight / onHighlightEnd", type: "string | null / (id) => void", default: "null", description: "Turns this chip danger and shakes it, once each time it changes to a currency id. Set it back to null in onHighlightEnd so the same id can fire again." },
    { name: "compact", type: "boolean", default: "false", description: "Short amounts: 12500 shows as 12.5K." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "The bar's font size (--cb-fs 14, 16 or 20px); every length of a chip is in em of it." },
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Chips in a row, or in a column stretched to the widest." },
    { name: "maxWidth", type: "number", default: "one line", description: "The widest a row of chips may be, in design px (the 2D bar's max-width: 100%): a chip that would pass it begins a new line. On a board (`box`) it is the box's width." },
    { name: "onCurrencySelect", type: "(id) => void", default: "", description: "Makes each chip a button (to open the shop on that currency)." },
    { name: "labels", type: "Partial<CurrencyBarLabels>", default: "the 2D strings", description: "Overrides any built-in string: label, add, amount, amountOfMax, gained, lost." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror; every chip takes `${id}-${currencyId}`." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: a floating pill of frosted glass." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box / lift", type: "SpatialBox / number", default: "", description: "Where the bar stands on a board, in design px, centred on the box; how far it stands off the face. `position` is then not read." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.cz-currency`: every length the rule writes in em is held in `currency-bar-state.ts` and resolved against the bar's font size (--cb-fs), the chip is 2.75em tall at least, and the icon is 1.7em.",
    "A chip is as wide as its final amount: the count runs inside it, so the bar does not shift while a number counts (the 2D chip grows with its digits). Under `prefers-reduced-motion` the amount is simply the new one.",
    "Each animation is the rule's own shorthand read by `kitAnimation`: `cz-currency-rise` for the delta pill, `cz-currency-shake-a` and `-b` for the alert.",
    "On the SpatialA11yMirror a chip is a status that says its amount and, once the changes have settled, what changed (\"Coins up 50, now 1,300\"); a chip with onCurrencySelect is a button, the + a button named \"Get more Coins\". The 2D bar's role=\"group\" name \"Wallet\" is not carried yet: the mirror's groups hold controls only.",
    "Chips wrap and centre as the 2D bar's do: a horizontal row that would pass `maxWidth` (or the width of the `box` it stands in) begins a new line, the chips of a line are centred on it, and a vertical bar stacks them. With neither `maxWidth` nor `box` the row is one line.",
    "The wallet is a bar of a few chips, not a `SpatialList` in a `SpatialScroller` (PLAYBOOK section 4): it is not a list a player scrolls, and a wallet holds a handful of currencies. A game with a long list of currencies shows them in a list of its own.",
    "The + button carries the rule's drop (3px hovered, none pressed) but not its 1px lift and 2px sink.",
    "A chip whose icon is an image URL draws it with SpatialImage; an icon that is a React node must render one <svg>.",
  ],
};
```
2. `src/docs/examples/spatial-currency-bar-demo.tsx`
```tsx
import * as React from "react";
import { SpatialButton, SpatialCurrencyBar } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import { CURRENCIES, START_WALLET } from "./economy-data";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
/** The bar stands in the upper half of what the camera shows, the buttons under it. */
const BAR_AT: [number, number, number] = [0, STAGE.floor + (STAGE.top - STAGE.floor) * 0.66, 0.02];
const BUTTONS_Y = STAGE.floor + (STAGE.top - STAGE.floor) * 0.26;
const COLUMNS = [-0.5, 0, 0.5];
/** The column of chips stands at the left of the wall and the buttons in a column at the right: three chips stacked are as tall as the wall shows. */
const MIDDLE = (STAGE.floor + STAGE.top) / 2;
const COLUMN_AT: [number, number, number] = [-0.5, MIDDLE, 0.02];
/** Where the three buttons stand: in a row under the bar, or in a column beside the stacked chips. */
const buttonAt = (index: number, vertical: boolean): [number, number, number] => (vertical ? [0.5, MIDDLE + (1 - index) * 0.22, 0.02] : [COLUMNS[index], BUTTONS_Y, 0.02]);

export default function SpatialCurrencyBarDemo() {
  const [wallet, setWallet] = React.useState(START_WALLET);
  const [highlight, setHighlight] = React.useState<string | null>(null);
  const [vertical, setVertical] = React.useState(false);
  const [status, setStatus] = React.useState("Press a chip, a +, or a button below");
  const add = (id: string, amount: number) => setWallet((w) => ({ ...w, [id]: Math.max(0, Math.min(id === "energy" ? 60 : Infinity, (w[id] ?? 0) + amount)) }));

  return (
    <SpatialDemoFrame
      toggles={[{ id: "vertical", label: "Vertical", checked: vertical, onChange: setVertical }]}
      status={status}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <CozyConsole />
      <SpatialCurrencyBar
        id="demo-wallet"
        wallet={wallet}
        currencies={CURRENCIES}
        caps={{ energy: 60 }}
        addable={["coin", "gem"]}
        orientation={vertical ? "vertical" : "horizontal"}
        position={vertical ? COLUMN_AT : BAR_AT}
        onAdd={(id) => {
          add(id, id === "energy" ? 10 : 100);
          setStatus(`Added to ${CURRENCIES[id]?.label ?? id}`);
        }}
        onCurrencySelect={(id) => setStatus(`Opened the shop on ${CURRENCIES[id]?.label ?? id}`)}
        highlight={highlight}
        onHighlightEnd={() => setHighlight(null)}
      />
      <SpatialButton id="demo-wallet-earn" label="Earn 50 coins" variant="success" width={0.42} position={buttonAt(0, vertical)} onPress={() => (add("coin", 50), setStatus("Earned 50 coins"))} />
      <SpatialButton id="demo-wallet-spend" label="Spend 300" variant="outline" width={0.42} position={buttonAt(1, vertical)} onPress={() => (add("coin", -300), setStatus("Spent 300 coins"))} />
      <SpatialButton id="demo-wallet-short" label="Not enough" variant="destructive" width={0.42} position={buttonAt(2, vertical)} onPress={() => (setHighlight("gem"), setStatus("Not enough gems"))} />
    </SpatialDemoFrame>
  );
}
```
3. Check-only collect (protocol step 3), but keep the generated `src/spatial/index.ts` until step 4 is done: the demo imports `SpatialCurrencyBar` from `@/spatial`, which exists only once collect has written it.

Known traps: (a) The entry's `order: 90` is chosen so that no other Game kit page shares it (`spatial-collect` fails with `... share order N in one section`; the plan's order table reserves ranges per batch). (b) The demo uses the 2D demos' own `CURRENCIES` and `START_WALLET` (`./economy-data`): the energy icon draws with `var(--cz-outline)`, which is what SOW 01 fixed; do not replace it. (c) The demo's `status` text is what the pointer proof (SOW 09) reads: `Added to Coins`, `Opened the shop on Gems`, `Not enough gems`; keep them exactly. (d) The vertical layout puts the buttons in a column at the right (`buttonAt`): three chips stacked are as tall as the wall's band, a row of buttons under them would overlap.

## Acceptance checks
- [ ] `pnpm -s spatial:collect` ends with `√ Building registry.`; `git status --short` then lists the five generated paths of protocol step 2 plus `public/r/spatial-currency-bar.json`.
- [ ] `npx tsc -b` prints nothing (with the generated `index.ts` in place).
- [ ] `node --import ./tests/resolve-ts.mjs scripts/spatial-collect.mjs --check` prints `spatial-collect: 43 Spatial components, 100 foundation files, 113 component pages, everything is in step` (observed, with SOW 01 to 08 applied on the base of this plan) and exits 0.
- [ ] Full suite: `node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs 2>&1 | grep -E "^# (tests|pass|fail|skipped)"` prints `# tests 623`, `# pass 622`, `# fail 0`, `# skipped 1` (observed on base 597 plus 26 new tests).
- [ ] Negative: in the entry change `order: 90,` to `order: 40,`; `node --import ./tests/resolve-ts.mjs scripts/spatial-collect.mjs --check` prints `spatial-collect: spatial-inventory and spatial-currency-bar share order 40 in one section` (observed). Put it back.
- [ ] Visual. Start your server as in SOW 01 (port 4191), then for each of the four views run `node /home/user/cozy-ui/.claude/work/spatial-kit-parity/tools/shoot.cjs http://localhost:4191/cozy-ui/docs/components/spatial-currency-bar /tmp/cb-<name>.png <width> [--glass]` with (name, width, flag) = (plastic-1280, 1280), (glass-1280, 1280, --glass), (plastic-390, 390), (glass-390, 390, --glass); each prints `no page errors`. Read each image. Expect: three pill chips in a row, centred, in the upper half of the wall (coin `1,250` with a green +, gem `40` with a green +, energy `35 / 60` with a thin green bar under it and no +), icons with a dark outline; three buttons under them (`Earn 50 coins`, `Spend 300`, `Not enough`); at 390 px the same, smaller, nothing cut off; under glass the chips are pale frosted pills with no dark drop. A delta pill and the shake last about a second and are gone before a screenshot; to see them, lengthen `rise` to `40s` in `currency-bar-state.ts` for the check only (the pill `+50` then stands above the coin chip after `--click "Earn 50 coins"`), and put it back (the unit test fails if you forget: `plastic.declares` is read against the stylesheet, and `git diff` shows it).
- [ ] After the visual checks undo the generated files (protocol step 3), stop your server, delete `vite.sow.config.ts`.

## Do not touch
The component, state, paint and parts files; `src/docs/entries/spatial/*`; `src/docs/content.ts`; generated files (they are discarded).

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 10).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
