// Shared motion primitives for the marketing home, on the kit's --cz-motion-* tokens (CSS lives in src/styles/motion.css).
// Rules: native scroll always; content is never hidden until JS runs; everything is off under prefers-reduced-motion.
import { useEffect, useRef, useState, type RefObject } from "react";
import { anatomy, trackProgress } from "./motion-math";
import { canParallax, prefersReducedMotion } from "./motion-env";

export { canParallax, prefersReducedMotion };

/** True once the element has been in view (once). Starts true on the server and on first render so nothing is hidden
 * before hydration; reduced motion / no IntersectionObserver: stays true. */
export function useInView<T extends Element>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.9) return; // already on screen: no entrance to play
    setSeen(false);
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

/** Sets --px / --py (-1..1, pointer relative to the element) on the element. No-op without a fine pointer or under reduced motion. */
export function usePointerParallax<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !canParallax()) return;
    let raf = 0; let tx = 0; let ty = 0;
    const set = () => { raf = 0; el.style.setProperty("--px", tx.toFixed(3)); el.style.setProperty("--py", ty.toFixed(3)); };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      if (!raf) raf = requestAnimationFrame(set);
    };
    const leave = () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(set); };
    el.setAttribute("data-parallax", "");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); el.removeAttribute("data-parallax"); };
  }, []);
  return ref;
}

/** Drives the anatomy section: writes --explode / --press and data-skin / data-step on `el` while its tall track scrolls.
 * Only runs when `enabled` (wide screen, motion allowed); otherwise `el` stays in its static diagram state. */
export function useAnatomyScroll<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(min-width: 720px)");
    let raf = 0;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const s = anatomy(trackProgress(r.top, r.height, innerHeight));
      el.style.setProperty("--explode", s.explode.toFixed(3));
      el.style.setProperty("--press", s.press.toFixed(3));
      if (el.dataset.skin !== s.skin) el.dataset.skin = s.skin;
      if (el.dataset.step !== String(s.step)) el.dataset.step = String(s.step);
    };
    const tick = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const start = () => {
      if (prefersReducedMotion() || !mq.matches) { stop(); return; }
      el.setAttribute("data-live", "");
      addEventListener("scroll", tick, { passive: true });
      addEventListener("resize", tick);
      paint();
    };
    const stop = () => {
      removeEventListener("scroll", tick); removeEventListener("resize", tick);
      el.removeAttribute("data-live");
      for (const k of ["--explode", "--press"]) el.style.removeProperty(k);
      el.dataset.skin = "plastic"; el.dataset.step = "1";
    };
    start();
    mq.addEventListener("change", start);
    return () => { mq.removeEventListener("change", start); stop(); cancelAnimationFrame(raf); };
  }, []);
  return ref;
}
