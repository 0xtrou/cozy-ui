var e=`import * as React from "react";
import { toast } from "sonner";
import { Shop } from "@/components/ui/shop";
import { STORE_CATEGORIES, storeItems } from "./shop-data";

const items = storeItems(Date.now());

/** Controlled tab, sorted by price, Vietnamese labels, and a custom card body. */
export default function Demo() {
  const [category, setCategory] = React.useState("seeds");
  const cost = (i: (typeof items)[number]) => { const p = Array.isArray(i.price) ? i.price[0] : i.price; return typeof p === "object" && "amount" in p ? p.amount : 0; };

  return (
    <Shop
      title="Tiệm tạp hóa"
      items={items}
      wallet={{ coin: 100, gem: 3 }}
      categories={STORE_CATEGORIES}
      category={category}
      onCategoryChange={setCategory}
      sort={(a, b) => cost(a) - cost(b)}
      columns={3}
      onBuy={(item) => toast.success(\`Đã mua \${item.label ?? String(item.name)}\`)}
      onSelect={(item) => toast(\`Chi tiết: \${item.label ?? String(item.name)}\`)}
      labels={{ buy: "Mua", soldOut: "Hết hàng", owned: "Đã có", all: "Tất cả", left: (n) => \`Còn \${n}\`, endsIn: (t) => \`Còn \${t}\`, notEnough: "không đủ tiền" }}
      renderItem={(item, state) => (
        <>
          <span className="cz-shop__art">{item.icon}</span>
          <span className="cz-shop__name">{item.name}</span>
          {item.data?.growMin != null && <span className="cz-shop__limit">Chín sau {item.data.growMin} phút</span>}
          {state.lowStock && <span className="cz-shop__stock">Còn {item.stock}</span>}
        </>
      )}
    />
  );
}
`;export{e as default};