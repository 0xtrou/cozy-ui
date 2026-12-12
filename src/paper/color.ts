// STEP 0 STUB: stream A replaces this file with the port of the prototype (paper-pencil.js). Signatures are final.
import type { RGB, RGBA } from "./types";
const todo = (): never => { throw new Error("not ported"); };
export const clamp = (_v: number, _a = 0, _b = 1): number => todo();
export const rng = (_seed: number): (() => number) => todo();
export const gauss = (_R: () => number): number => todo();
export const toRGB = (_css: string): RGBA => todo();
export const mix = (_a: RGB, _b: RGB, _t: number): RGB => todo();
export const shade = (_c: RGB, _t: number): RGB => todo();
export const css = (_c: RGB | RGBA, _a?: number): string => todo();
export const jitterColor = (_c: RGB, _dh?: number, _ds?: number, _dl?: number): RGB => todo();
export const PAPER: RGB = [0, 0, 0];
