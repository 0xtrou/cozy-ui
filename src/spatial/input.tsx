import * as React from "react";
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

/** What a floating layer is to a screen reader, as the 2D overlays are: a dialog, a menu, a listbox (select content) or a tooltip. */
export type SpatialLayerRole = "dialog" | "menu" | "listbox" | "tooltip";

/**
 * What the DOM mirror shows for one 3D control. `layer` names the floating layer (SpatialLayer) the control sits
 * in, when it sits in one: the mirror draws it inside that layer's own node, so a screen reader reads a dialog's
 * buttons as the dialog's.
 */
export type SpatialMirrorItem = (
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
      /** A control that is on or off: a checkbox, a switch, a radio, or the pressed state of a toggle. A tab is the chosen one of its list. */
      kind: "checkbox" | "switch" | "radio" | "toggle" | "tab";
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
      /** An item of a floating layer's own: one row of a menu, one option of a listbox. */
      id: string;
      kind: "menuitem" | "option";
      label: string;
      /** A menu item of the checkbox or radio kind: whether it is marked. */
      checked?: boolean;
      /** The set the item belongs to, when the component groups its items (a listbox reads as one set). */
      group?: string;
      disabled?: boolean;
      pending?: boolean;
      onActivate: () => void;
      onFocusChange?: (focused: boolean) => void;
    }
  | {
      id: string;
      /** Options that belong together, read as one set: a radio group, the segments of a toggle group, the tabs of a tab list, the options of a listbox. */
      kind: "group";
      role: SpatialGroupRole;
      label: string;
      disabled?: boolean;
    }
  | {
      /** A floating layer: its node holds the nodes of the controls inside it. */
      id: string;
      kind: "layer";
      role: SpatialLayerRole;
      label: string;
      /** Whether the rest of the page is out of reach while the layer is open (a dialog, a sheet). */
      modal?: boolean;
      onClose?: () => void;
      /** Whether the focus comes into the layer when it opens. A tooltip cannot take it; everything else can. */
      autoFocus?: boolean;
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
    }
) & { layer?: string };

/** The sets of options a control can belong to, as the roles the DOM mirror gives them. */
export type SpatialGroupRole = "radiogroup" | "group" | "tablist" | "listbox" | "grid";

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
  /** Puts the keyboard focus on the DOM mirror of a control, as a pointer highlight does: the two read as one highlight. */
  focusMirror: (id: string) => void;
  /** Tells every open floating layer that a 3D control was pressed: the layers that control sits in, outermost first, and the control's id, so a layer can tell its own trigger from the rest. */
  reportPress: (layers: readonly string[], id: string) => void;
  /** Listens to what reportPress tells. Returns what stops listening. */
  subscribePress: (listener: (layers: readonly string[], id: string) => void) => () => void;
  announce: (text: string) => void;
  announcement: string;
};

const SpatialContext = React.createContext<SpatialContextValue | null>(null);
const SpatialMirrorContext = React.createContext<{
  mirrors: readonly SpatialMirrorItem[];
  announcement: string;
}>({ mirrors: [], announcement: "" });

/**
 * The id of the floating layer (SpatialLayer) a control sits in. A control reads it and gives it to its mirror
 * item as `layer`, so the mirror draws the control inside the layer's own node.
 */
export const SpatialLayerMirrorContext = React.createContext<string | null>(null);

/** Every floating layer a control sits in, outermost first: what a layer reads to know whether a press was inside it. */
export const SpatialLayerStackContext = React.createContext<readonly string[]>([]);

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

  // The keyboard focus follows a pointer highlight, and presses reach the open layers, without a render: both
  // are read from these on the frame they happen.
  const pressListeners = React.useRef(new Set<(layers: readonly string[], id: string) => void>());
  const reportPress = React.useCallback((layers: readonly string[], id: string) => {
    for (const listener of pressListeners.current) listener(layers, id);
  }, []);
  const subscribePress = React.useCallback((listener: (layers: readonly string[], id: string) => void) => {
    pressListeners.current.add(listener);
    return () => {
      pressListeners.current.delete(listener);
    };
  }, []);
  const focusMirror = React.useCallback((id: string) => {
    if (typeof document === "undefined") return;
    const node = document.querySelector<HTMLElement>(`[data-spatial-mirror="${CSS.escape(id)}"]`);
    node?.focus();
  }, []);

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
      focusMirror,
      reportPress,
      subscribePress,
      announce: setAnnouncement,
      get announcement() {
        return announcementRef.current;
      },
    }),
    [mode, setMode, arPlacement, isDraggingControl, registerMirror, unregisterMirror, focusMirror, reportPress, subscribePress],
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

/**
 * What a control is to a screen reader: a button, one of the kit's choice controls, an item of a menu or an
 * option of a listbox (inside a SpatialLayer), or a tab.
 */
export type SpatialControlRole = Extract<SpatialMirrorItem, { onActivate: () => void }>["kind"];

export type UseSpatialControlOptions = {
  id: string;
  label: string;
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  onPress?: () => void;
  /** The role the DOM mirror gives the control. A button by default. */
  role?: SpatialControlRole;
  /** Whether a checkbox, a switch, a radio or a toggle is on, or whether a tab is the chosen one. */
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
  const reportPress = spatial?.reportPress;
  const layer = React.useContext(SpatialLayerMirrorContext) ?? undefined;
  const stack = React.useContext(SpatialLayerStackContext);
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
    // The role decides which kind of mirror item this is; every kind takes the same presses and the same focus.
    registerMirror({
      id,
      kind: role,
      label,
      checked,
      group,
      disabled,
      pending,
      layer,
      onActivate: () => {
        if (sound) playSfx?.("press");
        dispatch({ type: "keyActivate" });
      },
      onFocusChange: (focused) => dispatch({ type: focused ? "focus" : "blur" }),
    } as SpatialMirrorItem);
  }, [id, label, role, checked, group, disabled, pending, sound, playSfx, registerMirror, dispatch, layer]);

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
        // An open floating layer hears of the press, and whether it was on anything inside it or on its own trigger.
        reportPress?.(stack, id);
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
    [dispatch, disabled, pending, reportPress, stack],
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
export function useSpatialGroup(id: string, label: string, role: SpatialGroupRole, disabled = false) {
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const layer = React.useContext(SpatialLayerMirrorContext) ?? undefined;
  React.useEffect(() => () => unregisterMirror?.(id), [id, unregisterMirror]);
  React.useEffect(() => {
    registerMirror?.({ id, kind: "group", role, label, disabled, layer });
  }, [id, role, label, disabled, layer, registerMirror]);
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
  const layer = React.useContext(SpatialLayerMirrorContext) ?? undefined;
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
      layer,
    });
  }, [id, label, value, min, max, step, disabled, pending, registerMirror, put, layer]);

  return { drag, focused, put, dispatch };
}

/** A control the mirror draws as a button with the role it is named after. */
type MirrorPress = Extract<SpatialMirrorItem, { onActivate: () => void }>;

/** A choice control that is one of a set (useSpatialGroup): the mirror draws it inside the set's node. */
type MirrorOption = Extract<MirrorPress, { group?: string }>;

const isOptionOf = (item: SpatialMirrorItem, group: string): item is MirrorOption => "group" in item && item.group === group;

/** Whether a focus came from the keyboard (:focus-visible), never from a pointer click. */
function focusIsKeyboard(event: React.FocusEvent<HTMLElement>): boolean {
  return typeof event.currentTarget.matches === "function" ? event.currentTarget.matches(":focus-visible") : true;
}

/** The controls inside a node that take the focus, in the order the page reads them. */
function focusable(node: HTMLElement): HTMLElement[] {
  return [...node.querySelectorAll<HTMLElement>("button:not([disabled]), [tabindex='0']")];
}

/** The id of the mirror node that has the focus, if one has. */
function focusedId(): string | undefined {
  return document.activeElement?.closest("[data-spatial-mirror]")?.getAttribute("data-spatial-mirror") ?? undefined;
}

/** Whether a role is marked on or off with aria-checked: the choice controls, a checkbox or radio item of a menu, an option of a listbox. */
const CHECKED_ROLES = new Set(["checkbox", "switch", "radio", "menuitem", "option"]);

type LayerItem = Extract<SpatialMirrorItem, { kind: "layer" }>;

/** Whether the arrows of a role step down and up (a menu, a listbox) or along (a tab list). */
const stepsVertically = (role: SpatialGroupRole | SpatialLayerRole) => role !== "tablist" && role !== "grid" && role !== "group" && role !== "dialog";

/**
 * The node of a floating layer in the mirror. When the layer opens the focus comes into it, as it does into a
 * Radix overlay (the 2D dialog focuses its own content, so nothing is selected by surprise), and when the layer
 * closes it goes back to what had it before. A modal layer keeps the focus inside while it is open. Escape closes
 * what can be closed, and the keys of a menu and a listbox walk their items.
 */
function LayerNode({ item, children }: { item: LayerItem; children?: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const close = React.useRef(item.onClose);
  close.current = item.onClose;

  React.useEffect(() => {
    const node = ref.current;
    // A tooltip is read, not entered; a layer that opens under the pointer already inside it is left alone.
    if (!node || item.role === "tooltip" || node.contains(document.activeElement)) return;
    const before = document.activeElement as HTMLElement | null;
    if (item.autoFocus !== false) node.focus({ preventScroll: true });
    return () => {
      // Back to what had the focus, unless it went elsewhere in the meantime (the node is gone by now).
      const gone = !node.isConnected;
      const active = document.activeElement;
      if (gone && before?.isConnected && (active === document.body || active === null)) before.focus({ preventScroll: true });
    };
  }, [item.role, item.autoFocus]);

  if (item.role === "tooltip") {
    return (
      <div ref={ref as React.RefObject<HTMLDivElement>} data-spatial-mirror={item.id} role="tooltip">
        {item.label}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      data-spatial-mirror={item.id}
      role={item.role}
      aria-label={item.label}
      aria-modal={item.modal || undefined}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          if (!close.current) return;
          e.preventDefault();
          // Only the layer the focus is in closes: a menu open over a dialog leaves the dialog open.
          e.stopPropagation();
          close.current();
          return;
        }
        const items = focusable(e.currentTarget);
        if (item.role === "menu" || item.role === "listbox") {
          // The arrows walk the items; Home and End go to the first and the last. Tab leaves the layer, and
          // closes a menu as Radix does.
          const at = items.findIndex((node) => node.dataset.spatialMirror === focusedId());
          const target =
            e.key === "ArrowDown" || (item.role === "listbox" && e.key === "ArrowRight")
              ? items[(at + 1 + items.length) % items.length]
              : e.key === "ArrowUp" || (item.role === "listbox" && e.key === "ArrowLeft")
                ? items[(at - 1 + items.length) % items.length]
                : e.key === "Home"
                  ? items[0]
                  : e.key === "End"
                    ? items[items.length - 1]
                    : undefined;
          if (target) {
            e.preventDefault();
            target.focus();
            return;
          }
          if (e.key === "Tab" && item.role === "menu") close.current?.();
          return;
        }
        if (e.key === "Tab" && item.modal && items.length > 0) {
          // While the layer is open the focus stays inside it: off the last it comes back to the first, and back.
          const at = items.findIndex((node) => node.dataset.spatialMirror === focusedId());
          if (e.shiftKey ? at <= 0 : at === -1 || at === items.length - 1) {
            e.preventDefault();
            (e.shiftKey ? items[items.length - 1] : items[0]).focus();
          }
        }
      }}
    >
      {children}
    </div>
  );
}

/** Keyboard & screen-reader DOM mirror for all mounted 3D Spatial controls. */
function SpatialA11yMirror({ className }: { className?: string }) {
  const { mirrors, announcement } = React.useContext(SpatialMirrorContext);

  /** Whether a choice control is on. A plain button is not one. */
  const checked = (m: MirrorPress) => ("checked" in m ? m.checked : undefined) ?? false;
  const option = (m: MirrorPress, tabIndex: number) => (
    // A toggle is a button that is pressed or not; the others are the role they are named after.
    <button
      key={m.id}
      type="button"
      data-spatial-mirror={m.id}
      role={m.kind !== "toggle" ? m.kind : undefined}
      aria-checked={CHECKED_ROLES.has(m.kind) ? checked(m) : undefined}
      aria-selected={m.kind === "tab" ? checked(m) : undefined}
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

  /** What stands directly inside a layer: the controls, the sets and the layers that name it, in the order they registered. */
  const inside = (layer?: string) => mirrors.filter((item) => item.layer === layer);

  const draw = (layer?: string) =>
    inside(layer).map((m) => {
      if (m.kind === "group") {
        const options = mirrors.filter((item): item is MirrorOption => isOptionOf(item, m.id) && item.layer === layer);
        const open = options.filter((item) => !item.disabled && !item.pending && !m.disabled);
        // A radio group, a tab list and a listbox are one tab stop: the chosen option, or the first that can be chosen.
        const one = m.role === "radiogroup" || m.role === "tablist" || m.role === "listbox";
        const stop = one ? (open.find((item) => item.checked) ?? open[0]) : undefined;
        const vertical = stepsVertically(m.role);
        return (
          <div
            key={m.id}
            data-spatial-mirror={m.id}
            role={m.role}
            aria-label={m.label}
            onKeyDown={(e) => {
              if (!vertical) return;
              const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
              if (!step || open.length === 0) return;
              e.preventDefault();
              const here = open.findIndex((item) => item.id === focusedId());
              const next = open[(here + step + open.length) % open.length];
              const node = [...e.currentTarget.querySelectorAll<HTMLElement>("button[data-spatial-mirror]")].find((el) => el.dataset.spatialMirror === next.id);
              if (m.role === "radiogroup" || m.role === "tablist") {
                // Chosen as the keyboard chooses it: the same cue and the same press, then the focus follows.
                node?.click();
              }
              node?.focus();
            }}
          >
            {options.map((item) => option(item, one ? (item === stop ? 0 : -1) : 0))}
          </div>
        );
      }
      if (m.kind === "layer") {
        return (
          <LayerNode key={m.id} item={m}>
            {draw(m.id)}
          </LayerNode>
        );
      }
      // An option is drawn inside its group.
      if ("group" in m && m.group !== undefined) return null;
      if (m.kind === "button") return option(m, 0);
      if ("onActivate" in m) return option(m, 0);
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
            aria-valuetext={`${m.value}${m.unit ? ` ` + m.unit : ""}`}
          >
            {m.label}: {m.value}{m.unit ? ` ` + m.unit : ""}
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
    });

  return (
    <div
      data-slot="spatial-a11y-mirror"
      className={className ?? "cz-sr-only"}
      role="region"
      aria-label="3D spatial controls"
    >
      {draw()}
      <div aria-live="polite">{announcement}</div>
    </div>
  );
}


export { SpatialProvider, SpatialA11yMirror };
