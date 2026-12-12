// The kit's game clock text (formatDuration in src/components/ui/game-core.tsx): a duration in ms as a countdown
// reads it, "4:32", "1:05:09", "2d 4h". A copy of the 2D function, because the foundation cannot import a module
// that loads React: tests/spatial-game-time.test.mjs runs the 2D function's own source against this one.
// Dependency-free: pnpm test.

/** Formats a duration in ms for game timers: "0:45", "4:32", "1:05:09", "2d 4h". Negative values count as 0. */
export function formatDuration(ms: number, style: "clock" | "short" = "clock"): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (style === "short" || d > 0) {
    if (d > 0) return h ? `${d}d ${h}h` : `${d}d`;
    if (h > 0) return m ? `${h}h ${m}m` : `${h}h`;
    if (m > 0) return sec && m < 10 ? `${m}m ${sec}s` : `${m}m`;
    return `${sec}s`;
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}
