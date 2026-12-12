# SOW 04: the wallet bar's arithmetic and its cap painter

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 03 (imports `economy-state.ts`) · Parallel-safe: yes with SOW 01 and 02; no with SOW 05 to 07, which need these exports_
_Status: todo · Assignee: implementer_

## Goal
Reads `.cz-currency-bar` and `.cz-currency` (components.css 1608-1685, glass.css 290-296) once into a dependency-free state module: every length the rule writes in em of `--cb-fs` resolved to design px, where each piece of a chip stands, how the bar lays its chips out, how an amount counts, which deltas show and what a screen reader hears; plus the painter of the thin cap bar. It is the first of the Game kit's twins, so it also sets the shape (rule words and arithmetic in `*-state.ts`, painters in `*-paint.ts`, the test that reads the stylesheet) the other 29 follow.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/spatial/currency-bar-state.ts` | below, verbatim |
| create | `src/spatial/currency-bar-paint.ts` | below, verbatim |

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
export function layoutCurrencyBar(chips: { width: number; height: number }[], orientation, gap: number, maxWidth?: number): { width: number; height: number; at: ChipBox[] };   // wraps and centres like the rule's flex-wrap + align-items: center
// currency-bar-paint.ts
export function paintCap(ctx: CanvasRenderingContext2D, k: number, size: { width: number; height: number }, border: number, fraction: number, colours: CapColours): void;
```

## Steps
Create the two files with exactly this content.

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
 * Where the bar puts its chips, in design px from the bar's top-left corner. Each chip takes its height and the 3px of
 * its drop (margin-bottom). A horizontal bar sets them side by side with its gap, and, as the rule's `flex-wrap: wrap`
 * does, starts a new line when the next chip would pass `maxWidth` (the bar's `max-width: 100%`: the width of the
 * board it is on); the chips of a line are centred on it (`align-items: center`), the lines a gap apart. A vertical
 * bar stacks them and stretches them to the widest (`align-items: stretch; width: max-content`), and never wraps.
 */
export function layoutCurrencyBar(chips: { width: number; height: number }[], orientation: CurrencyBarOrientation, gap: number, maxWidth?: number): { width: number; height: number; at: ChipBox[] } {
  const slot = (chip: { height: number }) => chip.height + CURRENCY_RULE.drop;
  if (orientation === "horizontal") {
    // The lines: a chip begins a new one when it would not fit after what the line holds (a line always holds one).
    const lines: number[][] = [];
    let used = 0;
    chips.forEach((chip, i) => {
      const last = lines[lines.length - 1];
      if (!last || (maxWidth !== undefined && used + gap + chip.width > maxWidth)) {
        lines.push([i]);
        used = chip.width;
      } else {
        last.push(i);
        used += gap + chip.width;
      }
    });
    const at: ChipBox[] = [];
    let y = 0;
    let widest = 0;
    for (const line of lines) {
      const tall = line.reduce((most, i) => Math.max(most, slot(chips[i])), 0);
      let x = 0;
      for (const i of line) {
        at[i] = { x, y: y + (tall - slot(chips[i])) / 2, width: chips[i].width, height: chips[i].height };
        x += chips[i].width + gap;
      }
      widest = Math.max(widest, x - gap);
      y += tall + gap;
    }
    return { width: widest, height: Math.max(0, y - gap), at };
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

Known traps: (a) A vertical bar's height ends with the last chip's 3px drop (its `margin-bottom`): 3 chips of 44 with a 12 gap are 165, not 162. A horizontal bar wraps like the rule's `flex-wrap: wrap` when `maxWidth` is given (a chip that would pass it begins a line; a line always holds one chip) and centres the chips of a line on it (`align-items: center`): chips of 44 and 55 on one line stand at y 5.5 and 0. (b) The chip is laid out for its FINAL amount, so the bar does not shift while a number counts: do not "fix" this to the shown amount. (c) Nothing here writes a colour literal; `rgb(` appears only inside the rule's own words in comments. (d) `paintCap` takes colours as arguments: the component reads them from the rule through the theme.

## Acceptance checks
- [ ] `npx tsc -b` prints nothing.
- [ ] Smoke, written to `/tmp/sow04.mjs` and run from the worktree root (`node --import ./tests/resolve-ts.mjs /tmp/sow04.mjs`):
```js
import { layoutChip, layoutCurrencyBar, countAt, deltaText, announcement, CURRENCY_LABELS } from "<worktree>/src/spatial/currency-bar-state.ts";
const chip = layoutChip({ size: "md", valueWidth: 40, maxWidth: null, chWidth: 9, cap: false, add: false, border: 2 });
console.log(chip.width, chip.height, chip.icon.x, chip.value.x);
console.log(countAt(0, 100, 325), deltaText(-45, false), JSON.stringify(announcement(CURRENCY_LABELS, "Coins", 50, 1300)));
console.log(JSON.stringify(layoutCurrencyBar([{ width: 100, height: 44 }, { width: 120, height: 44 }, { width: 80, height: 44 }], "horizontal", 12)));
```
  prints exactly (observed):
  `96.00000000000001 44 6.8 41.2`
  `88 −45 "Coins up 50, now 1,300"`
  `{"width":324,"height":47,"at":[{"x":0,"y":0,"width":100,"height":44},{"x":112,"y":0,"width":120,"height":44},{"x":244,"y":0,"width":80,"height":44}]}`
- [ ] Negative: change `iconEm: 1.7,` to `iconEm: 1.8,`; the first smoke line then prints `97.60000000000002 44 6.8 42.800000000000004` (the icon is 0.1em wider, so the chip is 1.6 px wider and the text 1.6 px further right; observed). SOW 05's test pins these numbers. Put it back.
- [ ] Full suite, check-only collect: `# fail 0`.

## Do not touch
`src/styles/*` (the rule is the source: if a number disagrees with it, the number is wrong), any other module, generated files.

## Commit
Leave uncommitted.

## Amendments
2026-12-12: `layoutCurrencyBar` takes `maxWidth` and wraps and centres as the 2D bar does (review of batch 1, finding 4; owner's decision: parity means the 2D behaviour). An implementer who copied `currency-bar-state.ts` before this line replaces the whole function `layoutCurrencyBar` (the last function of the file) and its doc comment by the text below; nothing else of the file changed. The smoke output is unchanged.
```ts
/**
 * Where the bar puts its chips, in design px from the bar's top-left corner. Each chip takes its height and the 3px of
 * its drop (margin-bottom). A horizontal bar sets them side by side with its gap, and, as the rule's `flex-wrap: wrap`
 * does, starts a new line when the next chip would pass `maxWidth` (the bar's `max-width: 100%`: the width of the
 * board it is on); the chips of a line are centred on it (`align-items: center`), the lines a gap apart. A vertical
 * bar stacks them and stretches them to the widest (`align-items: stretch; width: max-content`), and never wraps.
 */
export function layoutCurrencyBar(chips: { width: number; height: number }[], orientation: CurrencyBarOrientation, gap: number, maxWidth?: number): { width: number; height: number; at: ChipBox[] } {
  const slot = (chip: { height: number }) => chip.height + CURRENCY_RULE.drop;
  if (orientation === "horizontal") {
    // The lines: a chip begins a new one when it would not fit after what the line holds (a line always holds one).
    const lines: number[][] = [];
    let used = 0;
    chips.forEach((chip, i) => {
      const last = lines[lines.length - 1];
      if (!last || (maxWidth !== undefined && used + gap + chip.width > maxWidth)) {
        lines.push([i]);
        used = chip.width;
      } else {
        last.push(i);
        used += gap + chip.width;
      }
    });
    const at: ChipBox[] = [];
    let y = 0;
    let widest = 0;
    for (const line of lines) {
      const tall = line.reduce((most, i) => Math.max(most, slot(chips[i])), 0);
      let x = 0;
      for (const i of line) {
        at[i] = { x, y: y + (tall - slot(chips[i])) / 2, width: chips[i].width, height: chips[i].height };
        x += chips[i].width + gap;
      }
      widest = Math.max(widest, x - gap);
      y += tall + gap;
    }
    return { width: widest, height: Math.max(0, y - gap), at };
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

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 10).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
