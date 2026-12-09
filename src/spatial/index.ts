// Public entry of @0xtrou/cozy-ui/spatial (Cozy Spatial, React Three Fiber + WebXR).
// Shares versioning with @0xtrou/cozy-ui while staying completely out of the 2D root bundle.

export {
  createSpatialControlState,
  reduceSpatialControl,
  createArPlacementState,
  reduceArPlacement,
  sliderFractionOf,
  sliderValueAt,
  sliderStepped,
  reduceSpatialSliderDrag,
} from "./control-state";
export type {
  SpatialInputMode,
  SpatialControlPhase,
  SpatialControlState,
  SpatialControlEvent,
  SpatialControlTransition,
  SpatialSliderKey,
  SpatialSliderDrag,
  SpatialSliderDragEvent,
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
  useSpatialGroup,
  useSpatialToggle,
  useSpatialSlider,
} from "./input";
export type {
  SpatialMirrorItem,
  SpatialContextValue,
  SpatialProviderProps,
  UseSpatialControlOptions,
  UseSpatialToggleOptions,
  UseSpatialSliderOptions,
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

// The components, one line per entry file in src/docs/entries and in the order of the docs.
// spatial:components:start
export * from "./components/spatial-button";
export * from "./components/spatial-label";
export * from "./components/spatial-panel";
export * from "./components/spatial-gauge";
export * from "./components/spatial-checkbox";
export * from "./components/spatial-switch";
export * from "./components/spatial-radio-group";
export * from "./components/spatial-toggle-group";
export * from "./components/spatial-slider";
// spatial:components:end

export { SpatialText, useSpatialMeasure } from "./text";
export type { SpatialTextProps, SpatialTextAnchor } from "./text";
