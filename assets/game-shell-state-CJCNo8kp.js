var e=`// The arithmetic of the kit's game shell (.cz-gameshell in components.css, drawn in 2D by
// src/components/ui/game-shell.tsx): the lengths its rules write, the declarations its panels, overlays and HUD are
// drawn with (held to the stylesheet by tests/spatial-game-shell.test.mjs), the layer stack the 2D shell keeps (LIFO,
// copied from src/lib/layer-stack.ts and held to it by the test), what Escape does, and when focus returns to the
// stage. Dependency-free: pnpm test runs it without node_modules.

/** The two kinds of layer the 2D shell stacks: a side panel or a centred overlay. */
export type ShellLayerKind = "panel" | "overlay";

/** One open layer, as the 2D shell reports it through onLayersChange. */
export type ShellLayer = {
  id: string;
  kind: ShellLayerKind;
  closeOnEscape: boolean;
  closeOnBackdrop: boolean;
};

/** The labels the 2D shell speaks (GameShellLabels). */
export type GameShellLabels = {
  close: string;
  stageLabel: string;
};

export const GAME_SHELL_LABELS: GameShellLabels = { close: "Close", stageLabel: "Playable viewport" };

/**
 * The numbers .cz-gameshell writes, in design px (a rem is 16px). The 2D shell is sized by its container; in the
 * view it is the view, so only the sizes of its layers are kept here.
 */
export const GAME_SHELL = {
  /** The breakpoint under which a panel becomes a bottom sheet (GameShellProps.mobileBreakpoint). */
  mobileBreakpoint: 768,
  /** .cz-gameshell { min-height: 520px }: the container layout's floor. */
  minHeight: 520,
  /** .cz-gameshell__panel--right/--left: top, right and bottom are var(--cz-space-3) = 12px; width min(380px, 100% - 24px). */
  panelInset: 12,
  panelWidth: 380,
  /** .cz-gameshell__panel--bottom { max-height: 82% } */
  bottomMaxHeightRatio: 0.82,
  /** .cz-gameshell__grab { width: 44px; height: 5px; margin: var(--cz-space-2) auto 0 } */
  grabWidth: 44,
  grabHeight: 5,
  grabTop: 8,
  /** .cz-gameshell__panel-head { padding: var(--cz-space-4) var(--cz-space-4) var(--cz-space-3) } */
  headPadTop: 16,
  headPadX: 16,
  headPadBottom: 12,
  /** .cz-gameshell__panel-body { padding: var(--cz-space-4) } */
  bodyPad: 16,
  /** .cz-gameshell__panel-title { font-size: var(--cz-font-size-lg); line-height: 1.25 } */
  titleSize: 20,
  titleLineHeight: 1.25,
  /** .cz-gameshell__panel-desc { font-size: var(--cz-font-size-sm) } */
  descSize: 14,
  /** .cz-gameshell__overlay--sm / --md / --lg: max-width 360, 480, 660 */
  overlayWidth: { sm: 360, md: 480, lg: 660 } as const,
  /** .cz-gameshell__overlay-wrap { padding: var(--cz-space-4) } */
  overlayWrapPad: 16,
  /** .cz-gameshell__backdrop { backdrop-filter: blur(3px) } */
  backdropBlur: 3,
  /** .cz-gameshell__hud { gap: var(--cz-space-2); padding: var(--cz-space-3) } */
  hudGap: 8,
  hudPad: 12,
} as const;

/**
 * The declarations the shell's rules write, whole, as the stylesheet has them (plastic: components.css; glass: glass.css).
 * The test holds each one to the sheet; the component's numbers above are the same values.
 */
export const GAME_SHELL_RULE = {
  root: ["min-height: 520px", "border: var(--cz-border-thick) solid var(--cz-outline)", "border-radius: var(--cz-radius-xl)"],
  hud: ["gap: var(--cz-space-2)", "padding: var(--cz-space-3)", "pointer-events: none"],
  backdrop: ["background: var(--cz-overlay)", "backdrop-filter: blur(3px)", "animation: cz-fade-in var(--cz-motion-fast) ease-out"],
  panelRight: [
    "top: var(--cz-space-3)",
    "right: var(--cz-space-3)",
    "bottom: var(--cz-space-3)",
    "width: min(380px, calc(100% - var(--cz-space-6)))",
    "border-radius: var(--cz-radius-xl)",
    "animation: cz-slide-r var(--cz-motion-base) var(--cz-motion-ease-out)",
  ],
  panelLeft: [
    "top: var(--cz-space-3)",
    "left: var(--cz-space-3)",
    "bottom: var(--cz-space-3)",
    "width: min(380px, calc(100% - var(--cz-space-6)))",
    "border-radius: var(--cz-radius-xl)",
    "animation: cz-slide-l var(--cz-motion-base) var(--cz-motion-ease-out)",
  ],
  panelBottom: [
    "left: 0",
    "right: 0",
    "bottom: 0",
    "max-height: 82%",
    "border-radius: var(--cz-radius-xl) var(--cz-radius-xl) 0 0",
    "animation: cz-slide-b var(--cz-motion-base) var(--cz-motion-ease-out)",
  ],
  grab: ["width: 44px", "height: 5px", "margin: var(--cz-space-2) auto 0"],
  head: ["padding: var(--cz-space-4) var(--cz-space-4) var(--cz-space-3)", "gap: var(--cz-space-3)"],
  title: ["font-size: var(--cz-font-size-lg)", "line-height: 1.25"],
  desc: ["font-size: var(--cz-font-size-sm)"],
  body: ["padding: var(--cz-space-4)"],
  overlay: ["border: var(--cz-border-frame) solid var(--cz-outline)", "border-radius: var(--cz-radius-xl)", "animation: cz-bounce-in var(--cz-motion-base) var(--cz-motion-ease-out)"],
  overlaySm: "max-width: 360px",
  overlayMd: "max-width: 480px",
  overlayLg: "max-width: 660px",
} as const;

/** The glass declarations of the shell's panels and overlays (glass.css: .cz-gameshell__panel, .cz-gameshell__overlay). */
export const GAME_SHELL_GLASS = {
  board: ["border-width: 0", "box-shadow: var(--cz-glass-rim), 0 22px 44px -14px rgb(0 0 0 / 0.34)"],
} as const;

/* The 2D layer stack (src/lib/layer-stack.ts), copied verbatim: the test holds each function to the 2D file. */

/** Push a layer onto the top of the stack (if already present, update and move it to the top). */
export function pushLayer(stack: readonly ShellLayer[], layer: ShellLayer): ShellLayer[] {
  const rest = stack.filter((entry) => entry.id !== layer.id);
  return [...rest, layer];
}

/** Remove a layer by id while preserving the relative order of remaining layers. */
export function removeLayer(stack: readonly ShellLayer[], id: string): ShellLayer[] {
  return stack.filter((entry) => entry.id !== id);
}

/** Return the top-most layer, or undefined if the stack is empty. */
export function topLayer(stack: readonly ShellLayer[]): ShellLayer | undefined {
  return stack.length ? stack[stack.length - 1] : undefined;
}

/** Pop the top layer only if it allows Escape dismissal; returns the closed layer and the next stack. */
export function popEscapeLayer(stack: readonly ShellLayer[]): { closed: ShellLayer | undefined; next: ShellLayer[] } {
  const top = topLayer(stack);
  if (!top || !top.closeOnEscape) return { closed: undefined, next: [...stack] };
  return { closed: top, next: stack.slice(0, -1) };
}

/** 0-based depth of a layer id in the stack, or -1 if absent. */
export function layerDepth(stack: readonly ShellLayer[], id: string): number {
  return stack.findIndex((entry) => entry.id === id);
}

/* What the shell adds for the view: the stack from the open panels and overlays, Escape, focus and the side. */

/**
 * The order of the open layers, as the 2D shell stacks them: a layer that was open keeps its place, a layer that has just
 * opened goes on top, in the order the shell declares them. \`open\` is the ids that are open now, in declaration order.
 */
export function syncLayerOrder(previous: readonly string[], open: readonly string[]): string[] {
  const kept = previous.filter((id) => open.includes(id));
  const added = open.filter((id) => !kept.includes(id));
  return [...kept, ...added];
}

/** What Escape does on the shell: nothing when a popup or a keyboard drag holds it, else the top layer closes if it allows it. */
export type ShellEscape = { type: "none" } | { type: "close"; id: string } | { type: "hold"; id: string };

export function escapeAction(stack: readonly ShellLayer[], holds: { popupOpen: boolean; grabbed: boolean }): ShellEscape {
  if (!stack.length) return { type: "none" };
  // An open popup (a menu, a listbox) or an active keyboard drag closes first, as the 2D shell lets them.
  if (holds.popupOpen || holds.grabbed) return { type: "none" };
  const top = topLayer(stack);
  if (!top) return { type: "none" };
  // A top layer that does not close on Escape keeps the key: it is swallowed, so the board stays open.
  if (!top.closeOnEscape) return { type: "hold", id: top.id };
  return { type: "close", id: top.id };
}

/** Whether the stage takes focus back: the last layer has just closed (the 2D shell calls onStageFocus then). */
export function stageFocusAfter(previousCount: number, nextCount: number): boolean {
  return previousCount > 0 && nextCount === 0;
}

/** The side a panel stands on: a bottom sheet under the mobile breakpoint, else the side it asks for. */
export function panelSide(side: "left" | "right", viewWidth: number, breakpoint: number = GAME_SHELL.mobileBreakpoint): "left" | "right" | "bottom" {
  return viewWidth < breakpoint ? "bottom" : side;
}

/** The width of an overlay of a size: 360, 480 or 660 design px. */
export function overlayWidth(size: "sm" | "md" | "lg" = "md"): number {
  return GAME_SHELL.overlayWidth[size];
}
`;export{e as default};