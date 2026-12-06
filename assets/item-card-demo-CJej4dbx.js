var e=`import { toast } from "sonner";
import { ItemCard } from "@/components/ui/item-card";
import { CARDS } from "./game-data";

export default function ItemCardDemo() {
  return (
    <div className="flex w-full flex-wrap items-start justify-center gap-6">
      {[CARDS[0], CARDS[1], CARDS[3]].map((card) => (
        <ItemCard key={card.id} card={card} size="md" onSelect={(c) => toast(\`Played \${c.name}\`)} />
      ))}
    </div>
  );
}
`;export{e as default};