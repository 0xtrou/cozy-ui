var e=`import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CurrencyBar } from "@/components/ui/currency-bar";
import { spend, type Wallet } from "@/components/ui/economy-core";
import { Shop, type ShopItem } from "@/components/ui/shop";
import { STORE_CATEGORIES, storeItems, type StoreData } from "./shop-data";

export default function Demo() {
  const [items, setItems] = React.useState<ShopItem<StoreData>[]>(() => storeItems(Date.now()));
  const [wallet, setWallet] = React.useState<Wallet>({ coin: 1250, gem: 40 });
  const [refreshAt] = React.useState(() => Date.now() + 3 * 3_600_000 + 12 * 60_000);

  const buy = (item: ShopItem<StoreData>) => {
    const next = spend(wallet, item.price);
    if (!next) return;
    setWallet(next);
    setItems((all) => all.map((i) => (i.id !== item.id ? i : { ...i, owned: i.data?.once ? true : i.owned, stock: i.stock != null ? i.stock - 1 : i.stock })));
    toast.success(\`Bought \${item.label ?? String(item.name)}\`);
  };

  return (
    <Shop
      title="Village general store"
      items={items}
      wallet={wallet}
      categories={STORE_CATEGORIES}
      refreshAt={refreshAt}
      onBuy={buy}
      headerEnd={
        <div className="flex flex-wrap items-center gap-3">
          <CurrencyBar wallet={wallet} size="sm" />
          <Button size="sm" variant="outline" onClick={() => setWallet((w) => ({ ...w, coin: (w.coin ?? 0) + 500 }))}>+500 coins</Button>
        </div>
      }
    />
  );
}
`;export{e as default};