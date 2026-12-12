// Docs only. One rule frames every board the demos show (a bag, a table, a sheet): the board fills the stage,
// across or from top to bottom as its shape binds, and stands on the console's wall. A board is shrunk only as
// far as the camera can stand back: a camera far away makes a board small on purpose, and its 12px text with it.
// StageLens (stage-lens.tsx) keeps the field of view a 1.7:1 stage has across on a narrower canvas, so a board
// inside this frame is inside it on a phone too.
import { SPATIAL_METERS_PER_PX } from "../../spatial/units";

/** The narrowest stage StageLens frames for: the aspect a board is held inside, so it fits every canvas. */
const FRAMED_ASPECT = 1.7;
/** The demo camera's field of view, from top to bottom, in degrees. */
export const STAGE_FOV = 38;
/** Half the view's height a metre in front of the camera. */
const HALF_VIEW = Math.tan((STAGE_FOV * Math.PI) / 360);
/** How much of the stage a board fills, at its longest: the rest is the room a tooltip or a pressed lift needs. */
const FILL = 0.94;
/** How far back the camera stands, in metres: close enough that the board keeps its depth, and never so close that a
 * dialog the camera carries (1.2 m in front of it, SPATIAL_LAYER_DISTANCE) stands behind the board. */
const NEAR = 1.3;
const FAR = 2.2;

/** Where the centre of the console's wall is (demo-stage.tsx CozyConsole): 2.15 m wide, from -0.21 m to 0.71 m up, its face at z = 0.01. */
export const STAGE_WALL = [0, 0.25, 0.03] as const;
/** The desk stands in front of the wall from here down (its top, -0.21 m up): what a board puts behind it is not seen. */
export const STAGE_DESK_TOP = -0.21;
/** How far the desk reaches behind a board's plane (its far edge is 0.35 m behind a board on the wall): the camera, above the desk, sees its top surface cover the wall up to a line of its own. */
const DESK_REACH = 0.35;

export type StageFit = {
  /** Design px to metres for the board: what a component's `scale` prop takes. Never more than 1. */
  scale: number;
  /** Where the centre of the board stands, in metres. */
  position: [number, number, number];
  camera: { position: [number, number, number]; fov: number };
  target: [number, number, number];
  orbit: { minDistance: number; maxDistance: number };
  /** How far the camera stands from the board, in metres. */
  distance: number;
  /** What one design px of the board is on the 910 x 514 stage, in its own px: how legible the board's smallest text is. */
  screenPx: number;
  /** Where a point of the board stands, in metres: `x` and `y` in design px from the board's centre (y up), at the board's scale. */
  at: (x: number, y?: number) => [number, number, number];
};

/** The width and height of the stage, in metres, at `distance`. */
const frame = (distance: number) => ({ height: 2 * HALF_VIEW * distance, width: 2 * HALF_VIEW * FRAMED_ASPECT * distance });

/**
 * How far a camera with the stage's field of view stands from a board `width` x `height` design px for it to fill
 * the stage as the rule fills it, with no near or far limit of its own. It is where the rule stands for a board
 * before it comes nearer or stops, and where a board the camera carries — a floating one, set in front of it at a
 * distance of its own — stands to be seen whole.
 */
export function stageDistance(width: number, height: number): number {
  const metres = { width: Math.max(1, width) * SPATIAL_METERS_PER_PX, height: Math.max(1, height) * SPATIAL_METERS_PER_PX };
  return Math.max(metres.height / (FILL * 2 * HALF_VIEW), metres.width / (FILL * 2 * HALF_VIEW * FRAMED_ASPECT));
}

/**
 * Frames a board `width` x `height` design px: the scale it is shown at, where its centre stands (`centre`, the
 * console's wall by default), and the camera, its target and how far it may orbit. `yaw` and `pitch` turn the
 * camera aside from straight on, in degrees. `distance` is how far the camera already stands, for a board that is
 * measured only where it stands (a stack of alerts): the camera is set outside the scene, where its size is not
 * known yet, and the board takes the rule's place and scale at that distance.
 */
export function fitStage(
  width: number,
  height: number,
  { centre = STAGE_WALL, yaw = 0, pitch = 0, distance: given }: { centre?: readonly [number, number, number]; yaw?: number; pitch?: number; distance?: number } = {},
): StageFit {
  const metres = { width: Math.max(1, width) * SPATIAL_METERS_PER_PX, height: Math.max(1, height) * SPATIAL_METERS_PER_PX };
  // How far back the camera stands for the board to fill the stage at its own size, then as far as it may.
  const own = stageDistance(width, height);
  const distance = given ?? Math.min(FAR, Math.max(NEAR, own));
  const room = frame(distance);
  const scale = Math.min(1, (FILL * room.height) / metres.height, (FILL * room.width) / metres.width);
  const turn = (yaw * Math.PI) / 180;
  const rise = (pitch * Math.PI) / 180;
  // The desk hides the wall below the line the camera sees its far edge at, a little above the desk's own top: the
  // camera stands at the board's centre, so the board stands where its foot is above that line. A board taller than
  // the wall so stands on the desk, as seen; a small one keeps the wall's centre, which is already clear of it.
  const tall = metres.height * scale;
  const y = Math.max(centre[1], (tall / 2) * (1 + DESK_REACH / distance) + STAGE_DESK_TOP);
  return {
    scale,
    position: [centre[0], y, centre[2]],
    camera: {
      position: [centre[0] + distance * Math.sin(turn) * Math.cos(rise), y + distance * Math.sin(rise), centre[2] + distance * Math.cos(turn) * Math.cos(rise)],
      fov: STAGE_FOV,
    },
    target: [centre[0], y, centre[2]],
    orbit: { minDistance: Math.max(0.5, distance * 0.5), maxDistance: distance * 3 },
    distance,
    // The stage is 910 px across 1.7:1, so 514 px stand for the view's height.
    screenPx: (514 / room.height) * SPATIAL_METERS_PER_PX * scale,
    at: (x, dy = 0) => [centre[0] + x * SPATIAL_METERS_PER_PX * scale, y + dy * SPATIAL_METERS_PER_PX * scale, centre[2]],
  };
}

export type StageUnderTrigger = StageFit & {
  /** Where the centre of the trigger stands, in metres: its left edge on the column's, at the column's head. */
  trigger: [number, number, number];
};

/**
 * Frames a board that opens under its own trigger (a menu, a select's list, a popover): the trigger, the offset the
 * layer keeps between them (LAYER_RULE.offset) and the board stand as one column, framed as a board is. The layer
 * opens the board where the column was framed — under the trigger, its left edge on the trigger's (`align="start"`)
 * — and, the column filling 94% of the stage, finds the room its collision padding asks. The trigger stands at
 * `trigger`, at the stage's scale (`scale`), with a width and height of its own.
 */
export function fitStageUnderTrigger(
  trigger: { width: number; height: number },
  board: { width: number; height: number },
  offset: number,
  given: Parameters<typeof fitStage>[2] = {},
): StageUnderTrigger {
  const across = Math.max(trigger.width, board.width);
  const tall = trigger.height + offset + board.height;
  const stage = fitStage(across, tall, given);
  return { ...stage, trigger: stage.at((trigger.width - across) / 2, (tall - trigger.height) / 2) };
}
