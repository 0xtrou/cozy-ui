// SpatialSurface: one face of the kit in 3D. Tactile plastic or Liquid Glass, extruded and painted from the
// same tokens as the 2D stylesheets (.cz-button and .cz-card anatomy, src/styles/glass.css).
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  adjustColor,
  colorWithAlpha,
  resolveSpatialSurface,
  type CozySpatialColors,
  type CozySpatialMaterial,
  type SpatialSurfaceLook,
  type SpatialSurfaceState,
  type SpatialTone,
} from "./material";
import { canvasSizeFor, SPATIAL_METERS_PER_PX } from "./units";
import type { SpatialTokens } from "./tokens";
import { createFaceShape, createRingShape, disposeGpu, FACE_CURVE_SEGMENTS, traceFace, traceRoundedRect } from "./geometry";
import {
  canvasGradient,
  createCanvas,
  fillGradientToken,
  makeCanvasTexture,
  parseInsetShadows,
  paintInsetShadows,
} from "./paint";
import {
  createSpatialGlassMaterial,
  createSpatialLitMaterial,
  SPATIAL_MATERIAL,
  SpatialGlassMaterial,
  SpatialLitMaterial,
  SpatialUnlitMaterial,
} from "./materials";
import { useCozySpatialTheme } from "./theme";
import { useSpatialTween } from "./use-motion";

export type SpatialSurfaceFinish = "button" | "card";
export type SpatialSurfaceRelief = "raised" | "sunken" | "flat";
export type SpatialFaceShape = "rect" | "circle";

/** Pointer handlers as useSpatialControl returns them, plus a plain click for surfaces that only select. */
export type SpatialSurfaceHandlers = {
  onPointerOver?: (event: { stopPropagation: () => void }) => void;
  onPointerOut?: (event: { stopPropagation: () => void }) => void;
  onPointerDown?: (event: { stopPropagation: () => void; pointerId?: number }) => void;
  onPointerUp?: (event: { stopPropagation: () => void; pointerId?: number }) => void;
  onPointerCancel?: (event: { stopPropagation?: () => void }) => void;
  onClick?: (event: { stopPropagation: () => void }) => void;
};

export type SpatialBox = { x: number; y: number; width: number; height: number };

/** What a surface tells its children: how to turn design px into a place on its face. */
export type SpatialSurfaceFrame = {
  /** Face size in design px, at the scale in effect. */
  width: number;
  height: number;
  /** Metres per design px. */
  px: number;
  /** Local position of the centre of a design-px box measured from the top-left corner of the face (y down). */
  place: (box: SpatialBox, lift?: number) => [number, number, number];
};

/** Label colour of the nearest surface, for text that sits on it. */
export const SpatialInkContext = React.createContext<string | null>(null);
export const SpatialSurfaceFrameContext = React.createContext<SpatialSurfaceFrame | null>(null);
/**
 * Where a surface's face starts in the transparent sort order. Each nested surface (a row on a card, text on
 * the row) draws two steps later than the face it sits on, so stacking never depends on the camera.
 */
export const SpatialOrderContext = React.createContext(0);

/** The face a component is mounted on, if any: design px sizes and where to place them. */
export function useSpatialFrame(): SpatialSurfaceFrame | null {
  return React.useContext(SpatialSurfaceFrameContext);
}

/**
 * The same face seen from `origin`, a point `frame.place` returned: boxes keep their coordinates and land
 * relative to that point. For content a group carries at kit sizes and scales about the origin to fit.
 */
export function offsetFrame(frame: SpatialSurfaceFrame, origin: [number, number, number]): SpatialSurfaceFrame {
  return {
    width: frame.width,
    height: frame.height,
    px: frame.px,
    place: (box, lift = 0) => {
      const [x, y, z] = frame.place(box, lift);
      return [x - origin[0], y - origin[1], z];
    },
  };
}

/** .cz-button::before, the specular glint bar: top 4px; left 10px; width min(38%, 38px); height 4px. */
const GLINT = { top: 4, left: 10, width: 0.38, maxWidth: 38, height: 4 };
/** Where --cz-surface sits in the .cz-card background gradient. */
const CARD_FACE_MID = 0.38;
/** .cz-input background: the well lightens from --cz-surface-sunken to --cz-surface within this depth. */
const INPUT_WELL_DEPTH = 14;
/** Dash and gap of a disabled block's dashed border, as multiples of the border width. */
const DASH = { dash: 1.8, gap: 1.2 };
/** .cz-button:focus-visible: a 3px outline 3px out, so the ring runs from one to two --cz-border-thick beyond the face. */
const FOCUS_RING = { from: 1, to: 2 };
/** .cz-status[data-selected]: 0 0 0 3px, a band one --cz-border-thick wide flush with the face. */
const SELECTED_RING = { from: 0, to: 1 };
/** Metres between planes stacked on a face (face, then content): further apart than the depth buffer can confuse at arm's length. */
export const SPATIAL_PLANE_GAP = 0.0006;
/** Share of the sheen alpha that comes back as a glow at the bottom edge of glass, which has no backdrop to blur. */
const GLASS_FOOT_GLOW = 0.5;
/** Smallest wall height that still renders: a zero scale would collapse the normals. */
const MIN_WALL = 1e-4;

type Face = { ctx: CanvasRenderingContext2D; k: number; width: number; height: number; radius: number; shape: SpatialFaceShape };

function traceFacePath(face: Face, inset = 0) {
  traceFace(face.ctx, face.shape, inset, inset, face.width - 2 * inset, face.height - 2 * inset, Math.max(0, face.radius - inset));
}

function paintGlint(ctx: CanvasRenderingContext2D, k: number, faceWidth: number, specular: string | undefined) {
  const w = Math.min(faceWidth * GLINT.width, GLINT.maxWidth * k);
  const h = GLINT.height * k;
  const x = GLINT.left * k;
  const y = GLINT.top * k;
  traceRoundedRect(ctx, x, y, w, h, h / 2);
  fillGradientToken(ctx, specular, { x, y, w, h });
}

/**
 * Tactile plastic: face colour, then the kit's inset shadows (rim light, lower lip, the satin dome) or the
 * well of a sunken field, then the border, dashed when disabled. Every shadow comes from a --cz-shadow-* token.
 */
function paintPlasticFace(
  face: Face,
  look: SpatialSurfaceLook,
  finish: SpatialSurfaceFinish,
  relief: SpatialSurfaceRelief,
  colors: CozySpatialColors,
  tokens: SpatialTokens,
  border: number,
) {
  const { ctx, k, width, height } = face;
  const box = { x: 0, y: 0, w: width, h: height };
  const ink = (color: string) => adjustColor(color, 1, look.feedback.saturate);

  traceFacePath(face);
  ctx.fillStyle = ink(look.face);
  ctx.fill();

  ctx.save();
  traceFacePath(face);
  ctx.clip();
  if (relief === "sunken") {
    // .cz-input: the well lightens from --cz-surface-sunken to --cz-surface, then takes the well shadows.
    const well = canvasGradient(
      ctx,
      [
        { at: 0, color: ink(look.face) },
        { at: Math.min(1, (INPUT_WELL_DEPTH * k) / height), color: ink(colors.surface) },
      ],
      180,
      box,
    );
    if (well) {
      ctx.fillStyle = well;
      ctx.fillRect(0, 0, width, height);
    }
    paintInsetShadows(ctx, parseInsetShadows(tokens.shadow.well), box, k);
  } else if (finish === "button") {
    paintInsetShadows(ctx, parseInsetShadows(tokens.shadow.rim), box, k);
    paintInsetShadows(ctx, parseInsetShadows(tokens.shadow.bevel), box, k);
    fillGradientToken(ctx, tokens.shadow.plastic, box);
    if (look.glint) paintGlint(ctx, k, width, tokens.shadow.specular);
  } else {
    const gradient = canvasGradient(
      ctx,
      [
        { at: 0, color: ink(colors.surfaceTop) },
        { at: CARD_FACE_MID, color: ink(colors.surface) },
        { at: 1, color: ink(colors.surfaceBottom) },
      ],
      180,
      box,
    );
    if (gradient) {
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }
  }
  ctx.restore();

  const half = (border * k) / 2;
  traceFace(face.ctx, face.shape, half, half, width - border * k, height - border * k, Math.max(0, face.radius - half));
  ctx.lineWidth = border * k;
  ctx.strokeStyle = ink(look.border ?? colors.outline);
  ctx.setLineDash(look.dashed ? [DASH.dash * border * k, DASH.gap * border * k] : []);
  ctx.stroke();
  ctx.setLineDash([]);
}

/** Liquid Glass: the tinted translucent fill, the kit's sheen, a specular inner rim and the outer hairline. */
function paintGlassFace(face: Face, look: SpatialSurfaceLook, tokens: SpatialTokens) {
  const { ctx, k, width, height } = face;
  const tint = adjustColor(look.face, 1, look.feedback.saturate);

  traceFacePath(face);
  ctx.fillStyle = colorWithAlpha(tint, look.fillAlpha ?? 1);
  ctx.fill();

  ctx.save();
  traceFacePath(face);
  ctx.clip();
  const g = tokens.glass;
  const sheen = ctx.createLinearGradient(0, 0, 0, height);
  sheen.addColorStop(0, `rgba(255, 255, 255, ${g.sheenAlpha})`);
  sheen.addColorStop(g.sheenFade, "rgba(255, 255, 255, 0)");
  sheen.addColorStop(1, `rgba(255, 255, 255, ${Number((g.sheenAlpha * GLASS_FOOT_GLOW).toFixed(3))})`);
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  // one design px each: the rim just inside the edge, the hairline on it
  traceFacePath(face, 1.5 * k);
  ctx.lineWidth = k;
  ctx.strokeStyle = look.rimRgba ?? "rgba(255, 255, 255, 0.88)";
  ctx.stroke();
  traceFacePath(face, 0.5 * k);
  ctx.lineWidth = k;
  ctx.strokeStyle = look.hairlineRgba ?? "rgba(255, 255, 255, 0.22)";
  ctx.stroke();
}

export type SpatialSurfaceProps = {
  /** Size in metres (world units). */
  size: [number, number];
  tone?: SpatialTone;
  state?: SpatialSurfaceState;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  /** "button" paints the satin dome of .cz-button; "card" the surface gradient of .cz-card. */
  finish?: SpatialSurfaceFinish;
  /** "raised" is a block standing on its wall; "sunken" a well cut into the face; "flat" has no relief. */
  relief?: SpatialSurfaceRelief;
  shape?: SpatialFaceShape;
  /** Corner radius in design px. Default: full for glass, md for plastic, lg (+ the glass extra) for cards. */
  radius?: number;
  /** Protrusion in design px. Default: what the state asks of the material (the depth tokens). */
  depth?: number;
  /** Whether lift and squash follow `state`. Default true. */
  animate?: boolean;
  /** Keyboard focus ring, the 2D :focus-visible outline in --cz-ring. */
  focus?: boolean;
  /** Selection ring, the 2D [data-selected] box-shadow in --cz-ring. */
  selected?: boolean;
  /** Paints onto the face after the material and before the children. `k` is canvas px per design px. */
  paint?: (ctx: CanvasRenderingContext2D, k: number) => void;
  /** Pointer handlers for a hit volume over the face and `hitPadding` around it. */
  handlers?: SpatialSurfaceHandlers;
  /** Hit padding in design px. Default: --cz-space-2. */
  hitPadding?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  name?: string;
  userData?: Record<string, unknown>;
  children?: React.ReactNode;
};

/**
 * The building block every Cozy Spatial component is assembled from. A raised plastic block is a wall (the
 * --cz-*-wall colour) under a bevelled cap with the face painted on it, standing on the dark outline band the
 * 2D box-shadow draws; pressing it lowers the wall to --cz-depth-press. Glass is a translucent slab that
 * swells instead. Children are mounted on the face and lay themselves out in design px through useSpatialFrame().
 */
function SpatialSurface({
  size,
  tone = "surface",
  state = "rest",
  material,
  finish = "button",
  relief = "raised",
  shape = "rect",
  radius,
  depth,
  animate = true,
  focus = false,
  selected = false,
  paint,
  handlers,
  hitPadding,
  position,
  rotation,
  scale,
  name,
  userData,
  children,
}: SpatialSurfaceProps) {
  const theme = useCozySpatialTheme(material);
  const { colors, tokens, px } = theme;
  const look = React.useMemo(() => resolveSpatialSurface(colors, tone, state, tokens), [colors, tone, state, tokens]);
  const glass = look.material === "glass";
  const [width, height] = size;

  // Anatomy, all in design px from the tokens, turned into metres from here on.
  const radiusPx = radius ?? (finish === "card" ? tokens.radius.lg + (glass ? tokens.glass.boardRadiusExtra : 0) : tokens.radius[glass ? "full" : "md"]);
  const raised = relief === "raised";
  const depthPx = raised ? (depth ?? look.feedback.lift ?? 0) : 0;
  const borderM = px(tokens.border.thick);
  const footM = px(glass ? tokens.border.thick : tokens.depth.press);
  const bevelM = px(glass ? tokens.border.thick : tokens.border.thin);
  const capM = glass ? 0 : 2 * bevelM;
  const bodyM = glass ? px(tokens.depth.lift) : 0;
  const hitM = px(tokens.space["6"]);
  const hitPadM = px(hitPadding ?? tokens.space["2"]);

  const geometry = React.useMemo(() => {
    const faceShape = createFaceShape(shape, width, height, px(radiusPx));
    const footShape = createFaceShape(shape, width + 2 * borderM, height + 2 * borderM, px(radiusPx) + borderM);
    const ring = focus ? FOCUS_RING : selected ? SELECTED_RING : null;
    const ringShape = ring && createRingShape(shape, width, height, px(radiusPx), ring.from * borderM, ring.to * borderM);
    const bevelSize = bevelM * SPATIAL_MATERIAL.bevelSize;
    const curveSegments = FACE_CURVE_SEGMENTS[shape];
    const cap = new THREE.ExtrudeGeometry(faceShape, { depth: 0, bevelEnabled: true, bevelThickness: bevelM, bevelSize, bevelSegments: 4, curveSegments });
    cap.translate(0, 0, bevelM);
    const body = new THREE.ExtrudeGeometry(faceShape, {
      depth: Math.max(0, bodyM - 2 * bevelM),
      bevelEnabled: true,
      bevelThickness: bevelM,
      bevelSize,
      bevelSegments: 5,
      curveSegments,
    });
    body.translate(0, 0, bevelM);
    return {
      cap,
      wall: new THREE.ExtrudeGeometry(faceShape, { depth: 1, bevelEnabled: false, curveSegments }),
      body,
      foot: new THREE.ExtrudeGeometry(footShape, { depth: footM, bevelEnabled: false, curveSegments }),
      ring: ringShape && new THREE.ExtrudeGeometry(ringShape, { depth: 4 * SPATIAL_PLANE_GAP, bevelEnabled: false, curveSegments }),
      plane: new THREE.PlaneGeometry(width, height),
    };
  }, [shape, width, height, px, radiusPx, borderM, bevelM, bodyM, footM, focus, selected]);
  React.useEffect(() => () => disposeGpu(...Object.values(geometry)), [geometry]);

  const texture = React.useMemo(() => {
    const [canvasWidth, canvasHeight] = canvasSizeFor(width, height, theme.scale);
    const made = createCanvas(canvasWidth, canvasHeight);
    if (!made) return null;
    const face: Face = {
      ctx: made.ctx,
      k: (canvasWidth * SPATIAL_METERS_PER_PX * theme.scale) / width,
      width: canvasWidth,
      height: canvasHeight,
      radius: (px(radiusPx) * canvasWidth) / width,
      shape,
    };
    if (glass) paintGlassFace(face, look, tokens);
    else paintPlasticFace(face, look, finish, relief, colors, tokens, tokens.border.thick);
    paint?.(made.ctx, face.k);
    return makeCanvasTexture(made.canvas);
  }, [width, height, theme.scale, px, shape, glass, look, finish, relief, colors, tokens, radiusPx, paint]);
  React.useEffect(() => () => texture?.dispose(), [texture]);

  // The lit bodies keep their colour; the feedback brightness multiplies it on the frame loop.
  const wallMaterial = React.useMemo(() => createSpatialLitMaterial("wall"), []);
  const glassMaterial = React.useMemo(() => createSpatialGlassMaterial(), []);
  React.useEffect(
    () => () => {
      wallMaterial.dispose();
      glassMaterial.dispose();
    },
    [wallMaterial, glassMaterial],
  );
  const wallColor = React.useMemo(() => new THREE.Color(), []);
  const bodyColor = React.useMemo(() => new THREE.Color(), []);
  wallColor.set(adjustColor(look.wall ?? colors.surfaceWall, 1, look.feedback.saturate));
  bodyColor.set(look.face);
  glassMaterial.opacity = look.meshOpacity ?? 1;

  // Motion, as the 2D transitions time it: instant to press, fast (plastic) or base (glass) back, on ease-bounce.
  const pressed = state === "pressed";
  const durationMs = pressed ? tokens.motion.instant : glass ? tokens.motion.base : tokens.motion.fast;
  const lift = useSpatialTween(px(depthPx), durationMs, tokens.motion.easeBounce);
  const scaleX = useSpatialTween(look.feedback.scaleX, durationMs, tokens.motion.easeBounce);
  const scaleY = useSpatialTween(look.feedback.scaleY, durationMs, tokens.motion.easeBounce);
  const brightness = useSpatialTween(look.feedback.brightness, durationMs, tokens.motion.easeOut);

  const movingRef = React.useRef<THREE.Group>(null);
  const wallRef = React.useRef<THREE.Mesh>(null);
  const capRef = React.useRef<THREE.Mesh>(null);
  const contentRef = React.useRef<THREE.Group>(null);
  const faceMaterial = React.useRef<THREE.MeshBasicMaterial>(null);
  const order = React.useContext(SpatialOrderContext);

  const depthM = px(depthPx);
  // Where the face is: plastic stands `depth` off the wall, glass is a slab of its own thickness, flat relief is a decal.
  const frontM = raised ? (glass ? bodyM : depthM) : 0;
  const faceZ = frontM + SPATIAL_PLANE_GAP;

  useFrame(() => {
    const front = raised ? (glass ? bodyM : animate ? lift.current : depthM) : 0;
    movingRef.current?.scale.set(scaleX.current, scaleY.current, 1);
    if (capRef.current) capRef.current.position.z = front - capM;
    if (wallRef.current) wallRef.current.scale.set(1, 1, Math.max(MIN_WALL, front - capM));
    if (contentRef.current) contentRef.current.position.z = front + SPATIAL_PLANE_GAP;
    const b = brightness.current;
    faceMaterial.current?.color.setScalar(b);
    wallMaterial.color.copy(wallColor).multiplyScalar(b);
    glassMaterial.color.copy(bodyColor).multiplyScalar(b);
  });

  const frame = React.useMemo<SpatialSurfaceFrame>(
    () => ({
      width: width / px(1),
      height: height / px(1),
      px: px(1),
      place: ({ x, y, width: boxWidth, height: boxHeight }, liftPx = 0) => [
        -width / 2 + (x + boxWidth / 2) * px(1),
        height / 2 - (y + boxHeight / 2) * px(1),
        px(liftPx),
      ],
    }),
    [width, height, px],
  );

  return (
    <group position={position} rotation={rotation} scale={scale} name={name} userData={userData}>
      {/* The outline band under the wall (.cz-button box-shadow), or the frosted collar a glass capsule floats on. */}
      {raised && (
        <mesh geometry={geometry.foot} castShadow={!glass} receiveShadow>
          {glass ? (
            <SpatialGlassMaterial
              opacity={colors.scheme === "dark" ? SPATIAL_MATERIAL.collar.opacity.dark : SPATIAL_MATERIAL.collar.opacity.light}
              depthWrite={false}
            />
          ) : (
            <SpatialLitMaterial color={colors.outline} />
          )}
        </mesh>
      )}
      {/* The focus or selection ring in --cz-ring, a flat band on the ground the block stands on. */}
      {geometry.ring && (
        <mesh geometry={geometry.ring} position={[0, 0, SPATIAL_PLANE_GAP]} renderOrder={order}>
          <SpatialUnlitMaterial color={colors.ring} depthWrite={false} />
        </mesh>
      )}
      <group ref={movingRef}>
        {raised &&
          (glass ? (
            <mesh geometry={geometry.body} material={glassMaterial} receiveShadow />
          ) : (
            <>
              <mesh ref={wallRef} geometry={geometry.wall} material={wallMaterial} scale={[1, 1, Math.max(MIN_WALL, frontM - capM)]} castShadow receiveShadow />
              <mesh ref={capRef} geometry={geometry.cap} material={wallMaterial} position={[0, 0, frontM - capM]} castShadow receiveShadow />
            </>
          ))}
        <group ref={contentRef} position={[0, 0, faceZ]}>
          {texture && (
            <mesh geometry={geometry.plane} renderOrder={order + 2}>
              <SpatialUnlitMaterial ref={faceMaterial} map={texture} depthWrite={!glass} />
            </mesh>
          )}
          <SpatialInkContext.Provider value={look.fg}>
            <SpatialSurfaceFrameContext.Provider value={frame}>
              <SpatialOrderContext.Provider value={order + 2}>
                <group position={[0, 0, SPATIAL_PLANE_GAP]}>{children}</group>
              </SpatialOrderContext.Provider>
            </SpatialSurfaceFrameContext.Provider>
          </SpatialInkContext.Provider>
        </group>
      </group>
      {/* Generous invisible hit volume for mouse, touch and controller rays. */}
      {handlers && (
        <mesh position={[0, 0, hitM / 2]} {...handlers}>
          <boxGeometry args={[width + 2 * hitPadM, height + 2 * hitPadM, hitM]} />
          <SpatialUnlitMaterial opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

type Faded = { opacity: number; depthWrite: boolean };
const fullStrength = new WeakMap<THREE.Material, Faded>();

/**
 * Fades everything under `root` to `factor` of its own opacity (1 restores it). While faded nothing under it
 * writes depth, so a see-through label does not hide the scene behind it.
 */
export function setSpatialOpacity(root: THREE.Object3D, factor: number) {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      const full = fullStrength.get(material) ?? { opacity: material.opacity, depthWrite: material.depthWrite };
      fullStrength.set(material, full);
      const opacity = full.opacity * factor;
      if (material.opacity === opacity) continue;
      material.opacity = opacity;
      material.transparent = opacity < 1;
      material.depthWrite = factor === 1 && full.depthWrite;
    }
  });
}

export { SpatialSurface };
