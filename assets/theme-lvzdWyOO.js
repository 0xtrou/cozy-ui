var e=`import * as React from "react";
import * as THREE from "three";

export type CozySpatialColors = {
  page: string;
  surface: string;
  surfaceTop: string;
  surfaceWall: string;
  surfaceSunken: string;
  text: string;
  textMuted: string;
  outline: string;
  ring: string;
  primary: string;
  primaryWall: string;
  primaryText: string;
  secondary: string;
  secondaryWall: string;
  secondaryText: string;
  success: string;
  successBright: string;
  successWall: string;
  successText: string;
  reward: string;
  rewardWall: string;
  rewardText: string;
  danger: string;
  dangerWall: string;
  dangerText: string;
  info: string;
  infoText: string;
};

const FALLBACK_COLORS: CozySpatialColors = {
  page: "#F6EDD9",
  surface: "#FFFDF6",
  surfaceTop: "#FFFFFF",
  surfaceWall: "#D7C5A5",
  surfaceSunken: "#EDE1C8",
  text: "#3B2618",
  textMuted: "#6F5844",
  outline: "#3B2618",
  ring: "#F0A830",
  primary: "#C65A3A",
  primaryWall: "#8B361F",
  primaryText: "#FFFDF6",
  secondary: "#E7D5B4",
  secondaryWall: "#BCA47D",
  secondaryText: "#3B2618",
  success: "#4F7330",
  successBright: "#7EB245",
  successWall: "#324D1B",
  successText: "#FFFDF6",
  reward: "#E2A93A",
  rewardWall: "#A87419",
  rewardText: "#3B2618",
  danger: "#C94A38",
  dangerWall: "#89281D",
  dangerText: "#FFFDF6",
  info: "#2D6A92",
  infoText: "#FFFDF6",
};

function readCssColor(style: CSSStyleDeclaration, name: string, fallback: string): string {
  const v = style.getPropertyValue(name).trim();
  return v || fallback;
}

export function readCozySpatialColors(el?: Element | null): CozySpatialColors {
  if (typeof window === "undefined" || typeof document === "undefined") return FALLBACK_COLORS;
  const style = window.getComputedStyle(el ?? document.documentElement);
  return {
    page: readCssColor(style, "--cz-page", FALLBACK_COLORS.page),
    surface: readCssColor(style, "--cz-surface", FALLBACK_COLORS.surface),
    surfaceTop: readCssColor(style, "--cz-surface-top", FALLBACK_COLORS.surfaceTop),
    surfaceWall: readCssColor(style, "--cz-surface-wall", FALLBACK_COLORS.surfaceWall),
    surfaceSunken: readCssColor(style, "--cz-surface-sunken", FALLBACK_COLORS.surfaceSunken),
    text: readCssColor(style, "--cz-text", FALLBACK_COLORS.text),
    textMuted: readCssColor(style, "--cz-text-muted", FALLBACK_COLORS.textMuted),
    outline: readCssColor(style, "--cz-outline", FALLBACK_COLORS.outline),
    ring: readCssColor(style, "--cz-ring", FALLBACK_COLORS.ring),
    primary: readCssColor(style, "--cz-primary", FALLBACK_COLORS.primary),
    primaryWall: readCssColor(style, "--cz-primary-wall", FALLBACK_COLORS.primaryWall),
    primaryText: readCssColor(style, "--cz-primary-text", FALLBACK_COLORS.primaryText),
    secondary: readCssColor(style, "--cz-secondary", FALLBACK_COLORS.secondary),
    secondaryWall: readCssColor(style, "--cz-secondary-wall", FALLBACK_COLORS.secondaryWall),
    secondaryText: readCssColor(style, "--cz-secondary-text", FALLBACK_COLORS.secondaryText),
    success: readCssColor(style, "--cz-success", FALLBACK_COLORS.success),
    successBright: readCssColor(style, "--cz-success-bright", FALLBACK_COLORS.successBright),
    successWall: readCssColor(style, "--cz-success-wall", FALLBACK_COLORS.successWall),
    successText: readCssColor(style, "--cz-success-text", FALLBACK_COLORS.successText),
    reward: readCssColor(style, "--cz-reward", FALLBACK_COLORS.reward),
    rewardWall: readCssColor(style, "--cz-reward-wall", FALLBACK_COLORS.rewardWall),
    rewardText: readCssColor(style, "--cz-reward-text", FALLBACK_COLORS.rewardText),
    danger: readCssColor(style, "--cz-danger", FALLBACK_COLORS.danger),
    dangerWall: readCssColor(style, "--cz-danger-wall", FALLBACK_COLORS.dangerWall),
    dangerText: readCssColor(style, "--cz-danger-text", FALLBACK_COLORS.dangerText),
    info: readCssColor(style, "--cz-info", FALLBACK_COLORS.info),
    infoText: readCssColor(style, "--cz-info-text", FALLBACK_COLORS.infoText),
  };
}

/** Reactive hook that keeps 3D Cozy Spatial meshes synchronized with the active --cz-* palette. */
export function useCozySpatialColors(): CozySpatialColors {
  const [colors, setColors] = React.useState<CozySpatialColors>(() => readCozySpatialColors());
  React.useEffect(() => {
    if (typeof document === "undefined") return;
    const sync = () => setColors(readCozySpatialColors());
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-palette", "data-theme", "data-material", "class"] });
    return () => obs.disconnect();
  }, []);
  return colors;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/** Builds a rounded rectangle THREE.Shape centered at (0, 0) for Cozy extruded bevels. */
export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const r = Math.min(radius, width / 2, height / 2);
  const hw = width / 2;
  const hh = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function makeCanvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}
`;export{e as default};