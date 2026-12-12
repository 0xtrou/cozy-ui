# SOW 27: buff bar: docs entry and demo

_Plan: ./plan.md · Stream B (./stream-B.md) · Depends on: SOW 26 · Parallel-safe: no (stream order)_
_Status: todo · FINAL: its code was written and run by the architect (observed outputs below)_

## Goal
The page of `spatial-buff-bar` (Game kit, order 33).

## Files
create `src/docs/entries/spatial-buff-bar.ts`, `src/docs/examples/spatial-buff-bar-demo.tsx`.

## Steps
`src/docs/entries/spatial-buff-bar.ts`
```ts
import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-buff-bar",
  title: "Spatial Buff Bar",
  file: "spatial-buff-bar",
  section: "Game kit",
  order: 33,
  short: "3D Cozy buff bar: round chips for the effects on the player, each with its icon, a countdown ring, the time left, a count, and a tag that opens when the pointer rests on it.",
  card: {
    what: "The kit's buff bar in depth: round chips on a 3px drop with a ring that runs down, a time pill, a count and a tag.",
    props: "buffs, onExpire, onSelect, max, size, orientation, sort, emptyText, labels",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Cozy buff bar, the .cz-buffs of the kit with real depth: a round chip for each effect on the player, with its icon (or the first letter of its name), a ring that runs down as the effect runs out, the time left on a pill under it, a count for a stack and a minus for a debuff. An effect with under ten seconds left blinks; a permanent one has a dashed ring. Rest the pointer on a chip, or reach it by keyboard, and a tag opens with its name, what it does, where it is from and the time left. Debuffs come first, then the soonest to end; chips past `max` fold into a +3 chip. On the mirror the bar is a list, each chip an item with a button (when you give onSelect) or a picture.",
  examples: [{ id: "spatial-buff-bar-demo", description: "Four effects run down: one blinks near its end and wears off. Rest the pointer on a chip for its tag, press one, add a tea break, refresh all, and fold the bar after two chips." }],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialBuffBar } from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialBuffBar buffs={buffs} onExpire={(b) => remove(b.id)} onSelect={(b) => inspect(b.id)} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "buffs", type: "SpatialBuff[]", default: "required", description: "The active effects: id, name, icon (a node that renders one <svg>, or an image URL), kind (\"buff\" or \"debuff\"), stacks, endsAt (epoch ms; missing means permanent), duration, description, source. Remove expired ones in onExpire." },
    { name: "onExpire", type: "(buff) => void", default: "", description: "Called once when a buff's timer reaches 0; until you remove it the buff is hidden." },
    { name: "onSelect", type: "(buff) => void", default: "", description: "Makes the chips buttons." },
    { name: "max", type: "number", default: "all", description: "Most chips shown; the rest go into a +3 chip with a tag that lists them." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Chip diameter 40, 52 or 64px (--buff)." },
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "A row or a column." },
    { name: "sort", type: '"time" | "none"', default: '"time"', description: "Debuffs first, then the soonest to end, permanent last; or the order given." },
    { name: "emptyText", type: "string", default: "", description: "Shown when there are no effects. Default: nothing." },
    { name: "labels", type: "Partial<BuffBarLabels>", default: "the 2D strings", description: "Overrides any built-in string: bar, timeLeft, permanent, debuff, source, more." },
    { name: "id / material", type: "string / \"plastic\" | \"glass\"", default: "auto / inherits", description: "Stable id for SpatialA11yMirror; plastic or Liquid Glass." },
    { name: "position / rotation / scale / box / lift", type: "", default: "", description: "Placement, as every Spatial piece: in metres, or centred on a box of a board in design px." },
  ],
  notes: [
    "Every length is the rule's: the chip is --buff (40, 52, 64px) on a 3px drop that rises to 5px when hovered and sinks to 1px when pressed; the ring is the 2D svg's circle (r 17 of 40, stroke 4.5) painted by `ring-paint.ts`; the pills, the mark and the tag are the rule's rem and px, held to the stylesheet by the test.",
    "The tag is `SpatialTooltip` given rows: a head (name in 700, the count, DEBUFF at 0.72rem and 85%), the description, `From <source>`, the time left; it opens 150 ms after the pointer rests, at once for the keyboard, and is at most 280px wide.",
    "Not carried yet: a tap that pins the tag open on a touch device (the 2D one does); the glass border tint of a chip (`--tone` at 45%); the debuff's glass face (22% danger). Under glass the chip is the kit's glass slab and the ring is drawn as in plastic.",
    "On the SpatialA11yMirror the bar is a `list` named \"Active effects\"; each chip is a `listitem` that holds a button (with `onSelect`) or a picture (`img`) named as the 2D chip is: \"Well fed, ×2, Debuff, 1m 59s left\". A non-selectable chip is a picture on the mirror and takes no keyboard focus; the 2D one is focusable (tabIndex 0).",
    "Under `prefers-reduced-motion` the blink does not run.",
  ],
};
```
`src/docs/examples/spatial-buff-bar-demo.tsx`
```tsx
import * as React from "react";
import { SpatialBuffBar, SpatialButton, type SpatialBuff } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import { Grain, Sun } from "../art";
import { Lantern, Teapot } from "../art/game";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
const BAR_AT: [number, number, number] = [0, STAGE.floor + (STAGE.top - STAGE.floor) * 0.66, 0.02];
const BUTTONS_Y = STAGE.floor + (STAGE.top - STAGE.floor) * 0.24;

const art = (A: typeof Grain) => <A width="100%" height="100%" />;
const start = (): SpatialBuff[] => {
  const now = Date.now();
  return [
    { id: "fed", name: "Well fed", icon: art(Grain), description: "Crops grow 10% faster.", source: "Rice dumplings", endsAt: now + 120_000, duration: 120_000 },
    { id: "rain", name: "Rainy day", icon: art(Sun), kind: "debuff", description: "Rice cannot dry on the road.", endsAt: now + 45_000, duration: 45_000 },
    { id: "fest", name: "Festival spirit", icon: art(Lantern), stacks: 3, description: "Neighbours cheer you on.", source: "Lantern night" },
    { id: "tea", name: "Tea break", icon: art(Teapot), description: "A short rest restores energy.", source: "Jade teapot", endsAt: now + 12_000, duration: 12_000 },
  ];
};

export default function SpatialBuffBarDemo() {
  const [buffs, setBuffs] = React.useState<SpatialBuff[]>(start);
  const [fold, setFold] = React.useState(false);
  const [status, setStatus] = React.useState("Rest the pointer on a chip for its tag");
  const addTea = () =>
    setBuffs((list) => {
      const now = Date.now();
      return [...list.filter((b) => b.id !== "tea"), { id: "tea", name: "Tea break", icon: art(Teapot), description: "A short rest restores energy.", source: "Jade teapot", endsAt: now + 30_000, duration: 30_000 }];
    });
  return (
    <SpatialDemoFrame
      toggles={[{ id: "fold", label: "Fold after 2", checked: fold, onChange: setFold }]}
      status={status}
      camera={STAGE.camera}
      target={STAGE.target}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <CozyConsole />
      <SpatialBuffBar
        id="demo-buffs"
        buffs={buffs}
        max={fold ? 2 : undefined}
        position={BAR_AT}
        emptyText="No active effects."
        onExpire={(b) => {
          setBuffs((list) => list.filter((x) => x.id !== b.id));
          setStatus(`${b.name} wore off`);
        }}
        onSelect={(b) => setStatus(`Selected ${b.name}`)}
      />
      <SpatialButton id="demo-buffs-add" label="Add Tea break (30 s)" variant="success" width={0.56} position={[-0.34, BUTTONS_Y, 0.02]} onPress={() => (addTea(), setStatus("Added Tea break"))} />
      <SpatialButton id="demo-buffs-refresh" label="Refresh all" variant="outline" width={0.42} position={[0.3, BUTTONS_Y, 0.02]} onPress={() => (setBuffs(start()), setStatus("Refreshed all"))} />
    </SpatialDemoFrame>
  );
}
```

## Acceptance checks
- [ ] Check-only collect ends `√ Building registry.`; `npx tsc -b` prints nothing (with the generated index in place).
- [ ] `node tools/shoot.cjs http://localhost:4192/cozy-ui/docs/components/spatial-buff-bar /tmp/bb.png 1280` prints `no page errors`; read it: round chips with rings, the red debuff first with a minus, `×3` on the permanent one with a dashed ring, time pills under the timed ones, two buttons under (observed). Also 390 px and `--glass`.
- [ ] `node tools/dom.cjs http://localhost:4192/cozy-ui/docs/components/spatial-buff-bar` prints `<div role=list label="Active effects">` holding `listitem`s each with a button named like `Rainy day, Debuff, 40s left` (observed).
- [ ] Negative: set `order: 33` to `order: 40` (inventory's): `spatial-collect --check` prints `share order 40 in one section`.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
