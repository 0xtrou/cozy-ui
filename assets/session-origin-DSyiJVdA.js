var e=`// Where the user stands when a WebXR session starts. In a session the user's feet are the XR origin (the
// \`local-floor\` reference space), which is the world origin unless something moves it. A scene modelled around
// the world origin therefore surrounds the user and is behind and under their eyes. The scene stays where it is
// (so every scene-space number and the AR tabletop keep their meaning) and the user is put back from the point
// they are meant to look at. Pure arithmetic: no three, no React.

export type SessionKind = "vr" | "ar";

/** Metres between the user and the point the scene is aimed at. The 2.4 m wide console fits a 90 degree view at 2 m; an AR scene is set down at 0.6 scale. */
export const SESSION_DISTANCE: Record<SessionKind, number> = { vr: 2, ar: 1.8 };

/**
 * The position of the user's feet: on the floor (y = 0), \`distance\` metres from \`aim\` on the +z side, so that
 * looking straight ahead (down -z, the way a session starts) they face \`aim\`. Only aim's x and z are read.
 * A distance that is not a finite number above 0 falls back to SESSION_DISTANCE[kind].
 */
export function sessionOriginPosition(
  aim: [number, number, number],
  kind: SessionKind,
  distance: number = SESSION_DISTANCE[kind],
): [number, number, number] {
  const metres = Number.isFinite(distance) && distance > 0 ? distance : SESSION_DISTANCE[kind];
  return [aim[0], 0, aim[2] + metres];
}
`;export{e as default};