var e=`// Sample stock for the Shop examples: a village general store and gem packs.
import type { ShopItem } from "@/components/ui/shop";
import { Coin, Grain, Pumpkin, Sprout, Tools, Tree } from "@/docs/art";
import { Gem, Hoe, Lantern, StrawHat, Teapot, WateringCan } from "@/docs/art/game";

export type StoreData = { once?: boolean; growMin?: number };

export const STORE_CATEGORIES = [
  { id: "seeds", label: "Seeds", icon: <Sprout /> },
  { id: "tools", label: "Tools", icon: <Tools /> },
  { id: "decor", label: "Decor", icon: <Lantern /> },
  { id: "gems", label: "Gems", icon: <Gem /> },
];

/** \`now\` is passed in so the countdowns start when the example opens. */
export function storeItems(now: number): ShopItem<StoreData>[] {
  const H = 3_600_000;
  return [
    { id: "lantern-set", name: "Festival lantern set", icon: <Lantern />, description: "Six paper lanterns for the mid-autumn night. Hang them along the road.", price: { currency: "coin", amount: 150, was: 200 }, discount: 25, rarity: "rare", category: "decor", featured: true, tag: "Festival deal", endsAt: now + 5 * H + 12 * 60_000, limit: "1 per day", data: { once: false } },
    { id: "rice", name: "Rice seeds", icon: <Grain />, description: "Plant in a flooded paddy. Ready in 4 minutes.", price: { currency: "coin", amount: 20 }, category: "seeds", rarity: "common", data: { growMin: 4 } },
    { id: "corn", name: "Corn seeds", icon: <Sprout />, description: "Tall stalks, sweet ears.", price: { currency: "coin", amount: 36, was: 45 }, discount: 20, category: "seeds", rarity: "uncommon", badge: "New", data: { growMin: 9 } },
    { id: "banana", name: "Banana sapling", icon: <Tree />, description: "Fruits every three days once grown.", price: { currency: "coin", amount: 120 }, category: "seeds", rarity: "uncommon", stock: 3 },
    { id: "pumpkin", name: "Giant pumpkin seeds", icon: <Pumpkin />, description: "Wins ribbons at the harvest fair.", price: { currency: "coin", amount: 260 }, category: "seeds", rarity: "rare", stock: 0 },
    { id: "hoe", name: "Iron hoe", icon: <Hoe />, description: "Tills soil twice as fast as wood.", price: { currency: "coin", amount: 380 }, category: "tools", rarity: "uncommon", data: { once: true } },
    { id: "can", name: "Watering can", icon: <WateringCan />, description: "Waters three tiles in a row.", price: { currency: "coin", amount: 90 }, category: "tools", rarity: "common", owned: true, data: { once: true } },
    { id: "kit", name: "Repair kit", icon: <Tools />, description: "Fixes one tool's durability.", price: { currency: "coin", amount: 15 }, category: "tools", rarity: "common", limit: "10 per day" },
    { id: "hat", name: "Straw hat", icon: <StrawHat />, description: "Keeps the noon sun off.", price: { currency: "coin", amount: 60 }, category: "decor", rarity: "common", data: { once: true } },
    { id: "teapot", name: "Jade teapot", icon: <Teapot />, description: "Guests stay longer when it is on the table.", price: { currency: "coin", amount: 1800 }, category: "decor", rarity: "epic", data: { once: true } },
    { id: "moon-gem", name: "Moon gem", icon: <Gem />, description: "Glows softly on festival nights.", price: { currency: "gem", amount: 25 }, category: "gems", rarity: "legendary", data: { once: true } },
    { id: "lucky", name: "Lucky coin", icon: <Coin />, description: "Rubbing it before a harvest feels right.", price: [{ currency: "gem", amount: 8 }, { currency: "coin", amount: 100 }], category: "gems", rarity: "epic" },
  ];
}

/** A little pile of gems; more gems for bigger packs. */
export function GemPile({ n }: { n: number }) {
  const layouts = [[[24, 14]], [[8, 14], [40, 14]], [[2, 26], [46, 26], [24, 4]], [[2, 28], [46, 28], [12, 4], [36, 4]]];
  const spots = layouts[n - 1];
  return (
    <svg viewBox="0 0 100 80" aria-hidden>
      {spots.map(([x, y], i) => (
        <g key={i} transform={\`translate(\${x} \${y}) scale(0.95)\`}><Gem width="52" height="52" /></g>
      ))}
    </svg>
  );
}

export const GEM_PACKS: ShopItem[] = [
  { id: "starter", name: "Village starter bundle", icon: <GemPile n={3} />, kind: "pack", featured: true, amount: 700, bonus: "+40%", price: { real: "$2.99", was: "$5.99" }, discount: 50, tag: "One time only", limit: "1 per account", description: "700 gems and a free straw hat." },
  { id: "pinch", name: "Pinch of gems", icon: <GemPile n={1} />, kind: "pack", amount: 80, price: { real: "$0.99" } },
  { id: "handful", name: "Handful of gems", icon: <GemPile n={2} />, kind: "pack", amount: 500, bonus: "+10%", price: { real: "$4.99" } },
  { id: "basket", name: "Basket of gems", icon: <GemPile n={3} />, kind: "pack", amount: 1200, bonus: "+20%", price: { real: "$9.99" }, tag: "Best value" },
  { id: "cart", name: "Cart of gems", icon: <GemPile n={4} />, kind: "pack", amount: 2600, bonus: "+30%", price: { real: "$19.99" } },
];
`;export{e as default};