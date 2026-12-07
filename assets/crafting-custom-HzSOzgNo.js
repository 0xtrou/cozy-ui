var e=`import * as React from "react";
import { Crafting, type Recipe } from "@/components/ui/crafting";
import { RECIPES, START_HAVE } from "./crafting-data";

// Controlled selection, no search, a quantity cap and Vietnamese labels.
export default function Demo() {
  const [id, setId] = React.useState<string | null>("lantern");
  const [last, setLast] = React.useState("");
  return (
    <div className="grid w-full gap-3">
      <Crafting
        recipes={RECIPES}
        have={START_HAVE}
        search={false}
        selectedId={id}
        onSelectedChange={(r) => setId(r.id)}
        onCraft={(r: Recipe, qty) => setLast(\`Làm \${qty}× \${r.name}\`)}
        maxQty={5}
        labels={{
          recipes: "Công thức", all: "Tất cả", pick: "Chọn một công thức", ingredients: "Nguyên liệu", makes: "Làm ra", time: "Thời gian", craft: "Chế tạo",
          craftQty: "Chế tạo ×{qty}", quantity: "Số lượng", decrease: "Bớt", increase: "Thêm", ready: "Đủ", missing: "Thiếu nguyên liệu", haveOf: "{have} trên {need}",
        }}
      />
      <p className="text-sm text-[var(--cz-text-muted)]" aria-live="polite">{last || "Quantity is capped at 5 and at what the player can make."}</p>
    </div>
  );
}
`;export{e as default};