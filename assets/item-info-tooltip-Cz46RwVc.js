var e=`import { ItemSlot } from "@/components/ui/game-core";
import { ItemTooltip } from "@/components/ui/item-info";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ITEMS } from "./game-data";

export default function ItemInfoTooltip() {
  const row = [ITEMS.rice, ITEMS.pumpkin, ITEMS.coin, ITEMS.gem, ITEMS.lantern];
  return (
    <TooltipProvider>
      <div className="flex flex-wrap gap-2">
        {row.map((item) => (
          <ItemTooltip key={item.id} item={item} side="top" formatValue={(v) => \`\${v} coins\`}>
            <ItemSlot item={item} aria-label={item.name} />
          </ItemTooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
`;export{e as default};