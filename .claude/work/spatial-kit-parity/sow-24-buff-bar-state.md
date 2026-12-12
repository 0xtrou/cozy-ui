# SOW 24: buff bar: state and its test

_Plan: ./plan.md · Stream B (./stream-B.md) · Depends on: SOW 22, 23 · Parallel-safe: no (stream order)_
_Status: todo · FINAL: its code was written and run by the architect (observed outputs below)_

## Goal
`.cz-buffs*` (components.css 1910-1978, glass.css 325-332) and `buff-bar.tsx` read once into a dependency-free module: the rule's lengths (rem resolved at 16px), `compactTime`, the sort, expiry bookkeeping, the spoken label, the tag's rows, the layout; and a test that holds them to the stylesheet and to the 2D source.

## Files
create `src/spatial/buff-bar-state.ts`, `tests/spatial-buff-bar.test.mjs`.

## Steps
`src/spatial/buff-bar-state.ts`
```ts
// The arithmetic of the kit's buff bar (.cz-buffs and its parts in components.css, glass.css, drawn in 2D by
// src/components/ui/buff-bar.tsx): the lengths its rule writes (the rem ones resolved against the 16px root), what a
// buff shows for the time it has left, the order the bar keeps them in, which buffs have ended, what a screen reader and
// a tooltip say, and where the chips stand. A copy of the 2D component's pure parts, held to its source by
// tests/spatial-buff-bar.test.mjs. Dependency-free: pnpm test.
import { formatDuration } from "./game-time";
import type { TipRow } from "./tooltip-state";

export type BuffKind = "buff" | "debuff";
export type BuffBarSize = "sm" | "md" | "lg";
/** The kit's root font size, in px: the rem the rule's text sizes are written in. */
export const REM = 16;

/** The words of .cz-buffs, as the rule writes them. Lengths in design px. */
export const BUFF_RULE = {
  /** --buff: 52px, 40px at sm, 64px at lg. */
  size: { sm: 40, md: 52, lg: 64 } as Record<BuffBarSize, number>,
  /** .cz-buffs: gap 8px; padding-bottom 8px (the room the time pill hangs in). */
  gap: 8,
  padBottom: 8,
  /** .cz-buffs__buff: box-shadow 0 3px 0 var(--cz-outline); hovered 0 5px 0 and up 2px; pressed 0 1px 0 and down 2px. */
  drop: 3,
  dropHover: 5,
  dropPress: 1,
  /** .cz-buffs__icon: 64% of the buff. .cz-buffs__letter: 0.36 of --buff, weight 800. */
  iconShare: 0.64,
  letterShare: 0.36,
  letterWeight: 800,
  /** .cz-buffs__time: bottom -9px, min-width 2.4em, padding 0 5px, border 2px, 0.68rem, weight 800, line-height 1.35. */
  time: { bottom: 9, minEm: 2.4, padX: 5, border: 2, rem: 0.68, weight: 800, lineHeight: 1.35 },
  /** .cz-buffs__stacks: right -6px, top -6px, min-width 1.6em, padding 0 4px, border 2px, 0.68rem, weight 800, line-height 1.35. */
  stacks: { right: 6, top: 6, minEm: 1.6, padX: 4, border: 2, rem: 0.68, weight: 800, lineHeight: 1.35 },
  /** .cz-buffs__mark: left -5px, top -5px, 16px round, border 2px, 0.8rem, weight 900. */
  mark: { left: 5, top: 5, size: 16, border: 2, rem: 0.8, weight: 900 },
  /** .cz-buffs__chip (the "+3"): 0.85rem, weight 800. */
  chipRem: 0.85,
  chipWeight: 800,
  /** A buff with under 10 s left blinks (data-urgent). */
  urgentMs: 10_000,
  /** The tooltip: TooltipProvider delayDuration 150; .cz-buffs__tip max-width 280px; .cz-buffs__tipbody 0.85rem on a 1.35 line, rows 3px apart. */
  tip: { delay: 150, maxWidth: 280, rem: 0.85, lineHeight: 1.35, rowGap: 3, headGap: 6, metaRem: 0.8, metaDim: 0.85, debuffRem: 0.72, debuffWeight: 800, headWeight: 700 },
  /** The ring: stroke #1 of the track in --cz-text at 14%, its arc in --tone. */
  trackWords: "color-mix(in srgb, var(--cz-text) 14%, transparent)",
  /** .cz-buffs__buff[data-kind="debuff"]: a face of 18% danger over --cz-surface-top. */
  debuffFace: "color-mix(in srgb, var(--cz-danger) 18%, var(--cz-surface-top))",
} as const;

/** The animation of an urgent buff, as its rule writes it. */
export const BUFF_ANIMATION = { blink: "cz-buff-blink 1s ease-in-out infinite" } as const;

/** What the ring's arc is drawn with, by kind: --tone is --cz-success, and --cz-danger on a debuff. */
export const BUFF_TONE: Record<BuffKind, "success" | "danger"> = { buff: "success", debuff: "danger" };
/** The ring's own numbers: viewBox 40, r 17, stroke 4.5; a permanent buff's arc is dashed "3 4.5". */
export const BUFF_RING = { view: 40, radius: 17, stroke: 4.5, permanentDash: [3, 4.5] as [number, number] } as const;

/** One active effect, as the 2D component takes it (its text and node fields are plain strings here). */
export type BuffInput = { id: string; name: string; label?: string; kind?: BuffKind; stacks?: number; endsAt?: number; duration?: number; source?: string; description?: string };

/** Every built-in string, as the 2D component writes them. `{time}` and `{count}` are replaced. */
export type BuffBarLabels = { bar: string; timeLeft: string; permanent: string; debuff: string; source: string; more: string };
export const BUFF_LABELS: BuffBarLabels = { bar: "Active effects", timeLeft: "{time} left", permanent: "Permanent", debuff: "Debuff", source: "From", more: "{count} more effects" };
export const fillBuff = (text: string, vars: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** The plain name of a buff: its label, else its name, else its id. */
export const plainName = (b: BuffInput) => b.label ?? (typeof b.name === "string" ? b.name : b.id);

/** Short label for the icon: "0:45", "4:32", "2h", "3d". */
export function compactTime(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  if (s >= 86400) return `${Math.floor(s / 86400)}d`;
  if (s >= 3600) return `${Math.floor(s / 3600)}h`;
  return formatDuration(ms, "clock");
}

/** "time": debuffs first, then the soonest to end, permanent last. "none": the order given. */
export function sortBuffs<B extends BuffInput>(alive: B[], sort: "time" | "none"): B[] {
  if (sort === "none") return alive;
  const end = (b: B) => b.endsAt ?? Infinity;
  return alive
    .map((b, i) => ({ b, i }))
    .sort((x, y) => {
      const dx = x.b.kind === "debuff" ? 0 : 1;
      const dy = y.b.kind === "debuff" ? 0 : 1;
      if (dx !== dy) return dx - dy;
      const ex = end(x.b);
      const ey = end(y.b);
      return ex === ey ? x.i - y.i : ex < ey ? -1 : 1;
    })
    .map((o) => o.b);
}

/** A buff's key for the bookkeeping of its total and of its expiry: the id and the end time. */
export const buffKey = (b: BuffInput) => `${b.id}:${b.endsAt}`;

/** The buffs that have not ended at `now`. */
export const aliveBuffs = <B extends BuffInput>(buffs: B[], now: number): B[] => buffs.filter((b) => b.endsAt == null || b.endsAt > now);

/** The buffs whose time has run out and that were not reported yet. */
export const endedBuffs = <B extends BuffInput>(buffs: B[], now: number, fired: ReadonlySet<string>): B[] => buffs.filter((b) => b.endsAt != null && b.endsAt <= now && !fired.has(buffKey(b)));

/** What a buff shows now: the time left, the ring's fraction, whether it blinks, whether it is permanent. */
export function buffNow(b: BuffInput, now: number, total: number) {
  const left = b.endsAt != null ? Math.max(0, b.endsAt - now) : null;
  const t = b.duration ?? total;
  return { left, fraction: left == null ? 1 : left / Math.max(1, t), urgent: left != null && left < BUFF_RULE.urgentMs, permanent: left == null };
}

/** What a screen reader hears of a buff: its name, its count, "Debuff", and the time it has left. */
export function buffSpoken(b: BuffInput, left: number | null, labels: BuffBarLabels): string {
  return `${plainName(b)}${b.stacks && b.stacks > 1 ? `, ×${b.stacks}` : ""}${b.kind === "debuff" ? `, ${labels.debuff}` : ""}, ${left != null ? fillBuff(labels.timeLeft, { time: formatDuration(left, "short") }) : labels.permanent}`;
}

const style = (rem: number, weight: number, lineHeight: number) => ({ size: rem * REM, weight, lineHeight });

/** The rows of a buff's tooltip: its head (name, count, "Debuff"), its description, where it comes from, the time left. */
export function buffTip(b: BuffInput, left: number | null, labels: BuffBarLabels, weightRegular: number): TipRow[] {
  const t = BUFF_RULE.tip;
  const body = style(t.rem, weightRegular, t.lineHeight);
  const meta = style(t.metaRem, weightRegular, t.lineHeight);
  const head: TipRow = { gap: t.headGap, parts: [{ text: b.name, style: style(t.rem, t.headWeight, t.lineHeight) }] };
  if (b.stacks != null && b.stacks > 1) head.parts.push({ text: `×${b.stacks}`, style: body });
  if (b.kind === "debuff") head.parts.push({ text: labels.debuff.toUpperCase(), style: style(t.debuffRem, t.debuffWeight, t.lineHeight), dim: t.metaDim });
  const rows: TipRow[] = [head];
  if (b.description != null) rows.push({ parts: [{ text: b.description, style: body }] });
  if (b.source != null) rows.push({ parts: [{ text: `${labels.source} ${b.source}`, style: meta, dim: t.metaDim }] });
  rows.push({ parts: [{ text: left != null ? fillBuff(labels.timeLeft, { time: formatDuration(left, "short") }) : labels.permanent, style: meta, dim: t.metaDim }] });
  return rows;
}

/** The rows of the overflow chip's tooltip: each hidden buff's name (with its count) and its time, "∞" for a permanent one. */
export function overflowTip(hidden: BuffInput[], now: number, weightRegular: number): TipRow[] {
  const t = BUFF_RULE.tip;
  const body = style(t.rem, weightRegular, t.lineHeight);
  return hidden.map((b) => ({
    gap: 12,
    parts: [
      { text: `${b.kind === "debuff" ? "− " : ""}${b.name}${b.stacks != null && b.stacks > 1 ? ` ×${b.stacks}` : ""}`, style: body },
      { text: b.endsAt != null ? formatDuration(b.endsAt - now, "short") : "∞", style: body, dim: t.metaDim },
    ],
  }));
}

/**
 * Where the chips stand, in design px from the bar's top-left corner: side by side with the gap, or stacked, each as
 * big as --buff. The bar is as tall as its row and the 8px of padding-bottom the time pills hang in.
 */
export function layoutBuffs(count: number, size: BuffBarSize, orientation: "horizontal" | "vertical"): { width: number; height: number; at: { x: number; y: number }[]; side: number } {
  const side = BUFF_RULE.size[size];
  const at = Array.from({ length: count }, (_, i) => (orientation === "horizontal" ? { x: i * (side + BUFF_RULE.gap), y: 0 } : { x: 0, y: i * (side + BUFF_RULE.gap) }));
  if (count === 0) return { width: 0, height: 0, at, side };
  return orientation === "horizontal"
    ? { width: count * side + (count - 1) * BUFF_RULE.gap, height: side + BUFF_RULE.padBottom, at, side }
    : { width: side, height: count * side + (count - 1) * BUFF_RULE.gap + BUFF_RULE.padBottom, at, side };
}

/** A pill hung on a chip (the time, the count), as wide as its text, its padding and borders, and at least its min-width in em. */
export function pillSize(text: { width: number; height: number }, spec: { minEm: number; padX: number; border: number; rem: number }): { width: number; height: number } {
  const min = spec.minEm * spec.rem * REM;
  return { width: Math.max(min, text.width + 2 * spec.padX + 2 * spec.border), height: text.height + 2 * spec.border };
}
```
`tests/spatial-buff-bar.test.mjs`
```js
// The kit's buff bar (buff-bar-state.ts) held against its rules (.cz-buffs* in components.css and glass.css) and the 2D
// component (src/components/ui/buff-bar.tsx), whose compactTime is run from its own source. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import {
  BUFF_ANIMATION, BUFF_LABELS, BUFF_RING, BUFF_RULE, BUFF_TONE, REM, aliveBuffs, buffNow, buffSpoken, buffTip, compactTime, endedBuffs, fillBuff, layoutBuffs, overflowTip, pillSize, sortBuffs,
} from "../src/spatial/buff-bar-state.ts";
import { layoutTip } from "../src/spatial/tooltip-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const bar = source("../src/components/ui/buff-bar.tsx");
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} is not ${b}`);

test("the lengths are the rule's, in plastic and under Liquid Glass", () => {
  plastic.declares(".cz-buffs", "--buff: 52px", "gap: 8px 8px", "padding-bottom: 8px");
  plastic.declares('.cz-buffs[data-size="sm"]', "--buff: 40px");
  plastic.declares('.cz-buffs[data-size="lg"]', "--buff: 64px");
  plastic.declares(".cz-buffs__buff", "width: var(--buff)", "height: var(--buff)", "border: var(--cz-border-thin) solid var(--cz-outline)", "border-radius: 50%", "background: var(--cz-surface-top)", "box-shadow: 0 3px 0 var(--cz-outline)");
  plastic.declares("button.cz-buffs__buff:hover", "translate: 0 -2px", "box-shadow: 0 5px 0 var(--cz-outline)");
  plastic.declares("button.cz-buffs__buff:active", "translate: 0 2px", "box-shadow: 0 1px 0 var(--cz-outline)");
  plastic.declares('.cz-buffs__buff[data-kind="debuff"]', "--tone: var(--cz-danger)", `background: ${BUFF_RULE.debuffFace}`);
  plastic.declares(".cz-buffs__track", `stroke: ${BUFF_RULE.trackWords}`);
  plastic.declares(".cz-buffs__icon", "width: 64%", "height: 64%");
  plastic.declares(".cz-buffs__letter", "font-weight: 800", "font-size: calc(var(--buff) * 0.36)");
  plastic.declares(".cz-buffs__time", "left: 50%", "bottom: -9px", "min-width: 2.4em", "padding: 0 5px", "border: 2px solid var(--cz-outline)", "border-radius: 99px", "background: var(--cz-surface)", "font-size: 0.68rem", "font-weight: 800", "line-height: 1.35");
  plastic.declares(".cz-buffs__stacks", "right: -6px", "top: -6px", "min-width: 1.6em", "padding: 0 4px", "border: 2px solid var(--cz-outline)", "background: var(--cz-reward)", "color: var(--cz-reward-text)", "font-size: 0.68rem", "font-weight: 800", "line-height: 1.35");
  plastic.declares(".cz-buffs__mark", "left: -5px", "top: -5px", "width: 16px", "height: 16px", "border: 2px solid var(--cz-outline)", "background: var(--cz-danger)", "font-size: 0.8rem", "font-weight: 900");
  plastic.declares(".cz-buffs__chip", "background: var(--cz-surface-sunken)", "font-weight: 800", "font-size: 0.85rem");
  plastic.declares(".cz-buffs__tip", "max-width: min(280px, calc(100vw - 24px))");
  plastic.declares(".cz-buffs__tipbody", "font-size: 0.85rem", "line-height: 1.35", "gap: 3px");
  plastic.declares(".cz-buffs__tiphead", "gap: 6px");
  plastic.declares(".cz-buffs__tiphead em", "font-size: 0.72rem", "font-weight: 800");
  plastic.declares(".cz-buffs__tipmeta", "opacity: 0.85", "font-size: 0.8rem");
  glass.declares(".cz-buffs__buff", "border-color: color-mix(in srgb, var(--tone, var(--cz-outline)) 45%, transparent)", "box-shadow: var(--cz-glass-rim), var(--cz-glass-float)");
  const r = BUFF_RULE;
  assert.deepEqual([r.size.sm, r.size.md, r.size.lg, r.gap, r.padBottom, r.drop, r.dropHover, r.dropPress, r.iconShare, r.letterShare, r.letterWeight], [40, 52, 64, 8, 8, 3, 5, 1, 0.64, 0.36, 800]);
  assert.deepEqual(r.time, { bottom: 9, minEm: 2.4, padX: 5, border: 2, rem: 0.68, weight: 800, lineHeight: 1.35 });
  assert.deepEqual(r.stacks, { right: 6, top: 6, minEm: 1.6, padX: 4, border: 2, rem: 0.68, weight: 800, lineHeight: 1.35 });
  assert.deepEqual(r.mark, { left: 5, top: 5, size: 16, border: 2, rem: 0.8, weight: 900 });
  assert.deepEqual(r.tip, { delay: 150, maxWidth: 280, rem: 0.85, lineHeight: 1.35, rowGap: 3, headGap: 6, metaRem: 0.8, metaDim: 0.85, debuffRem: 0.72, debuffWeight: 800, headWeight: 700 });
  assert.equal(tokens.font.weightHeavy, 800);
  assert.equal(REM, 16);
  assert.ok(bar.includes("delayDuration={150}") && bar.includes("endsAt - now < 10000") === false && bar.includes("left < 10000"), "150ms and 10 s, as the 2D component writes them");
  assert.deepEqual([BUFF_RING.view, BUFF_RING.radius, BUFF_RING.stroke, BUFF_RING.permanentDash], [40, 17, 4.5, [3, 4.5]]);
  assert.deepEqual(BUFF_TONE, { buff: "success", debuff: "danger" });
});

test("the blink is the rule's own shorthand and the kit plays it", () => {
  plastic.declares('.cz-buffs__buff[data-urgent]', `animation: ${BUFF_ANIMATION.blink}`);
  const blink = kitPlays(BUFF_ANIMATION.blink);
  assert.deepEqual(blink.keys.map((k) => k.opacity), [1, 0.45, 1]);
});

// The 2D component's compactTime, run from its own source on game-core's formatDuration.
const slice = (text, name) => {
  const at = text.indexOf(`function ${name}(`);
  return text.slice(text.lastIndexOf("export ", at) === at - 7 ? at - 7 : at, text.indexOf("\n}\n", at) + 2).replace(/^export /, "");
};
const twoDee = new Function(`${stripTypeScriptTypes(slice(source("../src/components/ui/game-core.tsx"), "formatDuration"))}\n${stripTypeScriptTypes(slice(bar, "compactTime"))}\nreturn compactTime;`)();

test("the time on a chip is the 2D component's compactTime", () => {
  assert.equal(twoDee(272_000), "4:32");
  for (const ms of [-1, 0, 999, 45_000, 272_000, 3_599_000, 3_600_000, 7_300_000, 86_399_000, 86_400_000, 200_000_000]) assert.equal(compactTime(ms), twoDee(ms), `${ms}`);
  assert.deepEqual([compactTime(7_300_000), compactTime(172_800_000)], ["2h", "2d"]);
});

const B = (id, extra = {}) => ({ id, name: id, ...extra });

test("the bar keeps debuffs first, then the soonest to end, permanent last, and ties in the order given", () => {
  const buffs = [B("perm"), B("late", { endsAt: 900 }), B("bad", { kind: "debuff", endsAt: 800 }), B("soon", { endsAt: 100 }), B("soon2", { endsAt: 100 })];
  assert.deepEqual(sortBuffs(buffs, "time").map((b) => b.id), ["bad", "soon", "soon2", "late", "perm"]);
  assert.deepEqual(sortBuffs(buffs, "none").map((b) => b.id), buffs.map((b) => b.id));
});

test("a buff has ended when its time has come, and is reported once", () => {
  const buffs = [B("a", { endsAt: 100 }), B("b", { endsAt: 300 }), B("c")];
  assert.deepEqual(aliveBuffs(buffs, 100).map((b) => b.id), ["b", "c"], "ending at now is over");
  assert.deepEqual(endedBuffs(buffs, 200, new Set()).map((b) => b.id), ["a"]);
  assert.deepEqual(endedBuffs(buffs, 200, new Set(["a:100"])), [], "once per buff and end time");
  const n = buffNow(B("x", { endsAt: 1000, duration: 4000 }), 0, 99);
  assert.deepEqual([n.left, n.fraction, n.urgent, n.permanent], [1000, 0.25, true, false]);
  assert.deepEqual([buffNow(B("p"), 0, 5).fraction, buffNow(B("p"), 0, 5).permanent, buffNow(B("q", { endsAt: 20_000 }), 0, 20_000).urgent], [1, true, false]);
});

test("what a screen reader and a tooltip say of a buff", () => {
  const L = BUFF_LABELS;
  assert.equal(buffSpoken(B("t", { name: "Jade tonic", stacks: 2, kind: "debuff" }), 272_000, L), "Jade tonic, ×2, Debuff, 4m 32s left");
  assert.equal(buffSpoken(B("t", { name: "Lantern" }), null, L), "Lantern, Permanent");
  assert.equal(fillBuff(L.more, { count: 3 }), "3 more effects");
  for (const [key, text] of Object.entries(L)) assert.ok(bar.includes(`${key}: "${text}"`) || bar.includes(`${key}: "${text}",`), `the 2D default of ${key}`);
  const rows = buffTip(B("t", { name: "Jade tonic", stacks: 2, kind: "debuff", description: "Slows the rice.", source: "Teapot" }), 272_000, L, 400);
  assert.deepEqual(rows.map((r) => r.parts.map((p) => p.text)), [["Jade tonic", "×2", "DEBUFF"], ["Slows the rice."], ["From Teapot"], ["4m 32s left"]]);
  assert.equal(rows[0].parts[2].dim, 0.85);
  assert.equal(rows[0].parts[0].style.weight, 700);
  assert.equal(rows[3].parts[0].style.size, 0.8 * 16);
  assert.deepEqual(buffTip(B("t", { name: "Lantern" }), null, L, 400).map((r) => r.parts[0].text), ["Lantern", "Permanent"]);
  assert.deepEqual(overflowTip([B("a", { name: "A", stacks: 3, endsAt: 61_000 }), B("b", { name: "B", kind: "debuff" })], 0, 400).map((r) => r.parts.map((p) => p.text)), [["A ×3", "1m 1s"], ["− B", "∞"]]);
  // The rows lay out with the layer's numbers.
  const measure = (text, s) => ({ width: text.length * s.size * 0.5, height: s.size * s.lineHeight });
  const tip = layoutTip(rows, measure, 250, BUFF_RULE.tip.rowGap);
  assert.equal(tip.placed.length, 6);
  assert.equal(tip.placed[0].x, 0);
});

test("the chips stand side by side or stacked, as tall as --buff with the padding the time pills hang in", () => {
  assert.deepEqual(layoutBuffs(3, "md", "horizontal"), { width: 3 * 52 + 16, height: 60, at: [{ x: 0, y: 0 }, { x: 60, y: 0 }, { x: 120, y: 0 }], side: 52 });
  assert.deepEqual(layoutBuffs(2, "sm", "vertical"), { width: 40, height: 40 + 8 + 40 + 8, at: [{ x: 0, y: 0 }, { x: 0, y: 48 }], side: 40 });
  assert.deepEqual(layoutBuffs(0, "md", "horizontal"), { width: 0, height: 0, at: [], side: 52 });
  const pill = pillSize({ width: 8, height: 14.688 }, BUFF_RULE.time);
  near(pill.width, 2.4 * 0.68 * 16, "a short time takes the min-width of 2.4em");
  near(pill.height, 14.688 + 4, "text and border");
  near(pillSize({ width: 40, height: 14 }, BUFF_RULE.time).width, 40 + 10 + 4, "a long one its text, padding and border");
});

test("negative: buffs that are not sorted by time would not put the debuff first", () => {
  const buffs = [B("a", { endsAt: 1 }), B("d", { kind: "debuff", endsAt: 9 })];
  assert.notDeepEqual(sortBuffs(buffs, "none").map((b) => b.id), sortBuffs(buffs, "time").map((b) => b.id));
});
```

Known traps: `compactTime` is run from the 2D component's own source (the test slices `function compactTime(` and game-core's `formatDuration`); the pill min-width is in em of its own 0.68rem font.

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-buff-bar.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 8`, `# pass 8`, `# fail 0` (observed). `npx tsc -b` prints nothing.
- [ ] Negative: change `drop: 3,` to `drop: 4,` in `BUFF_RULE` (specified, not run): `not ok 1`.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
