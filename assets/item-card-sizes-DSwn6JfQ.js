var e=`import { ItemCard } from "@/components/ui/item-card";
import { CARDS } from "./game-data";

export default function ItemCardSizes() {
  return (
    <div className="flex w-full flex-wrap items-end justify-center gap-6">
      <ItemCard card={CARDS[4]} size="sm" />
      <ItemCard card={CARDS[2]} size="md" flipOnClick />
      <ItemCard card={CARDS[5]} size={180} owned={false} />
    </div>
  );
}
`;export{e as default};