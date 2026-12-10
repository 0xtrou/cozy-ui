// Materials for Cozy Spatial: palette roles, tactile plastic skins and Liquid Glass recipes.
// Every number comes from src/tokens/tokens.json through ./tokens, the same source as the 2D stylesheets.
// Dependency-free (only ./tokens, ./motion and ./units): the PR workflow runs the tests without node_modules.
import {
  SPATIAL_DEFAULT_PALETTE,
  SPATIAL_DEFAULT_SCHEME,
  SPATIAL_TOKEN_DEFAULTS,
  type SpatialPalette,
  type SpatialScheme,
  type SpatialTokens,
} from "./tokens";
import { easeProgress } from "./motion";
import type { Bezier } from "./units";

export type CozySpatialMaterial = "plastic" | "glass";
/** Kept for the public API: the scheme of the active palette. */
export type CozySpatialScheme = SpatialScheme;

/** Every palette role from tokens.json plus the resolved material. */
export type CozySpatialColors = SpatialPalette & {
  /** Requested material from prop / SpatialProvider / nearest [data-material] attribute. */
  material: CozySpatialMaterial;
  /** Active light or dark palette scheme. */
  scheme: CozySpatialScheme;
  /** True when prefers-reduced-transparency: reduce or prefers-contrast: more is active. */
  reducedTransparency: boolean;
  /** True when translucent Liquid Glass rendering should be active (material === "glass" && !reducedTransparency). */
  isGlass: boolean;
};

/** The default palette from tokens.json, used before the --cz-* variables are readable (SSR, no DOM). */
export const SPATIAL_FALLBACK_COLORS: CozySpatialColors = {
  ...SPATIAL_DEFAULT_PALETTE,
  material: "plastic",
  scheme: SPATIAL_DEFAULT_SCHEME,
  reducedTransparency: false,
  isGlass: false,
};

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

export function prefersReducedTransparency(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return Boolean(
    window.matchMedia("(prefers-reduced-transparency: reduce)").matches ||
      window.matchMedia("(prefers-contrast: more)").matches,
  );
}

export function resolveSpatialMaterial(opts: {
  override?: CozySpatialMaterial;
  contextMaterial?: CozySpatialMaterial;
  domMaterial?: string | null;
  reducedTransparency?: boolean;
}): {
  requested: CozySpatialMaterial;
  effective: CozySpatialMaterial;
  isGlass: boolean;
} {
  const fromDom: CozySpatialMaterial = opts.domMaterial === "glass" ? "glass" : "plastic";
  const requested: CozySpatialMaterial = opts.override ?? opts.contextMaterial ?? fromDom;
  const isGlass = requested === "glass" && !opts.reducedTransparency;
  return {
    requested,
    effective: isGlass ? "glass" : "plastic",
    isGlass,
  };
}

/** ------------------------------------------------------------------ colour math */

export function parseHexRgb(color: string): [number, number, number] | null {
  const s = color.trim();
  const hex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const raw = hex[1];
    if (raw.length === 3) {
      return [
        parseInt(raw[0] + raw[0], 16),
        parseInt(raw[1] + raw[1], 16),
        parseInt(raw[2] + raw[2], 16),
      ];
    }
    return [
      parseInt(raw.slice(0, 2), 16),
      parseInt(raw.slice(2, 4), 16),
      parseInt(raw.slice(4, 6), 16),
    ];
  }
  const rgb = s.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (rgb) {
    return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  }
  return null;
}

/** Mix two CSS hex/rgb colours in sRGB (weightA in 0..1), matching CSS color-mix(in srgb, A, B). */
export function mixHexColors(colorA: string, colorB: string, weightA: number): string {
  const a = parseHexRgb(colorA);
  const b = parseHexRgb(colorB);
  if (!a || !b) return colorA;
  const w = Math.max(0, Math.min(1, weightA));
  const r = Math.round(a[0] * w + b[0] * (1 - w));
  const g = Math.round(a[1] * w + b[1] * (1 - w));
  const bl = Math.round(a[2] * w + b[2] * (1 - w));
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}

/** Convert a CSS hex/rgb colour to an rgba() string with the requested alpha (0..1). */
export function colorWithAlpha(color: string, alpha: number): string {
  const rgb = parseHexRgb(color);
  const a = Math.max(0, Math.min(1, alpha));
  if (!rgb) return color;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Number(a.toFixed(3))})`;
}

/** The alpha of an rgba() or `rgb(r g b / a)` colour, null for an opaque one. */
function parseAlpha(color: string): number | null {
  const m = color.trim().match(/^rgba?\(\s*[\d.]+[,\s]+[\d.]+[,\s]+[\d.]+\s*(?:,\s*([\d.]+)|\/\s*([\d.]+))\s*\)$/i);
  return m ? Math.max(0, Math.min(1, Number(m[1] ?? m[2]))) : null;
}

/**
 * brightness() and saturate() as the 2D `filter` applies them (CSS filter effects, sRGB). A 3D face cannot
 * run a CSS filter, so the paint colours go through this instead; 1 and 1 return the colour untouched.
 */
export function adjustColor(color: string, brightness = 1, saturate = 1): string {
  const rgb = parseHexRgb(color);
  if (!rgb || (brightness === 1 && saturate === 1)) return color;
  const luma = 0.213 * rgb[0] + 0.715 * rgb[1] + 0.072 * rgb[2];
  const channel = (c: number) => Math.round(Math.max(0, Math.min(255, (luma + (c - luma) * saturate) * brightness)));
  const channels = rgb.map(channel);
  const alpha = parseAlpha(color);
  if (alpha !== null) return `rgba(${channels.join(", ")}, ${Number(alpha.toFixed(3))})`;
  return `#${channels.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * What a material multiplies its colour by to read as the 2D `filter: brightness(b)`, which scales the sRGB
 * channels (what adjustColor does to a paint colour). A material multiplies in linear light, where the same b
 * is too small a change: 0.95 takes 7 levels off a 255 where CSS takes 13, and 1.06 leaves a 240 eight levels
 * short of what CSS makes of it. The sRGB curve is a power of 2.2 away from black, so b to that power reads as
 * b to within a level over the kit's plastic feedback (0.95, 1.06); 1.12, the glass press, is a level and a
 * half off at its worst, near black.
 */
export function brightnessInLinearLight(brightness: number): number {
  return brightness === 1 ? 1 : Math.pow(brightness, 2.2);
}

/** ------------------------------------------------------------------ tones */

/** What a surface is cut from. Five are the button variants; "surface" is the default face; "sunken" a well (.cz-input); "tooltip" the tag of .cz-tooltip. */
export type SpatialTone = "surface" | "sunken" | "primary" | "secondary" | "success" | "reward" | "danger" | "tooltip";

/** Status colours: label dots, selected rings, gauge zones. */
export type SpatialAccent = "surface" | "primary" | "reward" | "success" | "danger" | "info";

function toneColours(colors: CozySpatialColors, tone: SpatialTone) {
  switch (tone) {
    case "primary":
      return { face: colors.primary, wall: colors.primaryWall, fg: colors.primaryText };
    case "secondary":
      return { face: colors.secondary, wall: colors.secondaryWall, fg: colors.secondaryText };
    case "success":
      return { face: colors.success, wall: colors.successWall, fg: colors.successText };
    case "reward":
      return { face: colors.reward, wall: colors.rewardWall, fg: colors.rewardText };
    case "danger":
      return { face: colors.danger, wall: colors.dangerWall, fg: colors.dangerText };
    case "sunken":
      return { face: colors.surfaceSunken, wall: colors.surfaceWall, fg: colors.text };
    // .cz-tooltip: its tag on the outline colour it stands on (0 4px 0 var(--cz-outline)), its words in --cz-tooltip-text.
    case "tooltip":
      return { face: colors.tooltip, wall: colors.outline, fg: colors.tooltipText };
    default:
      return { face: colors.surface, wall: colors.surfaceWall, fg: colors.text };
  }
}

/** The full-strength colour of a status tone ("surface" takes the focus ring colour, as a neutral accent). */
export function spatialAccent(colors: CozySpatialColors, accent: SpatialAccent): string {
  switch (accent) {
    case "primary":
      return colors.primary;
    case "reward":
      return colors.reward;
    case "success":
      return colors.successBright;
    case "danger":
      return colors.danger;
    case "info":
      return colors.info;
    default:
      return colors.ring;
  }
}

/** WCAG 2.x contrast ratio of two CSS hex/rgb colours. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  if (la === null || lb === null) return 1;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function relativeLuminance(color: string): number | null {
  const rgb = parseHexRgb(color);
  if (!rgb) return null;
  const linear = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

/** The share of --cz-danger the kit keeps in --cz-danger-ink (components.css). */
const DANGER_INK_SHARE = 0.78;

/** Text is read on these faces of the kit: the card face and the wells cut into it. */
const INK_SURFACES = ["surfaceTop", "surface", "surfaceSunken"] as const;

/**
 * Text colour for a status tone written on a face. As the kit's --cz-danger-ink does, the tone is mixed toward
 * --cz-text until it reads as text: danger keeps the kit's share, and every other tone takes the most colourful
 * share that is still WCAG AA (4.5:1) on each card surface. "surface" is --cz-text itself.
 */
export function spatialInk(colors: CozySpatialColors, accent: SpatialAccent): string {
  if (accent === "surface") return colors.text;
  const full =
    accent === "danger" ? colors.danger
    : accent === "reward" ? colors.reward
    : accent === "success" ? colors.success
    : accent === "info" ? colors.info
    : colors.primary;
  for (let share = accent === "danger" ? DANGER_INK_SHARE : 1; share >= 0; share = Number((share - 0.02).toFixed(2))) {
    const ink = mixHexColors(full, colors.text, share);
    if (INK_SURFACES.every((surface) => contrastRatio(ink, colors[surface]) >= 4.5)) return ink;
  }
  return colors.text;
}

/** ------------------------------------------------------------------ state feedback */

/** rest | hover | pressed | disabled | pending, the states the 2D button styles. */
export type SpatialSurfaceState = "rest" | "hover" | "pressed" | "disabled" | "pending";

/** How one state changes a block: the 2D filter, the squash, and how far it stands off its wall. */
export type SpatialFeedback = {
  brightness: number;
  saturate: number;
  scaleX: number;
  scaleY: number;
  /** Protrusion in design px; null where the material has no wall. */
  lift: number | null;
};

/**
 * The feedback of `state` for `material`, read from the motion/depth/feedback/glass tokens the 2D rules use:
 * plastic sinks to --cz-depth-press and squashes, glass swells to --cz-glass-press-scale.
 */
export function resolveSpatialFeedback(
  material: CozySpatialMaterial,
  state: SpatialSurfaceState,
  tokens: SpatialTokens = SPATIAL_TOKEN_DEFAULTS,
): SpatialFeedback {
  const fb = tokens.feedback;
  if (material === "glass") {
    const g = tokens.glass;
    if (state === "pressed") return { brightness: g.pressBrightness, saturate: g.pressSaturate, scaleX: g.pressScale, scaleY: g.pressScale, lift: null };
    if (state === "hover") return { brightness: g.hoverBrightness, saturate: g.hoverSaturate, scaleX: 1, scaleY: 1, lift: null };
    if (state === "pending") return { brightness: 1, saturate: fb.pendingSaturate, scaleX: 1, scaleY: 1, lift: null };
    return { brightness: 1, saturate: 1, scaleX: 1, scaleY: 1, lift: null };
  }
  if (state === "pressed") {
    return { brightness: fb.pressBrightness, saturate: 1, scaleX: fb.pressSquashX, scaleY: fb.pressSquashY, lift: tokens.depth.press };
  }
  if (state === "hover") {
    return { brightness: fb.hoverBrightness, saturate: fb.hoverSaturate, scaleX: 1, scaleY: 1, lift: tokens.depth.liftHover };
  }
  if (state === "pending") {
    return { brightness: 1, saturate: fb.pendingSaturate, scaleX: 1, scaleY: 1, lift: Math.max(tokens.depth.press, tokens.depth.lift - fb.pendingDrop) };
  }
  if (state === "disabled") return { brightness: 1, saturate: 1, scaleX: 1, scaleY: 1, lift: tokens.depth.liftSm };
  return { brightness: 1, saturate: 1, scaleX: 1, scaleY: 1, lift: tokens.depth.lift };
}

/** What .cz-slider__thumb does when it is used, and cz-pulse-soft, which a pending thumb runs. */
const THUMB = { hover: 1.1, dragScaleX: 1.12, dragScaleY: 0.92, dragDrop: 2, pulseScale: 0.92, pulseMs: 1100 } as const;

/**
 * The feedback of a slider thumb (.cz-slider__thumb): scale 1.1 while hovered, 1.12 by 0.92 while it is dragged.
 * It never lifts or brightens; its wall is its own depth.
 */
export function resolveSpatialThumbFeedback(state: SpatialSurfaceState): SpatialFeedback {
  if (state === "pressed") return { brightness: 1, saturate: 1, scaleX: THUMB.dragScaleX, scaleY: THUMB.dragScaleY, lift: null };
  if (state === "hover") return { brightness: 1, saturate: 1, scaleX: THUMB.hover, scaleY: THUMB.hover, lift: null };
  return { brightness: 1, saturate: 1, scaleX: 1, scaleY: 1, lift: null };
}

/** How far a thumb sinks while it is dragged (.cz-slider__thumb:active, translate: 0 2px), in design px. */
export const SPATIAL_THUMB_DRAG_DROP = THUMB.dragDrop;

/** The scale of cz-pulse-soft at `ms` into its loop: 1, 0.92 at half way, back to 1, easing in and out. */
export function spatialPulseScale(ms: number): number {
  const phase = (((ms % THUMB.pulseMs) + THUMB.pulseMs) % THUMB.pulseMs) / THUMB.pulseMs;
  return 1 - (1 - THUMB.pulseScale) * (1 - Math.cos(phase * 2 * Math.PI)) / 2;
}

/** A press that only scales, as .cz-checkbox:active does (scale: 0.9): no sink, no filter. */
export function scaledSpatialFeedback(scale: number): SpatialFeedback {
  return { brightness: 1, saturate: 1, scaleX: scale, scaleY: scale, lift: null };
}

/** ------------------------------------------------------------------ one-shot animations */

/** How far a piece is from how it rests, while a one-shot animation of the kit carries it. */
export type SpatialPose = {
  scaleX: number;
  scaleY: number;
  /** Slide in design px, y up. */
  x: number;
  y: number;
  opacity: number;
  /** Turn about its centre in degrees. */
  turn: number;
};

/** A piece at rest. */
export const SPATIAL_REST: SpatialPose = { scaleX: 1, scaleY: 1, x: 0, y: 0, opacity: 1, turn: 0 };

/** One keyframe of the kit: at a share of the run, the parts it moves written as the CSS keyframes write them. */
export type SpatialKey = Partial<SpatialPose> & { at: number };

/** A one-shot animation: its keyframes, and the duration and easing its rule gives it. */
export type SpatialKeyframes = { keys: SpatialKey[]; durationMs: number; ease: Bezier };

/** The CSS keyword ease-in, which times the close of every floating layer in components.css. */
export const SPATIAL_EASE_IN: Bezier = [0.42, 0, 1, 1];

/**
 * The one-shot animations components.css defines: @keyframes cz-jelly (a checkbox and a radio dot when they
 * are chosen), cz-squish (the switch thumb landing), cz-stamp (the check mark appearing), cz-shake (an invalid
 * switch), and those that bring a floating layer in and out: cz-pop (.cz-popover, .cz-menu, .cz-toast), cz-bounce-in
 * (.cz-dialog), cz-drop-out (a dialog closing), cz-fade-in (.cz-overlay), cz-fade-out (a popover, a menu or a
 * tooltip closing) and cz-swing (.cz-tooltip).
 */
export type SpatialAnimation = "jelly" | "squish" | "stamp" | "shake" | "pop" | "bounce-in" | "drop-out" | "fade-in" | "fade-out" | "swing";

const WHOLE: SpatialPose = { scaleX: 1, scaleY: 1, x: 0, y: 0, opacity: 1, turn: 0 };
const atRest = (at: number): SpatialKey => ({ ...WHOLE, at });

/**
 * The keyframes as components.css writes them. A part a keyframe leaves out stays where the piece rests, as it
 * does in CSS. `turn` is degrees clockwise, as CSS rotate; `y` is design px up, where CSS translate runs down.
 */
const KEYS: Record<SpatialAnimation, SpatialKey[]> = {
  jelly: [atRest(0), { at: 0.3, scaleX: 1.18, scaleY: 0.86 }, { at: 0.5, scaleX: 0.9, scaleY: 1.1 }, { at: 0.7, scaleX: 1.05, scaleY: 0.96 }, atRest(1)],
  squish: [atRest(0), { at: 0.4, scaleX: 1.35, scaleY: 0.8 }, atRest(1)],
  stamp: [{ at: 0, opacity: 0, scaleX: 1.8, scaleY: 1.8, turn: -12 }, atRest(1)],
  shake: [atRest(0), { at: 0.2, x: -6 }, { at: 0.4, x: 5 }, { at: 0.6, x: -3 }, { at: 0.8, x: 2 }, atRest(1)],
  pop: [{ at: 0, opacity: 0, scaleX: 0.6, scaleY: 0.6 }, { at: 0.6, opacity: 1, scaleX: 1.08, scaleY: 1.08 }, atRest(1)],
  "bounce-in": [{ at: 0, opacity: 0, scaleX: 0.7, scaleY: 0.7 }, { at: 0.55, opacity: 1, scaleX: 1.05, scaleY: 1.05 }, { at: 0.75, scaleX: 0.98, scaleY: 0.98 }, atRest(1)],
  "drop-out": [atRest(0), { at: 1, opacity: 0, scaleX: 0.9, scaleY: 0.9 }],
  "fade-in": [{ at: 0, opacity: 0 }, atRest(1)],
  "fade-out": [atRest(0), { at: 1, opacity: 0 }],
  swing: [{ at: 0, opacity: 0, turn: 14 }, { at: 0.35, opacity: 1, turn: -8 }, { at: 0.6, turn: 4 }, { at: 0.8, turn: -2 }, atRest(1)],
};

/** How long and on what easing the first rule of the kit plays each animation. */
const TIMING: Record<SpatialAnimation, (motion: SpatialTokens["motion"]) => { durationMs: number; ease: Bezier }> = {
  // cz-jelly, .cz-checkbox[data-state="checked"], and cz-shake: --cz-motion-slow on ease-out
  jelly: (m) => ({ durationMs: m.slow, ease: m.easeOut }),
  // cz-squish, .cz-switch__thumb: --cz-motion-base on ease-out
  squish: (m) => ({ durationMs: m.base, ease: m.easeOut }),
  // cz-stamp, .cz-checkbox__check: --cz-motion-base on ease-bounce
  stamp: (m) => ({ durationMs: m.base, ease: m.easeBounce }),
  shake: (m) => ({ durationMs: m.slow, ease: m.easeOut }),
  // .cz-popover, .cz-menu: --cz-motion-base on ease-out
  pop: (m) => ({ durationMs: m.base, ease: m.easeOut }),
  // .cz-dialog: --cz-motion-slow on ease-out
  "bounce-in": (m) => ({ durationMs: m.slow, ease: m.easeOut }),
  // .cz-dialog[data-state="closed"]: --cz-motion-base on ease-in
  "drop-out": (m) => ({ durationMs: m.base, ease: SPATIAL_EASE_IN }),
  // .cz-overlay: --cz-motion-base on ease-out
  "fade-in": (m) => ({ durationMs: m.base, ease: m.easeOut }),
  // .cz-popover[data-state="closed"]: --cz-motion-fast on ease-in
  "fade-out": (m) => ({ durationMs: m.fast, ease: SPATIAL_EASE_IN }),
  // .cz-tooltip: --cz-motion-slow on ease-out
  swing: (m) => ({ durationMs: m.slow, ease: m.easeOut }),
};

/** An animation of the kit, as the rule that plays it times it. */
export function resolveSpatialKeyframes(name: SpatialAnimation, tokens: SpatialTokens = SPATIAL_TOKEN_DEFAULTS): SpatialKeyframes {
  return { keys: KEYS[name], ...TIMING[name](tokens.motion) };
}

/** How far a sheet slides in from, and out to: its own size and a tenth more (cz-slide-r, -l, -t, -b). */
const SHEET_TRAVEL = 1.1;

/**
 * How a floating layer comes in and goes out, as the rule of each times it:
 * - popover and menu: cz-pop on --cz-motion-base, and cz-fade-out on --cz-motion-fast when closed;
 * - tooltip: cz-swing on --cz-motion-slow, and cz-fade-out on --cz-motion-fast when closed;
 * - dialog: cz-bounce-in on --cz-motion-slow, and cz-drop-out on --cz-motion-base on ease-in when closed;
 * - overlay: cz-fade-in on --cz-motion-base, and cz-fade-out on --cz-motion-base on ease-in when closed;
 * - toast: cz-pop on --cz-motion-slow (sonner closes a toast its own way; the kit styles its entrance);
 * - a sheet: cz-slide-r, -l, -t or -b on --cz-motion-slow on ease-bounce, and its -out on --cz-motion-base on
 *   ease-in, over `size` design px: the slide is 110% of the sheet's own size.
 * A sheet that closes slides out of sight: its exit keyframes end off stage, where a pose is held until the
 * layer is gone (useSpatialLayerPose).
 */
export type SpatialLayerMotion = "popover" | "menu" | "tooltip" | "dialog" | "overlay" | "toast" | "sheet-top" | "sheet-right" | "sheet-bottom" | "sheet-left";

export function resolveSpatialLayerMotion(
  name: SpatialLayerMotion,
  tokens: SpatialTokens = SPATIAL_TOKEN_DEFAULTS,
  size: { width: number; height: number } = { width: 0, height: 0 },
): { enter: SpatialKeyframes; exit: SpatialKeyframes } {
  const m = tokens.motion;
  const play = (animation: SpatialAnimation, durationMs = TIMING[animation](m).durationMs, ease = TIMING[animation](m).ease): SpatialKeyframes => ({
    keys: KEYS[animation],
    durationMs,
    ease,
  });
  switch (name) {
    case "popover":
    case "menu":
      return { enter: play("pop"), exit: play("fade-out") };
    case "tooltip":
      return { enter: play("swing"), exit: play("fade-out") };
    case "dialog":
      return { enter: play("bounce-in"), exit: play("drop-out") };
    case "overlay":
      return { enter: play("fade-in"), exit: play("fade-out", m.base) };
    case "toast":
      return { enter: play("pop", m.slow), exit: play("fade-out") };
    default: {
      // The slide runs along the axis the sheet comes from, toward its own edge: right is x up and top is y up.
      const horizontal = name === "sheet-right" || name === "sheet-left";
      const travel = Number((SHEET_TRAVEL * (horizontal ? size.width : size.height)).toFixed(4)) * (name === "sheet-right" || name === "sheet-top" ? 1 : -1);
      const slide = (at: number): SpatialKey => (horizontal ? { at, x: travel } : { at, y: travel });
      return { enter: { keys: [slide(0), atRest(1)], durationMs: m.slow, ease: m.easeBounce }, exit: { keys: [atRest(0), slide(1)], durationMs: m.base, ease: SPATIAL_EASE_IN } };
    }
  }
}

/**
 * The pose of a piece `ms` into an animation. As a CSS animation does, the easing runs inside every step from one
 * keyframe to the next; a keyframe that leaves a part out leaves that part where the piece rests. Past the end
 * the piece is at rest.
 */
export function spatialPoseAt(animation: SpatialKeyframes, ms: number): SpatialPose {
  const { keys } = animation;
  if (ms < 0 || keys.length === 0) return SPATIAL_REST;
  const share = Math.min(1, ms / animation.durationMs);
  let index = 0;
  while (index < keys.length - 2 && keys[index + 1].at <= share) index++;
  const from = keys[index];
  const to = keys[Math.min(index + 1, keys.length - 1)];
  const span = to.at - from.at;
  const progress = ms >= animation.durationMs ? 1 : span > 0 ? easeProgress((share - from.at) / span, 1, animation.ease) : 1;
  const pose = { ...SPATIAL_REST };
  for (const part of Object.keys(SPATIAL_REST) as (keyof SpatialPose)[]) {
    const start = from[part] ?? SPATIAL_REST[part];
    pose[part] = start + ((to[part] ?? SPATIAL_REST[part]) - start) * progress;
  }
  return pose;
}

/** ------------------------------------------------------------------ tactile plastic */

export type SpatialPlasticSkin = {
  /** Face colour, before the satin dome gradient. */
  face: string;
  /** Solid side wall under the face. */
  wall: string;
  /** Default label colour on the face. */
  fg: string;
  /** Border colour; drawn dashed when `dashed`. */
  border: string;
  dashed: boolean;
  /** Whether the specular glint bar sits on the top left (disabled blocks have none). */
  glint: boolean;
  /** Colour of the glow a hovered block casts under itself, null when the tone has none. */
  glow: string | null;
  /** Colour of the 1px shadow under a label on tinted blocks, null when there is none. */
  textShadow: string | null;
  feedback: SpatialFeedback;
};

/**
 * Colours of a tactile plastic block (.cz-button anatomy): face, wall, border, the disabled dashed look and
 * the feedback of its state. Everything is full strength; a surface applies `feedback` with adjustColor.
 */
export function resolveSpatialSkin(
  colors: CozySpatialColors,
  tone: SpatialTone,
  state: SpatialSurfaceState,
  tokens: SpatialTokens = SPATIAL_TOKEN_DEFAULTS,
): SpatialPlasticSkin {
  const feedback = resolveSpatialFeedback("plastic", state, tokens);
  if (state === "disabled") {
    return {
      face: colors.surfaceSunken,
      wall: mixHexColors(colors.outline, colors.surfaceSunken, 0.3),
      fg: colors.textMuted,
      border: mixHexColors(colors.outline, colors.surfaceSunken, 0.5),
      dashed: true,
      glint: false,
      glow: null,
      textShadow: null,
      feedback,
    };
  }
  return {
    ...toneColours(colors, tone),
    border: colors.outline,
    dashed: false,
    glint: tone !== "sunken",
    glow:
      tone === "primary" ? colors.primary
      : tone === "success" ? colors.successBright
      : tone === "reward" ? colors.reward
      : tone === "danger" ? colors.danger
      : null,
    textShadow:
      tone === "primary" ? colors.primaryWall
      : tone === "success" ? colors.successWall
      : tone === "danger" ? colors.dangerWall
      : null,
    feedback,
  };
}

/** ------------------------------------------------------------------ Liquid Glass */

/** "track" is a sunken glass well: the trays of segmented controls and tab lists. */
export type SpatialGlassVariant = "primary" | "reward" | "success" | "secondary" | "destructive" | "surface" | "track";

export type SpatialGlassSwatch = {
  /** Tint colour for 3D MeshPhysicalMaterial. */
  tintHex: string;
  /** Translucent face fill for high-DPI canvas texture. */
  fillRgba: string;
  /** Foreground text colour guaranteed AA over fillRgba. */
  fg: string;
  /** Specular rim highlight colour. */
  rimRgba: string;
  /** Subtle outer hairline border colour. */
  hairlineRgba: string;
  /** Opacity for 3D glass mesh body. */
  meshOpacity: number;
};

/**
 * Mesh body opacity per glass family. A 3D scene has no backdrop to blur, so the body itself carries the
 * frost; these are rendering parameters with no CSS counterpart.
 */
const GLASS_MESH_OPACITY = { prominent: 0.76, soft: 0.66, board: 0.72 } as const;

/** The ink a dark palette dims with instead of the white veil (glass.css, --cz-glass-fill). */
const GLASS_VEIL_INK = "#0c0a14";

export type SpatialGlassFill = {
  /** Tint of the glass before transparency. */
  tintHex: string;
  /** Share of the tint the face keeps (--cz-glass-board, -tint or -tint-soft); 1 when transparency is reduced. */
  alpha: number;
  /** Label colour, AA over the fill. */
  fg: string;
};

/** The --cz-glass-* share each variant is cut with. */
const GLASS_KEEP = {
  surface: "board",
  primary: "tint",
  success: "tint",
  destructive: "tint",
  reward: "tintSoft",
  secondary: "tintSoft",
  track: "track",
} as const;

/** The glass variant each tone is cut as; a new tone has to say which. */
const GLASS_VARIANT: Record<SpatialTone, SpatialGlassVariant> = {
  surface: "surface",
  sunken: "track",
  primary: "primary",
  secondary: "secondary",
  success: "success",
  reward: "reward",
  danger: "destructive",
  tooltip: "surface",
};

/** The face of one Liquid Glass variant, before the rim and the mesh body. */
export function spatialGlassFill(
  colors: CozySpatialColors,
  variant: SpatialGlassVariant,
  tokens: SpatialTokens = SPATIAL_TOKEN_DEFAULTS,
): SpatialGlassFill {
  const g = tokens.glass;
  const { face, fg } = variant === "track" ? { face: colors.surfaceSunken, fg: colors.text } : toneColours(colors, variant === "destructive" ? "danger" : variant);
  // Prominent glass is deepened toward --cz-text first, so its light label stays AA (glass.css, --cz-glass-deepen).
  const tintHex = GLASS_KEEP[variant] === "tint" ? mixHexColors(face, colors.text, g.deepen) : face;
  return { tintHex, alpha: colors.reducedTransparency ? 1 : g[GLASS_KEEP[variant]], fg };
}

/**
 * Liquid Glass colours for 3D controls, matching src/styles/glass.css: boards keep --cz-surface at
 * --cz-glass-board, prominent actions are deepened toward --cz-text and kept at --cz-glass-tint, reward and
 * secondary at --cz-glass-tint-soft.
 */
export function computeSpatialGlassSwatch(
  colors: CozySpatialColors,
  variant: SpatialGlassVariant,
  tokens: SpatialTokens = SPATIAL_TOKEN_DEFAULTS,
): SpatialGlassSwatch {
  const dark = colors.scheme === "dark";
  const fill = spatialGlassFill(colors, variant, tokens);
  const body = GLASS_KEEP[variant];
  return {
    tintHex: fill.tintHex,
    fillRgba: colorWithAlpha(fill.tintHex, fill.alpha),
    fg: fill.fg,
    rimRgba: dark ? "rgba(255, 255, 255, 0.56)" : "rgba(255, 255, 255, 0.88)",
    hairlineRgba: dark ? "rgba(255, 255, 255, 0.22)" : colorWithAlpha(colors.outline, 0.22),
    meshOpacity: fill.alpha === 1 ? 1 : GLASS_MESH_OPACITY[body === "tint" ? "prominent" : body === "tintSoft" ? "soft" : "board"],
  };
}

/** ------------------------------------------------------------------ faces the 2D rules paint over a tone */

/**
 * A linear gradient painted over the face colour of a surface: the backgrounds 2D gives a tone in one state.
 * `angle` is the CSS one: 180 runs top to bottom.
 */
export type SpatialShade = { stops: { at: number; color: string }[]; angle: number };

/** Where --cz-page sits in the background gradient of a floating board (.cz-dialog, .cz-sheet). */
const BOARD_PAGE_AT = { dialog: 0.52, sheet: 0.4 } as const;
/** .cz-popover and .cz-menu: --cz-surface halfway down their background gradient. */
const POPOVER_FACE_MID = 0.5;
/** .cz-tooltip: its top is --cz-tooltip mixed 82% with white, and the plain colour from 60%. */
const TAG_TOP = { share: 0.82, at: 0.6 } as const;

/**
 * The shades the kit paints: the track of a checked switch, the filled range of a slider, the surface gradient of
 * a floating board (.cz-popover, .cz-menu), the boards of a dialog and a sheet, and the tag of a tooltip.
 */
export type SpatialShadeName = "switch-on" | "range" | "popover" | "dialog" | "sheet" | "tag";

/** The shades, as .cz-switch[data-state="checked"], .cz-slider__range, .cz-popover, .cz-dialog, .cz-sheet and .cz-tooltip write them; the white and black are the rule's own. */
const SHADES: Record<SpatialShadeName, (colors: CozySpatialColors) => SpatialShade> = {
  "switch-on": (colors) => ({
    angle: 180,
    stops: [
      { at: 0, color: mixHexColors(colors.successBright, "#000000", 0.7) },
      { at: 0.45, color: colors.successBright },
    ],
  }),
  range: () => ({
    angle: 180,
    stops: [
      { at: 0, color: colorWithAlpha("#ffffff", 0.5) },
      { at: 0.25, color: colorWithAlpha("#ffffff", 0.5) },
      { at: 0.55, color: colorWithAlpha("#ffffff", 0) },
      { at: 1, color: colorWithAlpha("#000000", 0.15) },
    ],
  }),
  popover: (colors) => ({ angle: 180, stops: [{ at: 0, color: colors.surfaceTop }, { at: POPOVER_FACE_MID, color: colors.surface }, { at: 1, color: colors.surfaceBottom }] }),
  dialog: (colors) => board(colors, BOARD_PAGE_AT.dialog),
  sheet: (colors) => board(colors, BOARD_PAGE_AT.sheet),
  tag: (colors) => ({
    angle: 180,
    stops: [
      { at: 0, color: mixHexColors(colors.tooltip, "#ffffff", TAG_TOP.share) },
      { at: TAG_TOP.at, color: colors.tooltip },
    ],
  }),
};

/** linear-gradient(180deg, var(--cz-surface-top) 0, var(--cz-page) <at>, var(--cz-surface-bottom) 100%) */
function board(colors: CozySpatialColors, pageAt: number): SpatialShade {
  return { angle: 180, stops: [{ at: 0, color: colors.surfaceTop }, { at: pageAt, color: colors.page }, { at: 1, color: colors.surfaceBottom }] };
}

/** One of the kit's shades over a face, for a palette. */
export function resolveSpatialShade(colors: CozySpatialColors, shade: SpatialShadeName): SpatialShade {
  return SHADES[shade](colors);
}

/** A round piece of the kit as a radial gradient, centred where its light is (percentages of the piece). */
export type SpatialJewel = { at: { x: number; y: number }; stops: { at: number; color: string }[] };

/**
 * The backgrounds of the kit's round pieces:
 * - "surface", .cz-switch__thumb and .cz-slider__thumb in plastic: the light at 35% 28%, a white catchlight
 *   to 18%, --cz-surface from 42% and --cz-surface-sunken at the rim.
 * - "success", .cz-radio__dot: the light at 35% 30%, --cz-success-bright 40% toward white to 20%,
 *   --cz-success-bright from 60% and --cz-success at the rim.
 * - "highlight", the same thumbs under Liquid Glass (glass.css): a white catchlight at 90% to 14%, run out
 *   by 42%, over the clear veil the face is filled with.
 */
export function resolveSpatialJewel(colors: CozySpatialColors, tone: "surface" | "success" | "highlight"): SpatialJewel {
  if (tone === "success") {
    const highlight = mixHexColors(colors.successBright, "#ffffff", 0.4);
    return { at: { x: 0.35, y: 0.3 }, stops: [{ at: 0, color: highlight }, { at: 0.2, color: highlight }, { at: 0.6, color: colors.successBright }, { at: 1, color: colors.success }] };
  }
  if (tone === "highlight") {
    return { at: { x: 0.35, y: 0.28 }, stops: [{ at: 0, color: colorWithAlpha("#ffffff", 0.9) }, { at: 0.14, color: colorWithAlpha("#ffffff", 0.9) }, { at: 0.42, color: colorWithAlpha("#ffffff", 0) }] };
  }
  return { at: { x: 0.35, y: 0.28 }, stops: [{ at: 0, color: "#ffffff" }, { at: 0.18, color: "#ffffff" }, { at: 0.42, color: colors.surface }, { at: 1, color: colors.surfaceSunken }] };
}

/** The veil, and how solid the 3D body under it is. */
export type SpatialGlassVeil = SpatialGlassFill & { meshOpacity: number };

/**
 * A clear glass veil: --cz-glass-fill, or --cz-glass-fill-hover for "hover" (glass.css). White over the backdrop
 * in a light palette; in a dark one --cz-glass-fill is the ink that dims instead, and the hover veil a faint
 * white. With transparency reduced both are the opaque surfaces the 2D rule falls back to. The 3D body keeps the
 * veil's own share: a clear control stays clear.
 */
export function resolveSpatialGlassVeil(colors: CozySpatialColors, veil: "fill" | "hover", tokens: SpatialTokens = SPATIAL_TOKEN_DEFAULTS): SpatialGlassVeil {
  if (colors.reducedTransparency) {
    return { tintHex: veil === "fill" ? colors.surface : colors.surfaceTop, alpha: 1, fg: colors.text, meshOpacity: 1 };
  }
  const g = tokens.glass;
  const dark = colors.scheme === "dark";
  const alpha = veil === "fill" ? (dark ? g.fillAlphaDark : g.fillAlpha) : dark ? g.fillHoverAlphaDark : g.fillHoverAlpha;
  const tintHex = dark && veil === "fill" ? GLASS_VEIL_INK : "#ffffff";
  return { tintHex, alpha, fg: colors.text, meshOpacity: alpha };
}

/** ------------------------------------------------------------------ surface looks */

/** Everything SpatialSurface needs to paint one face, in one shape for both materials. */
export type SpatialSurfaceLook = {
  material: CozySpatialMaterial;
  /** Plastic: face colour. Glass: tint colour of the mesh body. */
  face: string;
  /** Label colour on the face. */
  fg: string;
  /** Plastic only. */
  wall: string | null;
  border: string | null;
  dashed: boolean;
  /** Plastic: specular glint. */
  glint: boolean;
  /** Glass only: translucent canvas fill, specular rim and outer hairline. */
  fillRgba: string | null;
  /** Glass only: share of the tint the face keeps, before the feedback filter. */
  fillAlpha: number | null;
  rimRgba: string | null;
  hairlineRgba: string | null;
  /** Glass only: opacity of the mesh body. */
  meshOpacity: number | null;
  feedback: SpatialFeedback;
};

/**
 * What SpatialSurface paints for one tone in one state: the plastic skin, or the Liquid Glass recipe when the
 * material is glass. Colours are full strength here; the surface applies `feedback` when it paints.
 */
export function resolveSpatialSurface(
  colors: CozySpatialColors,
  tone: SpatialTone,
  state: SpatialSurfaceState,
  tokens: SpatialTokens = SPATIAL_TOKEN_DEFAULTS,
): SpatialSurfaceLook {
  // A disabled control is never glass, as in 2D: the glass rules exclude :disabled, it keeps the dashed plastic look.
  if (colors.isGlass && state !== "disabled") {
    const variant = GLASS_VARIANT[tone];
    // A tooltip tag keeps its own opaque colour under glass (glass.css changes its border and shadows, not its background).
    const tag = tone === "tooltip";
    const fill = tag ? { tintHex: colors.tooltip, alpha: 1, fg: colors.tooltipText } : spatialGlassFill(colors, variant, tokens);
    const swatch = computeSpatialGlassSwatch(colors, variant, tokens);
    return {
      material: "glass",
      face: fill.tintHex,
      fg: fill.fg,
      wall: null,
      border: null,
      dashed: false,
      glint: false,
      fillRgba: swatch.fillRgba,
      fillAlpha: fill.alpha,
      rimRgba: swatch.rimRgba,
      hairlineRgba: swatch.hairlineRgba,
      meshOpacity: tag ? 1 : swatch.meshOpacity,
      feedback: resolveSpatialFeedback("glass", state, tokens),
    };
  }
  const skin = resolveSpatialSkin(colors, tone, state, tokens);
  return {
    material: "plastic",
    face: skin.face,
    fg: skin.fg,
    wall: skin.wall,
    border: skin.border,
    dashed: skin.dashed,
    glint: skin.glint,
    fillRgba: null,
    fillAlpha: null,
    rimRgba: null,
    hairlineRgba: null,
    meshOpacity: null,
    feedback: skin.feedback,
  };
}
