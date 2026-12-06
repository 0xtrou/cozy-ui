var e=`import { Button } from "@/components/ui/button";
import { PurchaseDialog } from "@/components/ui/purchase-dialog";
import { StatBar } from "@/components/ui/game-core";
import { CURRENCIES, SHOP_ITEMS } from "./economy-data";

// A price in two currencies, a details slot, and translated labels.
export default function Multi() {
  const item = { ...SHOP_ITEMS[1], price: [{ currency: "coin", amount: 600 }, { currency: "gem", amount: 12 }] };
  return (
    <PurchaseDialog
      trigger={<Button variant="reward">Mua ấm trà ngọc</Button>}
      item={item}
      wallet={{ coin: 1250, gem: 10 }}
      currencies={CURRENCIES}
      onGetMore={() => {}}
      onConfirm={() => new Promise((r) => setTimeout(r, 800))}
      renderDetails={() => <StatBar label="Charm" value={8} max={10} />}
      labels={{ title: "Mua món này?", confirm: "Mua", cancel: "Thôi", balance: "Có", need: "Còn thiếu {amount} {currency}", getMore: "Nạp thêm", total: "Tổng", successTitle: "Xong rồi!", success: "Đã mua {quantity}× {name}", close: "Đóng" }}
    />
  );
}
`;export{e as default};