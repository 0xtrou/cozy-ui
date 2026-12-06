# Game Map

A world map and a HUD minimap that share one set of data: pins, regions, clouds over places not yet found, dashed quest routes and the player. Drag, scroll, pinch or use the keyboard to move; click a pin for a popup. Everything is in your game's own units, so markers come straight from game state.

Docs: https://0xtrou.github.io/cozy-ui/docs/components/game-map/

Install: `npx shadcn@latest add @cozy/game-map`

### Usage

```tsx
import { GameMap, MiniMap } from "@/components/ui/game-map"

const world = {
  mapWidth: 1200, mapHeight: 800, background: "/maps/village.png",
  markers: [{ id: "market", x: 746, y: 466, label: "Market", kind: "shop", tracked: true }],
  regions: [{ id: "hill", name: "Temple hill", points: [[880, 0], [1200, 0], [1200, 280]], discovered: false }],
  kinds: { shop: { label: "Shops", icon: <CoinIcon />, color: "#7FC4E0" } },
  player: { x: 520, y: 300, heading: 90 },
}

<MiniMap {...world} onOpen={() => setOpen(true)} />
<GameMap {...world} search height={480} onMarkerSelect={(m) => console.log(m)} />
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| mapWidth / mapHeight | `number` | – | Map size in your units. x runs 0..mapWidth to the right, y 0..mapHeight down. |
| background | `ReactNode \| string` | – | An image URL, or an SVG, canvas or tile grid drawn at mapWidth × mapHeight. |
| markers | `MapMarker<T>[]` | – | { id, x, y, label, kind?, icon?, color?, description?, labelZoom?, tracked?, alert?, hidden?, data? }. Markers inside regions under clouds are hidden. |
| regions | `MapRegion[]` | – | { id, name, points, color?, discovered?, labelAt? }. `discovered: false` covers the region with clouds. |
| paths / player / kinds | `MapPath[] / MapPlayer / Record<string, MapKind>` | – | Routes { points, color?, dashed?, width? }, the player { x, y, heading?, icon?, label? } and marker kinds { label, icon?, color? } for the legend. |
| GameMap: height | `number \| string` | `420` | Box height; width fills the container. |
| GameMap: view / defaultView / onViewChange | `{ x, y, zoom }` | `player, fill` | Control the centre and zoom. Zoom 1 = one map unit per px. |
| GameMap: minZoom / maxZoom / labelZoom / focusZoom | `number` | `fill / 4 / 1.4×fill / 2×fill` | Zoom limits (by default the map just fills the box), when labels appear, and the zoom used when flying to a place. |
| GameMap: selectedId / onMarkerSelect | `string \| null / (marker \| null) => void` | – | The open pin. Escape or a click on the map closes it. |
| GameMap: renderMarker / renderPopup / markerActions | `fn` | – | Your own pin, popup body, or buttons in the default popup. |
| GameMap: search / legend / controls / followPlayer | `boolean` | `false / true / true / false` | Place search, the kind filter, zoom and find-me buttons, and keeping the player centred. |
| GameMap: hiddenKinds / onHiddenKindsChange | `string[]` | `[]` | Control the legend filter. |
| MiniMap: size / shape | `number / "circle" \| "square"` | `168 / "circle"` | Box size in px and shape. |
| MiniMap: zoom / defaultZoom / onZoomChange | `number` | `1` | Zoom level, with + and − buttons (zoomControls). |
| MiniMap: rotate / compass / showRegion | `boolean` | `false / true / true` | Heading-up map, the north marker, and the name of the region you are in. |
| MiniMap: center / onOpen / children | `[x, y] / () => void / ReactNode` | `player` | Centre (defaults to the player), click to open the full map, and overlays like a clock. |
| regionAt(regions, x, y) | `function` | – | The region that contains a point, e.g. to show "Entering the Rice paddies". |

### Example

```tsx
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { GameMap, type MapPlayer } from "@/components/ui/game-map";
import { VillageMapArt } from "@/docs/art/map";
import { KINDS, MAP_H, MAP_W, MARKERS, PLAYER_ICON, REGIONS, ROUTE } from "./map-data";

export default function GameMapDemo() {
  const [player, setPlayer] = useState<MapPlayer>({ x: 520, y: 300, heading: 120, label: "Mai (you)", icon: PLAYER_ICON });
  const [regions, setRegions] = useState(REGIONS);
  const hidden = regions.filter((r) => r.discovered === false);

  return (
    <div className="grid w-full gap-3">
      <GameMap
        mapWidth={MAP_W}
        mapHeight={MAP_H}
        background={<VillageMapArt />}
        markers={MARKERS}
        regions={regions}
        paths={ROUTE}
        kinds={KINDS}
        player={player}
        search
        height={440}
        markerActions={(m) => (
          <>
            <Button size="sm" variant="reward" onClick={() => { setPlayer((p) => ({ ...p, x: m.x, y: m.y + 26 })); toast.success(`Walking to ${m.label}`); }}>Travel</Button>
            <Button size="sm" variant="outline" onClick={() => toast(`Waypoint set: ${m.label}`)}>Set waypoint</Button>
          </>
        )}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={!hidden.length}
          onClick={() => {
            const next = hidden[0];
            setRegions((rs) => rs.map((r) => (r.id === next.id ? { ...r, discovered: true } : r)));
            toast.success(`Discovered ${next.name}`);
          }}
        >
          {hidden.length ? `Explore (${hidden.length} left under clouds)` : "Everything explored"}
        </Button>
        <span className="text-sm text-text-muted">Drag, scroll or pinch to move. Click a pin for details.</span>
      </div>
    </div>
  );
}
```

### Source (components/ui/game-map.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";
import { GameIcon } from "./game-core";

/* A world map and a HUD minimap that share one set of data. Everything is in
   your game's own units (x right, y down, 0..width and 0..height), so markers
   and the player can come straight from game state. Regions can be covered
   by clouds until discovered. Data in, events out. */

export type MapPoint = [x: number, y: number];

export type MapKind = {
  label: string;
  icon?: React.ReactNode;
  /** Any CSS colour for the pin. */
  color?: string;
};

export type MapMarker<T = unknown> = {
  id: string;
  x: number;
  y: number;
  label: string;
  /** Key into `kinds` (legend filter, default icon and colour). */
  kind?: string;
  /** Overrides the kind icon: a React node or an image URL. */
  icon?: React.ReactNode;
  color?: string;
  description?: React.ReactNode;
  /** Show the label from this zoom level up. Default: the map's labelZoom. */
  labelZoom?: number;
  /** On the minimap, show an arrow on the edge when it is out of range. */
  tracked?: boolean;
  /** Small dot on the pin, e.g. a quest that is ready. */
  alert?: boolean;
  hidden?: boolean;
  data?: T;
};

export type MapRegion = {
  id: string;
  name: string;
  /** Polygon in map units. */
  points: MapPoint[];
  color?: string;
  /** false covers the region with clouds and hides markers inside it. Default true. */
  discovered?: boolean;
  /** Where to put the name. Default: the centre of the points. */
  labelAt?: MapPoint;
};

export type MapPath = {
  id: string;
  points: MapPoint[];
  color?: string;
  /** Dashed line, e.g. a quest route. Default false. */
  dashed?: boolean;
  /** Stroke width in screen px. Default 4. */
  width?: number;
  label?: string;
};

export type MapPlayer = {
  x: number;
  y: number;
  /** Facing in degrees, 0 = up (north), clockwise. */
  heading?: number;
  label?: string;
  icon?: React.ReactNode;
};

export type MapView = { x: number; y: number; zoom: number };

type MapData<T> = {
  /** Map size in your units (x 0..mapWidth, y 0..mapHeight). */
  mapWidth: number;
  mapHeight: number;
  /** A React node drawn at mapWidth × mapHeight (an SVG, a canvas, tiles) or an image URL. */
  background?: React.ReactNode;
  markers?: MapMarker<T>[];
  regions?: MapRegion[];
  paths?: MapPath[];
  player?: MapPlayer | null;
  kinds?: Record<string, MapKind>;
};

/** The region that contains a point, if any (last one wins when they overlap). */
export function regionAt(regions: MapRegion[] | undefined, x: number, y: number): MapRegion | undefined {
  let hit: MapRegion | undefined;
  for (const r of regions ?? []) {
    let inside = false;
    const p = r.points;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    if (inside) hit = r;
  }
  return hit;
}

const centroid = (pts: MapPoint[]): MapPoint => {
  const n = pts.length || 1;
  return [pts.reduce((s, p) => s + p[0], 0) / n, pts.reduce((s, p) => s + p[1], 0) / n];
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function PlayerArrow() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden>
      <path d="M16 3 27 27 16 21 5 27Z" fill="var(--cz-reward)" stroke="var(--cz-outline)" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- shared drawing layer ---------- */

type LayerProps<T> = MapData<T> & {
  zoom: number;
  hiddenKinds?: Set<string>;
  selectedId?: string | null;
  labelZoom: number;
  interactive: boolean;
  onMarker?: (m: MapMarker<T>) => void;
  renderMarker?: (m: MapMarker<T>, state: { selected: boolean; showLabel: boolean }) => React.ReactNode;
  lockedName: React.ReactNode;
  showRegionNames: boolean;
  fogId: string;
  /** Extra screen-px scale for pins (the minimap draws smaller pins). */
  pinScale?: number;
  /** Counter-rotation for pins and labels when the layer is rotated. */
  counterRotate?: number;
};

function MapLayer<T>({
  mapWidth: width, mapHeight: height, background, markers, regions, paths, player, kinds, zoom, hiddenKinds, selectedId, labelZoom, interactive, onMarker,
  renderMarker, lockedName, showRegionNames, fogId, pinScale = 1, counterRotate = 0,
}: LayerProps<T>) {
  const fogged = (regions ?? []).filter((r) => r.discovered === false);
  const visibleMarkers = (markers ?? []).filter((m) => {
    if (m.hidden || (m.kind && hiddenKinds?.has(m.kind))) return false;
    const r = fogged.length ? regionAt(fogged, m.x, m.y) : undefined;
    return !r;
  });
  const bg = typeof background === "string" ? <img src={background} alt="" draggable={false} /> : background;

  return (
    <>
      <div className="cz-map__bg" aria-hidden>{bg}</div>
      <svg className="cz-map__shapes" viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden>
        <defs>
          <pattern id={fogId} width="120" height="90" patternUnits="userSpaceOnUse">
            <rect width="120" height="90" fill="var(--cz-map-fog)" />
            <g fill="var(--cz-map-cloud)">
              <circle cx="22" cy="30" r="20" /><circle cx="46" cy="22" r="24" /><circle cx="70" cy="34" r="18" />
              <circle cx="90" cy="72" r="16" /><circle cx="110" cy="66" r="20" /><circle cx="2" cy="70" r="14" />
            </g>
          </pattern>
        </defs>
        {(regions ?? []).filter((r) => r.discovered !== false).map((r) => (
          <polygon key={r.id} className="cz-map__region" points={r.points.join(" ")} style={{ "--rc": r.color ?? "var(--cz-primary)" } as React.CSSProperties} />
        ))}
        {(paths ?? []).map((p) => (
          <polyline
            key={p.id}
            className="cz-map__path"
            data-dashed={p.dashed || undefined}
            points={p.points.join(" ")}
            style={{ "--pc": p.color ?? "var(--cz-reward)", "--pw": `${p.width ?? 4}px` } as React.CSSProperties}
          >
            {p.label && <title>{p.label}</title>}
          </polyline>
        ))}
        {fogged.map((r) => <polygon key={r.id} className="cz-map__fog" points={r.points.join(" ")} fill={`url(#${fogId})`} />)}
      </svg>
      {showRegionNames && (regions ?? []).map((r) => {
        const [x, y] = r.labelAt ?? centroid(r.points);
        return (
          <span key={r.id} className="cz-map__region-name" data-fog={r.discovered === false || undefined} style={{ left: x, top: y, "--cr": `${counterRotate}deg` } as React.CSSProperties}>
            {r.discovered === false ? lockedName : r.name}
          </span>
        );
      })}
      {visibleMarkers.map((m) => {
        const kind = m.kind ? kinds?.[m.kind] : undefined;
        const selected = selectedId === m.id;
        const showLabel = interactive && (selected || zoom >= (m.labelZoom ?? labelZoom));
        const style = { left: m.x, top: m.y, "--kc": m.color ?? kind?.color ?? "var(--cz-primary)", "--ps": pinScale, "--cr": `${counterRotate}deg` } as React.CSSProperties;
        const inner = renderMarker ? renderMarker(m, { selected, showLabel }) : (
          <>
            <span className="cz-map__pin"><GameIcon icon={m.icon ?? kind?.icon} alt="" />{m.alert && <span className="cz-map__alert" />}</span>
            {showLabel && <span className="cz-map__label">{m.label}</span>}
          </>
        );
        return interactive ? (
          <button
            key={m.id}
            type="button"
            data-marker-id={m.id}
            className="cz-map__marker"
            data-kind={m.kind}
            data-selected={selected || undefined}
            aria-label={`${m.label}${kind ? `, ${kind.label}` : ""}`}
            aria-pressed={selected}
            style={style}
            onClick={() => onMarker?.(m)}
          >
            {inner}
          </button>
        ) : (
          <span key={m.id} className="cz-map__marker" data-kind={m.kind} style={style} aria-hidden>{inner}</span>
        );
      })}
      {player && (
        <span className="cz-map__player" role="img" aria-label={player.label ?? "You"} style={{ left: player.x, top: player.y, "--heading": `${player.heading ?? 0}deg`, "--ps": pinScale } as React.CSSProperties}>
          <span className="cz-map__player-ring" />
          {player.icon ? <span className="cz-map__player-icon"><GameIcon icon={player.icon} alt="" /></span> : <PlayerArrow />}
        </span>
      )}
    </>
  );
}


/* ---------- GameMap ---------- */

type GameMapProps<T> = Omit<React.ComponentProps<"div">, "children"> & MapData<T> & {
  /** Height of the map box (any CSS length). Width fills the container. Default 420. */
  height?: number | string;
  /** Controlled view: centre in map units and zoom (1 = one map unit per screen px). */
  view?: MapView;
  defaultView?: Partial<MapView>;
  onViewChange?: (view: MapView) => void;
  /** Smallest zoom. Default: the map just fills the box (no empty edges). Pass a smaller number to let people see the whole map. */
  minZoom?: number;
  /** Largest zoom. Default 4. */
  maxZoom?: number;
  /** Marker labels show from this zoom up (the selected one always). Default 1.4 × the fill zoom. */
  labelZoom?: number;
  /** Zoom used when flying to a marker or the player. Default 2 × the fill zoom. */
  focusZoom?: number;
  /** Keep the player centred when it moves. Default false. */
  followPlayer?: boolean;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onMarkerSelect?: (marker: MapMarker<T> | null) => void;
  /** Replace the pin. */
  renderMarker?: (marker: MapMarker<T>, state: { selected: boolean; showLabel: boolean }) => React.ReactNode;
  /** Replace the popup body of the selected marker; return null for no popup. */
  renderPopup?: (marker: MapMarker<T>) => React.ReactNode;
  /** Buttons in the default popup, e.g. "Travel" or "Set waypoint". */
  markerActions?: (marker: MapMarker<T>) => React.ReactNode;
  /** Legend with a toggle per kind. Default true when kinds are given. */
  legend?: boolean;
  hiddenKinds?: string[];
  defaultHiddenKinds?: string[];
  onHiddenKindsChange?: (kinds: string[]) => void;
  /** Search box for marker names (true or a placeholder). */
  search?: boolean | string;
  /** Zoom and "find me" buttons. Default true. */
  controls?: boolean;
  /** Region names on the map. Default true. */
  showRegionNames?: boolean;
  /** Name for regions still under clouds. Default "???". */
  lockedName?: React.ReactNode;
  /** Extra overlay inside the frame, e.g. a title or a close button. */
  children?: React.ReactNode;
  label?: string;
};

function GameMap<T = unknown>({
  mapWidth, mapHeight, background, markers, regions, paths, player, kinds, height = 420, view: viewProp, defaultView, onViewChange, minZoom, maxZoom = 4,
  labelZoom, focusZoom, followPlayer = false, selectedId: selProp, defaultSelectedId = null, onMarkerSelect, renderMarker, renderPopup, markerActions,
  legend, hiddenKinds: hiddenProp, defaultHiddenKinds = [], onHiddenKindsChange, search, controls = true, showRegionNames = true, lockedName = "???",
  children, label = "Map", className, style, ...props
}: GameMapProps<T>) {
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [box, setBox] = React.useState({ w: 0, h: 0 });
  const fogId = `cz-fog-${React.useId().replace(/:/g, "")}`;

  React.useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fill = box.w && box.h ? Math.max(box.w / mapWidth, box.h / mapHeight) : 1;
  const minZ = minZoom ?? fill;
  const maxZ = Math.max(maxZoom, minZ);
  const lblZ = labelZoom ?? fill * 1.4;
  const focZ = clamp(focusZoom ?? fill * 2, minZ, maxZ);

  const [inner, setInner] = React.useState<MapView | null>(null);
  const raw: MapView = viewProp ?? inner ?? { x: defaultView?.x ?? player?.x ?? mapWidth / 2, y: defaultView?.y ?? player?.y ?? mapHeight / 2, zoom: defaultView?.zoom ?? fill };
  const clampView = (v: MapView): MapView => {
    const z = clamp(v.zoom, minZ, maxZ);
    const hw = box.w / (2 * z), hh = box.h / (2 * z);
    const cx = hw * 2 >= mapWidth ? mapWidth / 2 : clamp(v.x, hw, mapWidth - hw);
    const cy = hh * 2 >= mapHeight ? mapHeight / 2 : clamp(v.y, hh, mapHeight - hh);
    return { x: cx, y: cy, zoom: z };
  };
  const view = clampView(raw);
  const viewRef = React.useRef(view);
  viewRef.current = view;
  const setView = (v: MapView) => {
    const c = clampView(v);
    if (viewProp === undefined) setInner(c);
    onViewChange?.(c);
  };
  const zoomAt = (z: number, px = box.w / 2, py = box.h / 2) => {
    const v = viewRef.current;
    const z2 = clamp(z, minZ, maxZ);
    const wx = v.x + (px - box.w / 2) / v.zoom, wy = v.y + (py - box.h / 2) / v.zoom;
    setView({ x: wx - (px - box.w / 2) / z2, y: wy - (py - box.h / 2) / z2, zoom: z2 });
  };

  const [moving, setMoving] = React.useState(false);
  const wheelTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const zoomAtRef = React.useRef(zoomAt);
  zoomAtRef.current = zoomAt;
  React.useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      setMoving(true);
      clearTimeout(wheelTimer.current);
      wheelTimer.current = setTimeout(() => setMoving(false), 160);
      zoomAtRef.current(viewRef.current.zoom * Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // Drag to pan, two fingers to zoom. Capture only after a small move so pins stay clickable.
  const pointers = React.useRef(new Map<number, { x: number; y: number }>());
  const gesture = React.useRef<{ x: number; y: number; view: MapView; dist?: number; dragged: boolean } | null>(null);
  const suppressClick = React.useRef(false);
  const local = (e: React.PointerEvent) => {
    const r = boxRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const startGesture = () => {
    const pts = [...pointers.current.values()];
    const mid = pts.length > 1 ? { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 } : pts[0];
    gesture.current = { ...mid, view: viewRef.current, dist: pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : undefined, dragged: gesture.current?.dragged ?? false };
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if ((e.target as HTMLElement).closest(".cz-map__popup")) return;
    pointers.current.set(e.pointerId, local(e));
    suppressClick.current = false;
    startGesture();
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, local(e));
    const g = gesture.current;
    const pts = [...pointers.current.values()];
    if (pts.length > 1 && g.dist) {
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const z2 = clamp(g.view.zoom * (d / g.dist), minZ, maxZ);
      const wx = g.view.x + (g.x - box.w / 2) / g.view.zoom, wy = g.view.y + (g.y - box.h / 2) / g.view.zoom;
      g.dragged = true;
      setMoving(true);
      setView({ x: wx - (mid.x - box.w / 2) / z2, y: wy - (mid.y - box.h / 2) / z2, zoom: z2 });
      return;
    }
    const dx = pts[0].x - g.x, dy = pts[0].y - g.y;
    if (!g.dragged && Math.hypot(dx, dy) < 5) return;
    if (!g.dragged) { g.dragged = true; boxRef.current?.setPointerCapture(e.pointerId); setMoving(true); }
    setView({ x: g.view.x - dx / g.view.zoom, y: g.view.y - dy / g.view.zoom, zoom: g.view.zoom });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (gesture.current?.dragged) suppressClick.current = true;
    if (pointers.current.size) startGesture();
    else { gesture.current = null; setMoving(false); }
  };

  // Selection and the popup.
  const [selInner, setSelInner] = React.useState<string | null>(defaultSelectedId);
  const selectedId = selProp !== undefined ? selProp : selInner;
  const selected = (markers ?? []).find((m) => m.id === selectedId) ?? null;
  const select = (m: MapMarker<T> | null) => {
    if (selProp === undefined) setSelInner(m?.id ?? null);
    onMarkerSelect?.(m);
  };
  const flyTo = (x: number, y: number, z = Math.max(viewRef.current.zoom, focZ)) => setView({ x, y, zoom: z });
  /** Pan just enough that a pin and its popup (which opens above it) fill in the box. */
  const reveal = (m: MapMarker<T>, z = viewRef.current.zoom) => {
    const v = viewRef.current;
    const top = Math.min(250, box.h * 0.62), side = Math.min(150, box.w / 2);
    const sx = box.w / 2 + (m.x - v.x) * z, sy = box.h / 2 + (m.y - v.y) * z;
    const nx = sx < side ? m.x - (side - box.w / 2) / z : sx > box.w - side ? m.x - (box.w - side - box.w / 2) / z : v.x;
    const ny = sy < top ? m.y - (top - box.h / 2) / z : sy > box.h - 40 ? m.y - (box.h - 40 - box.h / 2) / z : v.y;
    setView({ x: nx, y: ny, zoom: z });
  };

  React.useEffect(() => {
    if (followPlayer && player) setView({ ...viewRef.current, x: player.x, y: player.y });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [followPlayer, player?.x, player?.y]);

  // Legend filter.
  const [hiddenInner, setHiddenInner] = React.useState<string[]>(defaultHiddenKinds);
  const hidden = hiddenProp ?? hiddenInner;
  const hiddenSet = React.useMemo(() => new Set(hidden), [hidden]);
  const toggleKind = (k: string) => {
    const next = hidden.includes(k) ? hidden.filter((x) => x !== k) : [...hidden, k];
    if (hiddenProp === undefined) setHiddenInner(next);
    onHiddenKindsChange?.(next);
    if (selected?.kind === k && !hidden.includes(k)) select(null);
  };
  const kindIds = Object.keys(kinds ?? {});
  const showLegend = (legend ?? kindIds.length > 0) && kindIds.length > 0;

  // Search over markers that are not hidden under clouds.
  const [query, setQuery] = React.useState("");
  const fogged = (regions ?? []).filter((r) => r.discovered === false);
  const q = query.trim().toLowerCase();
  const results = q ? (markers ?? []).filter((m) => !m.hidden && m.label.toLowerCase().includes(q) && !(fogged.length && regionAt(fogged, m.x, m.y))).slice(0, 6) : [];
  const pick = (m: MapMarker<T>) => {
    if (m.kind && hiddenSet.has(m.kind)) toggleKind(m.kind);
    select(m);
    reveal(m, Math.max(viewRef.current.zoom, focZ));
    setQuery("");
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && selected) { e.preventDefault(); select(null); boxRef.current?.focus(); return; }
    if (e.target !== boxRef.current) return;
    const step = 80 / view.zoom;
    const pan: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (e.key in pan) { e.preventDefault(); setView({ ...view, x: view.x + pan[e.key][0], y: view.y + pan[e.key][1] }); }
    else if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomAt(view.zoom * 1.4); }
    else if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomAt(view.zoom / 1.4); }
    else if (e.key === "0" || e.key === "Home") { e.preventDefault(); if (player) flyTo(player.x, player.y, focZ); else setView({ x: mapWidth / 2, y: mapHeight / 2, zoom: fill }); }
  };

  const popupBody = selected ? (renderPopup ? renderPopup(selected) : (
    <>
      <div className="cz-map__popup-head">
        <span className="cz-map__popup-icon" style={{ "--kc": selected.color ?? (selected.kind ? kinds?.[selected.kind]?.color : undefined) ?? "var(--cz-primary)" } as React.CSSProperties}>
          <GameIcon icon={selected.icon ?? (selected.kind ? kinds?.[selected.kind]?.icon : undefined)} alt="" />
        </span>
        <div className="cz-map__popup-title">
          <strong>{selected.label}</strong>
          {selected.kind && kinds?.[selected.kind] && <small>{kinds[selected.kind].label}</small>}
        </div>
      </div>
      {selected.description != null && <div className="cz-map__popup-desc">{selected.description}</div>}
      {markerActions && <div className="cz-map__popup-actions">{markerActions(selected)}</div>}
    </>
  )) : null;

  return (
    <div data-slot="game-map" className={cn("cz-map", className)} style={{ height: typeof height === "number" ? `${height}px` : height, ...style }} {...props}>
      <div
        ref={boxRef}
        className="cz-map__viewport"
        role="application"
        aria-roledescription="map"
        aria-label={`${label}. Drag or use arrow keys to move, plus and minus to zoom, 0 to find yourself.`}
        tabIndex={0}
        data-moving={moving || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={(e) => { if (suppressClick.current) { e.stopPropagation(); e.preventDefault(); suppressClick.current = false; } }}
        onClick={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).closest(".cz-map__bg, .cz-map__shapes")) select(null); }}
        onKeyDown={onKeyDown}
      >
        <div
          className="cz-map__world"
          style={{ width: mapWidth, height: mapHeight, "--z": view.zoom, transform: `translate(${box.w / 2 - view.x * view.zoom}px, ${box.h / 2 - view.y * view.zoom}px) scale(${view.zoom})` } as React.CSSProperties}
        >
          <MapLayer
            mapWidth={mapWidth} mapHeight={mapHeight} background={background} markers={markers} regions={regions} paths={paths} player={player} kinds={kinds}
            zoom={view.zoom} hiddenKinds={hiddenSet} selectedId={selectedId} labelZoom={lblZ} interactive onMarker={(m) => { if (selectedId === m.id) select(null); else { select(m); reveal(m); } }}
            renderMarker={renderMarker} lockedName={lockedName} showRegionNames={showRegionNames} fogId={fogId}
          />
          {selected && popupBody != null && (
            <div className="cz-map__popup" role="dialog" aria-label={selected.label} style={{ left: selected.x, top: selected.y }}>
              <button type="button" className="cz-map__popup-close" aria-label="Close" onClick={() => select(null)}>×</button>
              {popupBody}
            </div>
          )}
        </div>
      </div>

      {search ? (
        <div className="cz-map__search">
          <input
            type="search"
            className="cz-input"
            placeholder={typeof search === "string" ? search : "Find a place…"}
            aria-label="Find a place"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && results[0]) { e.preventDefault(); pick(results[0]); } }}
          />
          {q && (
            <ul className="cz-map__results" role="listbox" aria-label="Places">
              {results.length ? results.map((m) => (
                <li key={m.id} role="option" aria-selected={false}>
                  <button type="button" onClick={() => pick(m)}>
                    <span className="cz-map__results-icon"><GameIcon icon={m.icon ?? (m.kind ? kinds?.[m.kind]?.icon : undefined)} alt="" /></span>
                    {m.label}
                  </button>
                </li>
              )) : <li className="cz-map__results-empty">No places found</li>}
            </ul>
          )}
        </div>
      ) : null}

      {controls && (
        <div className="cz-map__controls">
          <button type="button" className="cz-map__ctrl" aria-label="Zoom in" onClick={() => zoomAt(view.zoom * 1.5)} disabled={view.zoom >= maxZ - 1e-6}>+</button>
          <button type="button" className="cz-map__ctrl" aria-label="Zoom out" onClick={() => zoomAt(view.zoom / 1.5)} disabled={view.zoom <= minZ + 1e-6}>−</button>
          <button
            type="button"
            className="cz-map__ctrl"
            aria-label={player ? "Find me" : "Show the whole map"}
            onClick={() => (player ? flyTo(player.x, player.y, focZ) : setView({ x: mapWidth / 2, y: mapHeight / 2, zoom: fill }))}
          >
            <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="2.5" /><circle cx="12" cy="12" r="2" fill="currentColor" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
          </button>
        </div>
      )}

      {showLegend && (
        <div className="cz-map__legend" role="group" aria-label="Show on map">
          {kindIds.map((k) => (
            <button key={k} type="button" className="cz-map__legend-item" aria-pressed={!hiddenSet.has(k)} onClick={() => toggleKind(k)} style={{ "--kc": kinds![k].color ?? "var(--cz-primary)" } as React.CSSProperties}>
              <span className="cz-map__legend-dot"><GameIcon icon={kinds![k].icon} alt="" /></span>
              {kinds![k].label}
            </button>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}

/* ---------- MiniMap ---------- */

type MiniMapProps<T> = Omit<React.ComponentProps<"div">, "children"> & MapData<T> & {
  /** Box size in px. Default 168. */
  size?: number;
  shape?: "circle" | "square";
  /** Map units per screen px are 1 / zoom. Default 1. */
  zoom?: number;
  defaultZoom?: number;
  onZoomChange?: (zoom: number) => void;
  /** Default 0.4 and 3. */
  minZoom?: number;
  maxZoom?: number;
  /** Centre. Default: the player. */
  center?: MapPoint;
  /** Turn the map so the player's heading points up. Default false (north up). */
  rotate?: boolean;
  /** North marker on the rim. Default true. */
  compass?: boolean;
  /** Small + and − buttons. Default true. */
  zoomControls?: boolean;
  /** Name of the region under the player. Default true. */
  showRegion?: boolean;
  /** Click or Enter on the map, e.g. open the full GameMap. */
  onOpen?: () => void;
  lockedName?: React.ReactNode;
  /** Overlay, e.g. a clock or the weather. */
  children?: React.ReactNode;
  label?: string;
};

function MiniMap<T = unknown>({
  mapWidth, mapHeight, background, markers, regions, paths, player, kinds, size = 168, shape = "circle", zoom: zoomProp, defaultZoom = 1, onZoomChange,
  minZoom = 0.4, maxZoom = 3, center, rotate = false, compass = true, zoomControls = true, showRegion = true, onOpen, lockedName = "???", children,
  label = "Minimap", className, style, ...props
}: MiniMapProps<T>) {
  const [zInner, setZInner] = React.useState(defaultZoom);
  const zoom = clamp(zoomProp ?? zInner, minZoom, maxZoom);
  const setZoom = (z: number) => {
    const c = clamp(z, minZoom, maxZoom);
    if (zoomProp === undefined) setZInner(c);
    onZoomChange?.(c);
  };
  const fogId = `cz-fog-${React.useId().replace(/:/g, "")}`;
  const [cx, cy] = center ?? (player ? [player.x, player.y] : [mapWidth / 2, mapHeight / 2]);
  const turn = rotate ? player?.heading ?? 0 : 0;
  const half = size / 2;
  const region = showRegion ? regionAt(regions, cx, cy) : undefined;

  const fogged = (regions ?? []).filter((r) => r.discovered === false);
  const rad = (-turn * Math.PI) / 180;
  const edge = half - 13;
  const arrows = (markers ?? []).filter((m) => m.tracked && !m.hidden && !(fogged.length && regionAt(fogged, m.x, m.y))).flatMap((m) => {
    const dx = (m.x - cx) * zoom, dy = (m.y - cy) * zoom;
    const rx = dx * Math.cos(rad) - dy * Math.sin(rad), ry = dx * Math.sin(rad) + dy * Math.cos(rad);
    const out = shape === "circle" ? Math.hypot(rx, ry) > edge : Math.max(Math.abs(rx), Math.abs(ry)) > edge;
    if (!out) return [];
    const k = shape === "circle" ? edge / Math.hypot(rx, ry) : edge / Math.max(Math.abs(rx), Math.abs(ry));
    const kind = m.kind ? kinds?.[m.kind] : undefined;
    return [{ m, x: half + rx * k, y: half + ry * k, angle: (Math.atan2(ry, rx) * 180) / Math.PI + 90, color: m.color ?? kind?.color, icon: m.icon ?? kind?.icon }];
  });

  const world = (
    <div
      className="cz-minimap__world"
      style={{ width: mapWidth, height: mapHeight, "--z": zoom, transform: `translate(${half}px, ${half}px) rotate(${-turn}deg) scale(${zoom}) translate(${-cx}px, ${-cy}px)` } as React.CSSProperties}
    >
      <MapLayer
        mapWidth={mapWidth} mapHeight={mapHeight} background={background} markers={markers} regions={regions} paths={paths} player={player} kinds={kinds}
        zoom={zoom} labelZoom={Infinity} interactive={false} lockedName={lockedName} showRegionNames={false} fogId={fogId} pinScale={0.62} counterRotate={turn}
      />
    </div>
  );

  return (
    <div data-slot="minimap" className={cn("cz-minimap", className)} data-shape={shape} style={{ "--mm": `${size}px`, ...style } as React.CSSProperties} {...props}>
      {onOpen ? (
        <button type="button" className="cz-minimap__view" aria-label={`${label}${region ? `, ${region.discovered === false ? "unexplored" : region.name}` : ""}. Open the map`} onClick={onOpen}>{world}</button>
      ) : (
        <div className="cz-minimap__view" role="img" aria-label={`${label}${region ? `, ${region.discovered === false ? "unexplored" : region.name}` : ""}`}>{world}</div>
      )}
      {arrows.map((a) => (
        <span key={a.m.id} className="cz-minimap__arrow" title={a.m.label} style={{ left: a.x, top: a.y, "--a": `${a.angle}deg`, "--kc": a.color ?? "var(--cz-reward)" } as React.CSSProperties}>
          <span className="cz-minimap__arrow-tip" />
          <span className="cz-minimap__arrow-icon"><GameIcon icon={a.icon} alt="" /></span>
        </span>
      ))}
      {compass && (
        <span className="cz-minimap__north" aria-hidden style={{ "--a": `${-turn}deg` } as React.CSSProperties}><span>N</span></span>
      )}
      {zoomControls && (
        <span className="cz-minimap__zoom">
          <button type="button" aria-label="Zoom in minimap" onClick={() => setZoom(zoom * 1.4)} disabled={zoom >= maxZoom}>+</button>
          <button type="button" aria-label="Zoom out minimap" onClick={() => setZoom(zoom / 1.4)} disabled={zoom <= minZoom}>−</button>
        </span>
      )}
      {region && <span className="cz-minimap__region">{region.discovered === false ? lockedName : region.name}</span>}
      {children}
    </div>
  );
}

export { GameMap, MiniMap };
export type { GameMapProps, MiniMapProps };
```

npm: `import { GameMap, MiniMap } from "@0xtrou/cozy-ui"` (after `npm install @0xtrou/cozy-ui` and `import "@0xtrou/cozy-ui/styles.css"`).
