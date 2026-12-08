var e=`import * as React from "react";
import * as THREE from "three";
import {
  prefersReducedTransparency,
  resolveSpatialMaterial,
  SPATIAL_FALLBACK_COLORS as FALLBACK_COLORS,
  type CozySpatialColors,
  type CozySpatialMaterial,
  type CozySpatialScheme,
} from "./material";

// Material types, resolution and Liquid Glass colour math live in ./material (dependency-free, unit-tested without node_modules).
export {
  colorWithAlpha,
  computeSpatialGlassSwatch,
  mixHexColors,
  parseHexRgb,
  prefersReducedMotion,
  prefersReducedTransparency,
  resolveSpatialMaterial,
} from "./material";
export type {
  CozySpatialColors,
  CozySpatialMaterial,
  CozySpatialScheme,
  SpatialGlassVariant,
  SpatialGlassSwatch,
} from "./material";

/** Optional scoped material provided by SpatialProvider (from prop or nearest [data-material] DOM ancestor). */
export const SpatialMaterialContext = React.createContext<CozySpatialMaterial | undefined>(undefined);

function readCssColor(style: CSSStyleDeclaration, name: string, fallback: string): string {
  const v = style.getPropertyValue(name).trim();
  return v || fallback;
}

function readDomMaterial(el?: Element | null): string | null {
  if (typeof document === "undefined") return null;
  const scoped = el?.closest?.("[data-material]");
  if (scoped) return scoped.getAttribute("data-material");
  return document.documentElement.getAttribute("data-material");
}

function readScheme(style: CSSStyleDeclaration): CozySpatialScheme {
  const cs = style.colorScheme?.toLowerCase() ?? "";
  if (cs.includes("dark") && !cs.includes("light")) return "dark";
  if (cs.includes("light") && !cs.includes("dark")) return "light";
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

export function readCozySpatialColors(
  el?: Element | null,
  overrideMaterial?: CozySpatialMaterial,
  contextMaterial?: CozySpatialMaterial,
): CozySpatialColors {
  if (typeof window === "undefined" || typeof document === "undefined") {
    const resolved = resolveSpatialMaterial({
      override: overrideMaterial,
      contextMaterial,
      domMaterial: null,
      reducedTransparency: false,
    });
    return {
      ...FALLBACK_COLORS,
      material: resolved.requested,
      isGlass: resolved.isGlass,
    };
  }
  const target = el ?? document.documentElement;
  const style = window.getComputedStyle(target);
  const reducedTransparency = prefersReducedTransparency();
  const resolved = resolveSpatialMaterial({
    override: overrideMaterial,
    contextMaterial,
    domMaterial: readDomMaterial(el),
    reducedTransparency,
  });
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
    material: resolved.requested,
    scheme: readScheme(style),
    reducedTransparency,
    isGlass: resolved.isGlass,
  };
}

/** Reactive hook that keeps 3D Cozy Spatial meshes synchronized with the active --cz-* palette and Liquid Glass material. */
export function useCozySpatialColors(overrideMaterial?: CozySpatialMaterial): CozySpatialColors {
  const contextMaterial = React.useContext(SpatialMaterialContext);
  const [colors, setColors] = React.useState<CozySpatialColors>(() =>
    readCozySpatialColors(undefined, overrideMaterial, contextMaterial),
  );

  React.useEffect(() => {
    if (typeof document === "undefined") return;
    const sync = () => setColors(readCozySpatialColors(undefined, overrideMaterial, contextMaterial));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-palette", "data-theme", "data-material", "class"],
    });
    const mqls = typeof window !== "undefined" && window.matchMedia
      ? [
          window.matchMedia("(prefers-color-scheme: dark)"),
          window.matchMedia("(prefers-reduced-transparency: reduce)"),
          window.matchMedia("(prefers-contrast: more)"),
        ]
      : [];
    for (const m of mqls) m.addEventListener("change", sync);
    return () => {
      obs.disconnect();
      for (const m of mqls) m.removeEventListener("change", sync);
    };
  }, [overrideMaterial, contextMaterial]);

  return colors;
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