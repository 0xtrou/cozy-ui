var e=`import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { resolveSpatialShade, resolveSpatialThumbFeedback, SPATIAL_THUMB_DRAG_DROP, type CozySpatialMaterial, type SpatialSurfaceState } from "../material";
import { useSpatialSlider } from "../input";
import { SpatialDimContext } from "../materials";
import { paintSliderRange } from "../paint";
import { sliderFractionOf, sliderValueAt } from "../control-state";
import { useCozySpatialTheme } from "../theme";
import { SpatialSurface, type SpatialSurfacePointerEvent } from "../surface";
import { DISABLED, useSpatialValue } from "../state";
import { useSpatialTween } from "../use-motion";

export type SpatialSliderProps = {
  /** Stable id for SpatialA11yMirror focus sync; automatic when omitted. */
  id?: string;
  /** The accessible name of the slider: it shows no text of its own. */
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** Blocks the slider while something is pending (.cz-slider[data-pending]): its thumb breathes. */
  pending?: boolean;
  /** Marks the slider invalid: a --cz-danger track border and range (.cz-slider[data-error]). */
  error?: boolean;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width in scene units (meters). Default: the 384px (max-w-sm) the kit's own slider demo is given. */
  width?: number;
  sound?: boolean;
};

/** .cz-slider: 44px tall; .cz-slider__track: 16px inside a thick border; .cz-slider__thumb: 32px on a 4px drop, with a 4px lip. */
const SLIDER = { width: 384, height: 44, track: 16, thumb: 32, wall: 4, lip: 4, invalidAlpha: 0.25 } as const;

/**
 * 3D Cozy slider, the .cz-slider of the kit with real depth: a sunken track with the reward-coloured run up to
 * its thumb, a round jewel standing on its outline wall. Drag the thumb or the track with the pointer, a touch
 * or a controller ray; the keyboard drives it on its SpatialA11yMirror slider (arrows, Page Up and Down, Home
 * and End). Under Liquid Glass the track is a strip of tinted glass and the thumb a clear drop.
 */
function SpatialSlider({
  id,
  label,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  pending = false,
  error = false,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width,
  sound = true,
}: SpatialSliderProps) {
  const controlId = id ?? \`spatial-slider-\${React.useId()}\`;
  const { tokens, px, colors } = useCozySpatialTheme(material);
  const [current, set] = useSpatialValue(value, defaultValue ?? min, onValueChange);
  const slider = useSpatialSlider({ id: controlId, label, value: current, min, max, step, disabled, pending, sound, onChange: set });

  const trackWidth = width ?? px(SLIDER.width);
  const trackHeight = px(SLIDER.track);
  const thumb = px(SLIDER.thumb);
  const thick = tokens.border.thick;
  const innerWidth = Math.max(0, trackWidth - 2 * px(thick));
  const glass = colors.isGlass && !disabled;

  // The thumb centres on its value, measured inside the border, as the Radix thumb does.
  const fraction = sliderFractionOf(current, min, max);
  const thumbX = -trackWidth / 2 + px(thick) + fraction * innerWidth;
  // .cz-slider__thumb:active sinks 2px; the transition is --cz-motion-fast on ease-bounce.
  const drop = useSpatialTween(slider.drag.dragging ? -px(SPATIAL_THUMB_DRAG_DROP) : 0, tokens.motion.fast, tokens.motion.easeBounce);
  const dropRef = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (dropRef.current) dropRef.current.position.y = drop.current;
  });

  const rootRef = React.useRef<THREE.Group>(null);
  const hit = React.useMemo(() => new THREE.Vector3(), []);
  const [overThumb, setOverThumb] = React.useState(false);
  // Where the ray landed, as a share of the track inside its border; null when the slider is not placed yet.
  const fractionAt = React.useCallback(
    (event: SpatialSurfacePointerEvent) => {
      const root = rootRef.current;
      if (!root || !event.point) return null;
      hit.set(event.point.x, event.point.y, event.point.z);
      return (root.worldToLocal(hit).x + trackWidth / 2 - px(thick)) / innerWidth;
    },
    [hit, trackWidth, px, thick, innerWidth],
  );
  // Whether the ray is over the thumb itself (.cz-slider__thumb:hover), and not only over the track.
  const onThumb = React.useCallback(
    (event: SpatialSurfacePointerEvent) => {
      const root = rootRef.current;
      if (!root || !event.point) return false;
      hit.set(event.point.x, event.point.y, event.point.z);
      const local = root.worldToLocal(hit);
      return Math.abs(local.x - thumbX) <= thumb / 2 && Math.abs(local.y) <= thumb / 2;
    },
    [hit, thumbX, thumb],
  );

  const pointerHandlers = React.useMemo(
    () => ({
      onPointerOver: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        if (!disabled && !pending && typeof document !== "undefined") document.body.style.cursor = slider.drag.dragging ? "grabbing" : "grab";
        setOverThumb(onThumb(event));
      },
      onPointerOut: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        if (typeof document !== "undefined") document.body.style.cursor = "";
        setOverThumb(false);
      },
      onPointerDown: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        if (disabled || pending || event.pointerId === undefined) return;
        // Captured, the hit volume keeps following the pointer that took the thumb, wherever it goes.
        event.target?.setPointerCapture?.(event.pointerId);
        slider.dispatch({ type: "down", pointerId: event.pointerId });
        const at = fractionAt(event);
        if (at !== null) slider.put(sliderValueAt(at, min, max, step));
      },
      onPointerMove: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        if (slider.drag.dragging) {
          if (event.pointerId === slider.drag.pointerId) {
            const at = fractionAt(event);
            if (at !== null) slider.put(sliderValueAt(at, min, max, step));
          }
          return;
        }
        setOverThumb(onThumb(event));
      },
      onPointerUp: (event: SpatialSurfacePointerEvent) => {
        event.stopPropagation();
        if (event.pointerId !== undefined && event.pointerId === slider.drag.pointerId) event.target?.releasePointerCapture?.(event.pointerId);
        if (event.pointerId !== undefined) slider.dispatch({ type: "up", pointerId: event.pointerId });
      },
      onPointerCancel: () => slider.dispatch({ type: "cancel" }),
      onLostPointerCapture: () => slider.dispatch({ type: "cancel" }),
    }),
    [disabled, pending, slider, fractionAt, onThumb, min, max, step],
  );

  // .cz-slider__range: --cz-reward under the kit's shade, or --cz-danger alone while the slider is invalid.
  const shade = React.useMemo(() => (error ? null : resolveSpatialShade(colors, "range")), [error, colors]);
  const run = fraction * innerWidth;
  const paintRange = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintSliderRange(ctx, { x: 0, y: 0, w: (trackWidth / px(1)) * k, h: (trackHeight / px(1)) * k }, thick * k, tokens.radius.full * k, (run / px(1)) * k, error ? colors.danger : colors.reward, shade);
    },
    [trackWidth, trackHeight, px, thick, tokens.radius.full, run, error, colors.danger, colors.reward, shade],
  );

  const thumbState: SpatialSurfaceState = slider.drag.dragging ? "pressed" : overThumb ? "hover" : "rest";

  return (
    <SpatialDimContext.Provider value={disabled && !pending ? DISABLED.control : 1}>
      <group ref={rootRef} position={position} rotation={rotation} scale={scale} name={controlId} userData={{ spatialLabel: label }}>
        <SpatialSurface
          size={[trackWidth, trackHeight]}
          tone="sunken"
          material={material}
          relief={glass ? "flat" : "sunken"}
          finish="plain"
          radius={tokens.radius.full}
          band={0}
          animate={false}
          invalid={error}
          invalidAlpha={SLIDER.invalidAlpha}
          paint={paintRange}
          handlers={pointerHandlers}
          hitPadding={(SLIDER.height - SLIDER.track) / 2}
        />
        <group ref={dropRef} position={[thumbX, 0, 0]}>
          <SpatialSurface
            size={[thumb, thumb]}
            shape="circle"
            tone="surface"
            state={thumbState}
            material={material}
            relief="raised"
            depth={SLIDER.wall}
            band={0}
            wall={colors.outline}
            border={thick}
            radius={tokens.radius.full}
            finish="jewel"
            lip={SLIDER.lip}
            veil={glass ? "hover" : undefined}
            feedback={resolveSpatialThumbFeedback(thumbState)}
            instantPress={false}
            pulse={pending}
            animate={false}
            focus={slider.focused}
          />
        </group>
      </group>
    </SpatialDimContext.Provider>
  );
}

export { SpatialSlider };
`;export{e as default};