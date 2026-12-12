# SOW 03: the kit's money and its game clock text, as foundation modules held to the 2D source

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: none · Parallel-safe: yes: creates four files no other SOW of this batch touches_
_Status: todo · Assignee: implementer_

## Goal
Five economy twins (currency bar, shop, purchase dialog, crafting, order board) and four timers read the 2D `economy-core.tsx` and `game-core.tsx` arithmetic (`formatAmount`, `canAfford`, `spend`, `priceLabel`, `formatDuration`). The foundation cannot import a module that loads React, so this SOW keeps a copy in two dependency-free modules, and tests that run the 2D functions' own source (sliced out of the `.tsx`, types stripped) against the copy, so the two cannot drift. It serves "nothing retyped by hand" and PLAYBOOK section 9 (tests run without node_modules).

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/spatial/economy-state.ts` | below, verbatim |
| create | `src/spatial/game-time.ts` | below, verbatim |
| create | `tests/spatial-economy.test.mjs` | below, verbatim |
| create | `tests/spatial-game-time.test.mjs` | below, verbatim |

## API (exact)
```ts
// economy-state.ts
export type Currency<Icon = unknown> = { label: string; icon?: Icon; color?: string };
export type Wallet = Record<string, number>;
export type CurrencyPrice = { currency: string; amount: number; was?: number };
export type RealPrice = { real: string; was?: string };
export type Price = CurrencyPrice | RealPrice | "free";
export function formatAmount(n: number, compact?: boolean): string;
export const isRealPrice: (p: Price) => p is RealPrice;
export const isCurrencyPrice: (p: Price) => p is CurrencyPrice;
export function canAfford(price: Price | Price[], wallet?: Wallet): boolean;
export function spend(wallet: Wallet, price: Price | Price[]): Wallet | null;
export function priceLabel(price: Price, currencies: Record<string, { label: string }>): string;   // the 2D default parameter (DEFAULT_CURRENCIES, React nodes) is the caller's to give
// game-time.ts
export function formatDuration(ms: number, style?: "clock" | "short"): string;
```

## Steps
Create the four files with exactly this content (each is the architect's run file).

`src/spatial/economy-state.ts`
```ts
// The kit's money (src/components/ui/economy-core.tsx): what a wallet, a price and a currency are, and the pure
// arithmetic on them that the economy components (currency bar, shop, purchase dialog, crafting, order board) share.
// A copy of the 2D functions, because the foundation cannot import a module that loads React:
// tests/spatial-economy.test.mjs runs the 2D functions' own source against these. Dependency-free: pnpm test.

/** A currency as the 2D kit defines it; `Icon` is what the app gives for a picture (a React node for the components). */
export type Currency<Icon = unknown> = {
  /** Display name, e.g. "Coins". Also used in accessible labels. */
  label: string;
  icon?: Icon;
  /** Any CSS colour, used for tints and the bar chip. */
  color?: string;
};

/** How much of each currency the player has, keyed by currency id: { coin: 1250, gem: 40 }. */
export type Wallet = Record<string, number>;
/** A price in an in-game currency; `was` shows a struck-out old price. */
export type CurrencyPrice = { currency: string; amount: number; was?: number };
/** A real-money price, already formatted by the app's store SDK. */
export type RealPrice = { real: string; was?: string };
export type Price = CurrencyPrice | RealPrice | "free";

/** 1250 -> "1,250"; with compact: 12500 -> "12.5K", 3_400_000 -> "3.4M". */
export function formatAmount(n: number, compact = false): string {
  if (compact && Math.abs(n) >= 10_000) {
    return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  }
  return new Intl.NumberFormat("en").format(n);
}

export const isRealPrice = (p: Price): p is RealPrice => typeof p === "object" && "real" in p;
export const isCurrencyPrice = (p: Price): p is CurrencyPrice => typeof p === "object" && "currency" in p;

/** True when the wallet covers every in-game price. Real-money and free prices are always affordable. */
export function canAfford(price: Price | Price[], wallet: Wallet = {}): boolean {
  const list = Array.isArray(price) ? price : [price];
  const need: Record<string, number> = {};
  for (const p of list) if (isCurrencyPrice(p)) need[p.currency] = (need[p.currency] ?? 0) + p.amount;
  return Object.entries(need).every(([c, n]) => (wallet[c] ?? 0) >= n);
}

/** The wallet after paying, or null when it does not cover the price. */
export function spend(wallet: Wallet, price: Price | Price[]): Wallet | null {
  if (!canAfford(price, wallet)) return null;
  const next = { ...wallet };
  for (const p of Array.isArray(price) ? price : [price]) if (isCurrencyPrice(p)) next[p.currency] = (next[p.currency] ?? 0) - p.amount;
  return next;
}

/** Plain-text price for labels and screen readers: "120 Coins", "$4.99", "Free". `currencies` names each currency id. */
export function priceLabel(price: Price, currencies: Record<string, { label: string }>): string {
  if (price === "free") return "Free";
  if (isRealPrice(price)) return price.real;
  return `${formatAmount(price.amount)} ${currencies[price.currency]?.label ?? price.currency}`;
}
```

`src/spatial/game-time.ts`
```ts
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
```

`tests/spatial-economy.test.mjs`
```js
// The Cozy Spatial copy of the kit's money (src/spatial/economy-state.ts) agrees with the 2D economy-core: the test
// slices each function out of src/components/ui/economy-core.tsx (it loads React, so it cannot be imported), strips
// its types and runs it. Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-economy.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import * as local from "../src/spatial/economy-state.ts";

const text = readFileSync(new URL("../src/components/ui/economy-core.tsx", import.meta.url), "utf8");
/** The source of `export function name`, or of the one-line `export const name = …;`, with its types stripped by the caller. */
function declaration(name) {
  const fn = text.indexOf(`export function ${name}(`);
  if (fn >= 0) return text.slice(fn, text.indexOf("\n}\n", fn) + 2).replace(/^export /, "");
  const one = text.indexOf(`export const ${name} =`);
  assert.ok(one >= 0, `economy-core.tsx has no ${name}`);
  return text.slice(one, text.indexOf("\n", one)).replace(/^export /, "");
}
const NAMES = ["formatAmount", "isRealPrice", "isCurrencyPrice", "canAfford", "spend", "priceLabel"];
// priceLabel's default parameter is the 2D kit's DEFAULT_CURRENCIES (React nodes): stood in for by their labels.
const twoDee = new Function(
  `const DEFAULT_CURRENCIES = { coin: { label: "Coins" }, gem: { label: "Gems" } };\n${stripTypeScriptTypes(NAMES.map(declaration).join("\n"))}\nreturn { ${NAMES.join(", ")} };`,
)();
const CURRENCIES = { coin: { label: "Coins" }, gem: { label: "Gems" }, energy: { label: "Energy" } };
const PRICES = [{ currency: "coin", amount: 120 }, { currency: "gem", amount: 3, was: 5 }, { real: "$4.99" }, { real: "$9.99", was: "$14.99" }, "free", { currency: "ghost", amount: 1 }];
const WALLETS = [{}, { coin: 1250, gem: 40 }, { coin: 119 }, { coin: 120, gem: 3 }];

test("the 2D functions ran from their own source answer what the 2D docs say", () => {
  assert.equal(twoDee.formatAmount(1250), "1,250");
  assert.equal(twoDee.formatAmount(12500, true), "12.5K");
  assert.equal(twoDee.formatAmount(3_400_000, true), "3.4M");
  assert.equal(twoDee.priceLabel({ currency: "coin", amount: 120 }, CURRENCIES), "120 Coins");
});

test("formatAmount agrees, plain and compact, either side of the 10,000 where the rule turns compact", () => {
  for (const n of [0, 7, 999, 1250, 9999, 10_000, 12_500, 999_999, 3_400_000, -15_000]) {
    for (const compact of [false, true]) assert.equal(local.formatAmount(n, compact), twoDee.formatAmount(n, compact), `${n} ${compact}`);
  }
});

test("the price tests, canAfford and spend agree for every kind of price and wallet", () => {
  for (const price of PRICES) {
    assert.equal(local.isRealPrice(price), twoDee.isRealPrice(price), `real ${JSON.stringify(price)}`);
    assert.equal(local.isCurrencyPrice(price), twoDee.isCurrencyPrice(price), `currency ${JSON.stringify(price)}`);
    assert.equal(local.priceLabel(price, CURRENCIES), twoDee.priceLabel(price, CURRENCIES), `label ${JSON.stringify(price)}`);
    for (const wallet of WALLETS) {
      assert.equal(local.canAfford(price, wallet), twoDee.canAfford(price, wallet), `afford ${JSON.stringify(price)} ${JSON.stringify(wallet)}`);
      assert.deepEqual(local.spend(wallet, price), twoDee.spend(wallet, price), `spend ${JSON.stringify(price)} ${JSON.stringify(wallet)}`);
    }
  }
  // A list of prices is summed per currency.
  const both = [{ currency: "coin", amount: 100 }, { currency: "coin", amount: 30 }];
  assert.equal(local.canAfford(both, { coin: 129 }), false);
  assert.equal(local.canAfford(both, { coin: 130 }), true);
  assert.deepEqual(local.spend({ coin: 130 }, both), { coin: 0 });
  assert.equal(local.canAfford(both, { coin: 129 }), twoDee.canAfford(both, { coin: 129 }));
});

test("negative: a copy that forgets to sum a list of prices would be caught", () => {
  const both = [{ currency: "coin", amount: 100 }, { currency: "coin", amount: 30 }];
  const each = (prices, wallet) => prices.every((p) => (wallet[p.currency] ?? 0) >= p.amount);
  assert.equal(each(both, { coin: 129 }), true, "each price alone is covered by 129");
  assert.notEqual(each(both, { coin: 129 }), twoDee.canAfford(both, { coin: 129 }), "but together they are not");
});
```

`tests/spatial-game-time.test.mjs`
```js
// The Cozy Spatial copy of the game clock text (src/spatial/game-time.ts) agrees with the 2D one: the test slices
// formatDuration out of src/components/ui/game-core.tsx (a module that loads React, so it cannot be imported), strips
// its types and runs it. Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-game-time.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { formatDuration } from "../src/spatial/game-time.ts";

/** The source of `export function name` from a 2D module: from its first line to the `}` that closes it at column 0. */
function functionSource(path, name) {
  const text = readFileSync(new URL(path, import.meta.url), "utf8");
  const start = text.indexOf(`export function ${name}(`);
  assert.ok(start >= 0, `${path} has no export function ${name}`);
  const end = text.indexOf("\n}\n", start);
  return text.slice(start, end + 2).replace(/^export /, "");
}
const twoDee = new Function(`${stripTypeScriptTypes(functionSource("../src/components/ui/game-core.tsx", "formatDuration"))}; return formatDuration;`)();

const MS = [-5000, 0, 1, 999, 1000, 1001, 45_000, 59_000, 60_000, 61_000, 272_000, 599_000, 600_000, 3_599_000, 3_600_000, 3_909_000, 7_500_000, 86_399_000, 86_400_000, 100_800_000, 188_000_000];

test("the 2D function ran from its own source answers what the 2D docs say", () => {
  // If the slicing broke, every test below would compare a thing with itself: pin the 2D answers first.
  assert.equal(twoDee(45_000), "0:45");
  assert.equal(twoDee(272_000), "4:32");
  assert.equal(twoDee(3_909_000), "1:05:09");
  assert.equal(twoDee(100_800_000, "short"), "1d 4h");
});

test("the copy answers as the 2D function does, in both styles, over every length the rule branches on", () => {
  for (const ms of MS) {
    for (const style of ["clock", "short"]) assert.equal(formatDuration(ms, style), twoDee(ms, style), `${ms}ms ${style}`);
  }
});

test("negative: a copy that rounds down instead of up would read 1.5 s as 0:01, where the 2D clock says 0:02", () => {
  assert.equal(formatDuration(1500), "0:02");
  assert.equal(formatDuration(1500, "short"), "2s");
  assert.equal(twoDee(1500), "0:02");
});
```

Known traps: (a) `stripTypeScriptTypes` is `node:module`'s and needs Node 22.13 or later (the PR workflow uses `node-version: 22`, the latest 22.x); `node -v` must say 22.13+. (b) The tests slice by text: `export function name(` to the next `\n}\n` at column 0, and `export const name =` to the end of its line: if the 2D file's formatting changes, `functionSource` fails with a message naming the function; fix the slice, never the assertion. (c) `economy-state.ts` and `game-time.ts` import nothing: `tests/dependency-free.test.mjs` walks them.

## Acceptance checks
- [ ] `node -v` prints `v22.13` or later (observed `v22.23.5`).
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-economy.test.mjs tests/spatial-game-time.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 7`, `# pass 7`, `# fail 0` (observed).
- [ ] `npx tsc -b` prints nothing.
- [ ] Negative 1: in `economy-state.ts` change `need[p.currency] = (need[p.currency] ?? 0) + p.amount` to `need[p.currency] = p.amount`; the economy test prints `not ok 3 - the price tests, canAfford and spend agree for every kind of price and wallet`, `# fail 1` (observed). Put it back.
- [ ] Negative 2: in `game-time.ts` change `Math.ceil(ms / 1000)` to `Math.floor(ms / 1000)`; the game-time test prints `not ok 6 - the copy answers as the 2D function does, in both styles, over every length the rule branches on` (observed: the combined command numbers the economy test's 4 tests first). Put it back.
- [ ] Full suite, check-only collect: `# fail 0` (collect adds `economy-state.ts` and `game-time.ts` to the registry's foundation list; you discard that).

## Do not touch
`src/components/ui/economy-core.tsx` and `game-core.tsx` (the 2D source the tests read), generated files, any other file.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 10).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
