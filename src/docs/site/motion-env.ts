// Motion environment checks (dependency-free: a test imports it).
export function prefersReducedMotion(): boolean {
  try { return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
}
/** Fine pointer + hover + motion allowed: the only place pointer parallax runs. */
export function canParallax(): boolean {
  try { return !prefersReducedMotion() && !!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches; } catch { return false; }
}

