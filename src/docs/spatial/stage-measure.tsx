// Docs only. What a board draws, read from the scene, for a demo whose board is measured only where it stands: a
// gallery that lays its own rows out, a character sheet as tall as its words. Every few frames the meshes under a
// group are measured, in the space of the group that carries them at their own size, and told in design px: not
// the volumes controls are pressed by (userData.spatialHit), nor the shadows round the pieces
// (userData.spatialShadow), nor a floating board of its own (a viewer), which the layer places itself.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { SPATIAL_METERS_PER_PX } from "../../spatial/units";
import { fitStage, STAGE_WALL } from "./stage-fit";

/** One set of scratch objects per measure: a walk allocates nothing. */
const WALK = { own: new THREE.Box3(), inverse: new THREE.Matrix4(), to: new THREE.Matrix4() };
const SIZE = new THREE.Vector3();

/** The box of what `object` draws, in the space of `space`, in metres; empty where it draws nothing yet. */
export function drawnBox(object: THREE.Object3D, space: THREE.Object3D, into: THREE.Box3): THREE.Box3 {
  object.updateWorldMatrix(true, true);
  space.updateWorldMatrix(true, false);
  WALK.inverse.copy(space.matrixWorld).invert();
  into.makeEmpty();
  const walk = (node: THREE.Object3D) => {
    if (node !== object && node.userData.spatialLayer) return;
    const mesh = node as THREE.Mesh;
    if (mesh.isMesh && !mesh.userData.spatialHit && !mesh.userData.spatialShadow && mesh.geometry) {
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      if (mesh.geometry.boundingBox) into.union(WALK.own.copy(mesh.geometry.boundingBox).applyMatrix4(WALK.to.multiplyMatrices(WALK.inverse, mesh.matrixWorld)));
    }
    for (const child of node.children) walk(child);
  };
  walk(object);
  return into;
}

/** A size in design px: how wide, how tall. */
export type DesignSize = [width: number, height: number];

/**
 * What each of the `groups` draws, in design px in the space of `space` (the group that carries them at their
 * own size), read every `every` frames: null for one not mounted or drawing nothing yet. Half a design px is a
 * change; less is the tremble of a tween, and sets no state.
 */
export function useDrawnSizes(groups: readonly React.RefObject<THREE.Group | null>[], space: React.RefObject<THREE.Group | null>, every = 8): (DesignSize | null)[] {
  const [sizes, setSizes] = React.useState<(DesignSize | null)[]>(() => groups.map(() => null));
  const box = React.useMemo(() => new THREE.Box3(), []);
  const frame = React.useRef(0);
  useFrame(() => {
    if (frame.current++ % every !== 0 || !space.current) return;
    const held = space.current;
    let changed = false;
    const next = groups.map((group, i) => {
      if (!group.current || drawnBox(group.current, held, box).isEmpty()) {
        if (sizes[i] !== null) changed = true;
        return null;
      }
      box.getSize(SIZE);
      const width = SIZE.x / SPATIAL_METERS_PER_PX;
      const height = SIZE.y / SPATIAL_METERS_PER_PX;
      const was = sizes[i];
      if (!was || Math.abs(was[0] - width) > 0.5 || Math.abs(was[1] - height) > 0.5) changed = true;
      return [width, height] as DesignSize;
    });
    if (changed) setSizes(next);
  });
  return sizes;
}

/**
 * Where the centre of a measured board stands by default, and its camera with it. The rule lifts a tall board
 * above the console's wall so its foot clears the desk (stage-fit.ts) — a board that fills the stage, at the
 * rule's farthest distance, to 0.615 m, and less nearer or smaller. A centre at 0.65 m is above every lift the
 * rule makes for a camera standing where the rule stands, so the camera, set outside the scene where the board's
 * size is not known yet, and the board, fitted inside for what it draws, stand on the same centre.
 */
export const MEASURED_STAND: [number, number, number] = [STAGE_WALL[0], 0.65, STAGE_WALL[2]];

export type MeasuredBoardProps = {
  /** How far the camera stands from the board, in metres: the distance its demo's camera was set at. */
  distance: number;
  /** The space between two boards of the row, in design px. */
  gap?: number;
  /** Where the centre of the fitted board stands, in metres: MEASURED_STAND, which the demo's camera was set for. */
  centre?: readonly [number, number, number];
  children?: React.ReactNode;
};

/**
 * One board, or a row of boards, fitted by the stage rule (stage-fit.ts) for what they draw: each takes the
 * rule's place and scale at the distance the camera already stands, a row's boards on one foot line. Nothing is
 * shown until every board is measured: a board is never seen standing anywhere else. `children` are the boards,
 * at their own position of zero; what they draw is measured from their first frame on.
 */
export function MeasuredBoard({ distance, gap = 0, centre = MEASURED_STAND, children }: MeasuredBoardProps) {
  const stand = React.useRef<THREE.Group>(null);
  const items = React.Children.toArray(children);
  const refs = React.useMemo(() => Array.from({ length: items.length }, () => React.createRef<THREE.Group>()), [items.length]);
  const sizes = useDrawnSizes(refs, stand);
  const measured = sizes.length === items.length && sizes.every((size): size is DesignSize => size !== null);
  let row: DesignSize | null = null;
  if (measured) {
    let width = gap * (items.length - 1);
    let height = 0;
    for (const [wide, tall] of sizes as DesignSize[]) {
      width += wide;
      height = Math.max(height, tall);
    }
    row = [width, height];
  }
  const stage = row ? fitStage(row[0], row[1], { centre, distance }) : null;
  let left = row ? -row[0] / 2 : 0;
  return (
    <group ref={stand} position={stage?.position ?? centre} scale={stage?.scale ?? 1} visible={stage !== null}>
      {items.map((child, i) => {
        const [wide, tall] = sizes[i] ?? [0, 0];
        const x = left + wide / 2;
        left += wide + gap;
        const y = row ? (row[1] - tall) / 2 : 0;
        return (
          <group key={i} ref={refs[i]} position={[x * SPATIAL_METERS_PER_PX, y * SPATIAL_METERS_PER_PX, 0]}>
            {child}
          </group>
        );
      })}
    </group>
  );
}
