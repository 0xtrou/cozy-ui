var e=`import * as React from "react";
import { useOptionalCozySound } from "@/components/ui/sound";
import { SpatialMaterialContext, SpatialScaleContext, type CozySpatialMaterial } from "./theme";
import {
  createArPlacementState,
  createSpatialControlState,
  reduceArPlacement,
  reduceSpatialControl,
  reduceSpatialSliderDrag,
  sliderStepped,
  type ArPlacementEvent,
  type ArPlacementState,
  type SpatialControlEvent,
  type SpatialControlState,
  type SpatialInputMode,
  type SpatialSliderKey,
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
    }
  | {
      id: string;
      /** A control that is on or off: a checkbox, a switch, a radio, or the pressed state of a toggle. */
      kind: "checkbox" | "switch" | "radio" | "toggle";
      label: string;
      checked: boolean;
      /** The group the option belongs to, when it is one of a radio group or a toggle group. */
      group?: string;
      disabled?: boolean;
      pending?: boolean;
      onActivate: () => void;
      onFocusChange?: (focused: boolean) => void;
    }
  | {
      id: string;
      /** Options that belong together, read as one set: a radio group, or the segments of a toggle group. */
      kind: "group";
      role: "radiogroup" | "group";
      label: string;
      disabled?: boolean;
    }
  | {
      id: string;
      /** A slider thumb: a value between its ends, moved by the arrow keys and its pages. */
      kind: "slider";
      label: string;
      value: number;
      min: number;
      max: number;
      disabled?: boolean;
      pending?: boolean;
      onKey: (key: SpatialSliderKey, shift: boolean) => void;
      onFocusChange?: (focused: boolean) => void;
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

/** What a control is to a screen reader: a button, or one of the kit's choice controls. */
export type SpatialControlRole = "button" | "checkbox" | "switch" | "radio" | "toggle";

export type UseSpatialControlOptions = {
  id: string;
  label: string;
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  onPress?: () => void;
  /** The role the DOM mirror gives the control. A button by default. */
  role?: SpatialControlRole;
  /** Whether a checkbox, switch, radio or toggle is on. */
  checked?: boolean;
  /** The group the control is an option of (useSpatialGroup). */
  group?: string;
};

/** Unified press / release / cancel hook shared across mouse, touch, VR ray and DOM keyboard mirror. */
export function useSpatialControl({
  id,
  label,
  disabled = false,
  pending = false,
  sound = true,
  onPress,
  role = "button",
  checked = false,
  group,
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

  // Registered once, and updated in place: a control that changes state keeps its place in the tab order.
  React.useEffect(() => () => unregisterMirror?.(id), [id, unregisterMirror]);

  React.useEffect(() => {
    if (!registerMirror) return;
    registerMirror({
      id,
      kind: role,
      label,
      checked,
      group,
      disabled,
      pending,
      onActivate: () => {
        if (sound) playSfx?.("press");
        dispatch({ type: "keyActivate" });
      },
      onFocusChange: (focused) => dispatch({ type: focused ? "focus" : "blur" }),
    });
  }, [id, label, role, checked, group, disabled, pending, sound, playSfx, registerMirror, dispatch]);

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

export type UseSpatialToggleOptions = {
  id: string;
  /** The accessible name of the control; a checkbox, a switch and a radio show no text of their own. */
  label: string;
  checked: boolean;
  role: "checkbox" | "switch" | "radio" | "toggle";
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  /** Called with the state the control turns to. */
  onChange?: (checked: boolean) => void;
  /** The group the control is an option of, so the DOM mirror reads them together. */
  group?: string;
};

/** A control that is on or off: the press control with a choice role, which turns over when activated. */
export function useSpatialToggle({ id, label, checked, role, group, disabled = false, pending = false, sound = true, onChange }: UseSpatialToggleOptions) {
  const checkedRef = React.useRef(checked);
  checkedRef.current = checked;
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  return useSpatialControl({
    id,
    label,
    role,
    checked,
    group,
    disabled,
    pending,
    sound,
    onPress: () => onChangeRef.current?.(!checkedRef.current),
  });
}

/**
 * A set of options that belong together, as one group in the DOM mirror: a radio group is one tab stop whose
 * arrow keys move inside it, and screen readers read the set under its name.
 */
export function useSpatialGroup(id: string, label: string, role: "radiogroup" | "group", disabled = false) {
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  React.useEffect(() => () => unregisterMirror?.(id), [id, unregisterMirror]);
  React.useEffect(() => {
    registerMirror?.({ id, kind: "group", role, label, disabled });
  }, [id, role, label, disabled, registerMirror]);
}

export type UseSpatialSliderOptions = {
  id: string;
  /** The accessible name of the slider; it shows no text of its own. */
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  /** Called with the value the thumb is put on, by a drag or by a key. */
  onChange: (value: number) => void;
};

/** The shortest time between two of the kit's ticks while a slider moves (.cz-slider: 45ms). */
const SLIDER_TICK_MS = 45;

/** The key of a slider on a keyboard, as Radix Slider reads it: arrows step, Page keys step ten, Home and End go to the ends. */
function sliderKey(event: { key: string }): SpatialSliderKey | null {
  switch (event.key) {
    case "ArrowLeft":
    case "ArrowDown":
      return "decrement";
    case "ArrowRight":
    case "ArrowUp":
      return "increment";
    case "PageDown":
      return "pageDown";
    case "PageUp":
      return "pageUp";
    case "Home":
      return "min";
    case "End":
      return "max";
    default:
      return null;
  }
}

/**
 * A slider thumb: it is a role="slider" in the DOM mirror (arrow keys, Page Up and Down, Home and End), it knows
 * which pointer holds it, and it tells the scene while it is dragged so that nothing else is orbited meanwhile.
 */
export function useSpatialSlider({ id, label, value, min, max, step, disabled = false, pending = false, sound = true, onChange }: UseSpatialSliderOptions) {
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const setDraggingControl = spatial?.setDraggingControl;
  const sfx = useOptionalCozySound();
  const playSfx = sfx?.play;
  const [drag, dispatch] = React.useReducer(reduceSpatialSliderDrag, { dragging: false, pointerId: null });
  const [focused, setFocused] = React.useState(false);
  const valueRef = React.useRef(value);
  valueRef.current = value;
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;
  const lastTick = React.useRef(0);

  // The thumb lands on a value once: dragging across the same step again changes nothing and says nothing.
  const put = React.useCallback(
    (next: number) => {
      if (next === valueRef.current) return;
      onChangeRef.current(next);
      if (!sound) return;
      const now = Date.now();
      if (now - lastTick.current <= SLIDER_TICK_MS) return;
      lastTick.current = now;
      playSfx?.("tick");
    },
    [playSfx, sound],
  );

  // A slider that is blocked while its thumb is held lets go of it.
  const blocked = disabled || pending;
  React.useEffect(() => {
    if (blocked && drag.dragging) dispatch({ type: "cancel" });
  }, [blocked, drag.dragging]);

  React.useEffect(() => {
    setDraggingControl?.(drag.dragging);
  }, [drag.dragging, setDraggingControl]);

  // Registered once, and updated in place: the thumb keeps its place in the tab order as it moves.
  React.useEffect(() => () => unregisterMirror?.(id), [id, unregisterMirror]);

  React.useEffect(() => {
    if (!registerMirror) return;
    registerMirror({
      id,
      kind: "slider",
      label,
      value,
      min,
      max,
      disabled,
      pending,
      onKey: (key, shift) => put(sliderStepped(valueRef.current, key, min, max, step, shift)),
      onFocusChange: (on) => setFocused(on && !disabled),
    });
  }, [id, label, value, min, max, step, disabled, pending, registerMirror, put]);

  return { drag, focused, put, dispatch };
}

/** An option of a group, as the DOM mirror draws it: a button with the role it is named after. */
type MirrorOption = Extract<SpatialMirrorItem, { checked: boolean }>;

/** Anything pressed to be activated: a button, or an option of a group. */
type MirrorPress = Pick<Extract<SpatialMirrorItem, { onActivate: () => void }>, "id" | "kind" | "label" | "disabled" | "pending" | "onActivate" | "onFocusChange"> & { checked?: boolean };

const isOptionOf = (item: SpatialMirrorItem, group: string): item is MirrorOption => item.kind !== "button" && item.kind !== "group" && item.kind !== "slider" && item.kind !== "gauge" && item.kind !== "panel" && item.group === group;

/** Whether a focus came from the keyboard (:focus-visible), never from a pointer click. */
function focusIsKeyboard(event: React.FocusEvent<HTMLElement>): boolean {
  return typeof event.currentTarget.matches === "function" ? event.currentTarget.matches(":focus-visible") : true;
}

/** Keyboard & screen-reader DOM mirror for all mounted 3D Spatial controls. */
function SpatialA11yMirror({ className }: { className?: string }) {
  const { mirrors, announcement } = React.useContext(SpatialMirrorContext);

  const checked = (m: MirrorPress) => m.checked ?? false;
  const option = (m: MirrorPress, tabIndex: number) => (
    // A toggle is a button that is pressed or not; the others are the role they are named after.
    <button
      key={m.id}
      type="button"
      data-spatial-mirror={m.id}
      role={m.kind !== "toggle" ? m.kind : undefined}
      aria-checked={m.kind !== "toggle" ? checked(m) : undefined}
      aria-pressed={m.kind === "toggle" ? checked(m) : undefined}
      tabIndex={tabIndex}
      disabled={m.disabled || m.pending}
      aria-busy={m.pending || undefined}
      onClick={m.onActivate}
      onFocus={(e) => {
        if (focusIsKeyboard(e)) m.onFocusChange?.(true);
      }}
      onBlur={() => m.onFocusChange?.(false)}
    >
      {m.label}
    </button>
  );

  return (
    <div
      data-slot="spatial-a11y-mirror"
      className={className ?? "cz-sr-only"}
      role="region"
      aria-label="3D spatial controls"
    >
      {mirrors.map((m) => {
        if (m.kind === "group") {
          const options = mirrors.filter((item): item is MirrorOption => isOptionOf(item, m.id));
          const open = options.filter((item) => !item.disabled && !m.disabled);
          // A radio group is one tab stop: the chosen option, or the first that can be chosen.
          const stop = m.role === "radiogroup" ? (open.find((item) => item.checked) ?? open[0]) : undefined;
          return (
            <div
              key={m.id}
              data-spatial-mirror={m.id}
              role={m.role}
              aria-label={m.label}
              onKeyDown={(e) => {
                if (m.role !== "radiogroup") return;
                const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                if (!step || open.length === 0) return;
                e.preventDefault();
                const here = open.findIndex((item) => item.id === document.activeElement?.getAttribute("data-spatial-mirror"));
                const next = open[(here + step + open.length) % open.length];
                const node = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-spatial-mirror]")].find((el) => el.dataset.spatialMirror === next.id);
                // Chosen as the keyboard chooses it: the same cue and the same press, then the focus follows.
                node?.click();
                node?.focus();
              }}
            >
              {options.map((item) => option(item, m.role === "radiogroup" ? (item === stop ? 0 : -1) : 0))}
            </div>
          );
        }
        if (m.kind === "button") return option(m, 0);
        // An option is drawn inside its group.
        if (m.kind === "checkbox" || m.kind === "switch" || m.kind === "radio" || m.kind === "toggle") return m.group ? null : option(m, 0);
        if (m.kind === "slider") {
          return (
            <div
              key={m.id}
              data-spatial-mirror={m.id}
              role="slider"
              tabIndex={m.disabled || m.pending ? -1 : 0}
              aria-label={m.label}
              aria-valuemin={m.min}
              aria-valuemax={m.max}
              aria-valuenow={m.value}
              aria-disabled={m.disabled || undefined}
              aria-busy={m.pending || undefined}
              onKeyDown={(e) => {
                const key = sliderKey(e);
                if (!key) return;
                e.preventDefault();
                m.onKey(key, e.shiftKey);
              }}
              onFocus={(e) => {
                if (focusIsKeyboard(e)) m.onFocusChange?.(true);
              }}
              onBlur={() => m.onFocusChange?.(false)}
            >
              {m.label}: {m.value}
            </div>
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
              aria-valuetext={\`\${m.value}\${m.unit ? \` \` + m.unit : ""}\`}
            >
              {m.label}: {m.value}{m.unit ? \` \` + m.unit : ""}
            </div>
          );
        }
        if (m.kind !== "panel") return null;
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
`;export{e as default};