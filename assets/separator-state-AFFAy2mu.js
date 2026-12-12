var e=`// The kit's separator (.cz-separator in components.css, under Liquid Glass in glass.css, drawn in 2D by
// src/components/ui/separator.tsx): a carved groove 2px thick, painted with the words of its rule, and the
// light line its box-shadow throws beside it. Dependency-free: pnpm test.

/** How the groove runs. */
export type SeparatorOrientation = "horizontal" | "vertical";

/** .cz-separator[data-orientation="horizontal"]: height: 2px; the vertical one: width: 2px. */
export const SEPARATOR = { thickness: 2 } as const;

/** A groove of its own is as long as the block the 2D demo gives one: the full width of a max-w-sm (24rem). */
export const SEPARATOR_LENGTH = 384;

/** What .cz-separator paints itself with in plastic, as its rule writes it: the soft outline of the groove, and the light line under (or beside) it. */
export const SEPARATOR_PLASTIC = {
  background: "var(--cz-outline-soft)",
  horizontalLight: "0 1px 0 color-mix(in srgb, var(--cz-surface-top) 80%, transparent)",
  verticalLight: "1px 0 0 color-mix(in srgb, var(--cz-surface-top) 80%, transparent)",
} as const;

/** What it paints itself with under Liquid Glass. The glass sheet keeps one rule for both orientations, so the light line stands under the groove either way, as it is written. */
export const SEPARATOR_GLASS = {
  background: "color-mix(in srgb, var(--cz-outline) 18%, transparent)",
  light: "0 1px 0 rgb(255 255 255 / 0.45)",
} as const;
`;export{e as default};