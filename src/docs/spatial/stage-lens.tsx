// Docs only. A Spatial preview is framed on a stage about 1.8:1 wide. On a phone the stage is portrait and a
// lens that keeps one vertical field of view then sees only the middle of the scene: the board or the outer
// buttons fall off the sides. This lens keeps the field of view it has *across* on the wide stage, so a
// portrait stage sees the whole width and simply more sky and floor.
import * as React from "react";
import type * as THREE from "three";
import { useThree } from "@react-three/fiber";

/** Width for height narrower than any desktop stage, so on a desktop the lens is left exactly as framed. */
const FRAMED_ASPECT = 1.7;

export function StageLens({ fov }: { fov: number }) {
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);

  React.useEffect(() => {
    if (!width || !height) return;
    const lens = camera as THREE.PerspectiveCamera;
    if (typeof lens.isPerspectiveCamera === "undefined" || !lens.isPerspectiveCamera) return;
    const aspect = width / height;
    if (aspect >= FRAMED_ASPECT) return;
    const across = Math.tan((fov * Math.PI) / 360) * FRAMED_ASPECT;
    lens.fov = (2 * Math.atan(across / aspect) * 180) / Math.PI;
    lens.updateProjectionMatrix();
  }, [camera, width, height, fov]);

  return null;
}
