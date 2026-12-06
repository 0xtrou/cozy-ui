var e=`import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CurrencyBar } from "@/components/ui/currency-bar";
import { PurchaseDialog, type PurchaseItem } from "@/components/ui/purchase-dialog";
import { isCurrencyPrice } from "@/components/ui/economy-core";
import { CURRENCIES, SHOP_ITEMS, START_WALLET, type ShopData } from "./economy-data";

export default function Demo() {
  const [wallet, setWallet] = React.useState(START_WALLET);
  const [item, setItem] = React.useState<PurchaseItem<ShopData>>(SHOP_ITEMS[0]);
  const [open, setOpen] = React.useState(false);
  const show = (it: PurchaseItem<ShopData>) => { setItem(it); setOpen(true); };

  // Your game charges here (or calls the store SDK for real money), then returns a Promise.
  const confirm = (it: PurchaseItem<ShopData>, qty: number) =>
    new Promise<void>((resolve) => setTimeout(() => {
      setWallet((w) => {
        const next = { ...w };
        for (const p of Array.isArray(it.price) ? it.price : [it.price]) if (isCurrencyPrice(p)) next[p.currency] -= p.amount * qty;
        for (const [id, n] of Object.entries(it.data?.grant ?? {})) next[id] = (next[id] ?? 0) + n * qty;
        return next;
      });
      resolve();
    }, 800));

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <CurrencyBar wallet={wallet} currencies={CURRENCIES} />
      <div className="flex flex-wrap justify-center gap-3">
        {SHOP_ITEMS.map((it) => (
          <Button key={it.id} variant="outline" size="sm" onClick={() => show(it)}>{it.label ?? (typeof it.name === "string" ? it.name : it.id)}</Button>
        ))}
      </div>
      <PurchaseDialog
        open={open}
        onOpenChange={setOpen}
        item={item}
        wallet={wallet}
        currencies={CURRENCIES}
        maxQuantity={item.quantity ? 5 : 1}
        onConfirm={confirm}
        onGetMore={(id, missing) => { setWallet((w) => ({ ...w, [id]: w[id] + missing })); toast(\`Added \${missing} \${CURRENCIES[id].label} (pretend you bought them)\`); }}
        realMoneyNote="Charged by the App Store. This demo charges nothing."
      />
    </div>
  );
}
`;export{e as default};