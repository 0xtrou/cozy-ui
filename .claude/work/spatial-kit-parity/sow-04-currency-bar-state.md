# SOW 04: the wallet bar's arithmetic, its cap painter and their test

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 03 (imports `economy-state.ts`) · Parallel-safe: yes with SOW 01 and 02; no with SOW 05 and 06, which need these exports_
_Status: todo · Assignee: implementer_

## Goal
Reads `.cz-currency-bar` and `.cz-currency` (components.css 1608-1685, glass.css 290-296) once into a dependency-free state module: every length the rule writes in em of `--cb-fs` resolved to design px, where each piece of a chip stands, how the bar lays its chips out, how an amount counts, which deltas show and what a screen reader hears; plus the painter of the thin cap bar; and a test that holds every number to the stylesheet itself. It is the first of the Game kit's twins, so it also sets the shape (rule words in `*-state.ts`, painters in `*-paint.ts`) the other 29 follow.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/spatial/currency-bar-state.ts` | below, verbatim |
| create | `src/spatial/currency-bar-paint.ts` | below, verbatim |
| create | `tests/spatial-currency-bar.test.mjs` | below, verbatim (SOW 06 appends two tests to it later) |

## API (exact)
```ts
export type CurrencyBarSize = "sm" | "md" | "lg";   export type CurrencyBarOrientation = "horizontal" | "vertical";
export const CURRENCY_FONT: Record<CurrencyBarSize, number>;          // --cb-fs: 14, 16, 20
export const CURRENCY_GAP_TOKEN: Record<CurrencyBarSize, "2" | "3" | "4">;
export const CURRENCY_RULE;  export const CURRENCY_ANIMATION;  export const CURRENCY_TIMING;  export const CURRENCY_LABELS: CurrencyBarLabels;
export function fillLabel(tpl: string, vars: Record<string, string>): string;
export function chipText(labels, currency: string, value: number, cap?: number): string;
export function announcement(labels, currency: string, net: number, value: number): string;
export function countAt(from: number, to: number, elapsed: number, duration?: number): number;
export function pushDelta(deltas: CurrencyDelta[], key: number, amount: number): CurrencyDelta[];
export function deltaText(amount: number, compact: boolean): string;
export function capFraction(shown: number, cap: number): number;
export function layoutChip(input: ChipInput): ChipLayout;            // design px from the chip's top-left corner
export function layoutCurrencyBar(chips: { width: number; height: number }[], orientation, gap: number): { width: number; height: number; at: ChipBox[] };
// currency-bar-paint.ts
export function paintCap(ctx: CanvasRenderingContext2D, k: number, size: { width: number; height: number }, border: number, fraction: number, colours: CapColours): void;
```

## Steps
Create the three files with exactly this content.

`src/spatial/currency-bar-state.ts`
```ts
// The arithmetic of the kit's wallet bar (.cz-currency-bar and .cz-currency in components.css, their Liquid Glass half
// in glass.css, drawn in 2D by src/components/ui/currency-bar.tsx on the money of economy-core.tsx): the lengths the
// rule writes in em of the bar's own font size (--cb-fs), resolved to design px; where each piece of a chip stands
// (the icon, the amount, the cap and its bar, the "+" button) and how big the chip is; how the bar lays its chips
// out; how the shown amount counts to the real one, which deltas float off a chip and when; and the words a screen
// reader hears. Dependency-free: pnpm test.
import { formatAmount } from "./economy-state";

export type CurrencyBarSize = "sm" | "md" | "lg";
export type CurrencyBarOrientation = "horizontal" | "vertical";

/** --cb-fs of .cz-currency-bar and of its [data-size]: the font size every em of the chip is measured in. */
export const CURRENCY_FONT: Record<CurrencyBarSize, number> = { sm: 14, md: 16, lg: 20 };
/** The gap between chips, a token of the rule: .cz-currency-bar gap var(--cz-space-3); sm space-2; lg space-4. */
export const CURRENCY_GAP_TOKEN: Record<CurrencyBarSize, "2" | "3" | "4"> = { sm: "2", md: "3", lg: "4" };

/** The words of the rules that decide how a chip is built, each as it is written, held to the stylesheet by the test. */
export const CURRENCY_RULE = {
  /** .cz-currency: min-height 2.75em; the small bar's chip 2.5em. */
  minHeightEm: { sm: 2.5, md: 2.75, lg: 2.75 },
  /** .cz-currency: gap 2px between the main part and the "+" button; margin-bottom 3px, where its 3px drop stands. */
  addGap: 2,
  drop: 3,
  /** .cz-currency: padding 0 0.4em 0 0 (only the right). */
  padRightEm: 0.4,
  /** .cz-currency__main: gap 0.45em; padding 0.25em 0.4em 0.25em 0.3em. */
  mainGapEm: 0.45,
  mainPadYEm: 0.25,
  mainPadLeftEm: 0.3,
  mainPadRightEm: 0.4,
  /** .cz-currency__icon: 1.7em square. */
  iconEm: 1.7,
  /** .cz-currency__text: gap 0.2em between the line and the cap; min-width 3ch. */
  textGapEm: 0.2,
  minChars: 3,
  /** .cz-currency__line: gap 0.3em between the amount and its "/ max". .cz-currency__max: 0.82em. */
  lineGapEm: 0.3,
  maxEm: 0.82,
  /** .cz-currency: line-height 1.2. */
  lineHeight: 1.2,
  /** .cz-currency__value: font-weight 800. .cz-currency__max: font-weight 700. */
  valueWeight: 800,
  maxWeight: 700,
  /** .cz-currency__cap: height 0.4em, min-width 5em, border 1.5px; its fill takes --cur, or --cz-success-bright when full. */
  capHeightEm: 0.4,
  capMinEm: 5,
  capBorder: 1.5,
  /** .cz-currency__add: 1.8em round, margin-right 0.15em, border 2px, its drop 0 2px 0 var(--cz-outline); the + glyph 0.85em. */
  addEm: 1.8,
  addMarginRightEm: 0.15,
  addBorder: 2,
  addDrop: 2,
  addGlyphEm: 0.85,
  /** .cz-currency__delta: font-size 0.85em, padding 1px 0.55em, border 2px, line-height 1.3, weight 800. */
  deltaEm: 0.85,
  deltaPadY: 1,
  deltaPadXEm: 0.55,
  deltaBorder: 2,
  deltaLineHeight: 1.3,
  /** button.cz-currency__main:hover / :active: a wash of the ink over the chip's main part. */
  hoverWash: "color-mix(in srgb, var(--cz-text) 7%, transparent)",
  pressWash: "color-mix(in srgb, var(--cz-text) 12%, transparent)",
  /** .cz-currency__add: the drop at rest, hovered (0 3px 0, lifted 1px) and pressed (0 0 0, sunk 2px). */
  addDropHover: 3,
  addDropPress: 0,
  /** .cz-currency[data-alert]: the bevel under the drop, and the glass rule that spares an alert chip. */
  alertShadow: "var(--cz-shadow-bevel)",
  wellShadow: "var(--cz-shadow-well)",
} as const;

/** The animations the rules play, as they write them. */
export const CURRENCY_ANIMATION = {
  /** .cz-currency__delta: a pill rises off the chip and fades. */
  rise: "cz-currency-rise 1.2s var(--cz-motion-ease-out) forwards",
  /** .cz-currency[data-alert="0"] / ["1"]: the shake, in two copies so the same chip can be hit twice running. */
  shake: ["cz-currency-shake-a 0.55s ease-in-out", "cz-currency-shake-b 0.55s ease-in-out"],
} as const;

/** The timing of the component (currency-bar.tsx), as written there: counting, delta life, the announcement's settle, the alert's length. */
export const CURRENCY_TIMING = {
  countMs: 650,
  deltaLifeMs: 1400,
  announceMs: 500,
  alertMs: 700,
  alertReducedMs: 900,
  /** deltas keep the last three: `[...d.slice(-2), new]`. */
  maxDeltas: 3,
} as const;

/** Every built-in string, as the 2D component writes them. `{currency}`, `{value}`, `{max}` and `{delta}` are replaced. */
export type CurrencyBarLabels = { label: string; add: string; amount: string; amountOfMax: string; gained: string; lost: string };
export const CURRENCY_LABELS: CurrencyBarLabels = {
  label: "Wallet",
  add: "Get more {currency}",
  amount: "{currency}: {value}",
  amountOfMax: "{currency}: {value} of {max}",
  gained: "{currency} up {delta}, now {value}",
  lost: "{currency} down {delta}, now {value}",
};
export const fillLabel = (tpl: string, vars: Record<string, string>) => tpl.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? "");

/** The text a screen reader reads for a chip: its amount, or "x of cap". */
export function chipText(labels: CurrencyBarLabels, currency: string, value: number, cap?: number): string {
  return cap != null
    ? fillLabel(labels.amountOfMax, { currency, value: formatAmount(value), max: formatAmount(cap) })
    : fillLabel(labels.amount, { currency, value: formatAmount(value) });
}

/** What is announced once the changes have settled: the net change, or nothing when it came to zero. */
export function announcement(labels: CurrencyBarLabels, currency: string, net: number, value: number): string {
  if (net === 0) return "";
  return fillLabel(net > 0 ? labels.gained : labels.lost, { currency, delta: formatAmount(Math.abs(net)), value: formatAmount(value) });
}

/** The amount shown while it counts from `from` to `to`, `elapsed` ms in: the rule's ease-out cubic, rounded; `to` once the count is over. */
export function countAt(from: number, to: number, elapsed: number, duration: number = CURRENCY_TIMING.countMs): number {
  const p = Math.min(1, Math.max(0, elapsed / duration));
  if (p >= 1) return to;
  const eased = 1 - Math.pow(1 - p, 3);
  return Math.round(from + (to - from) * eased);
}

export type CurrencyDelta = { key: number; amount: number };
/** The deltas on show after a change: the two latest before it, and it. */
export function pushDelta(deltas: CurrencyDelta[], key: number, amount: number): CurrencyDelta[] {
  return [...deltas.slice(-(CURRENCY_TIMING.maxDeltas - 1)), { key, amount }];
}
/** What a delta pill says: "+120", "−45" (a real minus sign), in the chip's own compact setting. */
export function deltaText(amount: number, compact: boolean): string {
  return `${amount > 0 ? "+" : "−"}${formatAmount(Math.abs(amount), compact)}`;
}

/** How full a cap bar is, held to 0..1. */
export function capFraction(shown: number, cap: number): number {
  return cap > 0 ? Math.max(0, Math.min(1, shown / cap)) : 0;
}

/** What a chip is made of, measured by the component (text widths in design px at the chip's font). */
export type ChipInput = {
  size: CurrencyBarSize;
  /** The width of the shown amount ("1,250") set at weight 800. */
  valueWidth: number;
  /** The width of "/ 60" at 0.82em and weight 700, when the chip has a cap. */
  maxWidth: number | null;
  /** The width of the digit "0" at the chip's font: one ch. */
  chWidth: number;
  /** Whether a bar under the line is drawn: the chip has a cap. */
  cap: boolean;
  /** Whether the chip carries a "+" button. */
  add: boolean;
  /** The border of the chip in design px: --cz-border-thin in plastic, 0 under Liquid Glass (transparent). */
  border: number;
  /** A vertical bar stretches every chip to the widest: the width this one is given when it is wider than its content. */
  stretch?: number;
};

export type ChipBox = { x: number; y: number; width: number; height: number };
export type ChipLayout = {
  width: number;
  height: number;
  icon: ChipBox;
  /** The row of the amount (and its "/ max"), then the cap's bar. */
  value: ChipBox;
  max: ChipBox | null;
  cap: ChipBox | null;
  add: ChipBox | null;
};

/**
 * Where every piece of a chip stands in design px from the chip's top-left corner, as the 2D flex layout puts it:
 * the main part (icon, then the text column) from the left border, the "+" button at the right, all centred on the
 * chip's height, which is the rule's min-height unless the content is taller.
 */
export function layoutChip(input: ChipInput): ChipLayout {
  const u = CURRENCY_FONT[input.size];
  const r = CURRENCY_RULE;
  const line = u * r.lineHeight;
  const textHeight = line + (input.cap ? r.textGapEm * u + r.capHeightEm * u : 0);
  const iconSide = r.iconEm * u;
  const mainHeight = Math.max(iconSide, textHeight) + 2 * r.mainPadYEm * u;
  const height = Math.max(r.minHeightEm[input.size] * u, mainHeight + 2 * input.border);
  const lineWidth = input.valueWidth + (input.maxWidth != null ? r.lineGapEm * u + input.maxWidth : 0);
  const textWidth = Math.max(lineWidth, input.cap ? r.capMinEm * u : 0, r.minChars * input.chWidth);
  const mainWidth = r.mainPadLeftEm * u + iconSide + r.mainGapEm * u + textWidth + r.mainPadRightEm * u;
  const addSide = r.addEm * u;
  const addWidth = input.add ? r.addGap + addSide + r.addMarginRightEm * u : 0;
  const width = Math.max(input.stretch ?? 0, 2 * input.border + mainWidth + addWidth + r.padRightEm * u);
  const centre = height / 2;
  const iconX = input.border + r.mainPadLeftEm * u;
  const textX = iconX + iconSide + r.mainGapEm * u;
  const textTop = centre - textHeight / 2;
  return {
    width,
    height,
    icon: { x: iconX, y: centre - iconSide / 2, width: iconSide, height: iconSide },
    value: { x: textX, y: textTop, width: input.valueWidth, height: line },
    max: input.maxWidth != null ? { x: textX + input.valueWidth + r.lineGapEm * u, y: textTop, width: input.maxWidth, height: line } : null,
    cap: input.cap ? { x: textX, y: textTop + line + r.textGapEm * u, width: textWidth, height: r.capHeightEm * u } : null,
    add: input.add ? { x: width - input.border - r.padRightEm * u - r.addMarginRightEm * u - addSide, y: centre - addSide / 2, width: addSide, height: addSide } : null,
  };
}

/**
 * Where the bar puts its chips, in design px from the bar's top-left corner. Each chip takes its height and the
 * 3px of its drop (margin-bottom). A horizontal bar sets them side by side with its gap; a vertical one stacks
 * them and stretches them to the widest (`align-items: stretch; width: max-content`). Chips do not wrap.
 */
export function layoutCurrencyBar(chips: { width: number; height: number }[], orientation: CurrencyBarOrientation, gap: number): { width: number; height: number; at: ChipBox[] } {
  const slot = (chip: { height: number }) => chip.height + CURRENCY_RULE.drop;
  if (orientation === "horizontal") {
    let x = 0;
    const at = chips.map((chip) => {
      const box = { x, y: 0, width: chip.width, height: chip.height };
      x += chip.width + gap;
      return box;
    });
    return { width: Math.max(0, x - gap), height: chips.reduce((most, chip) => Math.max(most, slot(chip)), 0), at };
  }
  const wide = chips.reduce((most, chip) => Math.max(most, chip.width), 0);
  let y = 0;
  const at = chips.map((chip) => {
    const box = { x: 0, y, width: wide, height: chip.height };
    y += slot(chip) + gap;
    return box;
  });
  return { width: wide, height: Math.max(0, y - gap), at };
}
```

`src/spatial/currency-bar-paint.ts`
```ts
// What the wallet bar paints that no other piece of the kit does: the thin bar under a capped amount
// (.cz-currency__cap and its fill). Dependency-free painter, as paint.ts is: the colours are handed in, read by the
// component from the rule's words through the theme. pnpm test.
import { drawRoundedRect } from "./paint";

export type CapColours = { outline: string; track: string; fill: string };

/**
 * One cap bar in canvas px, `width` by `height` design px at `k` canvas px each: the outline as its border (the rule's
 * 1.5px), the track inside it, and the fill as far as `fraction` of the inside, its ends as round as the bar's own
 * (border-radius: inherit) and cut to the track (overflow: hidden).
 */
export function paintCap(ctx: CanvasRenderingContext2D, k: number, size: { width: number; height: number }, border: number, fraction: number, colours: CapColours) {
  const w = size.width * k;
  const h = size.height * k;
  const b = border * k;
  drawRoundedRect(ctx, 0, 0, w, h, h / 2);
  ctx.fillStyle = colours.outline;
  ctx.fill();
  const innerW = w - 2 * b;
  const innerH = h - 2 * b;
  if (innerW <= 0 || innerH <= 0) return;
  drawRoundedRect(ctx, b, b, innerW, innerH, innerH / 2);
  ctx.fillStyle = colours.track;
  ctx.fill();
  const filled = innerW * Math.max(0, Math.min(1, fraction));
  if (filled <= 0) return;
  ctx.save();
  drawRoundedRect(ctx, b, b, innerW, innerH, innerH / 2);
  ctx.clip();
  drawRoundedRect(ctx, b, b, filled, innerH, innerH / 2);
  ctx.fillStyle = colours.fill;
  ctx.fill();
  ctx.restore();
}
```

`tests/spatial-currency-bar.test.mjs`
```js
// The kit's wallet bar (currency-bar-state.ts) held against the rules that draw it (.cz-currency-bar and .cz-currency in
// components.css, their Liquid Glass half in glass.css) and the 2D component that fills them
// (src/components/ui/currency-bar.tsx): every length the rule writes in em, the chip's layout, the count, the deltas and
// the words a screen reader hears; then the Spatial component's wiring. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import {
  CURRENCY_ANIMATION,
  CURRENCY_FONT,
  CURRENCY_GAP_TOKEN,
  CURRENCY_LABELS,
  CURRENCY_RULE,
  CURRENCY_TIMING,
  announcement,
  capFraction,
  chipText,
  countAt,
  deltaText,
  layoutChip,
  layoutCurrencyBar,
  pushDelta,
} from "../src/spatial/currency-bar-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const bar = source("../src/components/ui/currency-bar.tsx");
const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} is not ${expected}`);

test("the sizes of the bar are the rule's own --cb-fs and gap", () => {
  plastic.declares(".cz-currency-bar", "--cb-fs: 16px", "gap: var(--cz-space-3)");
  plastic.declares('.cz-currency-bar[data-size="sm"]', "--cb-fs: 14px", "gap: var(--cz-space-2)");
  plastic.declares('.cz-currency-bar[data-size="lg"]', "--cb-fs: 20px", "gap: var(--cz-space-4)");
  assert.deepEqual(CURRENCY_FONT, { sm: 14, md: 16, lg: 20 });
  assert.deepEqual(
    Object.values(CURRENCY_GAP_TOKEN).map((token) => tokens.space[token]),
    [8, 12, 16],
    "the gaps are tokens, read as the theme reads them",
  );
  plastic.declares('.cz-currency-bar[data-orientation="vertical"]', "flex-direction: column", "flex-wrap: nowrap", "align-items: stretch", "width: max-content");
});

test("every length of a chip is the rule's, in plastic and under Liquid Glass", () => {
  plastic.declares(
    ".cz-currency",
    "min-height: 2.75em",
    "padding: 0 0.4em 0 0",
    "gap: 2px",
    "line-height: 1.2",
    "border: var(--cz-border-thin) solid var(--cz-outline)",
    "border-radius: var(--cz-radius-full)",
    "background: var(--cz-surface-sunken)",
    "box-shadow: var(--cz-shadow-well), 0 3px 0 var(--cz-outline)",
    "margin-bottom: 3px",
  );
  plastic.declares('.cz-currency-bar[data-size="sm"] .cz-currency', "min-height: 2.5em");
  plastic.declares(".cz-currency__main", "gap: 0.45em", "padding: 0.25em 0.4em 0.25em 0.3em");
  plastic.declares(".cz-currency__icon", "width: 1.7em", "height: 1.7em");
  plastic.declares(".cz-currency__text", "gap: 0.2em", "min-width: 3ch");
  plastic.declares(".cz-currency__line", "gap: 0.3em");
  plastic.declares(".cz-currency__value", "font-weight: 800");
  plastic.declares(".cz-currency__max", "font-size: 0.82em", "font-weight: 700", "color: var(--cz-text-muted)");
  plastic.declares(".cz-currency__cap", "height: 0.4em", "min-width: 5em", "border: 1.5px solid var(--cz-outline)", "background: var(--cz-surface)");
  plastic.declares(".cz-currency__cap-fill", "background: var(--cur, var(--cz-reward))");
  plastic.declares(".cz-currency[data-full] .cz-currency__cap-fill", "background: var(--cz-success-bright)");
  plastic.declares(
    ".cz-currency__add",
    "width: 1.8em",
    "height: 1.8em",
    "margin-right: 0.15em",
    "border: 2px solid var(--cz-outline)",
    "background: var(--cz-success)",
    "color: var(--cz-success-text)",
    "box-shadow: 0 2px 0 var(--cz-outline)",
  );
  plastic.declares(".cz-currency__add svg", "width: 0.85em", "height: 0.85em");
  plastic.declares(".cz-currency__delta", "padding: 1px 0.55em", "border: 2px solid var(--cz-outline)", "font-size: 0.85em", "font-weight: 800", "line-height: 1.3", "background: var(--cz-success)", "color: var(--cz-success-text)");
  plastic.declares('.cz-currency__delta[data-sign="down"]', "background: var(--cz-danger)", "color: var(--cz-danger-text)");
  plastic.declares(".cz-currency[data-alert]", "background: var(--cz-danger)", "color: var(--cz-danger-text)", "box-shadow: var(--cz-shadow-bevel), 0 3px 0 var(--cz-outline)");
  glass.declares(
    ".cz-currency:where(:not([data-alert]))",
    "border-color: transparent",
    "background: var(--cz-glass-sheen), color-mix(in srgb, var(--cz-surface-top) var(--cz-glass-board), transparent)",
    "box-shadow: var(--cz-glass-rim), var(--cz-glass-float)",
  );
  const r = CURRENCY_RULE;
  assert.deepEqual([r.minHeightEm.md, r.minHeightEm.sm, r.minHeightEm.lg, r.addGap, r.drop, r.padRightEm], [2.75, 2.5, 2.75, 2, 3, 0.4]);
  assert.deepEqual([r.mainGapEm, r.mainPadYEm, r.mainPadLeftEm, r.mainPadRightEm, r.iconEm, r.textGapEm, r.minChars, r.lineGapEm, r.maxEm, r.lineHeight], [0.45, 0.25, 0.3, 0.4, 1.7, 0.2, 3, 0.3, 0.82, 1.2]);
  assert.deepEqual([r.valueWeight, r.maxWeight, r.capHeightEm, r.capMinEm, r.capBorder], [800, 700, 0.4, 5, 1.5]);
  assert.deepEqual([r.addEm, r.addMarginRightEm, r.addBorder, r.addDrop, r.addGlyphEm], [1.8, 0.15, 2, 2, 0.85]);
  assert.deepEqual([r.deltaEm, r.deltaPadY, r.deltaPadXEm, r.deltaBorder, r.deltaLineHeight], [0.85, 1, 0.55, 2, 1.3]);
  assert.equal(tokens.font.weightHeavy, r.valueWeight, "800 is the kit's heavy weight, not a number of the component's");
  assert.equal(tokens.font.weightStrong, r.maxWeight);
});

test("the animations are the rules' own shorthands, and the kit plays each of them", () => {
  // The reduced-motion rules of the sheet say `animation: none` after these: what the rule plays is read from the rule that plays it.
  plastic.declares(".cz-currency__delta", `animation: ${CURRENCY_ANIMATION.rise}`);
  plastic.declares('.cz-currency[data-alert="0"]', `animation: ${CURRENCY_ANIMATION.shake[0]}`);
  plastic.declares('.cz-currency[data-alert="1"]', `animation: ${CURRENCY_ANIMATION.shake[1]}`);
  const rise = kitPlays(CURRENCY_ANIMATION.rise);
  assert.equal(rise.durationMs, 1200);
  assert.equal(rise.fill, "forwards");
  const shake = kitPlays(CURRENCY_ANIMATION.shake[0]);
  assert.equal(shake.durationMs, 550);
  assert.deepEqual(shake.keys.map((key) => key.x), [0, -6, 6, -5, 4, -2, 0]);
});

test("the timing and the words are the 2D component's own", () => {
  assert.ok(bar.includes("duration = 650"), "counts for 650ms");
  assert.ok(bar.includes("x.key !== key)), 1400));"), "a delta lives 1400ms");
  assert.ok(bar.includes("d.slice(-2)"), "and the three latest stay");
  assert.ok(bar.includes("}, 500);"), "an announcement settles for 500ms");
  assert.ok(bar.includes("reducedRef.current ? 900 : 700"), "an alert is 700ms, 900 under reduced motion");
  assert.deepEqual([CURRENCY_TIMING.countMs, CURRENCY_TIMING.deltaLifeMs, CURRENCY_TIMING.maxDeltas, CURRENCY_TIMING.announceMs, CURRENCY_TIMING.alertMs, CURRENCY_TIMING.alertReducedMs], [650, 1400, 3, 500, 700, 900]);
  for (const [key, text] of Object.entries(CURRENCY_LABELS)) assert.ok(bar.includes(`${key}: "${text}"`), `the 2D default of ${key} is "${text}"`);
});

test("the shown amount counts to the real one on an ease-out cubic", () => {
  assert.equal(countAt(0, 100, 0), 0);
  assert.equal(countAt(0, 100, 650), 100);
  assert.equal(countAt(0, 100, 5000), 100, "after the count it stands on the target");
  assert.equal(countAt(0, 100, 325), 88, "1 - (1 - 0.5)^3 = 0.875, rounded");
  assert.equal(countAt(1250, 1200, 325), 1206, "it counts down as it counts up");
  assert.equal(countAt(10, 10, 100), 10);
  assert.equal(countAt(0, 100, -10), 0, "a clock that has not begun is at the start");
});

test("deltas keep the three latest, say what changed with the kit's minus sign, and an announcement says the net", () => {
  let deltas = [];
  for (const [key, amount] of [[1, 50], [2, -20], [3, 7], [4, 1]]) deltas = pushDelta(deltas, key, amount);
  assert.deepEqual(deltas.map((d) => d.key), [2, 3, 4]);
  assert.equal(deltaText(120, false), "+120");
  assert.equal(deltaText(-45, false), "−45");
  assert.equal(deltaText(12500, true), "+12.5K");
  assert.equal(announcement(CURRENCY_LABELS, "Coins", 50, 1300), "Coins up 50, now 1,300");
  assert.equal(announcement(CURRENCY_LABELS, "Coins", -1250, 0), "Coins down 1,250, now 0");
  assert.equal(announcement(CURRENCY_LABELS, "Coins", 0, 10), "", "a change that came to nothing is not announced");
  assert.equal(chipText(CURRENCY_LABELS, "Energy", 35, 60), "Energy: 35 of 60");
  assert.equal(chipText(CURRENCY_LABELS, "Coins", 1250), "Coins: 1,250");
  assert.deepEqual([capFraction(35, 60) > 0.58, capFraction(70, 60), capFraction(-3, 60), capFraction(5, 0)], [true, 1, 0, 0]);
});

const base = { size: "md", valueWidth: 40, maxWidth: null, chWidth: 9, cap: false, add: false, border: 2 };

test("a chip is the rule's min-height tall, and its pieces stand where the flex row puts them", () => {
  const chip = layoutChip(base);
  near(chip.height, 44, "md chip height: 2.75em of 16px");
  near(layoutChip({ ...base, size: "sm" }).height, 35, "sm chip: 2.5em of 14px");
  near(layoutChip({ ...base, size: "lg" }).height, 55, "lg chip: 2.75em of 20px");
  // main part: padding-left 0.3em (4.8) after the border (2), the icon 1.7em (27.2), a gap of 0.45em (7.2), the text.
  near(chip.icon.x, 2 + 4.8, "icon x");
  near(chip.icon.width, 27.2, "icon side");
  near(chip.icon.y + chip.icon.height / 2, 22, "icon centred on the chip");
  near(chip.value.x, 2 + 4.8 + 27.2 + 7.2, "text x");
  near(chip.width, 2 + 4.8 + 27.2 + 7.2 + 40 + 6.4 + 6.4 + 2, "chip width: borders, main part, 0.4em at the right of the chip");
  assert.deepEqual([chip.max, chip.cap, chip.add], [null, null, null]);
  // The amount is at least 3ch wide.
  near(layoutChip({ ...base, valueWidth: 4 }).width - chip.width, 27 - 40, "min-width: 3ch (27) holds a narrow amount");
});

test("a cap adds its line and its bar under the amount, centred together; a + button stands at the right", () => {
  const chip = layoutChip({ ...base, valueWidth: 20, maxWidth: 30, cap: true, add: true });
  near(chip.max.x, chip.value.x + 20 + 4.8, "the '/ max' after a gap of 0.3em");
  // Line 19.2 + 3.2 + 6.4 = 28.8 tall, centred in 44.
  near(chip.value.y, 22 - 28.8 / 2, "the line's top");
  near(chip.cap.y, chip.value.y + 19.2 + 3.2, "the bar 0.2em under the line");
  near(chip.cap.height, 6.4, "0.4em tall");
  near(chip.cap.width, 80, "5em wide at least");
  near(chip.add.width, 28.8, "1.8em");
  near(chip.add.x + chip.add.width + 2.4 + 6.4 + 2, chip.width, "its margin-right 0.15em, the chip's 0.4em and its border follow it");
  near(chip.add.y + chip.add.height / 2, 22, "centred");
  // A stretched chip keeps its button at the right edge.
  const wide = layoutChip({ ...base, add: true, stretch: 300 });
  near(wide.width, 300, "stretched");
  near(wide.add.x + wide.add.width + 2.4 + 6.4 + 2, 300, "the button follows the right edge");
});

test("a bar sets its chips side by side, or stacks them stretched to the widest; each leaves its 3px drop", () => {
  const chips = [{ width: 100, height: 44 }, { width: 120, height: 44 }, { width: 80, height: 44 }];
  const row = layoutCurrencyBar(chips, "horizontal", 12);
  assert.deepEqual(row.at.map((box) => box.x), [0, 112, 244]);
  assert.deepEqual([row.width, row.height], [324, 47]);
  const column = layoutCurrencyBar(chips, "vertical", 12);
  assert.deepEqual(column.at.map((box) => [box.y, box.width]), [[0, 120], [59, 120], [118, 120]]);
  // Three chips of 44 with their 3px drops, and two gaps: the last chip's drop is inside the bar, as its margin-bottom is.
  assert.deepEqual([column.width, column.height], [120, 165]);
  assert.deepEqual(layoutCurrencyBar([], "horizontal", 12), { width: 0, height: 0, at: [] });
});

test("negative: a chip that forgot its cap row would be a different height, and a bar that forgot the drop a different one", () => {
  const withCap = layoutChip({ ...base, size: "lg", cap: true, valueWidth: 30, maxWidth: 20 });
  const without = layoutChip({ ...base, size: "lg", valueWidth: 30 });
  near(withCap.height, without.height, "the rule's min-height (55) is taller than the content either way");
  assert.notEqual(withCap.value.y, without.value.y, "but the amount stands higher when a bar is under it");
  assert.notEqual(layoutCurrencyBar([{ width: 10, height: 44 }], "horizontal", 12).height, 44, "the bar is 47 tall, not 44");
});
```

Known traps: (a) `plastic.declaration(selector, "animation")` returns the LAST rule's value, and the sheet's reduced-motion rules say `animation: none` after it: the test reads the animation with `plastic.declares(...)` for that reason; keep it. (b) A vertical bar's height ends with the last chip's 3px drop (its `margin-bottom`), so 3 chips of 44 with a 12 gap are 165, not 162. (c) The chip is laid out for its FINAL amount, so the bar does not shift while a number counts: do not "fix" this to the shown amount. (d) Nothing in these files writes a colour literal; `rgb(` appears only inside the rule's own words in comments.

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-currency-bar.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 10`, `# pass 10`, `# fail 0` (observed).
- [ ] `npx tsc -b` prints nothing.
- [ ] Negative: change `iconEm: 1.7,` to `iconEm: 1.8,` in `currency-bar-state.ts`: the test prints `not ok 2 - every length of a chip is the rule's, in plastic and under Liquid Glass` and `not ok 7 - a chip is the rule's min-height tall, and its pieces stand where the flex row puts them`, `# pass 8`, `# fail 2` (observed). Put it back.
- [ ] Full suite, check-only collect: `# fail 0`.

## Do not touch
`src/styles/*` (the rule is the source: if a number disagrees with it, the number is wrong), any other module, generated files.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 09).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
