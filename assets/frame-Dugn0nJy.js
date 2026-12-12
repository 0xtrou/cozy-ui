var e=`// The frames of a face: what tells a piece of a surface where it stands, in design px from the face's top-left
// corner (y down). A frame is given by a surface (useSpatialFrame) and by a scroller's window; these two make
// another frame of one, for the pieces of one box of a face. Dependency-free: pnpm test.
export type SpatialBox = { x: number; y: number; width: number; height: number };

export type SpatialSurfaceFrame = {
  /** Face size in design px, at the scale in effect. */
  width: number;
  height: number;
  /** Metres per design px. */
  px: number;
  /** Local position of the centre of a design-px box measured from the top-left corner of the face (y down). */
  place: (box: SpatialBox, lift?: number) => [number, number, number];
};

/**
 * The same face seen from \`origin\`, a point \`frame.place\` returned: boxes keep their coordinates and land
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

/**
 * The face seen from the top-left corner of \`box\`, one of its boxes: what is given from that corner (a row laid
 * out for the box, its pieces at x: 0, y: 0) lands on the face where the box stands. The frame a nested surface
 * gives its children is this one, for the surface's own box.
 */
export function innerFrame(frame: SpatialSurfaceFrame, box: SpatialBox): SpatialSurfaceFrame {
  return {
    width: box.width,
    height: box.height,
    px: frame.px,
    place: (inner, lift = 0) => frame.place({ x: box.x + inner.x, y: box.y + inner.y, width: inner.width, height: inner.height }, lift),
  };
}

/**
 * A face \`width\` x \`height\` design px with no surface of its own, centred on the origin of the group that gives
 * it: what a group carries at its centre — a viewer's stage and the art that pops in over it — is placed by it,
 * with boxes given from the face's top-left corner. A part that places itself by the frame it stands in (an icon,
 * by default at the centre of the face) lands at the group's centre here, not a face away.
 */
export function centredFrame(width: number, height: number, px: number): SpatialSurfaceFrame {
  return {
    width,
    height,
    px,
    place: (box, lift = 0) => [(box.x + box.width / 2 - width / 2) * px, (height / 2 - box.y - box.height / 2) * px, px * lift],
  };
}
`;export{e as default};