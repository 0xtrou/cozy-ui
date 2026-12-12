var e=`// The kit's money (src/components/ui/economy-core.tsx): what a wallet, a price and a currency are, and the pure
// arithmetic on them that the economy components (currency bar, shop, purchase dialog, crafting, order board) share.
// A copy of the 2D functions, because the foundation cannot import a module that loads React:
// tests/spatial-economy.test.mjs runs the 2D functions' own source against these. Dependency-free: pnpm test.

/** A currency as the 2D kit defines it; \`Icon\` is what the app gives for a picture (a React node for the components). */
export type Currency<Icon = unknown> = {
  /** Display name, e.g. "Coins". Also used in accessible labels. */
  label: string;
  icon?: Icon;
  /** Any CSS colour, used for tints and the bar chip. */
  color?: string;
};

/** How much of each currency the player has, keyed by currency id: { coin: 1250, gem: 40 }. */
export type Wallet = Record<string, number>;
/** A price in an in-game currency; \`was\` shows a struck-out old price. */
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

/** Plain-text price for labels and screen readers: "120 Coins", "$4.99", "Free". \`currencies\` names each currency id. */
export function priceLabel(price: Price, currencies: Record<string, { label: string }>): string {
  if (price === "free") return "Free";
  if (isRealPrice(price)) return price.real;
  return \`\${formatAmount(price.amount)} \${currencies[price.currency]?.label ?? price.currency}\`;
}
`;export{e as default};