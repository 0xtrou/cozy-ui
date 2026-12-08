var e=`// Public entry of @0xtrou/cozy-ui/spatial (Cozy Spatial, React Three Fiber + WebXR).
// Shares versioning with @0xtrou/cozy-ui while staying completely out of the 2D root bundle.

export {
  createSpatialControlState,
  reduceSpatialControl,
  createArPlacementState,
  reduceArPlacement,
} from "./control-state";
export type {
  SpatialInputMode,
  SpatialControlPhase,
  SpatialControlState,
  SpatialControlEvent,
  SpatialControlTransition,
  ArPlacementStatus,
  ArPlacementState,
  ArPlacementEvent,
} from "./control-state";

export {
  readCozySpatialColors,
  useCozySpatialColors,
  resolveSpatialMaterial,
  computeSpatialGlassSwatch,
  prefersReducedMotion,
  prefersReducedTransparency,
  createRoundedRectShape,
} from "./theme";
export type {
  CozySpatialColors,
  CozySpatialMaterial,
  CozySpatialScheme,
  SpatialGlassVariant,
  SpatialGlassSwatch,
} from "./theme";

export {
  SpatialProvider,
  SpatialA11yMirror,
  useSpatialContext,
  useOptionalSpatialContext,
  useSpatialControl,
} from "./input";
export type {
  SpatialMirrorItem,
  SpatialContextValue,
  SpatialProviderProps,
  UseSpatialControlOptions,
} from "./input";

export {
  XR,
  useCozyXR,
  SpatialOrbitControls,
  SpatialArPlacementRig,
} from "./xr";
export type {
  CozyXRSessionState,
  CozyXRStore,
  CozyXRHandle,
  SpatialOrbitControlsProps,
  SpatialArPlacementRigProps,
} from "./xr";

export { SpatialButton } from "./components/spatial-button";
export type { SpatialButtonProps, SpatialButtonVariant } from "./components/spatial-button";

export { SpatialLabel } from "./components/spatial-label";
export type { SpatialLabelProps, SpatialLabelFacing, SpatialLabelOcclusion } from "./components/spatial-label";

export { SpatialPanel } from "./components/spatial-panel";
export type { SpatialPanelProps, SpatialPanelMetric } from "./components/spatial-panel";

export { SpatialGauge } from "./components/spatial-gauge";
export type { SpatialGaugeProps } from "./components/spatial-gauge";
`;export{e as default};