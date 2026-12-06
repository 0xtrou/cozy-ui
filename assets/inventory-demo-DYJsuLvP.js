var e=`import { useState } from "react";
import { Inventory, type InventorySlots } from "@/components/ui/inventory";
import { ItemInfo } from "@/components/ui/item-info";
import { BAG, CATEGORIES, SORTS } from "./game-data";

export default function InventoryDemo() {
  const [items, setItems] = useState<InventorySlots>(BAG);
  const [selected, setSelected] = useState<number | null>(2);
  const item = selected != null ? items[selected] : null;
  return (
    <div className="flex w-full flex-wrap items-stretch justify-center gap-4">
      <Inventory
        title="Backpack"
        items={items}
        onItemsChange={(next) => setItems(next)}
        slots={24}
        lockedFrom={18}
        columns={6}
        selected={selected}
        onSelect={(_, i) => setSelected(i)}
        categories={CATEGORIES}
        search
        sorts={SORTS.slice(0, 1)}
        formatValue={(v) => \`\${v} coins\`}
      />
      {item ? (
        <ItemInfo
          item={item}
          formatValue={(v) => \`\${v} coins\`}
          actions={[
            { id: "use", label: "Use", variant: "reward", shortcut: "E" },
            { id: "sell", label: "Sell", variant: "secondary" },
          ]}
        />
      ) : (
        <p className="m-0 max-w-[240px] text-sm text-text-muted">Pick a slot. Drag items to move them; drop a stack on the same item to merge.</p>
      )}
    </div>
  );
}
`;export{e as default};