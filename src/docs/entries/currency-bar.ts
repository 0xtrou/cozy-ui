import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "currency-bar", title: "Currency Bar", file: "currency-bar", extraFiles: ["economy-core", "game-core"], dependencies: [],
  description: "The HUD wallet: one chip per currency with its icon and amount. When an amount changes it counts up or down and a small \"+120\" or \"−60\" floats off the chip. Chips can show a cap with a fill bar (energy), a \"+\" button, a clickable state, and a shake with a red face for \"not enough coins\". Screen readers hear one polite message per change, not every frame. The game owns the wallet; this only draws it.",
  examples: [
    { id: "currency-bar-demo", description: "Earn and spend to see the count animation and the floating delta. Energy has a cap of 60. \"Buy something too expensive\" sets `highlight` to the coin chip: it shakes once and turns red, then `onHighlightEnd` clears it." },
    { id: "currency-bar-sizes", title: "Sizes, compact and vertical", description: "`size` is \"sm\", \"md\" or \"lg\". `compact` shortens big numbers (1.3M, 4.8K). `show` picks currencies and their order. `orientation=\"vertical\"` stacks the chips, handy for a side HUD." },
    { id: "currency-bar-select", title: "Clickable chips", description: "`onCurrencySelect` turns each chip into a button. `addable` limits the \"+\" button to some currencies." },
  ],
  usage: `import { CurrencyBar } from "@/components/ui/currency-bar"\n\nconst [wallet, setWallet] = useState({ coin: 1250, gem: 40, energy: 35 })\n\n<CurrencyBar\n  wallet={wallet}\n  caps={{ energy: 60 }}\n  onAdd={(id) => openShop(id)}\n  highlight={notEnough ? "coin" : null}\n  onHighlightEnd={() => setNotEnough(false)}\n/>`,
  props: [
    { name: "wallet", type: "Wallet", default: "", description: "How much of each currency the player has, keyed by currency id: `{ coin: 1250, gem: 40 }`. Required." },
    { name: "currencies", type: "Record<string, Currency>", default: "DEFAULT_CURRENCIES", description: "Currency definitions `{ label, icon?, color? }` by id. `icon` is a node or an image URL; `color` tints the cap bar." },
    { name: "show", type: "string[]", default: "keys of wallet", description: "Which currencies to show and in what order. Default: the keys of `wallet` that exist in `currencies`." },
    { name: "onAdd / addable", type: "(id) => void / string[]", default: "", description: "With `onAdd` every chip gets a \"+\" button (accessible name \"Get more Coins\"); `addable` limits it to some ids." },
    { name: "caps", type: "Record<string, number>", default: "", description: "Upper limit per currency, e.g. `{ energy: 60 }`. Shows \"35 / 60\" and a thin fill bar." },
    { name: "highlight / onHighlightEnd", type: "string | null / (id) => void", default: "null", description: "The chip shakes and turns red once each time `highlight` changes to a currency id. Set it back to null in `onHighlightEnd` so the same id can fire again. Under reduced motion it only turns red." },
    { name: "compact", type: "boolean", default: "false", description: "Short numbers: 12500 shows as \"12.5K\" (from 10,000 up)." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Chip size." },
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Chips in a row (wrapping) or a column." },
    { name: "onCurrencySelect", type: "(id) => void", default: "", description: "Makes each chip a button, e.g. to open the shop at that currency." },
    { name: "labels", type: "Partial<CurrencyBarLabels>", default: "English", description: "Strings with `{currency}`, `{value}`, `{max}`, `{delta}` placeholders: label, add, amount, amountOfMax, gained, lost." },
  ],
  notes: [
    "The number counts for about 0.65 s and jumps straight to the new value under `prefers-reduced-motion`; the delta then stays still for a moment instead of rising.",
    "Screen readers read a static text per chip (\"Coins: 1,250\", \"Energy: 35 of 60\") and get one announcement after changes settle (\"Coins up 120, now 1,370\"). Rapid changes are merged into one net announcement.",
    "Each chip is a plain group; it becomes a button only when `onCurrencySelect` is set. The \"+\" button has a 40 px touch target.",
  ],
};
