// Palette choice as a tiny external store: only components that read it re-render,
// so changing it never touches the page content (important while it hydrates).
import { useSyncExternalStore } from "react";

const KEY = "cz-palette";
const listeners = new Set<() => void>();
let current: string | null = null;

function read() {
  if (current === null) {
    try { current = localStorage.getItem(KEY) || "auto"; } catch { current = "auto"; }
  }
  return current;
}
function apply(p: string) {
  const root = document.documentElement;
  if (p === "auto") root.removeAttribute("data-palette");
  else root.setAttribute("data-palette", p);
}
export function setPalette(p: string) {
  current = p;
  apply(p);
  try { localStorage.setItem(KEY, p); } catch { /* private mode */ }
  listeners.forEach((l) => l());
}
export function usePalette() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    read,
    () => "auto",
  );
}
/** Inline in <head>: applies the saved palette before the first paint. */
export const PALETTE_BOOT = `try{var p=localStorage.getItem("${KEY}");if(p&&p!=="auto")document.documentElement.setAttribute("data-palette",p)}catch(e){}`;

// Material: "plastic" (default) or "glass", same tiny-store pattern.
const MKEY = "cz-material";
const mListeners = new Set<() => void>();
let material: string | null = null;
function readMaterial() {
  if (material === null) {
    try { material = localStorage.getItem(MKEY) || "plastic"; } catch { material = "plastic"; }
  }
  return material;
}
export function setMaterial(m: string) {
  material = m;
  const root = document.documentElement;
  if (m === "glass") root.setAttribute("data-material", "glass");
  else root.removeAttribute("data-material");
  try { localStorage.setItem(MKEY, m); } catch { /* private mode */ }
  mListeners.forEach((l) => l());
}
export function useMaterial() {
  return useSyncExternalStore(
    (l) => (mListeners.add(l), () => mListeners.delete(l)),
    readMaterial,
    () => "plastic",
  );
}
