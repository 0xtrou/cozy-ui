var e=`import { OrderBoard, type Order } from "@/components/ui/order-board";
import { Grain, Pumpkin } from "@/docs/art";
import { CatFace, DuckFace, Lantern } from "@/docs/art/game";
import { ORDER_HAVE } from "./order-board-data";

// Every state side by side: urgent (under \`urgentBelow\`), missing items, delivered stamp and expired stamp.
const now = Date.now();
const orders: Order[] = [
  { id: "a", customer: { name: "Granny Lan", portrait: <CatFace /> }, items: [{ id: "rice", name: "Rice", icon: <Grain />, qty: 6 }], reward: { currencies: { coin: 60 } }, endsAt: now + 45_000 },
  { id: "b", customer: { name: "Uncle Bao" }, items: [{ id: "pumpkin", name: "Pumpkin", icon: <Pumpkin />, qty: 5 }], reward: { currencies: { coin: 200 }, items: [{ id: "lantern", name: "Paper lantern", icon: <Lantern />, qty: 2 }] }, endsAt: now + 3_600_000 * 5 },
  { id: "c", customer: { name: "Tea merchant", portrait: <DuckFace /> }, items: [{ id: "rice", name: "Rice", icon: <Grain />, qty: 2 }], reward: { currencies: { gem: 2 } }, status: "delivered" },
  { id: "d", customer: { name: "Little Mei" }, items: [{ id: "rice", name: "Rice", icon: <Grain />, qty: 2 }], reward: { currencies: { coin: 30 } }, status: "expired" },
];

export default function Demo() {
  return <OrderBoard orders={orders} have={ORDER_HAVE} urgentBelow={60_000} cardSize={230} onDeliver={() => {}} onDiscard={() => {}} labels={{ deliver: "Hand over" }} />;
}
`;export{e as default};