var e=`// Public entry of @0xtrou/cozy-ui/spatial (Cozy Spatial, React Three Fiber + WebXR).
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

export { SpatialButton } from "./components/spatial-button";
export { SpatialCheckbox } from "./components/spatial-checkbox";
export type { SpatialButtonProps, SpatialButtonVariant } from "./components/spatial-button";
export type { SpatialCheckboxProps } from "./components/spatial-checkbox";

export { SpatialRadioGroup, SpatialRadioGroupItem } from "./components/spatial-radio-group";
export { SpatialSwitch } from "./components/spatial-switch";
export { SpatialSlider } from "./components/spatial-slider";
export { SpatialToggleGroup, SpatialToggleGroupItem } from "./components/spatial-toggle-group";
export type { SpatialRadioGroupProps, SpatialRadioGroupItemProps } from "./components/spatial-radio-group";
export type { SpatialSwitchProps } from "./components/spatial-switch";
export type { SpatialSliderProps } from "./components/spatial-slider";
export type { SpatialToggleGroupProps, SpatialToggleGroupItemProps } from "./components/spatial-toggle-group";

export { SpatialLabel } from "./components/spatial-label";
export type { SpatialLabelProps, SpatialLabelFacing, SpatialLabelOcclusion } from "./components/spatial-label";

export { SpatialPanel } from "./components/spatial-panel";
export type { SpatialPanelProps, SpatialPanelMetric } from "./components/spatial-panel";

export { SpatialText, useSpatialMeasure } from "./text";
export type { SpatialTextProps, SpatialTextAnchor } from "./text";

export { SpatialGauge } from "./components/spatial-gauge";
export type { SpatialGaugeProps } from "./components/spatial-gauge";
`;export{e as default};