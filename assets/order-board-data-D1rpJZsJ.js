var e=`// Sample delivery orders for the Order Board examples.
import type { Order } from "@/components/ui/order-board";
import { Fish, Grain, Pumpkin, Sprout } from "@/docs/art";
import { BuffaloFace, CatFace, DuckFace, Lantern, RabbitFace, Teapot } from "@/docs/art/game";

export const ORDER_HAVE: Record<string, number> = { rice: 14, corn: 5, pumpkin: 2, fish: 3, tea: 1 };

const I = {
  rice: { id: "rice", name: "Rice", icon: <Grain /> },
  corn: { id: "corn", name: "Corn", icon: <Sprout /> },
  pumpkin: { id: "pumpkin", name: "Pumpkin", icon: <Pumpkin /> },
  fish: { id: "fish", name: "River carp", icon: <Fish /> },
  lantern: { id: "lantern", name: "Paper lantern", icon: <Lantern /> },
  teapot: { id: "tea", name: "Jade teapot", icon: <Teapot /> },
};

export function startOrders(now: number): Order[] {
  return [
    { id: "o1", customer: { name: "Granny Lan", portrait: <CatFace /> }, items: [{ ...I.rice, qty: 10 }, { ...I.corn, qty: 3 }], reward: { currencies: { coin: 120 } }, endsAt: now + 6 * 60_000 },
    { id: "o2", customer: { name: "Uncle Bao", portrait: <BuffaloFace /> }, items: [{ ...I.pumpkin, qty: 3 }], reward: { currencies: { coin: 90, gem: 1 } }, endsAt: now + 90_000 },
    { id: "o3", customer: { name: "Little Mei", portrait: <RabbitFace /> }, items: [{ ...I.fish, qty: 2 }, { ...I.rice, qty: 4 }], reward: { currencies: { coin: 70 }, items: [{ ...I.lantern, qty: 1 }] }, endsAt: now + 15 * 60_000 },
    { id: "o4", customer: { name: "Tea merchant", portrait: <DuckFace /> }, items: [{ ...I.teapot, qty: 1 }], reward: { currencies: { gem: 3 } } },
  ];
}

export const moreOrders = (now: number): Order[] => [
  { id: \`n\${now}a\`, customer: { name: "Farmer Tuan" }, items: [{ ...I.corn, qty: 4 }], reward: { currencies: { coin: 55 } }, endsAt: now + 8 * 60_000 },
  { id: \`n\${now}b\`, customer: { name: "Cook Hoa", portrait: <CatFace /> }, items: [{ ...I.fish, qty: 3 }, { ...I.pumpkin, qty: 1 }], reward: { currencies: { coin: 110 } }, endsAt: now + 12 * 60_000 },
];
`;export{e as default};