# SOW 05: the wallet chip's parts: the count, the delta pill, the + button, `At`

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 04 · Parallel-safe: no: SOW 06 imports these four exports; yes with SOW 01 to 03_
_Status: todo · Assignee: implementer_

## Goal
The pieces of a chip that stand apart from the bar's layout, in a module of their own so the component stays under 400 lines: the amount counting to its new value on the frame loop (`useCount`), the delta pill that rises off a chip on the rule's `cz-currency-rise` (`DeltaPill`), the green + button that sinks when pressed (`AddButton`), and `At`, which stands what it holds at a box of the face it is on. `At` is the general answer to "the frame is the surface's, so a hook that reads it must run inside it": the next twins reuse it.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/spatial/currency-bar-parts.tsx` | below, verbatim |

## API (exact)
```ts
export function useCount(target: number): number;
export function DeltaPill(props: { delta: CurrencyDelta; compact: boolean; size: CurrencyBarSize; chipHeight: number; material?: CozySpatialMaterial }): JSX.Element;
export function At(props: { box: SpatialBox; lift?: number; children: React.ReactNode }): JSX.Element | null;
export function AddButton(props: { id: string; label: string; box: SpatialBox; onPress: () => void; size: CurrencyBarSize; material?: CozySpatialMaterial }): JSX.Element | null;
```

## Steps
1. Create `src/spatial/currency-bar-parts.tsx` with exactly:
```tsx
// The pieces of the wallet bar's chip that stand apart from the bar's own layout (spatial-currency-bar.tsx): the
// amount counting to its new value on the frame loop, the delta pill that rises off a chip (.cz-currency__delta,
// cz-currency-rise), the green "+" of a chip (.cz-currency__add) and `At`, which stands what it holds at a box of the
// face it is on. Every length and word is the rule's, read once in currency-bar-state.ts.
import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { CURRENCY_ANIMATION, CURRENCY_FONT, CURRENCY_RULE, CURRENCY_TIMING, countAt, deltaText, type CurrencyBarSize, type CurrencyDelta } from "./currency-bar-state";
import { SpatialGlyph } from "./glyph";
import { useSpatialControl } from "./input";
import { prefersReducedMotion, type CozySpatialMaterial } from "./material";
import { SpatialPoseGroup } from "./pose-group";
import { SpatialSurface, useSpatialFrame, type SpatialBox } from "./surface";
import { SpatialText, useSpatialMeasure } from "./text";
import type { SpatialTextStyle } from "./text-style";
import { useCozySpatialTheme } from "./theme";
import { useKitAnimation, useSpatialPose } from "./use-motion";

/** The amount shown while it counts to `target`, on the frame loop; at once under reduced motion. */
export function useCount(target: number): number {
  const [shown, setShown] = React.useState(target);
  const current = React.useRef(target);
  const run = React.useRef<{ from: number; to: number; elapsed: number } | null>(null);
  React.useEffect(() => {
    if (current.current === target) {
      run.current = null;
    } else if (prefersReducedMotion()) {
      current.current = target;
      run.current = null;
      setShown(target);
    } else {
      run.current = { from: current.current, to: target, elapsed: 0 };
    }
  }, [target]);
  useFrame((_, delta) => {
    const counting = run.current;
    if (!counting) return;
    counting.elapsed += Math.min(delta, 0.1) * 1000;
    const next = countAt(counting.from, counting.to, counting.elapsed);
    if (next !== current.current) {
      current.current = next;
      setShown(next);
    }
    if (counting.elapsed >= CURRENCY_TIMING.countMs) run.current = null;
  });
  return shown;
}

/** A delta pill that rises off a chip and fades (.cz-currency__delta, cz-currency-rise). */
export function DeltaPill({ delta, compact, size, chipHeight, material }: { delta: CurrencyDelta; compact: boolean; size: CurrencyBarSize; chipHeight: number; material?: CozySpatialMaterial }) {
  const { tokens, px } = useCozySpatialTheme(material);
  const measure = useSpatialMeasure();
  const r = CURRENCY_RULE;
  const u = CURRENCY_FONT[size] * r.deltaEm;
  const style: SpatialTextStyle = { size: u, weight: tokens.font.weightHeavy, lineHeight: r.deltaLineHeight };
  const text = deltaText(delta.amount, compact);
  const block = measure(text, style);
  const width = block.width + 2 * r.deltaPadXEm * u + 2 * r.deltaBorder;
  const height = block.height + 2 * r.deltaPadY + 2 * r.deltaBorder;
  const rise = useSpatialPose(useKitAnimation(CURRENCY_ANIMATION.rise), delta.key);
  return (
    // .cz-currency__deltas: centred on the chip, its bottom edge on the chip's top.
    <group position={[0, (chipHeight / 2 + height / 2) * px(1), 0.004]}>
      <SpatialPoseGroup pose={rise} unit={px(1)}>
        <SpatialSurface
          size={[width * px(1), height * px(1)]}
          tone={delta.amount > 0 ? "success" : "danger"}
          material={material}
          finish="plain"
          relief="flat"
          border={r.deltaBorder}
          band={0}
          radius={tokens.radius.full}
          animate={false}
        >
          <SpatialText variant={style} box={{ x: 0, y: 0, width, height }} align="center">
            {text}
          </SpatialText>
        </SpatialSurface>
      </SpatialPoseGroup>
    </group>
  );
}

/** What stands at a box of the face it is on: the frame is the surface's, so this runs inside it. */
export function At({ box, lift = 1, children }: { box: SpatialBox; lift?: number; children: React.ReactNode }) {
  const frame = useSpatialFrame();
  return frame ? <group position={frame.place(box, lift)}>{children}</group> : null;
}

/** The green "+" of a chip (.cz-currency__add): a round block on its drop, which sinks when pressed. */
export function AddButton({ id, label, box, onPress, size, material }: { id: string; label: string; box: SpatialBox; onPress: () => void; size: CurrencyBarSize; material?: CozySpatialMaterial }) {
  const { tokens, px, colors } = useCozySpatialTheme(material);
  const frame = useSpatialFrame();
  const { state, pointerHandlers } = useSpatialControl({ id, label, onPress });
  if (!frame) return null;
  const r = CURRENCY_RULE;
  const drop = state.phase === "pressed" ? r.addDropPress : state.phase === "hovered" ? r.addDropHover : r.addDrop;
  const glyph = r.addGlyphEm * CURRENCY_FONT[size];
  return (
    <SpatialSurface
      size={[box.width * px(1), box.height * px(1)]}
      tone="success"
      shape="circle"
      material={material}
      finish="plain"
      relief="raised"
      depth={Math.max(tokens.depth.press, drop)}
      wall={colors.outline}
      band={0}
      border={r.addBorder}
      animate={false}
      focus={state.focused}
      handlers={pointerHandlers}
      hitPadding={tokens.space["1"]}
      position={frame.place(box, 1)}
    >
      <SpatialGlyph glyph="plus" size={glyph} />
    </SpatialSurface>
  );
}
```

Known traps: (a) `useSpatialFrame()` is `null` outside a `SpatialSurface`: that is why `At` and `AddButton` are components that run inside the chip's surface; calling `frame.place(...)` in the chip's own body places nothing (found by looking: the cap bar stood on the chip's centre). (b) `AddButton` takes `id`/`label`/`onPress` as props named so, because the pointer proofs find a control by the `label` prop of its component. (c) A pressed + button's drop is 0 in the rule but the surface's depth must stay at least `tokens.depth.press` (1): the `Math.max` is deliberate.

## Acceptance checks
- [ ] `npx tsc -b` prints nothing.
- [ ] `grep -c "^export function" src/spatial/currency-bar-parts.tsx` prints `4`.
- [ ] `grep -nE '"#[0-9a-fA-F]{3,8}"|rgba?\(' src/spatial/currency-bar-parts.tsx` prints nothing.
- [ ] Negative: change `r.addGlyphEm *` to `r.addGlyphEmX *`; `npx tsc -b` prints `src/spatial/currency-bar-parts.tsx(98,19): error TS2551: Property 'addGlyphEmX' does not exist on type ...` (observed). Put it back.
- [ ] Full suite, check-only collect: `# fail 0`.

## Do not touch
`currency-bar-state.ts` (SOW 04's), the component file (SOW 06's), generated files.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 09).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
