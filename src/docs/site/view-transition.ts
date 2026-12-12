// A circular "reveal" for switches that restyle the whole page (material, later maybe more): the new look grows as a
// circle from a point while the old page stays underneath (View Transitions API, clip-path animated in script).
// Without document.startViewTransition, or under prefers-reduced-motion, `apply` just runs, instantly.
// The page styles for it live in src/styles/docs.css ([data-cz-reveal]::view-transition-*).
import { flushSync } from "react-dom";

type Origin = { x: number; y: number } | Element;
type VT = { ready: Promise<void>; finished: Promise<void> };

export const REVEAL_MS = 680;

function point(o: Origin) {
  if (!("getBoundingClientRect" in o)) return o;
  const r = o.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** Run `apply` (a synchronous state change, e.g. `() => setMaterial(id)`) behind a circular reveal from `origin`
 * (viewport px, or an element whose centre is used). Resolves when the reveal has finished (at once when instant). */
export async function revealSwitch(origin: Origin, apply: () => void): Promise<void> {
  const root = document.documentElement;
  const start = (document as Document & { startViewTransition?: (cb: () => void) => VT }).startViewTransition;
  if (typeof start !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply();
    return;
  }
  const { x, y } = point(origin);
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.setAttribute("data-cz-reveal", "");
  const t = start.call(document, () => flushSync(apply));
  t.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: REVEAL_MS, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
    );
  }).catch(() => {});
  try { await t.finished; } catch { /* skipped or interrupted: the change was still applied */ }
  root.removeAttribute("data-cz-reveal");
}
