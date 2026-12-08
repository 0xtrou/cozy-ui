var e=`// Pure state machines for Cozy Spatial controls (shared across Desktop 3D, VR ray, AR and Keyboard/DOM mirror)
// and AR placement flow (preview -> place -> reposition). Zero DOM or Three.js dependencies so tests run in Node.

export type SpatialInputMode = "desktop" | "vr" | "ar";

export type SpatialControlPhase = "idle" | "hovered" | "pressed";

export type SpatialControlState = {
  phase: SpatialControlPhase;
  focused: boolean;
  disabled: boolean;
  pending: boolean;
  activePointerId: number | null;
};

export type SpatialControlEvent =
  | { type: "pointerEnter" }
  | { type: "pointerLeave" }
  | { type: "pointerDown"; pointerId?: number }
  | { type: "pointerUp"; pointerId?: number }
  | { type: "pointerCancel" }
  | { type: "focus" }
  | { type: "blur" }
  | { type: "keyActivate" }
  | { type: "sync"; disabled: boolean; pending: boolean };

export type SpatialControlTransition = {
  state: SpatialControlState;
  action: "none" | "press" | "release" | "activate" | "cancel";
};

export function createSpatialControlState(disabled = false, pending = false): SpatialControlState {
  return { phase: "idle", focused: false, disabled, pending, activePointerId: null };
}

export function reduceSpatialControl(
  state: SpatialControlState,
  event: SpatialControlEvent,
): SpatialControlTransition {
  if (event.type === "sync") {
    const blocked = event.disabled || event.pending;
    if (blocked && state.phase === "pressed") {
      return {
        state: { ...state, disabled: event.disabled, pending: event.pending, phase: "idle", activePointerId: null },
        action: "cancel",
      };
    }
    return {
      state: { ...state, disabled: event.disabled, pending: event.pending, phase: blocked ? "idle" : state.phase },
      action: "none",
    };
  }

  const blocked = state.disabled || state.pending;

  switch (event.type) {
    case "focus":
      return { state: { ...state, focused: !state.disabled }, action: "none" };
    case "blur":
      return { state: { ...state, focused: false }, action: "none" };
    case "pointerEnter":
      if (blocked) return { state, action: "none" };
      return { state: { ...state, phase: state.phase === "pressed" ? "pressed" : "hovered" }, action: "none" };
    case "pointerLeave":
      if (state.phase === "pressed") {
        return { state: { ...state, phase: "idle", activePointerId: null }, action: "cancel" };
      }
      return { state: { ...state, phase: "idle" }, action: "none" };
    case "pointerDown":
      if (blocked) return { state, action: "none" };
      return {
        state: { ...state, phase: "pressed", activePointerId: event.pointerId ?? 0 },
        action: "press",
      };
    case "pointerUp": {
      if (state.phase !== "pressed") return { state, action: "none" };
      if (event.pointerId != null && state.activePointerId != null && event.pointerId !== state.activePointerId) {
        return { state, action: "none" };
      }
      return {
        state: { ...state, phase: blocked ? "idle" : "hovered", activePointerId: null },
        action: blocked ? "cancel" : "activate",
      };
    }
    case "pointerCancel":
      if (state.phase !== "pressed") return { state: { ...state, phase: "idle", activePointerId: null }, action: "none" };
      return { state: { ...state, phase: "idle", activePointerId: null }, action: "cancel" };
    case "keyActivate":
      if (blocked) return { state, action: "none" };
      return { state, action: "activate" };
  }
}

export type ArPlacementStatus = "idle" | "preview" | "placed";

export type ArPlacementState = {
  status: ArPlacementStatus;
  position: [number, number, number];
  rotationY: number;
};

export type ArPlacementEvent =
  | { type: "startPreview" }
  | { type: "movePreview"; position: [number, number, number] }
  | { type: "rotatePreview"; deltaY: number }
  | { type: "confirmPlace" }
  | { type: "reposition" }
  | { type: "reset" };

export function createArPlacementState(position: [number, number, number] = [0, 0, 0]): ArPlacementState {
  return { status: "idle", position, rotationY: 0 };
}

export function reduceArPlacement(state: ArPlacementState, event: ArPlacementEvent): ArPlacementState {
  switch (event.type) {
    case "startPreview":
      return { ...state, status: "preview" };
    case "movePreview":
      if (state.status !== "preview") return state;
      return { ...state, position: event.position };
    case "rotatePreview":
      if (state.status !== "preview") return state;
      return { ...state, rotationY: state.rotationY + event.deltaY };
    case "confirmPlace":
      if (state.status !== "preview") return state;
      return { ...state, status: "placed" };
    case "reposition":
      return { ...state, status: "preview" };
    case "reset":
      return { status: "idle", position: [0, 0, 0], rotationY: 0 };
  }
}
`;export{e as default};