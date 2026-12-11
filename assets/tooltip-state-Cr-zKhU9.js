var e=`// The arithmetic of the kit's tooltip (src/components/ui/tooltip.tsx, on Radix): when the tag opens and when it
// closes, and the two numbers of the 2D one the board is cut by. Pure state, as open-state.ts: SpatialTooltip
// reads it, and the tests hold it against the 2D component and the .cz-tooltip rule.
// Dependency-free: the PR workflow runs the tests without node_modules.

/** What the 2D tooltip is given: TooltipProvider's delayDuration, and .cz-tooltip's max-width. */
export const TOOLTIP = {
  /** How long the pointer rests on the trigger before the tag comes in, in ms. The keyboard does not wait. */
  delay: 120,
  /** .cz-tooltip: max-width 260px. A line that fits has only its own width round it; a longer one wraps inside it. */
  maxWidth: 260,
} as const;

export type TooltipState = { open: boolean };

/** A closed tooltip. */
export const TOOLTIP_CLOSED: TooltipState = { open: false };

/** What happens to the trigger of a tooltip, as useSpatialControl reports it through SpatialTriggerContext. */
export type TooltipEvent =
  /** The pointer came to rest on the trigger, or left it. */
  | { type: "hover"; on: boolean }
  /** The keyboard focus came to the trigger, or left it. */
  | { type: "focus"; on: boolean }
  /** The trigger was pressed. */
  | { type: "press" }
  /** The pointer has rested on the trigger for \`ms\`. */
  | { type: "tick"; ms: number };

/**
 * Where a tooltip stands after what happened to its trigger, as the 2D one does (Radix):
 * - A pointer that rests on the trigger opens the tag after \`delayMs\`; it is told by a tick, once the pointer has
 *   rested that long.
 * - The keyboard opens it at once: a focus that comes opens, one that leaves closes.
 * - A pointer that leaves closes, whoever opened it, and so does a press on the trigger: what is pressed needs no
 *   explaining. What changes nothing returns the state it was given.
 */
export function reduceTooltip(state: TooltipState, event: TooltipEvent, delayMs: number = TOOLTIP.delay): TooltipState {
  switch (event.type) {
    case "hover":
      return event.on ? state : TOOLTIP_CLOSED;
    case "focus":
      return event.on ? { open: true } : TOOLTIP_CLOSED;
    case "tick":
      return !state.open && event.ms >= delayMs ? { open: true } : state;
    case "press":
      return TOOLTIP_CLOSED;
  }
}
`;export{e as default};