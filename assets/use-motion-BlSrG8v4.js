var e=`// Frame-loop motion for Cozy Spatial: durations and easings come from the motion tokens.
import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { prefersReducedMotion, SPATIAL_REST, spatialPoseAt, type SpatialKeyframes, type SpatialPose } from "./material";
import { easeProgress } from "./motion";
import type { Bezier } from "./units";

/** Longest frame that still counts as time passing: a hitch or a waking tab must not finish a tween at once. */
const MAX_FRAME_MS = 100;

/**
 * A number that glides to its target on the frame loop with the kit's duration and easing. Retargeting
 * mid-flight starts from where the value is, so quick taps never jump. Honors prefers-reduced-motion.
 */
export function useSpatialTween(target: number, durationMs: number, ease: Bezier): React.RefObject<number> {
  const value = React.useRef(target);
  const from = React.useRef(target);
  const goal = React.useRef(target);
  const elapsed = React.useRef<number | null>(null);

  if (goal.current !== target) {
    from.current = value.current;
    goal.current = target;
    elapsed.current = null;
  }

  useFrame((_, delta) => {
    const end = goal.current;
    if (value.current === end) return;
    // The overshoot of ease-bounce passes 1 and comes back: only the clock ends the tween, never the progress.
    if (elapsed.current === null) elapsed.current = 0;
    elapsed.current = Math.min(durationMs, elapsed.current + Math.min(delta, MAX_FRAME_MS / 1000) * 1000);
    const progress = prefersReducedMotion() ? 1 : easeProgress(elapsed.current, durationMs, ease);
    value.current = from.current + (end - from.current) * progress;
    if (elapsed.current >= durationMs) {
      value.current = end;
      elapsed.current = null;
    }
  });

  return value;
}

/**
 * A piece playing a one-shot animation of the kit: cz-jelly when a checkbox is chosen, cz-squish as a switch
 * thumb lands, cz-stamp as a check mark appears. It runs from the first frame the piece is on stage and again
 * whenever \`take\` changes while \`when\` holds (a checkbox is not carried while it empties). Read the pose on the
 * frame loop. Honors prefers-reduced-motion: the piece then only rests.
 */
export function useSpatialPose(animation: SpatialKeyframes | null, take: unknown, when = true): React.RefObject<SpatialPose> {
  const pose = React.useRef<SpatialPose>(SPATIAL_REST);
  const elapsed = React.useRef<number | null>(animation && when ? 0 : null);
  const seen = React.useRef(take);
  const held = React.useRef(when);

  if (seen.current !== take || held.current !== when) {
    seen.current = take;
    held.current = when;
    elapsed.current = animation && when ? 0 : null;
  }

  useFrame((_, delta) => {
    if (!animation || elapsed.current === null) {
      pose.current = SPATIAL_REST;
      return;
    }
    elapsed.current = Math.min(animation.durationMs, elapsed.current + Math.min(delta, MAX_FRAME_MS / 1000) * 1000);
    pose.current = prefersReducedMotion() ? SPATIAL_REST : spatialPoseAt(animation, elapsed.current);
    if (elapsed.current >= animation.durationMs) elapsed.current = null;
  });

  return pose;
}
`;export{e as default};