// The kit's tooltip (.cz-tooltip in components.css, drawn in 2D by src/components/ui/tooltip.tsx on Radix): a little
// tag that swings in beside the control it explains when the pointer rests on the control, or at once when the
// keyboard reaches it. The board, where it stands, how it comes in and goes out and how it is read are
// SpatialLayer's, once, from the rule (LAYER_RULE.tooltip); this is the rest: when the tag opens
// (tooltip-state.ts), how wide it is, and the control it explains, which goes on telling what it is doing
// through SpatialTriggerContext without knowing what wraps it.
import * as React from "react";
import * as THREE from "three";
import type { CozySpatialMaterial } from "../material";
import { SpatialTriggerContext, useSpatialTrigger } from "../input";
import { SPATIAL_HOLDS_TRIGGER, SpatialLayer } from "../layer";
import { LAYER_RULE } from "../layer-rule";
import type { SpatialLayerSide } from "../layer-layout";
import { spatialBorderPx } from "../surface";
import { useCozySpatialTheme } from "../theme";
import { reduceTooltip, TOOLTIP } from "../tooltip-state";
import { SpatialText, useSpatialMeasure } from "../text";

export type SpatialTooltipProps = {
  /**
   * The one control the tooltip explains (a SpatialButton, a SpatialCheckbox, ...): a control built on
   * useSpatialControl, which tells the tooltip what it is doing. It stands where it would without the tooltip.
   */
  children: React.ReactElement;
  /** What the tooltip says. Assistive technology reads it as the control's tooltip. */
  content: string;
  /** The side of the control the tag stands on. The 2D default: "top". */
  side?: SpatialLayerSide;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** TooltipProvider's delayDuration: how long the pointer rests on the control before the tag comes in, in ms. */
  delay?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
};

/** Runs `effect` when `value` is no longer what it was on the render before, and not on the first one: a tag that starts open is not closed for a pointer that was never there. */
function useOnChange<T>(value: T, effect: (value: T) => void) {
  const last = React.useRef(value);
  const run = React.useRef(effect);
  run.current = effect;
  React.useEffect(() => {
    if (last.current === value) return;
    last.current = value;
    run.current(value);
  }, [value]);
}

function SpatialTooltip({ children, content, side = "top", open: controlledOpen, defaultOpen = false, onOpenChange, delay = TOOLTIP.delay, material }: SpatialTooltipProps) {
  // What the control is doing, told through the context it is given below.
  const trigger = useSpatialTrigger();
  const { tokens, colors } = useCozySpatialTheme(material);
  const measure = useSpatialMeasure();
  // The control's own group: what it draws is what the tag is stood beside.
  const control = React.useRef<THREE.Group>(null);

  // ---- when the tag opens (tooltip-state.ts)

  const [wanted, setWanted] = React.useState({ open: defaultOpen });
  const hovered = trigger.state?.hovered ?? false;
  const focused = trigger.state?.focused ?? false;
  const pressed = trigger.state?.pressed ?? false;
  useOnChange(hovered, (on) => setWanted((state) => reduceTooltip(state, { type: "hover", on })));
  useOnChange(focused, (on) => setWanted((state) => reduceTooltip(state, { type: "focus", on })));
  useOnChange(pressed, (press) => {
    if (press) setWanted((state) => reduceTooltip(state, { type: "press" }));
  });
  // The pointer rests on the control for `delay`: then, and not before, the tag is told it may come in.
  React.useEffect(() => {
    if (!hovered) return;
    const timer = window.setTimeout(() => setWanted((state) => reduceTooltip(state, { type: "tick", ms: delay })), delay);
    return () => window.clearTimeout(timer);
  }, [hovered, delay]);

  // The app is told when the tag opens or closes by itself, not when it is told the same thing twice.
  const told = React.useRef(onOpenChange);
  told.current = onOpenChange;
  const last = React.useRef(wanted.open);
  React.useEffect(() => {
    if (last.current === wanted.open) return;
    last.current = wanted.open;
    told.current?.(wanted.open);
  }, [wanted.open]);
  const open = controlledOpen ?? wanted.open;

  // ---- how wide the tag is

  // .cz-tooltip: max-width 260px. A line that fits has only its own width round it, inside the border and the padding.
  const { padding } = LAYER_RULE.tooltip;
  const border = spatialBorderPx("tag", colors.isGlass, tokens);
  const round = 2 * border + padding.left + padding.right;
  const room = TOOLTIP.maxWidth - round;
  const line = measure(content, "tooltip");
  const fits = line.width <= room;
  // One that does not wraps inside the full width of the tag.
  const text = fits ? line : measure(content, "tooltip", room);
  const width = fits ? line.width + round : TOOLTIP.maxWidth;

  return (
    <>
      <group ref={control} userData={SPATIAL_HOLDS_TRIGGER}>
        <SpatialTriggerContext.Provider value={trigger.context}>{children}</SpatialTriggerContext.Provider>
      </group>
      {/* The tag: its look, its place beside the control, its swing in and its fade out are the layer's, from the rule. */}
      <SpatialLayer
        kind="tooltip"
        size={{ width, height: "auto" }}
        anchor={control}
        side={side}
        open={open}
        onOpenChange={(next) => setWanted({ open: next })}
        label={content}
        material={material}
      >
        {/* .cz-tooltip: size-sm on a line 1.4 times its size, in --cz-tooltip-text (the ink of the tag). */}
        <SpatialText variant="tooltip" box={{ x: 0, y: 0, width: width - round, height: text.height }} maxWidth={width - round}>
          {content}
        </SpatialText>
      </SpatialLayer>
    </>
  );
}

export { SpatialTooltip };
