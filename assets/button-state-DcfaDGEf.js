var e=`// The numbers of .cz-button and of its small size (src/styles/components.css, the 2D button; glass.css for the
// capsule), as SpatialButton draws them and as whoever lays buttons out on a board measures them: the item card's
// actions, the gallery viewer's prev and next, the character sheet's actions.
// Dependency-free: the PR workflow runs the tests without node_modules.

/** The 2D Button's two sizes, as the kit's own components use them: the default one is md. */
export type ButtonSize = "md" | "sm";

/** .cz-button, and .cz-button--sm. Lengths in design px. */
export const BUTTON = {
  /** .cz-button: min-width var(--cz-size-touch). */
  minWidth: 44,
  /** .cz-button: border var(--cz-border-thick) solid. A glass capsule has none (glass.css: border-width: 0). */
  border: 3,
  /** The room either side of a label: .cz-button padding 0 var(--cz-space-5); .cz-button--sm padding 0 var(--cz-space-3). */
  padX: { md: 20, sm: 12 },
  /** How tall a button is at least: .cz-button min-height var(--cz-size-control-md); .cz-button--sm var(--cz-size-control-sm). */
  minHeight: { md: 48, sm: 36 },
  /**
   * The room a button keeps under itself, that its wall and contact shadow stay inside the layout: .cz-button
   * margin-bottom calc(var(--cz-depth-lift) + 4px); .cz-button--sm calc(var(--cz-depth-lift-sm) + 3px).
   */
  marginBottom: { md: 7 + 4, sm: 5 + 3 },
  /** How far the block stands on its wall at rest: .cz-button --lift var(--cz-depth-lift); .cz-button--sm var(--cz-depth-lift-sm). */
  lift: { md: 7, sm: 5 },
  /** Hovered, a button stands 2px higher: md var(--cz-depth-lift-hover); sm calc(var(--cz-depth-lift-sm) + 2px). */
  hoverLift: { md: 9, sm: 5 + 2 },
  /** .cz-button::before, the specular glint bar: top 4px, left 10px, height 4px. */
  glint: { top: 4, left: 10, height: 4 },
  /** .cz-button--sm::before: top 3px, left 6px, height 3px (its width is the button's own). */
  glintSm: { top: 3, left: 6, height: 3 },
} as const;

/**
 * How wide a button of \`size\` is for a label \`text\` design px wide, as the 2D one lays out: the label, the room
 * either side of it, and the border where the material draws one (a glass capsule draws none), and never narrower
 * than --cz-size-touch.
 */
export function buttonWidth(text: number, size: ButtonSize, glass: boolean): number {
  return Math.max(BUTTON.minWidth, text + 2 * BUTTON.padX[size] + (glass ? 0 : 2 * BUTTON.border));
}
`;export{e as default};