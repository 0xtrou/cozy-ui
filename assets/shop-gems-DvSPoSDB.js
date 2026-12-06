var e=`import { toast } from "sonner";
import { Shop } from "@/components/ui/shop";
import { GEM_PACKS } from "./shop-data";

export default function Demo() {
  return (
    <Shop
      title="Gem shop"
      items={GEM_PACKS}
      cardSize={150}
      onBuy={(pack) => toast(\`Open your payment sheet for \${String(pack.name)}\`, { description: "Charging real money is up to your game (App Store, Google Play or Stripe)." })}
    />
  );
}
`;export{e as default};