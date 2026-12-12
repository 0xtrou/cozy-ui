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
