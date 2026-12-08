var e=`// Liquid Glass material resolution and colour math for Cozy Spatial.
// Dependency-free on purpose: .github/workflows/pr.yml runs \`node --test tests/*.test.mjs\` without node_modules.

export type CozySpatialMaterial = "plastic" | "glass";
export type CozySpatialScheme = "light" | "dark";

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
  /** Requested material from prop / SpatialProvider / nearest [data-material] attribute. */
  material: CozySpatialMaterial;
  /** Active light or dark palette scheme. */
  scheme: CozySpatialScheme;
  /** True when prefers-reduced-transparency: reduce or prefers-contrast: more is active. */
  reducedTransparency: boolean;
  /** True when translucent Liquid Glass rendering should be active (material === "glass" && !reducedTransparency). */
  isGlass: boolean;
};

/** Palette used before the --cz-* CSS variables are readable (SSR, no DOM). */
export const SPATIAL_FALLBACK_COLORS: CozySpatialColors = {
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
  material: "plastic",
  scheme: "light",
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
  const rgb = s.match(/^rgba?\\(\\s*([\\d.]+)[,\\s]+([\\d.]+)[,\\s]+([\\d.]+)/i);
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
  return \`#\${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}\`;
}

/** Convert a CSS hex/rgb colour to an rgba() string with the requested alpha (0..1). */
export function colorWithAlpha(color: string, alpha: number): string {
  const rgb = parseHexRgb(color);
  const a = Math.max(0, Math.min(1, alpha));
  if (!rgb) return color;
  return \`rgba(\${rgb[0]}, \${rgb[1]}, \${rgb[2]}, \${Number(a.toFixed(3))})\`;
}

export type SpatialGlassVariant = "primary" | "reward" | "success" | "secondary" | "destructive" | "surface";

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

/** Computes WCAG-AA-aligned Liquid Glass colours for 3D Cozy Spatial controls, matching src/styles/glass.css. */
export function computeSpatialGlassSwatch(
  colors: CozySpatialColors,
  variant: SpatialGlassVariant,
): SpatialGlassSwatch {
  const isDark = colors.scheme === "dark";
  const solid = colors.reducedTransparency;
  const rimRgba = isDark ? "rgba(255, 255, 255, 0.56)" : "rgba(255, 255, 255, 0.88)";
  const hairlineRgba = isDark ? "rgba(255, 255, 255, 0.22)" : colorWithAlpha(colors.outline, 0.22);

  if (variant === "surface") {
    const baseHex = isDark ? mixHexColors(colors.surface, "#0C0A14", 0.78) : colors.surface;
    const alpha = solid ? 1 : 0.74;
    return {
      tintHex: baseHex,
      fillRgba: colorWithAlpha(baseHex, alpha),
      fg: colors.text,
      rimRgba,
      hairlineRgba,
      meshOpacity: solid ? 1 : 0.72,
    };
  }

  // Prominent light-text actions deepen 30% toward --cz-text first (exact parity with glass.css:54).
  if (variant === "primary" || variant === "success" || variant === "destructive") {
    const face = variant === "primary" ? colors.primary : variant === "success" ? colors.success : colors.danger;
    const fg = variant === "primary" ? colors.primaryText : variant === "success" ? colors.successText : colors.dangerText;
    const deepened = isDark ? face : mixHexColors(face, colors.text, 0.7);
    const alpha = solid ? 1 : 0.82;
    return {
      tintHex: deepened,
      fillRgba: colorWithAlpha(deepened, alpha),
      fg,
      rimRgba,
      hairlineRgba,
      meshOpacity: solid ? 1 : 0.76,
    };
  }

  const face = variant === "reward" ? colors.reward : colors.secondary;
  const fg = variant === "reward" ? colors.rewardText : colors.secondaryText;
  const alpha = solid ? 1 : 0.68;
  return {
    tintHex: face,
    fillRgba: colorWithAlpha(face, alpha),
    fg,
    rimRgba,
    hairlineRgba,
    meshOpacity: solid ? 1 : 0.66,
  };
}
`;export{e as default};