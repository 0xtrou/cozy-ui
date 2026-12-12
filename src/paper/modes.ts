// STEP 0 STUB: stream A replaces this file (pure functions). Signatures are final.
import type { FeatureEnv, PaperFeatures, PaperMotion } from "./types";
const todo = (): never => { throw new Error("not ported"); };
export const detectFeatures = (_env?: FeatureEnv): PaperFeatures => todo();
export const resolveMotionMode = (_o: { canDraw: boolean; reduced: boolean; kitScale: number; attr?: string | null; cssVar?: string | null; pageDefault?: PaperMotion | boolean }): PaperMotion => todo();
export const resolvePencilShown = (_o: { attr?: string | null; cssVar?: string | null; pageDefault?: boolean }): boolean => todo();
export const kitMotionScale = (_raw: string): number => todo();
export const durationFor = (_area: number, _mode: "enter" | "redraw"): number => todo();
