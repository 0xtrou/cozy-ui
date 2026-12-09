import * as React from "react";
import { useOptionalCozySound } from "@/components/ui/sound";
import { SpatialMaterialContext, SpatialScaleContext, type CozySpatialMaterial } from "./theme";
import {
  createArPlacementState,
  createSpatialControlState,
  reduceArPlacement,
  reduceSpatialControl,
  type ArPlacementEvent,
  type ArPlacementState,
  type SpatialControlEvent,
  type SpatialControlState,
  type SpatialInputMode,
} from "./control-state";

export type SpatialMirrorItem =
  | {
      id: string;
      kind: "button";
      label: string;
      disabled?: boolean;
      pending?: boolean;
      onActivate: () => void;
      onFocusChange?: (focused: boolean) => void;
    }
  | {
      id: string;
      kind: "gauge";
      label: string;
      value: number;
      min: number;
      max: number;
      unit?: string;
    }
  | {
      id: string;
      kind: "panel";
      label: string;
      onClose?: () => void;
    };

export type SpatialContextValue = {
  mode: SpatialInputMode;
  setMode: (mode: SpatialInputMode) => void;
  arPlacement: ArPlacementState;
  dispatchAr: (event: ArPlacementEvent) => void;
  isDraggingControl: boolean;
  setDraggingControl: (dragging: boolean) => void;
  registerMirror: (item: SpatialMirrorItem) => void;
  unregisterMirror: (id: string) => void;
  mirrors: readonly SpatialMirrorItem[];
  announce: (text: string) => void;
  announcement: string;
};

const SpatialContext = React.createContext<SpatialContextValue | null>(null);
const SpatialMirrorContext = React.createContext<{
  mirrors: readonly SpatialMirrorItem[];
  announcement: string;
}>({ mirrors: [], announcement: "" });

export type SpatialProviderProps = {
  mode?: SpatialInputMode;
  defaultMode?: SpatialInputMode;
  onModeChange?: (mode: SpatialInputMode) => void;
  initialArPosition?: [number, number, number];
  /** Override surface material ("plastic" | "glass") for all spatial controls inside this provider. */
  material?: CozySpatialMaterial;
  /**
   * How many metres one design px spans inside this provider. 1 (the default) makes a 48 px control 0.18 m
   * tall, sized for a hand in VR; a smaller value packs more kit-sized content into the same space.
   */
  scale?: number;
  children: React.ReactNode;
};

/** Shared state provider uniting Desktop 3D, VR controller ray, AR placement, Liquid Glass scope and DOM/keyboard a11y mirrors. */
function SpatialProvider({
  mode: controlledMode,
  defaultMode = "desktop",
  onModeChange,
  initialArPosition = [0, 0, 0],
  material,
  scale = 1,
  children,
}: SpatialProviderProps) {
  const [innerMode, setInnerMode] = React.useState<SpatialInputMode>(defaultMode);
  const mode = controlledMode ?? innerMode;
  const [arPlacement, dispatchAr] = React.useReducer(reduceArPlacement, initialArPosition, createArPlacementState);
  const [isDraggingControl, setDraggingControl] = React.useState(false);
  const [mirrors, setMirrors] = React.useState<SpatialMirrorItem[]>([]);
  const [announcement, setAnnouncement] = React.useState("");
  const hostRef = React.useRef<HTMLSpanElement | null>(null);
  const [scopedMaterial, setScopedMaterial] = React.useState<CozySpatialMaterial | undefined>(material);

  React.useEffect(() => {
    if (material !== undefined) {
      setScopedMaterial(material);
      return;
    }
    if (typeof document === "undefined") return;
    const syncScoped = () => {
      const ancestor = hostRef.current?.closest?.("[data-material]");
      if (ancestor && ancestor !== document.documentElement) {
        const attr = ancestor.getAttribute("data-material");
        setScopedMaterial(attr === "glass" ? "glass" : attr === "plastic" ? "plastic" : undefined);
      } else {
        setScopedMaterial(undefined);
      }
    };
    syncScoped();
    const ancestor = hostRef.current?.closest?.("[data-material]");
    if (!ancestor || ancestor === document.documentElement) return;
    const obs = new MutationObserver(syncScoped);
    obs.observe(ancestor, { attributes: true, attributeFilter: ["data-material"] });
    return () => obs.disconnect();
  }, [material]);

  const setMode = React.useCallback(
    (next: SpatialInputMode) => {
      if (controlledMode === undefined) setInnerMode(next);
      onModeChange?.(next);
      if (next === "ar") dispatchAr({ type: "startPreview" });
      else dispatchAr({ type: "reset" });
    },
    [controlledMode, onModeChange],
  );

  const registerMirror = React.useCallback((item: SpatialMirrorItem) => {
    setMirrors((prev) => {
      const idx = prev.findIndex((x) => x.id === item.id);
      if (idx === -1) return [...prev, item];
      const next = [...prev];
      next[idx] = item;
      return next;
    });
  }, []);

  const unregisterMirror = React.useCallback((id: string) => {
    setMirrors((prev) => (prev.some((x) => x.id === id) ? prev.filter((x) => x.id !== id) : prev));
  }, []);

  const mirrorsRef = React.useRef<readonly SpatialMirrorItem[]>(mirrors);
  mirrorsRef.current = mirrors;
  const announcementRef = React.useRef(announcement);
  announcementRef.current = announcement;

  // Keep core spatial context decoupled from mirror list churn so registering 3D controls
  // never triggers a re-render cascade across the R3F tree.
  const value = React.useMemo<SpatialContextValue>(
    () => ({
      mode,
      setMode,
      arPlacement,
      dispatchAr,
      isDraggingControl,
      setDraggingControl,
      registerMirror,
      unregisterMirror,
      get mirrors() {
        return mirrorsRef.current;
      },
      announce: setAnnouncement,
      get announcement() {
        return announcementRef.current;
      },
    }),
    [mode, setMode, arPlacement, isDraggingControl, registerMirror, unregisterMirror],
  );

  const mirrorValue = React.useMemo(() => ({ mirrors, announcement }), [mirrors, announcement]);

  const effectiveMaterial = material ?? scopedMaterial;

  return (
    <SpatialMaterialContext.Provider value={effectiveMaterial}>
      <SpatialScaleContext.Provider value={scale}>
        <SpatialContext.Provider value={value}>
          <SpatialMirrorContext.Provider value={mirrorValue}>
            <span ref={hostRef} style={{ display: "contents" }}>
              {children}
            </span>
          </SpatialMirrorContext.Provider>
        </SpatialContext.Provider>
      </SpatialScaleContext.Provider>
    </SpatialMaterialContext.Provider>
  );
}

export function useSpatialContext(): SpatialContextValue {
  const ctx = React.useContext(SpatialContext);
  if (!ctx) throw new Error("useSpatialContext must be used inside <SpatialProvider>");
  return ctx;
}

export function useOptionalSpatialContext(): SpatialContextValue | null {
  return React.useContext(SpatialContext);
}

export type UseSpatialControlOptions = {
  id: string;
  label: string;
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  onPress?: () => void;
};

/** Unified press / release / cancel hook shared across mouse, touch, VR ray and DOM keyboard mirror. */
export function useSpatialControl({
  id,
  label,
  disabled = false,
  pending = false,
  sound = true,
  onPress,
}: UseSpatialControlOptions) {
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const setDraggingControl = spatial?.setDraggingControl;
  const sfx = useOptionalCozySound();
  const playSfx = sfx?.play;
  const [state, setState] = React.useState<SpatialControlState>(() => createSpatialControlState(disabled, pending));
  const stateRef = React.useRef(state);
  stateRef.current = state;
  const onPressRef = React.useRef(onPress);
  onPressRef.current = onPress;

  const dispatch = React.useCallback(
    (event: SpatialControlEvent) => {
      const { state: next, action } = reduceSpatialControl(stateRef.current, event);
      stateRef.current = next;
      setState(next);
      if (action === "press") {
        setDraggingControl?.(true);
        if (sound) playSfx?.("press");
      } else if (action === "activate") {
        setDraggingControl?.(false);
        if (sound) playSfx?.("release");
        onPressRef.current?.();
      } else if (action === "cancel") {
        setDraggingControl?.(false);
      }
    },
    [playSfx, sound, setDraggingControl],
  );

  React.useEffect(() => {
    dispatch({ type: "sync", disabled, pending });
  }, [disabled, pending, dispatch]);

  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    registerMirror({
      id,
      kind: "button",
      label,
      disabled,
      pending,
      onActivate: () => {
        if (sound) playSfx?.("press");
        dispatch({ type: "keyActivate" });
      },
      onFocusChange: (focused) => dispatch({ type: focused ? "focus" : "blur" }),
    });
    return () => unregisterMirror(id);
  }, [id, label, disabled, pending, sound, playSfx, registerMirror, unregisterMirror, dispatch]);

  const pointerHandlers = React.useMemo(
    () => ({
      onPointerOver: (e: { stopPropagation: () => void }) => {
        e.stopPropagation();
        dispatch({ type: "pointerEnter" });
        if (typeof document !== "undefined" && !disabled && !pending) document.body.style.cursor = "pointer";
      },
      onPointerOut: (e: { stopPropagation: () => void }) => {
        e.stopPropagation();
        dispatch({ type: "pointerLeave" });
        if (typeof document !== "undefined") document.body.style.cursor = "";
      },
      onPointerDown: (e: { stopPropagation: () => void; pointerId?: number }) => {
        e.stopPropagation();
        dispatch({ type: "pointerDown", pointerId: e.pointerId });
      },
      onPointerUp: (e: { stopPropagation: () => void; pointerId?: number }) => {
        e.stopPropagation();
        dispatch({ type: "pointerUp", pointerId: e.pointerId });
      },
      onPointerCancel: () => {
        dispatch({ type: "pointerCancel" });
      },
    }),
    [dispatch, disabled, pending],
  );

  return { state, pointerHandlers, dispatch };
}

/** Keyboard & screen-reader DOM mirror for all mounted 3D Spatial controls. */
function SpatialA11yMirror({ className }: { className?: string }) {
  const { mirrors, announcement } = React.useContext(SpatialMirrorContext);
  return (
    <div
      data-slot="spatial-a11y-mirror"
      className={className ?? "cz-sr-only"}
      role="region"
      aria-label="3D spatial controls"
    >
      {mirrors.map((m) => {
        if (m.kind === "button") {
          return (
            <button
              key={m.id}
              type="button"
              data-spatial-mirror={m.id}
              disabled={m.disabled || m.pending}
              aria-busy={m.pending || undefined}
              onClick={m.onActivate}
              onFocus={(e) => {
                // Only show the 3D focus ring for keyboard navigation (:focus-visible), never on pointer clicks.
                const keyboardVisible = typeof e.currentTarget.matches === "function"
                  ? e.currentTarget.matches(":focus-visible")
                  : true;
                if (keyboardVisible) m.onFocusChange?.(true);
              }}
              onBlur={() => m.onFocusChange?.(false)}
            >
              {m.label}
            </button>
          );
        }
        if (m.kind === "gauge") {
          return (
            <div
              key={m.id}
              data-spatial-mirror={m.id}
              role="meter"
              aria-label={m.label}
              aria-valuemin={m.min}
              aria-valuemax={m.max}
              aria-valuenow={m.value}
              aria-valuetext={`${m.value}${m.unit ? ` ${m.unit}` : ""}`}
            >
              {m.label}: {m.value}{m.unit ? ` ${m.unit}` : ""}
            </div>
          );
        }
        return (
          <div key={m.id} data-spatial-mirror={m.id} role="region" aria-label={m.label}>
            {m.onClose && (
              <button type="button" onClick={m.onClose}>
                Close {m.label}
              </button>
            )}
          </div>
        );
      })}
      <div aria-live="polite">{announcement}</div>
    </div>
  );
}

export { SpatialProvider, SpatialA11yMirror };
