var e=`// The only place Cozy Spatial creates materials. Components assemble surfaces and parts; the look of every
// material is decided here once, so no component can drift into its own idea of plastic, glass or ink.
import * as React from "react";
import * as THREE from "three";

/** Rendering parameters of the 3D materials; none of them has a CSS counterpart. */
export const SPATIAL_MATERIAL = {
  /** Moulded plastic: an outline band, a needle, a hub. */
  plastic: { roughness: 0.62, metalness: 0.05 },
  /** The side wall and cap of a raised block. */
  wall: { roughness: 0.38, metalness: 0.04 },
  glass: { roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, ior: 1.45, reflectivity: 0.92 },
  /** Opacity of the frosted plate a glass capsule floats on. */
  collar: { opacity: { light: 0.34, dark: 0.2 } },
  /** Opacity of the watch crystal over a dial. */
  lens: { opacity: { light: 0.16, dark: 0.12 } },
  /** How round the edge of a block is, as a share of its bevel thickness. */
  bevelSize: 0.8,
} as const;

export type SpatialLitFinish = keyof Pick<typeof SPATIAL_MATERIAL, "plastic" | "wall">;

export function createSpatialLitMaterial(finish: SpatialLitFinish = "plastic"): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ roughness: SPATIAL_MATERIAL[finish].roughness, metalness: SPATIAL_MATERIAL[finish].metalness });
}

export function createSpatialGlassMaterial(): THREE.MeshPhysicalMaterial {
  const g = SPATIAL_MATERIAL.glass;
  return new THREE.MeshPhysicalMaterial({
    transparent: true,
    roughness: g.roughness,
    metalness: g.metalness,
    clearcoat: g.clearcoat,
    clearcoatRoughness: g.clearcoatRoughness,
    ior: g.ior,
    reflectivity: g.reflectivity,
  });
}

/**
 * Share of its strength everything under it keeps: 1, or less under a control that is disabled as a whole
 * (.cz-checkbox:disabled) or a label faded behind scene geometry. Every material folds it into its own opacity,
 * so a dimmed piece cannot be un-dimmed by the surface it sits on and nothing dimmed writes depth.
 */
export const SpatialDimContext = React.createContext(1);

/**
 * Set inside a floating layer (SpatialLayer), to the place the layer starts in the sort order: everything under
 * it is drawn after the scene, whatever stands before it, as a popover or a dialog covers the page in 2D. Nothing
 * in it is tested against depth or writes depth, so the order the surfaces give their parts (SpatialOrderContext)
 * alone decides what covers what.
 */
export const SpatialOverlayContext = React.createContext<number | null>(null);

export type SpatialLitMaterialProps = { ref?: React.Ref<THREE.MeshStandardMaterial>; color: string; finish?: SpatialLitFinish };

/** Kit plastic under the scene lights. */
function SpatialLitMaterial({ ref, color, finish = "plastic" }: SpatialLitMaterialProps) {
  const dim = React.useContext(SpatialDimContext);
  const overlay = React.useContext(SpatialOverlayContext) !== null;
  return (
    <meshStandardMaterial
      ref={ref}
      color={color}
      roughness={SPATIAL_MATERIAL[finish].roughness}
      metalness={SPATIAL_MATERIAL[finish].metalness}
      transparent={overlay || dim < 1}
      opacity={dim}
      depthTest={!overlay}
      depthWrite={!overlay}
    />
  );
}

export type SpatialGlassMaterialProps = {
  ref?: React.Ref<THREE.MeshPhysicalMaterial>;
  color?: string;
  opacity: number;
  depthWrite?: boolean;
};

/** Liquid Glass: clear, wet and clearcoated; what light does to it comes from the scene. */
function SpatialGlassMaterial({ ref, color = "#ffffff", opacity, depthWrite = true }: SpatialGlassMaterialProps) {
  const g = SPATIAL_MATERIAL.glass;
  const dim = React.useContext(SpatialDimContext);
  const overlay = React.useContext(SpatialOverlayContext) !== null;
  return (
    <meshPhysicalMaterial
      ref={ref}
      color={color}
      transparent
      opacity={opacity * dim}
      roughness={g.roughness}
      metalness={g.metalness}
      clearcoat={g.clearcoat}
      clearcoatRoughness={g.clearcoatRoughness}
      ior={g.ior}
      reflectivity={g.reflectivity}
      depthTest={!overlay}
      depthWrite={overlay ? false : dim < 1 ? false : depthWrite}
    />
  );
}

export type SpatialUnlitMaterialProps = {
  ref?: React.Ref<THREE.MeshBasicMaterial>;
  color?: string;
  opacity?: number;
  map?: THREE.Texture | null;
  /** Whether the material writes depth. Default: only when fully opaque and unmapped. */
  depthWrite?: boolean;
};

/**
 * Paint and ink: colour exactly as authored, whatever the lights do. A face texture, text, a divider, a hit
 * volume. Anything translucent or textured is drawn in the transparent pass.
 */
function SpatialUnlitMaterial({ ref, color = "#ffffff", opacity = 1, map = null, depthWrite }: SpatialUnlitMaterialProps) {
  const dim = React.useContext(SpatialDimContext);
  const overlay = React.useContext(SpatialOverlayContext) !== null;
  const strength = opacity * dim;
  const translucent = overlay || strength < 1 || Boolean(map);
  return (
    <meshBasicMaterial
      ref={ref}
      color={color}
      map={map ?? undefined}
      transparent={translucent}
      opacity={strength}
      depthTest={!overlay}
      depthWrite={overlay ? false : dim < 1 ? false : (depthWrite ?? !translucent)}
      toneMapped={false}
    />
  );
}

export { SpatialGlassMaterial, SpatialLitMaterial, SpatialUnlitMaterial };
`;export{e as default};