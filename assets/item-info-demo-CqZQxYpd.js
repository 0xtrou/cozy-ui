var e=`import { ItemInfo } from "@/components/ui/item-info";
import { ITEMS } from "./game-data";

export default function ItemInfoDemo() {
  return (
    <div className="flex w-full flex-wrap items-stretch justify-center gap-4">
      <ItemInfo
        item={ITEMS.hat2}
        compareTo={ITEMS.hat}
        formatValue={(v) => \`\${v} coins\`}
        actions={[
          { id: "equip", label: "Equip", variant: "reward", shortcut: "E" },
          { id: "sell", label: "Sell", variant: "secondary" },
          { id: "drop", label: "Drop", variant: "ghost" },
        ]}
      >
        <p className="m-0 text-xs text-text-muted">Compared with your Straw hat.</p>
      </ItemInfo>
      <ItemInfo item={ITEMS.gem} variant="compact" formatValue={(v) => \`\${v} coins\`} />
    </div>
  );
}
`;export{e as default};