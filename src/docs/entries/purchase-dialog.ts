import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "purchase-dialog", title: "Purchase Dialog", file: "purchase-dialog", extraFiles: ["economy-core", "game-core", "dialog", "glyphs", "button"], dependencies: ["radix-ui", "class-variance-authority"],
  description: "The confirm step of any purchase. It shows the item, a quantity stepper for bundles, the total, and \"Balance 1,250 → 1,130\" for each in-game currency. If the wallet falls short, Buy is disabled and the dialog says \"Need 70 more Coins\" with an optional Get more button. onConfirm can return a Promise: the button spins, then a success view pops up (or the error appears with a retry). Free items say Claim; real-money prices are shown as given.",
  examples: [
    { id: "purchase-dialog-demo", description: "Five items: a cheap lantern, a teapot you cannot afford (it shows Get more), a seed bundle with a stepper, a real-money gem pack, and a free gift. `onConfirm` returns a Promise that resolves after 800 ms and the CurrencyBar updates." },
    { id: "purchase-dialog-controlled", title: "Controlled status", description: "Games that talk to a server can drive the dialog with `status` (\"idle\", \"pending\", \"success\", \"error\") and `error`. Here the first try fails and the retry works." },
    { id: "purchase-dialog-multi", title: "Two currencies, details and translation", description: "`price` can be a list (600 coins plus 12 gems). `renderDetails` adds content under the item, `trigger` opens the dialog, and `labels` translates every string." },
  ],
  usage: `import { PurchaseDialog } from "@/components/ui/purchase-dialog"\n\n<PurchaseDialog\n  open={open}\n  onOpenChange={setOpen}\n  item={{ id: "rice", name: "Rice seeds", icon: <Grain />, price: { currency: "coin", amount: 20 }, quantity: 10 }}\n  wallet={wallet}\n  maxQuantity={5}\n  onConfirm={async (item, qty) => { await api.buy(item.id, qty) }}\n  onGetMore={(currency, missing) => openCoinShop(missing)}\n/>`,
  props: [
    { name: "open / defaultOpen / onOpenChange", type: "boolean / boolean / (open) => void", default: "false", description: "Open state. It never asks to close while a purchase is pending." },
    { name: "item", type: "PurchaseItem<T>", default: "", description: "{ id, name, label?, icon?, description?, price, rarity?, quantity?, data? }. `price` is a Price or a list of Prices. `quantity` is the units per purchase (a bundle of 10 shows \"×10\"). `label` is the plain-text name used in the success message." },
    { name: "wallet / currencies", type: "Wallet / Record<string, Currency>", default: "none / DEFAULT_CURRENCIES", description: "With a wallet the dialog shows balances and blocks Buy when it cannot pay. Without one it never blocks." },
    { name: "maxQuantity / quantity / defaultQuantity / onQuantityChange", type: "number / number / number / (n) => void", default: "1 / 1", description: "The stepper shows when maxQuantity is above 1. Quantity is the number of purchases, not units. Shift+click steps by 10, and so does holding a button on touch. Real-money prices always buy 1." },
    { name: "onConfirm", type: "(item, quantity) => void | Promise", default: "", description: "Called when the player confirms. Return a Promise for the busy state, then success; a rejection shows its message and a Try again button. Return nothing to go straight to success. Charge the player here: the component charges nothing." },
    { name: "status / error", type: '"idle" | "pending" | "success" | "error" / ReactNode', default: "from onConfirm", description: "Drive the state yourself, e.g. from a server response." },
    { name: "onDone", type: "() => void", default: "", description: "Called when the success view closes." },
    { name: "onGetMore", type: "(currencyId, missing) => void", default: "", description: "Shows a \"Get more Coins\" button next to each missing amount." },
    { name: "realMoneyNote", type: "ReactNode", default: "", description: "Shown under the total for real-money prices, e.g. \"Charged by the App Store\"." },
    { name: "renderDetails / trigger / rarities", type: "fn / ReactNode / Record<string, RarityConfig>", default: "", description: "Content under the item, an element that opens the dialog, and your own rarity set." },
    { name: "labels", type: "Partial<PurchaseDialogLabels>", default: "English", description: "title, claimTitle, description, confirm, claim, cancel, retry, quantity, decrease, increase, units, total, free, balance, need, getMore, pending, successTitle, success, claimed, close, error. Placeholders: {quantity} {name} {amount} {currency} {units}." },
  ],
  notes: [
    "PurchaseDialog never charges anything. A price like `{ real: \"$4.99\" }` is only text: call your store SDK (App Store, Google Play, Stripe) from `onConfirm`, and reject the Promise if it fails.",
    "While pending, the close button, Escape, outside click and Cancel are disabled so a payment cannot be abandoned half way. The success view is an `aria-live` region; errors use `role=\"alert\"`.",
    "The dialog opens fresh (idle, default quantity) each time. Validate the purchase again on your server: the wallet check here is only for the button.",
  ],
};
