# SOW 13: the price tag part (`SpatialPriceTag`, `usePriceTagSize`)

_Plan: ./plan.md · Stream A (./stream-A.md) · Depends on: SOW 03 (`economy-state.ts`) · Parallel-safe: yes (own files)_
_Status: todo · SPECIFIED FROM READING THE CODE, The code and its 5-test file below WERE run once: tests pass (observed `# tests 5`, `# pass 5`, `# fail 0`) and tsc is clean; the part was never drawn in a browser. The end-of-milestone review and the one fix pass catch what slips._

## Goal
`.cz-price` (components.css 1597-1603) and `PriceTag` of `economy-core.tsx`: the currency's icon, an old price struck out, the amount, danger when the wallet falls short. Shop, purchase dialog, crafting, order board and the growth timer's speed-up all show prices.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/spatial/price-tag-state.ts` | below |
| create | `src/spatial/price-tag.tsx` | below |
| create | `tests/spatial-price-tag.test.mjs` | below |

## Steps
Create the three files exactly:
`src/spatial/price-tag-state.ts`
```ts
// The kit's price tag (.cz-price in components.css, drawn in 2D by PriceTag in src/components/ui/economy-core.tsx): the
// lengths its rule writes in em of its own font size, what it shows for a price (a currency's icon, an old price struck
// out, the amount; or a real price; or "Free"), and how wide and tall it is. Dependency-free: pnpm test.
import { formatAmount, isCurrencyPrice, isRealPrice, type Price } from "./economy-state";

export type PriceTagSize = "sm" | "md" | "lg";

/** .cz-price: font-size 15px, 13px at sm, 19px at lg. */
export const PRICE_FONT: Record<PriceTagSize, number> = { sm: 13, md: 15, lg: 19 };

/** .cz-price and its parts, as the rule writes them (em of the tag's font size unless it says px). */
export const PRICE_RULE = {
  gapEm: 0.3,
  iconEm: 1.35,
  wasEm: 0.82,
  /** .cz-price__was: text-decoration-thickness 2px, in --cz-text-muted. */
  strike: 2,
  lineHeight: 1,
} as const;

/** What a price tag is made of, left to right. */
export type PriceParts = {
  /** The currency's id when the price is in a currency: its icon stands first. */
  icon: string | null;
  /** The old price, struck out. */
  was: string | null;
  /** The amount, "$4.99", or the free label. */
  amount: string;
};

/** What a price shows, as PriceTag renders it. */
export function priceParts(price: Price, freeLabel = "Free"): PriceParts {
  if (price === "free") return { icon: null, was: null, amount: freeLabel };
  if (isRealPrice(price)) return { icon: null, was: price.was ?? null, amount: price.real };
  if (isCurrencyPrice(price)) return { icon: price.currency, was: price.was != null ? formatAmount(price.was) : null, amount: formatAmount(price.amount) };
  return { icon: null, was: null, amount: "" };
}

export type PriceBox = { x: number; y: number; width: number; height: number };
export type PriceLayout = { width: number; height: number; icon: PriceBox | null; was: PriceBox | null; amount: PriceBox; /** The struck-out line over the old price. */ strike: PriceBox | null };

/**
 * Where the parts of a tag stand in design px from its left edge and top, the way an inline-flex row of `align-items:
 * center` sets them with a gap of 0.3em: `wasWidth` and `amountWidth` are the measured text widths (the old price at
 * 0.82em). The tag is as tall as its tallest part: the icon (1.35em) over the 1-line text.
 */
export function layoutPrice(size: PriceTagSize, parts: PriceParts, wasWidth: number, amountWidth: number): PriceLayout {
  const u = PRICE_FONT[size];
  const gap = PRICE_RULE.gapEm * u;
  const height = Math.max(PRICE_RULE.iconEm * u, PRICE_RULE.lineHeight * u);
  let x = 0;
  const place = (width: number, tall: number): PriceBox => {
    const box = { x, y: (height - tall) / 2, width, height: tall };
    x += width + gap;
    return box;
  };
  const icon = parts.icon !== null ? place(PRICE_RULE.iconEm * u, PRICE_RULE.iconEm * u) : null;
  const was = parts.was !== null ? place(wasWidth, PRICE_RULE.lineHeight * u * PRICE_RULE.wasEm) : null;
  const amount = place(amountWidth, PRICE_RULE.lineHeight * u);
  const strike = was ? { x: was.x, y: was.y + was.height / 2 - PRICE_RULE.strike / 2, width: was.width, height: PRICE_RULE.strike } : null;
  return { width: x - gap, height, icon, was, amount, strike };
}

/** What a screen reader hears of a tag: the price, and ", not enough" when the wallet cannot cover it. */
export function priceSpoken(label: string, short: boolean): string {
  return `${label}${short ? ", not enough" : ""}`;
}
```
`src/spatial/price-tag.tsx`
```tsx
// The kit's price tag with real depth (.cz-price in components.css, PriceTag in src/components/ui/economy-core.tsx): the
// currency's icon, an old price struck out, and the amount, which turns danger when the wallet cannot cover it. It is
// a piece of a board, not a board: it stands where `at` says on the face it is on (its left edge, its vertical
// centre), and `usePriceTagSize` tells a board how much room it takes so the board can lay out round it.
import * as React from "react";
import type { Currency } from "@/components/ui/economy-core";
import { SpatialIcon } from "./icon";
import { SpatialImage } from "./image";
import { SpatialPaint } from "./paint-plane";
import { canAfford, type Price, type Wallet } from "./economy-state";
import { PRICE_FONT, PRICE_RULE, layoutPrice, priceParts, type PriceTagSize } from "./price-tag-state";
import { useSpatialFrame, type SpatialBox } from "./surface";
import { SpatialText, useSpatialMeasure } from "./text";
import type { SpatialTextStyle } from "./text-style";
import { useCozySpatialTheme } from "./theme";
import type { CozySpatialMaterial } from "./material";

export type SpatialPriceTagProps = {
  price: Price;
  /** Currency definitions by id (label, icon, color), as the 2D `Currency`. */
  currencies: Record<string, Currency>;
  /** Marks the amount danger when the wallet does not cover the price. */
  wallet?: Wallet;
  size?: PriceTagSize;
  /** Text for free items. Default "Free". */
  freeLabel?: string;
  /** Where the tag stands on the face it is on, in design px: its left edge `x` and its vertical centre `y`. */
  at: { x: number; y: number };
  lift?: number;
  material?: CozySpatialMaterial;
};

const style = (size: number, theme: ReturnType<typeof useCozySpatialTheme>): SpatialTextStyle => ({ size, weight: theme.tokens.font.weightRegular, lineHeight: PRICE_RULE.lineHeight });

/** How wide and tall a price tag is for these props: what a board needs to lay out round it. */
export function usePriceTagSize(price: Price, size: PriceTagSize = "md", freeLabel = "Free", material?: CozySpatialMaterial) {
  const theme = useCozySpatialTheme(material);
  const measure = useSpatialMeasure();
  const parts = priceParts(price, freeLabel);
  const u = PRICE_FONT[size];
  const layout = layoutPrice(size, parts, parts.was !== null ? measure(parts.was, style(u * PRICE_RULE.wasEm, theme)).width : 0, measure(parts.amount, style(u, theme)).width);
  return { width: layout.width, height: layout.height, layout, parts };
}

/** A price tag on the face it is on. */
function SpatialPriceTag({ price, currencies, wallet, size = "md", freeLabel = "Free", at, lift = 1, material }: SpatialPriceTagProps) {
  const theme = useCozySpatialTheme(material);
  const frame = useSpatialFrame();
  const { layout, parts } = usePriceTagSize(price, size, freeLabel, material);
  const u = PRICE_FONT[size];
  const short = wallet !== undefined && !canAfford(price, wallet);
  const currency = parts.icon !== null ? currencies[parts.icon] : undefined;
  const origin = { x: at.x, y: at.y - layout.height / 2 };
  const moved = (box: SpatialBox): SpatialBox => ({ x: origin.x + box.x, y: origin.y + box.y, width: box.width, height: box.height });
  const strike = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (!layout.strike) return;
      ctx.fillStyle = theme.colors.textMuted;
      ctx.fillRect(0, 0, layout.strike.width * k, layout.strike.height * k);
    },
    [layout.strike, theme.colors.textMuted],
  );
  if (!frame) return null;
  const centre = (box: SpatialBox) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
  return (
    <>
      {layout.icon && currency?.icon != null && typeof currency.icon === "string" && (
        <group position={frame.place(moved(layout.icon), lift)}>
          <SpatialImage src={currency.icon} fit="contain" size={layout.icon} />
        </group>
      )}
      {layout.icon && currency?.icon != null && typeof currency.icon !== "string" && <SpatialIcon icon={currency.icon} size={layout.icon.width} at={centre(moved(layout.icon))} lift={lift} material={material} />}
      {layout.was && parts.was !== null && (
        <SpatialText variant={style(u * PRICE_RULE.wasEm, theme)} tone="muted" box={moved(layout.was)} lift={lift}>
          {parts.was}
        </SpatialText>
      )}
      {layout.strike && (
        <group position={frame.place(moved(layout.strike), lift)}>
          <SpatialPaint size={layout.strike} paint={strike} />
        </group>
      )}
      <SpatialText variant={style(u, theme)} tone={short ? "danger" : "auto"} box={moved(layout.amount)} lift={lift}>
        {parts.amount}
      </SpatialText>
    </>
  );
}


export { SpatialPriceTag };
```
`tests/spatial-price-tag.test.mjs`
```js
// The kit's price tag (price-tag-state.ts) held against its rule (.cz-price in components.css), the 2D PriceTag
// (src/components/ui/economy-core.tsx) and the Spatial part that draws it. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import { PRICE_FONT, PRICE_RULE, layoutPrice, priceParts, priceSpoken } from "../src/spatial/price-tag-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} is not ${b}`);

test("the numbers are the rule's", () => {
  plastic.declares(".cz-price", "gap: 0.3em", "font-size: 15px", "line-height: 1");
  plastic.declares('.cz-price[data-size="sm"]', "font-size: 13px");
  plastic.declares('.cz-price[data-size="lg"]', "font-size: 19px");
  plastic.declares(".cz-price__icon", "width: 1.35em", "height: 1.35em");
  plastic.declares(".cz-price__was", "color: var(--cz-text-muted)", "font-size: 0.82em", "text-decoration-thickness: 2px");
  plastic.declares(".cz-price[data-short] .cz-price__amount", "color: var(--cz-danger-ink)");
  assert.deepEqual(PRICE_FONT, { sm: 13, md: 15, lg: 19 });
  assert.deepEqual([PRICE_RULE.gapEm, PRICE_RULE.iconEm, PRICE_RULE.wasEm, PRICE_RULE.strike, PRICE_RULE.lineHeight], [0.3, 1.35, 0.82, 2, 1]);
});

test("a tag shows what the 2D PriceTag renders for each kind of price", () => {
  assert.deepEqual(priceParts({ currency: "coin", amount: 1250 }), { icon: "coin", was: null, amount: "1,250" });
  assert.deepEqual(priceParts({ currency: "gem", amount: 40, was: 80 }), { icon: "gem", was: "80", amount: "40" });
  assert.deepEqual(priceParts({ real: "$4.99", was: "$9.99" }), { icon: null, was: "$9.99", amount: "$4.99" });
  assert.deepEqual(priceParts("free"), { icon: null, was: null, amount: "Free" });
  assert.equal(priceParts("free", "Gratis").amount, "Gratis");
  const twoDee = source("../src/components/ui/economy-core.tsx");
  assert.ok(twoDee.includes('aria-label={`${priceLabel(price, currencies)}${short ? ", not enough" : ""}`}'), "the spoken text of the 2D tag");
  assert.equal(priceSpoken("120 Coins", true), "120 Coins, not enough");
  assert.equal(priceSpoken("120 Coins", false), "120 Coins");
});

test("the parts stand left to right with a gap of 0.3em, centred on the tag's height", () => {
  const parts = priceParts({ currency: "coin", amount: 120, was: 200 });
  const tag = layoutPrice("md", parts, 20, 30);
  near(tag.height, 20.25, "1.35em of 15px is taller than the 15px line");
  near(tag.icon.x, 0, "icon x");
  near(tag.icon.width, 20.25, "icon side");
  near(tag.was.x, 20.25 + 4.5, "the old price after a gap");
  near(tag.amount.x, 20.25 + 4.5 + 20 + 4.5, "the amount after it");
  near(tag.width, 20.25 + 4.5 + 20 + 4.5 + 30, "no gap after the last part");
  near(tag.was.height, 15 * 0.82, "old price at 0.82em");
  near(tag.strike.width, 20, "struck out as wide as the old price");
  near(tag.strike.y + tag.strike.height / 2, tag.was.y + tag.was.height / 2, "through its middle");
  const free = layoutPrice("lg", priceParts("free"), 0, 40);
  assert.deepEqual([free.icon, free.was, free.strike, free.width], [null, null, null, 40]);
});

test("negative: a tag that forgot its icon would be narrower by the icon and one gap", () => {
  const withIcon = layoutPrice("sm", priceParts({ currency: "coin", amount: 5 }), 0, 10).width;
  const without = layoutPrice("sm", priceParts({ real: "$5" }), 0, 10).width;
  near(withIcon - without, 1.35 * 13 + 0.3 * 13, "the icon and its gap");
});

test("the part reads the rule's words through the theme and draws no look of its own", () => {
  const part = source("../src/spatial/price-tag.tsx");
  assert.ok(part.includes('tone={short ? "danger" : "auto"}'), "the amount turns danger when the wallet falls short");
  assert.ok(part.includes("canAfford(price, wallet)"));
  assert.ok(part.includes("<SpatialIcon") && part.includes("<SpatialImage"), "an icon is a node or a URL, as GameIcon takes it");
  assert.ok(!/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test(part), "no colour literal");
});
```

Known traps: the part reads the frame of the surface it is on (`useSpatialFrame`), so it must be rendered inside a `SpatialSurface`; `usePriceTagSize` is for the board that lays out round it. The strike-through is a 2px painted rule (`SpatialPaint`), `text-decoration` has no 3D form.

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-price-tag.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 5`, `# pass 5`, `# fail 0`. `npx tsc -b` prints nothing. Full suite, check-only collect: `# fail 0`.
- [ ] Negative: change `iconEm: 1.35` to `1.4` in `PRICE_RULE`: the test prints `not ok 1` and `not ok 3`.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
