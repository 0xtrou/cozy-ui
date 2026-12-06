// Pure helpers: easing, cursor path, text folding.
import { Easing, interpolate } from "remotion";

export type Way = { f: number; x: number; y: number; click?: boolean };

/** Cursor position at frame f along waypoints (eased between points). */
export function cursorAt(ways: Way[], f: number) {
  if (f <= ways[0].f) return ways[0];
  for (let i = 0; i < ways.length - 1; i++) {
    const a = ways[i], b = ways[i + 1];
    if (f <= b.f) {
      const t = interpolate(f, [a.f, b.f], [0, 1], { easing: Easing.bezier(0.45, 0, 0.2, 1) });
      return { f, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
  }
  return ways[ways.length - 1];
}
/** Frames since the most recent click at or before f (Infinity if none). */
export function sinceClick(ways: Way[], f: number) {
  let best = Infinity;
  for (const w of ways) if (w.click && w.f <= f) best = Math.min(best, f - w.f);
  return best;
}
export const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[đĐ]/g, "d").toLowerCase();
