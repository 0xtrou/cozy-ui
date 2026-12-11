// The kit's map board with real depth (.cz-map in components.css, drawn in 2D by src/components/ui/game-map.tsx):
// the board itself and what stands on it — the water face, the background art, the regions and their dashed
// outlines, the routes, the clouds of the undiscovered and the names over all of it, and the pins of the places
// with their labels, the bubbles the close pins gather into, the alert dots, the player with its cz-map-ping
// ring and the flag of a waypoint. The block is the rule's: a 3px outline in --cz-radius-lg, the water inside
// it, standing 5px off its outline band. Every number and colour is read once from the rule in
// game-map-state.ts; the board's shapes are painted by game-map-paint.ts on the face, and each mark is a piece
// of its own (SpatialPaint) with its icon the foundation rasterises (SpatialIcon), its keyboard and screen
// reader told for by useSpatialToggle — a pin is the 2D component's own button with aria-pressed, a bubble its
// button, the player and the flag role="img" pictures on the mirror. The place panel, the search, the filter
// chips and the zoom controls are the piece after this one.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { MapKind, MapMarker, MapPath, MapPlayer, MapPoint, MapRegion } from "@/components/ui/game-map";
import { MAP_BOARD, MAP_MARK, MARK_ANIMATION, mapClusterHalo, mapLabelColour, mapLook, mapMarkColour, mapMarkerColour, mapMarkerLayout, mapPathLook, mapRegionLook, mapRegionNames, visibleMarkers, type MapLook, type MapMarkerCluster, type MapMarkerLike } from "../game-map-state";
import { paintCluster, paintFlag, paintLabel, paintPin, paintPlayerArrow, paintPlayerDisc, paintRing, pinLabelBox, paintMapBoard } from "../game-map-paint";
import { MAP_SHAPES } from "../map-path";
import { SpatialIcon } from "../icon";
import { SpatialPaint } from "../paint-plane";
import { useSpatialImage } from "../image";
import { useSpatialFontsReady } from "../fonts";
import { useOptionalSpatialContext, useSpatialControl, useSpatialToggle } from "../input";
import { measureCanvasText, measureTextBlock } from "../paint";
import { SPATIAL_PLANE_GAP, SpatialOrderContext, SpatialSurface, SpatialSurfaceFrameContext, offsetFrame, useSpatialFrame, type SpatialBox, type SpatialSurfaceFrame } from "../surface";
import { SpatialLoop } from "../pose-group";
import { useCozySpatialTheme } from "../theme";
import { useSpatialTween } from "../use-motion";
import type { CozySpatialMaterial } from "../material";

export type SpatialGameMapProps<T = unknown> = {
  /** Stable id for the scene node and the mirror: automatic when omitted. */
  id?: string;
  /** The board's name, as the 2D component's label prop is. Default "Map". */
  label?: string;
  /** Map size in the game's own units (x 0..mapWidth, y 0..mapHeight), as MapData carries them. */
  mapWidth: number;
  mapHeight: number;
  /** The art of .cz-map__bg, as an image URL. The 2D component's React-node art is a DOM node, which no WebGL face can draw. */
  background?: string;
  /** The regions of the map, discovered or still under clouds (MapRegion of the 2D component). */
  regions?: MapRegion[];
  /** The routes across it (MapPath of the 2D component). */
  paths?: MapPath[];
  /** The pins of the places (MapMarker of the 2D component). One under clouds, or hidden, shows nothing. */
  markers?: MapMarker<T>[];
  /** The kinds of the pins: their colour, their icon and their name (MapKind of the 2D component). */
  kinds?: Record<string, MapKind>;
  /** The flag the player placed (MapPoint of the 2D component). */
  waypoint?: MapPoint | null;
  /** The player, as MapData carries it: turned to its heading, with the ring of cz-map-ping. */
  player?: MapPlayer | null;
  /** The pin the map shows as chosen: its pin scales 1.35, lifts 6px and wears its 3px ring of --cz-reward. */
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  /** Called when a pin is pressed; the chosen pin pressed again is given as null, as the 2D component does. */
  onMarkerSelect?: (marker: MapMarker<T> | null) => void;
  /** Called when a bubble is pressed. The 2D component zooms into the cluster; this board has no view to zoom yet. */
  onClusterActivate?: (members: MapMarker<T>[]) => void;
  /** Pins nearer than this many screen px gather into one bubble. 0 turns gathering off. Default 34. */
  cluster?: number;
  /** Name for regions still under clouds. Default "???". */
  lockedName?: string;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width in metres; the height follows the map's own aspect. Default the 384px the kit's demos give a piece. */
  width?: number;
};

/** A board on its own is as wide as the kit's own demos give a piece: a max-w-sm block (24rem, 384px). */
const BOARD_WIDTH_M = 1.44;

/** A frame whose boxes are a mark's own design px about a centre, for what stands in a group of its own, turned or lifted. */
function localFrame(frame: SpatialSurfaceFrame, centre: { x: number; y: number }): SpatialSurfaceFrame {
  return {
    width: frame.width,
    height: frame.height,
    px: frame.px,
    place: (box: SpatialBox, lift = 0) => [(box.x + box.width / 2 - centre.x) * frame.px, -(box.y + box.height / 2 - centre.y) * frame.px, frame.px * lift],
  };
}

/** One pin of a place, as .cz-map__marker draws it: a teardrop of --kc on its outline, its icon turned upright, its alert dot of --cz-danger; hovered it lifts 3px, chosen it scales 1.35, lifts 6px and wears its ring of --cz-reward, on --cz-motion-base ease-bounce. To the mirror it is the 2D component's own button with aria-pressed. */
function MapPin({
  boardId,
  marker,
  side,
  selected,
  unit,
  kindLabel,
  colour,
  look,
  onSelect,
}: {
  boardId: string;
  marker: MapMarkerLike;
  /** The side of the pin its label stands on, where the layout found room; null keeps the label hidden until hover. */
  side: "right" | "left" | null;
  selected: boolean;
  unit: number;
  kindLabel: string | undefined;
  colour: string;
  look: MapLook;
  onSelect: (marker: MapMarkerLike) => void;
}) {
  const { tokens, px, colors, read } = useCozySpatialTheme();
  const frame = useSpatialFrame();
  const controlId = `${boardId}-pin-${marker.id}`;
  const { state, pointerHandlers } = useSpatialToggle({
    id: controlId,
    label: `${marker.label}${kindLabel ? `, ${kindLabel}` : ""}`,
    role: "toggle",
    checked: selected,
    onChange: () => onSelect(marker),
  });
  const mark = MAP_MARK.marker;
  // transition: scale, translate var(--cz-motion-base) var(--cz-motion-ease-bounce).
  const lift = useSpatialTween(selected ? mark.selectLift : state.phase === "hovered" ? mark.hoverLift : 0, tokens.motion.base, tokens.motion.easeBounce);
  const grow = useSpatialTween(selected ? mark.selectScale : 1, tokens.motion.base, tokens.motion.easeBounce);
  const pin = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (!pin.current) return;
    pin.current.position.z = lift.current * px(1);
    pin.current.scale.set(grow.current, grow.current, 1);
  });
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) =>
      paintPin(ctx, {
        box: { x: mark.canvasMargin * k, y: mark.canvasMargin * k, w: mark.width * k, h: mark.height * k },
        colour,
        catchlight: look.pinCatchlight,
        outline: colors.outline,
        selected,
        focus: state.focused,
        alert: !!marker.alert,
        ring: colors.ring,
        danger: colors.danger,
        reward: colors.reward,
        scale: k,
      }),
    [mark.canvasMargin, mark.width, mark.height, colour, look.pinCatchlight, colors.outline, colors.ring, colors.danger, colors.reward, selected, state.focused, marker.alert],
  );
  if (!frame) return null;
  const box: SpatialBox = { x: marker.x * unit - mark.width / 2, y: marker.y * unit - mark.height, width: mark.width, height: mark.height };
  const centre = { x: marker.x * unit, y: marker.y * unit - mark.height + mark.inset + mark.pin / 2 };
  return (
    <group name={controlId}>
      {/* The volume the pointer and the controller ray take, where the 2D button is. */}
      <SpatialSurface size={[mark.width * px(1), mark.height * px(1)]} position={frame.place(box)} finish="none" relief="flat" animate={false} handlers={pointerHandlers} hitPadding={0} />
      <group ref={pin} position={frame.place({ x: centre.x, y: centre.y, width: 0, height: 0 })}>
        <SpatialPaint size={{ width: mark.width + 2 * mark.canvasMargin, height: mark.height + 2 * mark.canvasMargin }} paint={paint} z={SPATIAL_PLANE_GAP} />
        {marker.icon != null && typeof marker.icon !== "string" && <PinIcon frame={frame} at={centre} icon={marker.icon} size={mark.pin - 2 * mark.iconInset} />}
      </group>
      <MapLabel marker={marker} side={side} hovered={state.phase === "hovered"} selected={selected} unit={unit} colour={mapMarkColour(read, colour)} look={look} read={read} />
    </group>
  );
}

/** A pin's icon, turned upright inside the pin that turned it 45°, at its centre. */
function PinIcon({ frame, at, icon, size }: { frame: SpatialSurfaceFrame; at: { x: number; y: number }; icon: React.ReactNode; size: number }) {
  const about = offsetFrame(frame, frame.place({ x: at.x, y: at.y, width: 0, height: 0 }));
  return (
    <SpatialSurfaceFrameContext.Provider value={about}>
      <SpatialIcon icon={icon} size={size} rotation={45} at={{ x: 0, y: 0 }} lift={2} />
    </SpatialSurfaceFrameContext.Provider>
  );
}

/** A label beside its pin, as .cz-map__label draws it: the halo under the letters, or the pill a hidden one rises in on hover; chosen, it is 15px at the top of the pin. */
function MapLabel({
  marker,
  side,
  hovered,
  selected,
  unit,
  colour,
  look,
  read,
}: {
  marker: MapMarkerLike;
  side: "right" | "left" | null;
  hovered: boolean;
  selected: boolean;
  unit: number;
  colour: string;
  look: MapLook;
  read: (name: string) => string | undefined;
}) {
  const { tokens } = useCozySpatialTheme();
  const frame = useSpatialFrame();
  const label = MAP_MARK.label;
  const shown = side !== null || hovered;
  const size = selected ? label.selectedSize : label.size;
  const pill = side === null && hovered;
  const info = React.useMemo(
    () =>
      pinLabelBox(
        marker.label,
        { size, weight: tokens.font.weightRegular, lineHeight: label.lineHeight, family: tokens.font.family },
        pill,
        pill ? null : look.labelStroke,
        label.hoverPadX,
        label.hoverBorder,
      ),
    [marker.label, size, tokens.font, label.lineHeight, label.hoverPadX, label.hoverBorder, pill, look.labelStroke],
  );
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) =>
      paintLabel(ctx, {
        box: info.block,
        colour: mapLabelColour(read, colour),
        stroke: pill ? null : look.labelStroke,
        size,
        weight: tokens.font.weightRegular,
        lineHeight: label.lineHeight,
        family: tokens.font.family,
        pill: pill
          ? { background: look.hoverPillBackground, border: look.hoverPillBorder, shadow: look.hoverPillShadow, padX: label.hoverPadX, borderWidth: label.hoverBorder }
          : null,
        scale: k,
      }),
    [info.block, read, colour, pill, look, size, tokens.font, label.lineHeight, label.hoverPadX, label.hoverBorder],
  );
  if (!frame || !shown) return null;
  const mark = MAP_MARK.marker;
  const box: SpatialBox = { x: marker.x * unit - mark.width / 2, y: marker.y * unit - mark.height, width: mark.width, height: mark.height };
  const over = label.overlap;
  const x = side === "left" ? box.x + over - info.width : box.x + mark.width - over;
  const at = { x, y: box.y + (selected ? label.selectedTop : label.top) };
  return (
    <group position={frame.place({ x: at.x, y: at.y, width: info.width, height: info.height })}>
      <SpatialPaint size={info} paint={paint} z={SPATIAL_PLANE_GAP} />
    </group>
  );
}

/** One bubble the close pins gathered into, as .cz-map__cluster draws it: a pill of --kc on its outline and its 4px halo, the count set in it. To the mirror it is the 2D component's own button. */
function MapCluster({
  boardId,
  cluster,
  unit,
  colour,
  read,
  onActivate,
}: {
  boardId: string;
  cluster: MapMarkerCluster;
  unit: number;
  colour: string;
  read: (name: string) => string | undefined;
  onActivate: (members: MapMarkerLike[]) => void;
}) {
  const { tokens, px, colors } = useCozySpatialTheme();
  const controlId = `${boardId}-${cluster.id}`;
  const names = cluster.members.map((member) => member.label).join(", ");
  const { pointerHandlers } = useSpatialControl({
    id: controlId,
    label: `${cluster.members.length} places: ${names}. Zoom in`,
    role: "button",
    onPress: () => onActivate(cluster.members),
  });
  const mark = MAP_MARK.cluster;
  const count = React.useMemo(
    () => measureTextBlock(String(cluster.members.length), { size: mark.text, weight: tokens.font.weightRegular, lineHeight: 1 }, tokens.font.family),
    [cluster.members.length, mark.text, tokens.font],
  );
  const width = Math.max(mark.side, count.width + 2 * mark.padX);
  const margin = mark.halo + 4;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) =>
      paintCluster(ctx, {
        box: { x: margin * k, y: margin * k, w: width * k, h: mark.side * k },
        colour,
        halo: mapClusterHalo(read, colour),
        outline: colors.outline,
        danger: colors.danger,
        alert: cluster.members.some((member) => member.alert),
        scale: k,
        count: String(cluster.members.length),
        countColour: colors.text,
        countSize: mark.text,
        countWeight: tokens.font.weightRegular,
        countFamily: tokens.font.family,
      }),
    [margin, width, mark.side, mark.text, colour, read, colors.outline, colors.danger, colors.text, cluster.members, tokens.font],
  );
  const frame = useSpatialFrame();
  if (!frame) return null;
  return (
    <group name={controlId}>
      <SpatialSurface
        size={[width * px(1), mark.side * px(1)]}
        position={frame.place({ x: cluster.x * unit - width / 2, y: cluster.y * unit - mark.side / 2, width, height: mark.side })}
        finish="none"
        relief="flat"
        animate={false}
        handlers={pointerHandlers}
        hitPadding={0}
      />
      <SpatialPaint size={{ width: width + 2 * margin, height: mark.side + 2 * margin }} paint={paint} z={SPATIAL_PLANE_GAP} />
    </group>
  );
}

/** The player, as .cz-map__player draws it: the arrow of the 2D component, or the icon an app gives in its disc of --cz-reward, turned to its heading about the place it stands at, with the ring of cz-map-ping swelling out around it. To the mirror it is role="img". */
function MapPlayerMark({
  boardId,
  x,
  y,
  heading = 0,
  label,
  icon,
  unit,
  look,
}: {
  boardId: string;
  x: number;
  y: number;
  heading?: number;
  label: string | undefined;
  icon: React.ReactNode;
  unit: number;
  look: MapLook;
}) {
  const { px, colors } = useCozySpatialTheme();
  const order = React.useContext(SpatialOrderContext);
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const playerId = `${boardId}-player`;
  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    registerMirror({ id: playerId, kind: "image", label: label ?? "You" });
    return () => unregisterMirror(playerId);
  }, [playerId, label, registerMirror, unregisterMirror]);
  const frame = useSpatialFrame();
  const mark = MAP_MARK.player;
  const discPaint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintPlayerDisc(ctx, { reward: colors.reward, outline: colors.outline, shadow: look.playerShadow, scale: k, side: mark.side, border: mark.iconBorder }),
    [colors.reward, colors.outline, look.playerShadow, mark.side, mark.iconBorder],
  );
  const arrowPaint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintPlayerArrow(ctx, { fill: look.playerFill, stroke: look.playerStroke, shadow: look.playerShadow, scale: k, side: mark.side }),
    [look.playerFill, look.playerStroke, look.playerShadow, mark.side],
  );
  const ringPaint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintRing(ctx, { colour: colors.reward, border: mark.ringBorder, side: mark.side + 2 * mark.ring, scale: k }),
    [colors.reward, mark.ringBorder, mark.side, mark.ring],
  );
  if (!frame) return null;
  const half = mark.side / 2;
  const ringSide = mark.side + 2 * mark.ring;
  const about = localFrame(frame, { x: 0, y: 0 });
  return (
    // transform-origin 0 0: the mark turns about the place it stands at, as rotate(var(--heading)) does.
    <group name={playerId} position={frame.place({ x: x * unit, y: y * unit, width: 0, height: 0 })} rotation={[0, 0, (-heading * Math.PI) / 180]}>
      {/* translate(-50%, -50%) after the turn: the mark's centre sits half its side back and up in the turned frame. */}
      <group position={[-half * px(1), half * px(1), 0]}>
        <SpatialPaint
          size={{ width: mark.side + 6, height: mark.side + 6 }}
          paint={icon ? discPaint : arrowPaint}
          z={SPATIAL_PLANE_GAP}
          renderOrder={order + 4}
        />
        {icon != null && typeof icon !== "string" && (
          <SpatialSurfaceFrameContext.Provider value={about}>
            <SpatialIcon icon={icon} size={mark.side * mark.iconFill} at={{ x: 0, y: 0 }} lift={2} />
          </SpatialSurfaceFrameContext.Provider>
        )}
        {/* .cz-map__player-ring: inset -10px, 3px of --cz-reward, cz-map-ping 2s ease-out infinite. */}
        <SpatialLoop animation={MARK_ANIMATION.ping} unit={px(1)}>
          <SpatialPaint size={{ width: ringSide, height: ringSide }} paint={ringPaint} z={2 * SPATIAL_PLANE_GAP} renderOrder={order + 5} />
        </SpatialLoop>
      </group>
    </group>
  );
}

/** The flag of a waypoint, as .cz-map__waypoint draws it: the 2D component's own flag, anchored a quarter in from its left and almost all the way down. To the mirror it is role="img". */
function MapWaypointMark({ boardId, point, unit, look }: { boardId: string; point: MapPoint; unit: number; look: MapLook }) {
  const order = React.useContext(SpatialOrderContext);
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const flagId = `${boardId}-waypoint`;
  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    registerMirror({ id: flagId, kind: "image", label: "Waypoint" });
    return () => unregisterMirror(flagId);
  }, [flagId, registerMirror, unregisterMirror]);
  const frame = useSpatialFrame();
  const mark = MAP_MARK.waypoint;
  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => paintFlag(ctx, { fill: look.flagFill, stroke: look.flagStroke, shadow: look.flagShadow, scale: k, side: mark.width, poleWidth: MAP_SHAPES.flag.pole.width }),
    [look.flagFill, look.flagStroke, look.flagShadow, mark.width],
  );
  if (!frame) return null;
  const margin = 3;
  return (
    <group name={flagId} position={frame.place({ x: point[0] * unit + mark.anchorX * mark.width, y: point[1] * unit + mark.anchorY * mark.height, width: mark.width, height: mark.height })}>
      <SpatialPaint
        size={{ width: mark.width + 2 * margin, height: mark.height + 2 * margin }}
        paint={paint}
        z={SPATIAL_PLANE_GAP}
        renderOrder={order + 6}
      />
    </group>
  );
}

/**
 * 3D Cozy game map, the .cz-map of the kit as a block you orbit: the water in a 3px outline, the regions in
 * their dashed colour, the routes in theirs, the clouds over what is not discovered yet and the names over all
 * of it, each with its halo of --cz-map-halo, an undiscovered one in the locked pill of clouds; and on it the
 * pins of the places with their labels, the bubbles the close pins gather into, the player with its ping ring
 * and the flag of a waypoint. In Liquid Glass the board is a glass slab and the locked pill takes the 80%
 * clouds and the sheen glass.css gives it.
 */
function SpatialGameMap<T = unknown>({
  id,
  label = "Map",
  mapWidth,
  mapHeight,
  background,
  regions,
  paths,
  markers,
  kinds,
  waypoint,
  player,
  selectedId: selectedProp,
  defaultSelectedId = null,
  onMarkerSelect,
  onClusterActivate,
  cluster = MAP_MARK.cluster.distance,
  lockedName = "???",
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width: widthMetres = BOARD_WIDTH_M,
}: SpatialGameMapProps<T>) {
  const boardId = id ?? `spatial-game-map-${React.useId()}`;
  const { colors, tokens, px, read } = useCozySpatialTheme(material);
  // A web font only loads once something asks for it; the first paint may be in the fallback face and is redone.
  const fontsReady = useSpatialFontsReady(tokens.font.family, [tokens.font.weightRegular]);
  const image = useSpatialImage(background ?? "");

  const glass = colors.isGlass;
  const look = React.useMemo(() => mapLook(read), [read]);

  // The face is the map inside its border, at whatever design px its width shares out: one map unit is `unit`
  // design px, the zoom the 2D world's --z stands for. The height follows the map, as the rule's board fills
  // its box with the whole map. The marks keep the screen sizes their rule writes (a pin stays 30 × 38).
  const border = MAP_BOARD.border;
  const faceWidth = widthMetres / px(1);
  const unit = (faceWidth - 2 * border) / mapWidth;
  const faceHeight = unit * mapHeight + 2 * border;

  // The width of a name and of a label, as the 2D component measures them: canvas text at the rule's sizes.
  const measure = React.useCallback((text: string) => measureCanvasText(`${MAP_BOARD.nameSize}px ${tokens.font.family}`, text), [tokens.font.family]);
  const measureLabel = React.useCallback((text: string) => measureCanvasText(`${MAP_MARK.label.size}px ${tokens.font.family}`, text), [tokens.font.family]);

  // The pins that show: not hidden, and not under the clouds of an undiscovered region.
  const shown = React.useMemo(() => visibleMarkers(markers, regions), [markers, regions]);
  const [selectedInner, setSelectedInner] = React.useState<string | null>(defaultSelectedId);
  const selectedId = selectedProp !== undefined ? selectedProp : selectedInner;
  const select = React.useCallback(
    (marker: MapMarkerLike) => {
      const next = selectedId === marker.id ? null : marker.id;
      if (selectedProp === undefined) setSelectedInner(next);
      onMarkerSelect?.(next === null ? null : (marker as MapMarker<T>));
    },
    [selectedId, selectedProp, onMarkerSelect],
  );
  const layout = React.useMemo(() => mapMarkerLayout(shown, unit, measureLabel, selectedId, cluster), [shown, unit, measureLabel, selectedId, cluster]);

  // The names give way to the pins and the bubbles: the room the marks have taken is theirs first.
  const names = React.useMemo(
    () => mapRegionNames(regions ?? [], unit, measure, lockedName, layout.taken),
    // fontsReady lays the names out again once the real face has loaded
    [regions, unit, measure, lockedName, layout.taken, fontsReady],
  );

  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintMapBoard(ctx, k, {
        box: { x: border * k, y: border * k, w: (faceWidth - 2 * border) * k, h: (faceHeight - 2 * border) * k },
        radius: Math.max(0, (tokens.radius.lg - border) * k),
        water: look.water,
        background: image || null,
        unit: unit * k,
        regions: (regions ?? []).filter((region) => region.discovered !== false).map((region) => ({ points: region.points, ...mapRegionLook(read, region.color) })),
        paths: (paths ?? []).map((path) => ({ points: path.points, colour: mapPathLook(read, path.color), width: path.width ?? MAP_BOARD.pathWidth, dashed: !!path.dashed })),
        fog: (regions ?? []).filter((region) => region.discovered === false).map((region) => ({ points: region.points })),
        fogColour: look.fog,
        pathShadow: look.pathShadow,
        fogStroke: look.fogStroke,
        fogShadow: look.fogShadow,
        names,
        name: {
          size: MAP_BOARD.nameSize,
          weight: tokens.font.weightRegular,
          lineHeight: tokens.font.lineHeight,
          family: tokens.font.family,
          colour: look.name,
          stroke: look.nameStroke,
          shadows: look.nameShadow,
          spacing: MAP_BOARD.nameSpacing,
        },
        fogName: {
          colour: look.fogNameText,
          borderColour: glass ? look.glassFogNameBorder : look.fogNameBorder,
          background: look.fogNameBackground,
          glassBackground: look.glassFogNameBackground,
          borderWidth: MAP_BOARD.fogNameBorder,
          padX: MAP_BOARD.fogNamePadX,
          padY: MAP_BOARD.fogNamePadY,
        },
        sheen: glass ? { alpha: tokens.glass.sheenAlpha, fade: tokens.glass.sheenFade } : null,
      });
    },
    [border, faceWidth, faceHeight, tokens, glass, look, image, unit, regions, paths, read, names],
  );

  return (
    <group position={position} rotation={rotation} scale={scale} name={boardId} userData={{ spatialLabel: label }}>
      <SpatialSurface
        size={[widthMetres, faceHeight * px(1)]}
        tone="surface"
        finish="plain"
        relief="raised"
        material={material}
        radius={tokens.radius.lg}
        border={border}
        depth={MAP_BOARD.depth}
        animate={false}
        paint={paint}
      >
        {layout.singles.map((marker) => (
          <MapPin
            key={marker.id}
            boardId={boardId}
            marker={marker}
            side={layout.labels.get(marker.id) ?? null}
            selected={marker.id === selectedId}
            unit={unit}
            kindLabel={marker.kind ? kinds?.[marker.kind]?.label : undefined}
            colour={mapMarkColour(read, mapMarkerColour(marker, kinds))}
            look={look}
            onSelect={select}
          />
        ))}
        {layout.clusters.map((gathered) => (
          <MapCluster
            key={gathered.id}
            boardId={boardId}
            cluster={gathered}
            unit={unit}
            colour={mapMarkColour(
              read,
              gathered.members.every((member) => member.kind === gathered.members[0].kind)
                ? mapMarkerColour(gathered.members[0], kinds)
                : "var(--cz-surface-top)",
            )}
            read={read}
            onActivate={(members) => onClusterActivate?.(members as MapMarker<T>[])}
          />
        ))}
        {player && (
          <MapPlayerMark boardId={boardId} x={player.x} y={player.y} heading={player.heading} label={player.label} icon={player.icon} unit={unit} look={look} />
        )}
        {waypoint && <MapWaypointMark boardId={boardId} point={waypoint} unit={unit} look={look} />}
      </SpatialSurface>
    </group>
  );
}

export { SpatialGameMap };
