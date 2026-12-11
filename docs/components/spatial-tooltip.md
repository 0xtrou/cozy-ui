# Spatial Tooltip

3D Cozy tooltip, the `.cz-tooltip` of the kit with real depth: a little tag in `--cz-tooltip` on a 4px outline, with an arrow to the control it explains, that swings in (`cz-swing`, on `--cz-motion-slow`) when the pointer has rested on the control for 120ms, or at once when the keyboard focus comes to it, and fades out when the pointer leaves. Wrap one control in it and say what the tooltip says: the board, where it stands beside the control, how it is read and how it moves are the floating layer's, from the rule.

Docs: https://framework.solo.engineer/cozy-ui/docs/components/spatial-tooltip/

Install: `npx shadcn@latest add Cozy-UI-Framework/cozy-ui/spatial-tooltip`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialButton, SpatialTooltip } from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
    <SpatialTooltip content="Save the village">
      <SpatialButton label="Save" variant="primary" />
    </SpatialTooltip>
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| children | `ReactElement` | `required` | The one control the tooltip explains (a SpatialButton, a SpatialCheckbox, ...). It stands where it would without the tooltip. |
| content | `string` | `required` | What the tooltip says. The tag is as wide as this line, up to 260px (.cz-tooltip max-width); a longer one wraps. Assistive technology reads it as role="tooltip". |
| side | `"top" \| "right" \| "bottom" \| "left"` | `"top"` | The side of the control the tag stands on, 6px away (TooltipContent's sideOffset). Where it would leave the frame it is turned to the side that keeps it inside. |
| open | `boolean` | `uncontrolled` | Opens and closes the tag yourself; leave it out and the pointer and the keyboard do. |
| defaultOpen | `boolean` | `false` | Whether the tag is open when it first appears. |
| onOpenChange | `(open: boolean) => void` | – | Called when the tag opens or closes by itself. |
| delay | `number` | `120` | How long the pointer rests on the control before the tag comes in, in ms (TooltipProvider's delayDuration). The keyboard does not wait. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic: a tag on a 4px outline with an arrow. Liquid Glass: a clear pill with the glass rim and the floating shadow, with no border and no arrow (glass.css). |

The tag is the kit's floating layer (`SpatialLayer`, kind `tooltip`): its look, its place, its swing in and its fade out are decided there from the rule, once, as they are for a popover, a menu, a dialog, a sheet and a toast.

When it opens is the arithmetic of `tooltip-state.ts`, as the 2D tooltip does it: a pointer that rests opens it after `delay`, a pointer that leaves closes it whoever opened it, a focus opens it at once, a press on the control closes it.

The control tells the tooltip what it is doing through `SpatialTriggerContext`, without knowing what wraps it: every control built on `useSpatialControl` can take a tooltip, and nothing in the control changes.

The text is size-sm on a line 1.4 times its size, in `--cz-tooltip-text`, as `.cz-tooltip` writes it.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so the tag is a real `role="tooltip"` node for screen readers. The control is not yet given `aria-describedby` on the mirror, as the 2D trigger is.

### Example

```tsx
import * as React from "react";
import { SpatialButton, SpatialCheckbox, SpatialText, SpatialTooltip, useCozySpatialTheme, useSpatialMeasure } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Width of the buttons of the demo, in metres, and the row they stand on. */
const WIDTH = 0.4;
const ROW = 0.36;
const COLUMNS = [-0.46, 0, 0.46];
/** Where the checkbox of the last row stands, in metres. */
const CHECK = { x: -0.3, y: 0.04, z: 0.02 };
/** .cz-checkbox: 28px square. */
const CHECK_SIDE = 28;
const WATER = "Water at dawn";

/** A checkbox and its name on one line: .cz-label sets them var(--cz-space-2) apart, centred on the line. */
function WaterRow({ water, onChange }: { water: boolean; onChange: (on: boolean) => void }) {
  const { tokens, px } = useCozySpatialTheme();
  const measure = useSpatialMeasure();
  // The name begins a gap past the checkbox's right edge; a text given only a position is centred on it.
  const caption = measure(WATER, "small");
  const left = CHECK.x + (CHECK_SIDE / 2 + tokens.space["2"]) * px(1);
  return (
    <>
      <SpatialTooltip content="Water the crops before the sun is high: a field that is watered in the morning grows a day sooner." side="bottom">
        <SpatialCheckbox id="demo-tooltip-water" label={WATER} checked={water} onCheckedChange={onChange} position={[CHECK.x, CHECK.y, CHECK.z]} />
      </SpatialTooltip>
      <SpatialText variant="small" tone="muted" position={[left + (caption.width / 2) * px(1), CHECK.y, CHECK.z]}>
        {WATER}
      </SpatialText>
    </>
  );
}

export default function SpatialTooltipDemo() {
  const [water, setWater] = React.useState(true);
  // One tag is open from the start, so the page shows the tag before anyone rests a pointer on it.
  const [shown, setShown] = React.useState(false);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setShown(true), 600);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <SpatialDemoFrame
      status={shown ? "Tooltip: Save the village" : "Rest the pointer on a control"}
      camera={{ position: [0.1, 0.5, 1.55], fov: 38 }}
      target={[0, 0.3, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <CozyConsole />
      {/* Above the control (the 2D default), open from the start: the tag and its arrow, standing off the console. */}
      <SpatialTooltip content="Save the village" defaultOpen>
        <SpatialButton id="demo-tooltip-save" label="Save" variant="primary" width={WIDTH} position={[COLUMNS[0], ROW, 0.02]} />
      </SpatialTooltip>
      {/* To the right of the control, and below it. */}
      <SpatialTooltip content="Plant rice in the plot you chose" side="right">
        <SpatialButton id="demo-tooltip-plant" label="Plant" variant="success" width={WIDTH} position={[COLUMNS[1], ROW, 0.02]} />
      </SpatialTooltip>
      <SpatialTooltip content="Nothing to undo yet" side="bottom">
        <SpatialButton id="demo-tooltip-undo" label="Undo" width={WIDTH} position={[COLUMNS[2], ROW, 0.02]} />
      </SpatialTooltip>
      {/* A line too long for one row wraps inside a tag 260px wide. */}
      <WaterRow water={water} onChange={setWater} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-tooltip.tsx)

```tsx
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
import { SpatialLayer } from "../layer";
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
      <group ref={control}>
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
```

npm: `import { SpatialTooltip } from "@0xtrou/cozy-ui/spatial"` (after `npm install @0xtrou/cozy-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/cozy-ui/fonts.css"` and `import "@0xtrou/cozy-ui/styles.css"`, or `"@0xtrou/cozy-ui/cozy.css"` on Tailwind CSS v4).
