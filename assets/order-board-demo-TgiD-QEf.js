var e=`import * as React from "react";
import { CurrencyBar } from "@/components/ui/currency-bar";
import { OrderBoard, type Order } from "@/components/ui/order-board";
import type { Wallet } from "@/components/ui/economy-core";
import { moreOrders, ORDER_HAVE, startOrders } from "./order-board-data";

export default function Demo() {
  const [orders, setOrders] = React.useState<Order[]>(() => startOrders(Date.now()));
  const [have, setHave] = React.useState(ORDER_HAVE);
  const [wallet, setWallet] = React.useState<Wallet>({ coin: 250, gem: 4 });
  const [refreshAt, setRefreshAt] = React.useState(() => Date.now() + 45_000);

  const deliver = (order: Order) => {
    // The game takes the items, pays the reward and marks the order.
    setHave((h) => { const n = { ...h }; for (const it of order.items) n[it.id] = (n[it.id] ?? 0) - it.qty; return n; });
    setWallet((w) => { const n = { ...w }; for (const [c, a] of Object.entries(order.reward.currencies ?? {})) n[c] = (n[c] ?? 0) + a; return n; });
    setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status: "delivered" } : o)));
    setTimeout(() => setOrders((list) => list.filter((o) => o.id !== order.id)), 2600);
  };

  return (
    <div className="grid w-full gap-4">
      <CurrencyBar wallet={wallet} />
      <OrderBoard
        title="Village orders"
        orders={orders}
        have={have}
        onDeliver={deliver}
        onDiscard={(o) => setOrders((list) => list.filter((x) => x.id !== o.id))}
        refreshAt={refreshAt}
        onRefresh={() => { setOrders((list) => [...list, ...moreOrders(Date.now())]); setRefreshAt(Date.now() + 45_000); }}
      />
    </div>
  );
}
`;export{e as default};