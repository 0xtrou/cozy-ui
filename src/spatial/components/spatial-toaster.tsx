// The kit's toaster (src/components/ui/sonner.tsx: an unstyled sonner wearing the cz-toast skin): a stack of
// boards hung along the top of the view, the newest in front, each a pale board on its 6px drop, with the
// glyph of its kind, the words of the toast and its own timer. Every board is a SpatialLayer of kind toast:
// its face (the tint --tone is set to), its rim, its dark lip and its cz-pop entrance are the rule's, once,
// in LAYER_RULE.toast and LAYER_LOOK.toast. This is the rest: the stack (toast-state.ts), the toast()
// function the app calls from anywhere, and the <SpatialToaster /> it mounts once.
import * as React from "react";
import type { CozySpatialMaterial, SpatialTone } from "../material";
import { useCozySpatialTheme } from "../theme";
import { SpatialLayer } from "../layer";
import { LAYER_RULE } from "../layer-rule";
import { SpatialGlyph } from "../glyph";
import type { SpatialGlyphName } from "../paint";
import { kitAnimation } from "../kit-keyframes";
import { useSpatialLoop } from "../use-motion";
import { SpatialSurface, spatialBorderPx, useSpatialFrame } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import {
  reduceToasts,
  toastPlaces,
  TOAST,
  TOAST_EMPTY_STACK,
  type SpatialToastVariant,
  type ToastEvent,
  type ToastItem,
  type ToastPlace,
  type ToastStack,
} from "../toast-state";

/* ------------------------------------------------------------------ the one stack */

/** The one stack the app's toasts share, as sonner keeps one: SpatialToaster reads it, toast() writes it. */
let stack: ToastStack = TOAST_EMPTY_STACK;
const subscribers = new Set<() => void>();

/** The one change of the app's toasts: what toast() says, what the pointer does and what the clock does, all through reduceToasts. */
function dispatch(event: ToastEvent) {
  const next = reduceToasts(stack, event);
  if (next === stack) return;
  stack = next;
  for (const subscriber of subscribers) subscriber();
}

function subscribe(subscriber: () => void) {
  subscribers.add(subscriber);
  return () => {
    subscribers.delete(subscriber);
  };
}

let made = 0;
const madeId = () => `spatial-toast-${String(++made).padStart(4, "0")}`;

/* ------------------------------------------------------------------ what the app says */

/** What a toast is given, as the 2D toast() takes from sonner: a second line, and how long it lasts. */
export type SpatialToastOptions = {
  /** The second line, in --cz-text-muted. */
  description?: string;
  /** How long the toast lasts, in ms (sonner's TOAST_LIFETIME by default; Infinity never times out). */
  duration?: number;
};

type ShowToast = (title: string, options?: SpatialToastOptions) => string;

function show(variant: SpatialToastVariant, title: string, options?: SpatialToastOptions): string {
  const id = madeId();
  dispatch({ type: "add", id, title, description: options?.description, variant, duration: options?.duration });
  return id;
}

/**
 * The kit's toast(), as the 2D one is (src/components/ui/sonner.tsx re-exports sonner's): say a thing, and
 * the toaster the app mounted once says it — `toast("Rice is ripe")`, `toast.success("Saved")`, `toast.info`,
 * `toast.warning` (the rain glyph, never red), `toast.error`, `toast.loading` (it stays until it is
 * dismissed), and `toast.dismiss(id)` closes one, `toast.dismiss()` every one. Returns the toast's id.
 */
const toast: ShowToast & {
  success: ShowToast;
  info: ShowToast;
  warning: ShowToast;
  error: ShowToast;
  loading: ShowToast;
  /** Closes one toast by id, or every toast of the stack with none (sonner's toast.dismiss). */
  dismiss: (id?: string) => void;
} = Object.assign((title: string, options?: SpatialToastOptions) => show("default", title, options), {
  success: (title: string, options?: SpatialToastOptions) => show("success", title, options),
  info: (title: string, options?: SpatialToastOptions) => show("info", title, options),
  warning: (title: string, options?: SpatialToastOptions) => show("warning", title, options),
  error: (title: string, options?: SpatialToastOptions) => show("error", title, options),
  loading: (title: string, options?: SpatialToastOptions) => show("loading", title, options),
  dismiss: (id?: string) => dispatch({ type: "dismiss", id }),
});

/* ------------------------------------------------------------------ what each kind is */

/** .cz-toast [data-icon], .cz-toast__icon: width 32px, height 32px. */
const ICON_PX = 32;

/** The board each kind is cut from: --tone, as the kit's own classes set it (.cz-toast--success and the like). */
const FACE: Record<SpatialToastVariant, SpatialTone> = {
  success: "tint-success",
  // .cz-toast--warning, .cz-toast--info: --tone: var(--cz-tint-info) — the rain glyph is never red.
  info: "tint-info",
  warning: "tint-info",
  error: "tint-danger",
  // A plain toast has no class and no glyph: the board on --cz-surface, its words alone.
  default: "surface",
  loading: "surface",
};

/** The glyph of each kind with a face, and the tone its ink is read in, as the 2D Toaster's icons are. */
const GLYPH_OF: Partial<Record<SpatialToastVariant, { glyph: SpatialGlyphName; tone: "muted" | "success" | "info" | "danger" }>> = {
  success: { glyph: "rice", tone: "success" },
  info: { glyph: "info", tone: "muted" },
  warning: { glyph: "rain", tone: "info" },
  error: { glyph: "close", tone: "danger" },
  loading: { glyph: "spinner", tone: "muted" },
};

/* ------------------------------------------------------------------ one board */

/** What a board's face holds while it lays itself out. */
type LaidOut = {
  wordsX: number;
  wordsWidth: number;
  row: number;
  title: { height: number };
  description: { height: number } | null;
};

/** The words and the glyph of one toast, on the board the layer cuts, and the pointer that expands and lets the board go. */
function Face({ item, glyph, laid, onHover, onClose }: { item: ToastItem; glyph: { glyph: SpatialGlyphName; tone: "muted" | "success" | "info" | "danger" } | null; laid: LaidOut; onHover: (on: boolean) => void; onClose: (id: string) => void }) {
  const frame = useSpatialFrame();
  // The loading glyph turns about its own centre, as the 2D SpinnerGlyph does (glyphs.tsx: cz-spin 0.9s linear infinite).
  const spin = useSpatialLoop(kitAnimation("cz-spin 0.9s linear infinite"), undefined, item.variant === "loading");
  if (!frame) return null;
  return (
    // The board itself is the layer's; what is on it takes the pointer: resting on a board expands the stack
    // and pauses every timer (sonner's hover on the list), and pressing one lets it go — the stand-in here for
    // a swipe out of the stack, which a ray in 3D has no drag for.
    <SpatialSurface
      finish="none"
      relief="flat"
      size={[frame.width * frame.px, frame.height * frame.px]}
      hitPadding={0}
      handlers={{
        onPointerDown: (event) => {
          event.stopPropagation();
          onClose(item.id);
        },
        onPointerOver: () => onHover(true),
        onPointerOut: () => onHover(false),
      }}
      name={`toast-face-${item.id}`}
    >
      {glyph && (
        <SpatialGlyph glyph={glyph.glyph} tone={glyph.tone} size={ICON_PX} at={{ x: ICON_PX / 2, y: laid.row / 2 }} pose={item.variant === "loading" ? spin : undefined} />
      )}
      {/* .cz-toast [data-title]: font-size var(--cz-font-size-md), in --cz-text on the tint. */}
      <SpatialText variant="body" box={{ x: laid.wordsX, y: 0, width: laid.wordsWidth, height: laid.title.height }} maxWidth={laid.wordsWidth}>
        {item.title}
      </SpatialText>
      {/* .cz-toast [data-description]: --cz-text-muted, on the toast's own size-sm line. */}
      {laid.description && item.description !== null && (
        <SpatialText variant="small" tone="muted" box={{ x: laid.wordsX, y: laid.title.height, width: laid.wordsWidth, height: laid.description.height }} maxWidth={laid.wordsWidth}>
          {item.description}
        </SpatialText>
      )}
    </SpatialSurface>
  );
}

/** One board of the stack: the layer of kind toast, where the stack puts it, with the words of its toast on it. */
function Board({
  item,
  place,
  expanded,
  frontHeight,
  onHover,
  onClose,
  onMeasure,
  onForget,
  material,
}: {
  item: ToastItem;
  place: ToastPlace;
  expanded: boolean;
  /** How tall the front board of the stack is, in design px: what a collapsed board behind it is drawn at. */
  frontHeight: number;
  onHover: (on: boolean) => void;
  onClose: (id: string) => void;
  onMeasure: (id: string, height: number) => void;
  onForget: (id: string) => void;
  material?: CozySpatialMaterial;
}) {
  const { tokens, colors } = useCozySpatialTheme(material);
  const measure = useSpatialMeasure();
  const rule = LAYER_RULE.toast;
  const glyph = GLYPH_OF[item.variant] ?? null;
  const border = spatialBorderPx("toast", colors.isGlass, tokens);
  const width = rule.width;

  // The words begin past the glyph, with the rule's gap between (.cz-toast: display flex, gap var(--cz-space-3));
  // a plain toast has no glyph, and its words begin at the padding.
  const wordsX = rule.padding.left + (glyph ? ICON_PX + tokens.space["3"] : 0);
  const wordsWidth = Math.max(0, width - 2 * border - wordsX - rule.padding.right);
  const title = measure(item.title, "body", wordsWidth);
  const description = item.description === null ? null : measure(item.description, "small", wordsWidth);
  const words = title.height + (description?.height ?? 0);
  // The row is the taller of its glyph and its words, and the rule pads it round (.cz-toast: padding var(--cz-space-3) var(--cz-space-4)).
  const row = Math.max(glyph ? ICON_PX : 0, words);
  const ownHeight = row + rule.padding.top + rule.padding.bottom + 2 * border;
  const laid: LaidOut = { wordsX, wordsWidth, row, title, description };

  // sonner takes a toast's height from the stack as soon as it is measured, and the offsets of the toasts
  // behind it follow; a dismissed board stops telling its height.
  React.useEffect(() => onMeasure(item.id, ownHeight), [item.id, ownHeight, onMeasure]);
  React.useEffect(() => () => onForget(item.id), [item.id, onForget]);

  // A board that is leaving goes out from where it stood: sonner freezes a toast's offset the moment it takes
  // its height from the stack (its offsetBeforeRemove), and the exit plays there.
  const frozen = React.useRef<{ expanded: boolean; offset: number } | null>(null);
  if (!item.leaving) frozen.current = { expanded, offset: expanded ? place.expandedOffset : place.collapsedOffset };
  const at = item.leaving && frozen.current ? frozen.current : { expanded, offset: expanded ? place.expandedOffset : place.collapsedOffset };
  // Collapsed, a board behind the front is drawn the front's height (sonner: height: var(--front-toast-height)),
  // so each board behind adds a strip of the gap alone; expanded, every board is its own height.
  const height = place.front || at.expanded ? ownHeight : frontHeight > 0 ? frontHeight : ownHeight;

  return (
    <SpatialLayer
      kind="toast"
      size={{ width, height }}
      // The face the kind is cut from (--tone, as .cz-toast--success and the like set it); the layer paints
      // the satin dome, the rim and the lip of the rule over it.
      tone={FACE[item.variant]}
      // The 2D Toaster hangs the stack at the top centre (position="top-center"); beneath it the rule's edge
      // room, above it the place the stack gives this board (toast-state.ts).
      side="top"
      align="center"
      margin={{ top: rule.margin.top + at.offset }}
      open={!item.leaving}
      material={material}
    >
      <Face item={item} glyph={glyph} laid={laid} onHover={onHover} onClose={onClose} />
    </SpatialLayer>
  );
}

/* ------------------------------------------------------------------ the toaster */

export type SpatialToasterProps = {
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
};

/**
 * The kit's toaster, as the 2D one: mounted once, it says what toast() is told. The stack hangs along the top
 * of the view, the newest board in front, the rest behind it a gap apart; resting the pointer on any board
 * expands the stack to every board's own place and pauses every timer, and pressing a board lets it go.
 */
function SpatialToaster({ material }: SpatialToasterProps) {
  const stackState = React.useSyncExternalStore(subscribe, () => stack, () => TOAST_EMPTY_STACK);
  /** The board heights the stack places its toasts by, as sonner keeps them, in design px. */
  const [heights, setHeights] = React.useState<Readonly<Record<string, number>>>({});
  // The clock: every beat the stack ages its timers; a paused one keeps what the pause kept.
  React.useEffect(() => {
    const beat = window.setInterval(() => dispatch({ type: "tick", ms: TOAST.beat }), TOAST.beat);
    return () => window.clearInterval(beat);
  }, []);
  // sonner pauses every timer while the document is hidden, and lets them run when it is back.
  React.useEffect(() => {
    const tell = () => dispatch({ type: "hide", on: document.hidden });
    document.addEventListener("visibilitychange", tell);
    return () => document.removeEventListener("visibilitychange", tell);
  }, []);

  const measure = React.useCallback((id: string, height: number) => setHeights((known) => (known[id] === height ? known : { ...known, [id]: height })), []);
  const forget = React.useCallback(
    (id: string) =>
      setHeights((known) => {
        if (!(id in known)) return known;
        const { [id]: gone, ...rest } = known;
        return rest;
      }),
    [],
  );
  // A toast that has left takes no room from the stack: the boards behind close up while its exit plays.
  const heightOf = React.useCallback((toast: ToastItem) => (toast.leaving ? 0 : heights[toast.id] ?? 0), [heights]);
  const places = React.useMemo(() => toastPlaces(stackState, heightOf), [stackState, heightOf]);
  // The front board of the stack, and how tall it is: what a collapsed board behind it is drawn at.
  const front = stackState.toasts.find((toast) => !toast.leaving) ?? stackState.toasts[0];
  const frontHeight = (front && heights[front.id]) ?? 0;
  const hover = React.useCallback((on: boolean) => dispatch({ type: "hover", on }), []);
  const close = React.useCallback((id: string) => dispatch({ type: "dismiss", id }), []);

  return (
    <>
      {stackState.toasts.map((item, index) => {
        const place = places[index];
        // sonner keeps a toast the stack does not show mounted but unseen; here the first TOAST.visible are
        // shown, and one waiting shows itself with the entrance of the rule when its turn comes.
        if (!place.visible) return null;
        return (
          <Board
            key={item.id}
            item={item}
            place={place}
            expanded={stackState.expanded}
            frontHeight={frontHeight}
            onHover={hover}
            onClose={close}
            onMeasure={measure}
            onForget={forget}
            material={material}
          />
        );
      })}
    </>
  );
}

export { SpatialToaster, toast };
