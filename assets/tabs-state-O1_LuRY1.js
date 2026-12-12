var e=`// The arithmetic of the kit's tabs (.cz-tabs__* in components.css and glass.css, drawn in 2D by
// src/components/ui/tabs.tsx): how wide a trigger is, how big the list's tray is, and where the one raised
// indicator rides — under the active trigger, 3px above its top, as the 2D list measures it. The list hides
// its scrollbar (scrollbar-width: none): the one place the kit does. Dependency-free: pnpm test.

/** .cz-tabs__list and .cz-tabs__trigger, as the rules write them. */
export const TABS = {
  /** .cz-tabs__list: padding: 7px var(--cz-space-1) 9px. */
  padTop: 7,
  padX: 4,
  padBottom: 9,
  /** .cz-tabs__trigger svg: 26px square, beside the label on the trigger's --cz-space-2 gap. */
  glyph: 26,
  /** .cz-tabs__indicator: box-shadow 0 4px 0 var(--cz-outline) — the drop the flat indicator paints. */
  indicatorDrop: 4,
  /** .cz-tabs__indicator: inset 0 -3px 0 rgb(0 0 0 / 0.08) — the lip inside its lower edge. */
  indicatorLip: 3,
  indicatorLipAlpha: 0.08,
  /** The indicator rides 3px above its trigger's top (the 2D list translates it by the trigger's y - 3). */
  indicatorUp: 3,
  /** .cz-tabs__trigger[data-state="active"]: translate: 0 -3px — the active label rises onto the indicator. */
  activeRise: 3,
} as const;

/** The animation the active panel comes in with, as .cz-tabs__content[data-state="active"] plays it. */
export const TABS_ANIMATION = { content: "cz-rise var(--cz-motion-base) var(--cz-motion-ease-out)" } as const;

/** What the indicator paints itself with in plastic, as its rule writes it: the satin dome over the surface
 * (its background), the drop it throws on the tray and the light it throws over what it slides across. */
export const TABS_PAINT = {
  indicatorDrop: "0 4px 0 var(--cz-outline)",
  indicatorContact: "0 8px 8px -4px var(--cz-contact)",
} as const;

/** A box of the tabs, in design px from its top-left corner. */
export type TabsBox = { x: number; y: number; width: number; height: number };

/** How wide a trigger is (.cz-tabs__trigger: padding 0 var(--cz-space-4), the 26px glyph on the
 * --cz-space-2 gap before its label), and how tall (min-height var(--cz-size-touch)). */
export function triggerSize(
  labelWidth: number,
  tokens: { space: Record<"2" | "4", number>; size: { touch: number } },
  glyph = false,
): { width: number; height: number } {
  return {
    width: 2 * tokens.space["4"] + (glyph ? TABS.glyph + tokens.space["2"] : 0) + labelWidth,
    height: tokens.size.touch,
  };
}

/** The box the indicator rides in, from its trigger's: the same, 3px above its top, as the 2D list's
 * translate reads. */
export function indicatorBoxOf(trigger: TabsBox): TabsBox {
  return { x: trigger.x, y: trigger.y - TABS.indicatorUp, width: trigger.width, height: trigger.height };
}

/** How big the tray is (.cz-tabs__list): its border, the padding of 7px, --cz-space-1 and 9px round the
 * triggers, laid side by side on the --cz-space-1 gap. */
export function traySize(
  triggerWidths: number[],
  tokens: { border: { thick: number }; space: Record<"1", number>; size: { touch: number } },
  border: number = tokens.border.thick,
): { width: number; height: number; triggerHeight: number } {
  const triggerHeight = tokens.size.touch;
  const width = 2 * border + 2 * TABS.padX + triggerWidths.reduce((sum, width) => sum + width, 0) + Math.max(0, triggerWidths.length - 1) * tokens.space["1"];
  const height = 2 * border + TABS.padTop + triggerHeight + TABS.padBottom;
  return { width, height, triggerHeight };
}
`;export{e as default};