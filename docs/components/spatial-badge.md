# Spatial Badge

3D Cozy badge, the .cz-badge of the kit with real depth: a chip sized by its label in --cz-border-thin and --cz-radius-sm, its face the rule's own --face under the satin dome with the two inset lines of its box-shadow, and 3px of outline thrown under it. Under Liquid Glass it lies flat, cut --cz-radius-full: the tint of --face (deepened for the prominent set, --cz-glass-tint-info for info), the kit's sheen and rim, and the rule's soft drop behind it. A bouncing chip plays cz-bob, the rule's own shorthand.

Docs: https://framework.solo.engineer/cozy-ui/docs/components/spatial-badge/

Install: `npx shadcn@latest add Cozy-UI-Framework/cozy-ui/spatial-badge`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialBadge, SpatialProvider } from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialBadge label="Ripe" variant="success" position={[-0.2, 0.3, 0]} />
    <SpatialBadge label="+120" variant="outline" bounce position={[0.2, 0.3, 0]} />
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | – | The one line the chip shows, in --fg, sized as .cz-badge sets its text (sm on a 1.4 line). |
| variant | `"default" \| "reward" \| "primary" \| "secondary" \| "success" \| "info" \| "accent" \| "destructive" \| "outline"` | `"default"` | The face and label colour of the chip, the rule's own --face and --fg. Default is the reward colour, and reward names it on its own (.cz-badge--reward); outline is the plain surface face with no shadow in plastic. |
| bounce | `boolean` | `false` | .cz-badge--bounce: the chip bobs gently on cz-bob to draw the eye. Use one at a time, as the 2D docs say. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Tactile plastic, or Liquid Glass: a flat capsule cut --cz-radius-full, tinted like the glass rule tints it, with the kit's sheen and rim. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| box | `SpatialBox` | – | Where the chip stands in the frame around it (useSpatialFrame), in design px: as big as the box. `position` is then not read. |
| lift | `number` | `0` | How far the chip stands off the face it is on, in design px, when `box` places it. |

Built from the same numbers as the 2D `.cz-badge`: 2px of vertical padding and --cz-space-3 of side padding round the label, a --cz-border-thin outline stands round all of it (none under Liquid Glass, where the rule takes it away and the chip rounds off to --cz-radius-full), the face is `var(--cz-shadow-plastic), var(--face)` — or the plain face of `.cz-badge--outline` — and the rule's two inset lines lie over it.

Every colour is the rule's own: the nine variants are the --face and --fg their rules set (reward and default are one face), read through the theme, and the chip is cut from the tone each face names — `.cz-badge--info` and `.cz-badge--accent` are tones of their own. Under Liquid Glass the prominent set (primary, success, info, destructive) keeps `--cz-glass-tint` of a face deepened toward the text, the soft set (default, reward, secondary, accent) keeps `--cz-glass-tint-soft`, and info keeps `--cz-glass-tint-info`, as glass.css:189 says.

`bounce` plays cz-bob, the rule's own shorthand (`cz-bob 1.6s ease-in-out infinite`), read by `kitAnimation` and looped with `useSpatialLoop`. Under `prefers-reduced-motion` nothing moves.

An icon inside a chip (`.cz-badge img`, `.cz-badge svg` at 1.1em) is not carried yet: the chip shows one line of text.

The blurred contact shadow of the rule (`0 7px 8px -4px var(--cz-contact)`) is not painted: it is the shadow the scene's directional light really casts on the block, as on every raised piece.

It takes no place on the SpatialA11yMirror, as the 2D chip takes no role: a badge is read with the text around it.

### Example

```tsx
import { SpatialBadge } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Where the columns of chips have their centres, in metres. */
const COLUMNS = [-0.63, -0.21, 0.21, 0.63];
/** Where the three rows stand. */
const ROWS = [0.44, 0.29, 0.13];
const AT = (column: number, row: number): [number, number, number] => [COLUMNS[column], ROWS[row], 0.02];

export default function SpatialBadgeDemo() {
  return (
    <SpatialDemoFrame
      status="The chip of the kit: its eight faces, and one that bounces."
      camera={{ position: [0.05, 0.4, 1.62], fov: 38 }}
      target={[0, 0.26, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <CozyConsole />
      {/* The variants of the chip, as the 2D demo lays them out. */}
      <SpatialBadge label="Reward" position={AT(0, 0)} />
      <SpatialBadge label="New" variant="primary" position={AT(1, 0)} />
      <SpatialBadge label="Level 7" variant="secondary" position={AT(2, 0)} />
      <SpatialBadge label="Ripe" variant="success" position={AT(3, 0)} />
      <SpatialBadge label="Rain soon" variant="info" position={AT(0, 1)} />
      <SpatialBadge label="Sunny" variant="accent" position={AT(1, 1)} />
      <SpatialBadge label="Wilted" variant="destructive" position={AT(2, 1)} />
      <SpatialBadge label="Plot 4" variant="outline" position={AT(3, 1)} />
      {/* One chip that bobs, as the 2D docs' BadgeBounce does. */}
      <SpatialBadge label="+120" variant="outline" bounce position={[0, ROWS[2], 0.02]} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-badge.tsx)

```tsx
// The kit's badge with real depth (.cz-badge in components.css, drawn in 2D by src/components/ui/badge.tsx):
// a small raised chip in --cz-border-thin and --cz-radius-sm, its face the rule's own --face under the satin
// dome, with the two inset lines and the 3px drop of outline its box-shadow throws. A bouncing badge plays
// cz-bob, the rule's own shorthand, read by kitAnimation. Under Liquid Glass the chip is a flat capsule cut
// --cz-radius-full: the surface paints the tint of --face (deepened for the prominent set, at
// --cz-glass-tint-info for info), the kit's sheen and its rim, and the rule's soft drop falls behind the piece.
// It shows one line of text in --fg, as the 2D chip does; it is no control, and takes no place on the mirror.
import * as React from "react";
import { withVars } from "../css";
import { paintBackground } from "../gradient";
import { drawRoundedRect } from "../paint";
import { parseInsetShadows, paintInsetShadows } from "../shadows";
import { BADGE, BADGE_ANIMATION, BADGE_FACE, BADGE_FG, BADGE_GLASS, BADGE_OUTLINE, BADGE_PLASTIC, BADGE_TONE, badgeSize, type BadgeVariant } from "../badge-state";
import { SpatialCast } from "../cast";
import { SpatialPoseGroup } from "../pose-group";
import { SpatialSurface, useSpatialPlacement, type SpatialBox } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { useCozySpatialTheme } from "../theme";
import { useKitAnimation, useSpatialLoop } from "../use-motion";
import type { CozySpatialMaterial } from "../material";

export type SpatialBadgeProps = {
  /** The one line the chip shows, in --fg (.cz-badge's own text). */
  label: string;
  /** .cz-badge--*: the face and label colour of the chip. Default is the reward colour. */
  variant?: BadgeVariant;
  /** .cz-badge--bounce: the chip bobs gently to draw the eye. Use one at a time, as the 2D docs say. */
  bounce?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /**
   * Where the chip stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design
   * px: as big as the box, the way a chip is laid on a board. `position` is then not read.
   */
  box?: SpatialBox;
  /** How far the chip stands off the face it is on, in design px, when `box` places it. */
  lift?: number;
};

/**
 * 3D Cozy badge, the .cz-badge of the kit with real depth: the nine variants on their faces (reward and default
 * share one), the drop of outline under the chip in plastic, and a flat tinted capsule under Liquid Glass.
 * `bounce` plays cz-bob.
 */
function SpatialBadge({
  label,
  variant = "default",
  bounce = false,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  box,
  lift = 0,
}: SpatialBadgeProps) {
  const { tokens, px, colors, read } = useCozySpatialTheme(material);
  const measure = useSpatialMeasure();
  const glass = colors.isGlass;
  // .cz-badge: border var(--cz-border-thin) solid var(--cz-outline); glass.css: border-width 0.
  const border = glass ? 0 : tokens.border.thin;
  const padX = tokens.space["3"];
  // .cz-badge: font-size var(--cz-font-size-sm) on a line 1.4 times it, the tag's own measure.
  const text = measure(label, "tooltip");
  const own = badgeSize(text, padX, BADGE.padY, border);
  // On a board the chip is as big as its box says, in design px of the board; on its own it hugs its label.
  const placed = useSpatialPlacement(box, lift, position, px(1));
  const each = px(1);
  const size: [number, number] = placed.size ?? [px(own.width), px(own.height)];
  const width = size[0] / each;
  const height = size[1] / each;
  // .cz-badge: border-radius var(--cz-radius-sm); under Liquid Glass var(--cz-radius-full).
  const radius = glass ? tokens.radius.full : tokens.radius.sm;
  // The rule sets --face and --fg on the chip; the painters read its words through them.
  const reads = withVars(read, { "--face": BADGE_FACE[variant], "--fg": BADGE_FG[variant] });

  // The rule's own shorthand, played round after round while the chip bounces.
  const bob = useSpatialLoop(useKitAnimation(BADGE_ANIMATION.bounce), undefined, bounce);

  // What the face carries over the surface's own paint, in plastic alone: the dome over --face (or the plain
  // face of .cz-badge--outline) and the rule's two inset lines, laid from the padding edge as the 2D background
  // is. Under Liquid Glass the surface paints the tint, the sheen and the rim the glass rule gives.
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (glass) return;
      const pad = { x: border * k, y: border * k, w: (width - 2 * border) * k, h: (height - 2 * border) * k };
      // Laid out on the padding box and cut to the chip's own corners, as a background image is.
      ctx.save();
      drawRoundedRect(ctx, 0, 0, width * k, height * k, radius * k);
      ctx.clip();
      paintBackground(ctx, variant === "outline" ? BADGE_OUTLINE.background : BADGE_PLASTIC.background, reads, pad, k);
      paintInsetShadows(ctx, parseInsetShadows(variant === "outline" ? BADGE_OUTLINE.boxShadow : BADGE_PLASTIC.boxShadow), pad, k, Math.max(0, radius - border) * k);
      ctx.restore();
    },
    [glass, border, width, height, variant, reads, radius],
  );

  return (
    <SpatialPoseGroup pose={bob} unit={each}>
      <group position={placed.at} rotation={rotation} scale={scale}>
        {glass && variant !== "outline" && (
          // glass.css: box-shadow var(--cz-glass-rim), 0 3px 8px -3px rgb(0 0 0 / 0.25) — the rim is the
          // surface's own; the soft drop falls behind the flat capsule. The outline chip's rule gives no drop.
          <SpatialCast size={size} radius={radius} shadow={BADGE_GLASS.drop} />
        )}
        <SpatialSurface
          size={size}
          tone={BADGE_TONE[variant]}
          material={material}
          finish="plain"
          relief={glass ? "flat" : "raised"}
          // .cz-badge: 0 3px 0 var(--cz-outline) — the drop is the outline, as on every block whose wall it names.
          depth={BADGE.drop}
          wall={colors.outline}
          band={0}
          border={border}
          radius={radius}
          // glass.css .cz-badge--outline: background var(--cz-glass-fill), box-shadow var(--cz-glass-rim): the
          // white veil, not the tinted board the other chips are cut from.
          veil={glass && variant === "outline" ? "fill" : undefined}
          animate={false}
          paint={paint}
        >
          <SpatialText variant="tooltip" box={{ x: (width - text.width) / 2, y: 0, width: text.width, height }}>
            {label}
          </SpatialText>
        </SpatialSurface>
      </group>
    </SpatialPoseGroup>
  );
}

export { SpatialBadge };
```

npm: `import { SpatialBadge } from "@0xtrou/cozy-ui/spatial"` (after `npm install @0xtrou/cozy-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/cozy-ui/fonts.css"` and `import "@0xtrou/cozy-ui/styles.css"`, or `"@0xtrou/cozy-ui/cozy.css"` on Tailwind CSS v4).
