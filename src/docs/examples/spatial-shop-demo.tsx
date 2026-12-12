import * as React from "react";
import { SpatialShop, type SpatialShopItem } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";
import { Coin, Grain } from "@/docs/art";
import { Lantern, Teapot } from "@/docs/art/game";
import { CURRENCIES, START_WALLET } from "@/docs/examples/economy-data";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
const SHOP_AT: [number, number, number] = [0, STAGE.floor + (STAGE.top - STAGE.floor) * 0.46, 0.02];

const ITEMS: SpatialShopItem[] = [
  { id: "lantern", name: "Paper lantern", icon: <Lantern />, category: "decor", price: { currency: "coin", amount: 45 } },
  { id: "teapot", name: "Jade teapot", icon: <Teapot />, category: "decor", price: { currency: "coin", amount: 1320 } },
  { id: "rice", name: "Rice seeds", icon: <Grain />, category: "seeds", price: { currency: "coin", amount: 20 } },
  { id: "gift", name: "Daily gift", icon: <Coin />, category: "seeds", price: "free" },
];

export default function SpatialShopDemo() {
  const [wallet, setWallet] = React.useState(START_WALLET);
  const [status, setStatus] = React.useState("Choose a tab, then buy something");
  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <CozyConsole />
      <SpatialShop
        id="demo-shop"
        title="Village shop"
        items={ITEMS}
        wallet={wallet}
        currencies={CURRENCIES}
        categories={[{ id: "decor", label: "Decor" }, { id: "seeds", label: "Seeds" }]}
        cardSize={120}
        columns={3}
        position={SHOP_AT}
        scale={0.42}
        onCategoryChange={(id) => setStatus(`Showing ${id === "all" ? "everything" : id}`)}
        onBuy={(item) => {
          const cost = typeof item.price === "object" && "amount" in item.price ? item.price.amount : 0;
          setWallet((w) => ({ ...w, coin: (w.coin ?? 0) - cost }));
          setStatus(`Bought ${item.name}`);
        }}
      />
    </SpatialDemoFrame>
  );
}
