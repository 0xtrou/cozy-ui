// Pure helpers for the home page's motion (dependency-free: a test imports it).
export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
/** Maps t from [a, b] to 0..1 (clamped). */
export const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const easeOutBack = (t: number) => { const c = 1.70158; const x = t - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export type AnatomySkin = "plastic" | "glass" | "paper";
export type AnatomyState = { explode: number; press: number; skin: AnatomySkin; step: 0 | 1 | 2 | 3 };

/** The scroll story of the "Anatomy of a press" section, p = 0..1 through its track:
 *  0-.28 the button explodes into layers, .28-.42 it comes back together and presses, then the skins:
 *  Original (to .62), Liquid Glass (to .82), Paper silhouette. */
export function anatomy(p: number): AnatomyState {
  const q = clamp01(p);
  const explode = easeInOut(span(q, 0.04, 0.26)) * (1 - easeInOut(span(q, 0.3, 0.4)));
  const pressT = span(q, 0.36, 0.48);
  const press = pressT <= 0 || pressT >= 1 ? 0 : Math.sin(pressT * Math.PI);
  const skin: AnatomySkin = q < 0.62 ? "plastic" : q < 0.82 ? "glass" : "paper";
  const step = q < 0.04 ? 0 : q < 0.3 ? 1 : q < 0.5 ? 2 : 3;
  return { explode, press, skin, step };
}

/** Scroll progress of a track: 0 when its top reaches the viewport top, 1 when its bottom reaches the viewport bottom. */
export function trackProgress(top: number, height: number, viewport: number) {
  const travel = height - viewport;
  return travel <= 0 ? 0 : clamp01(-top / travel);
}
