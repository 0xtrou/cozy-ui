var e=`import { useState } from "react";
import { Inventory, type InventorySlots } from "@/components/ui/inventory";
import { ITEMS } from "./game-data";

export default function InventoryHotbar() {
  const [bar, setBar] = useState<InventorySlots>([ITEMS.hoe, ITEMS.can, { ...ITEMS.rice, corner: "3" }, { ...ITEMS.fish, corner: "4" }, null, null, null, null]);
  const [active, setActive] = useState(0);
  return (
    <Inventory
      label="Hotbar"
      items={bar}
      onItemsChange={setBar}
      columns={8}
      slotSize={56}
      selected={active}
      onSelect={(_, i) => setActive(i)}
      onActivate={(item) => console.log("use", item.name)}
      style={{ padding: 8 }}
    />
  );
}
`;export{e as default};