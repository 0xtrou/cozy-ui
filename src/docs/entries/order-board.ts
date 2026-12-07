import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "order-board", title: "Order Board", file: "order-board", extraFiles: ["game-core", "economy-core", "button"], dependencies: ["class-variance-authority", "radix-ui"],
  description: "A board of delivery orders pinned like paper notes. Each note shows who asked, the items they need with have / need (missing in red), the reward in currencies and items, and the time left (it turns urgent and blinks under a threshold). Deliver is enabled only when everything is in stock. Delivered orders get a stamp. An optional header counts down to the next batch of orders.",
  examples: [
    { id: "order-board-demo", description: "Deliver an order and the stock drops, the wallet grows and the note is stamped, then leaves. Discard removes one. After 45 seconds `onRefresh` brings new orders. Uncle Bao's pumpkins run out in 90 seconds." },
    { id: "order-board-states", title: "Every state", description: "Urgent timer, missing items, delivered stamp, expired stamp, an item reward and a custom `labels.deliver`." },
  ],
  usage: `import { OrderBoard, type Order } from "@/components/ui/order-board"\n\nconst orders: Order[] = [\n  {\n    id: "o1", customer: { name: "Granny Lan", portrait: <CatFace /> },\n    items: [{ id: "rice", name: "Rice", icon: <Grain />, qty: 10 }],\n    reward: { currencies: { coin: 120 } },\n    endsAt: Date.now() + 360_000,\n  },\n]\n\n<OrderBoard\n  orders={orders}\n  have={{ rice: 14 }}\n  onDeliver={(order) => game.deliver(order.id)}\n  onDiscard={(order) => game.discard(order.id)}\n/>`,
  props: [
    { name: "orders", type: "Order<T>[]", default: "", description: "{ id, customer: { name, portrait? }, items: { id, name, icon?, qty }[], reward: { currencies?, items? }, endsAt?, status?, data? }. `reward.currencies` is like a wallet: { coin: 120, gem: 2 }." },
    { name: "have", type: "Record<string, number>", default: "", description: "What the player has, keyed by item `id`." },
    { name: "currencies", type: "Record<string, Currency>", default: "DEFAULT_CURRENCIES", description: "Names and icons of your currencies." },
    { name: "onDeliver", type: "(order) => void", default: "", description: "Deliver was pressed. Only called when everything is in stock and the order is open. Take the items and pay the reward in your game, then set `status` to \"delivered\"." },
    { name: "onDiscard", type: "(order) => void", default: "", description: "Shows a discard button on orders that are not delivered." },
    { name: "refreshAt / onRefresh", type: "number / () => void", default: "", description: "Epoch ms of the next batch. The header shows \"New orders in 0:45\"; `onRefresh` is called once when it passes. Set a new `refreshAt` after." },
    { name: "urgentBelow", type: "number", default: "120000", description: "Time left, in ms, under which the countdown turns urgent." },
    { name: "title", type: "ReactNode", default: "", description: "Header text." },
    { name: "cardSize", type: "number", default: "260", description: "Smallest note width in px; notes grow to fill the row." },
    { name: "emptyText", type: "ReactNode", default: '"No orders right now."', description: "Shown when `orders` is empty." },
    { name: "labels", type: "Partial<OrderBoardLabels>", default: "English", description: "board, deliver, needs, reward, timeLeft, noLimit, delivered, expired, discard, missing, newOrdersIn, empty." },
    { name: "canDeliver(order, have)", type: "function", default: "", description: "Exported helper: true when `have` covers every item of the order." },
  ],
  notes: [
    "`status` is yours: the board shows \"open\" notes as expired when `endsAt` has passed, but it never deletes anything. Remove orders in your own state.",
    "The note tilt is decorative and straightens on hover. Reduced motion removes the tilt change, the urgent blink and the stamp animation.",
  ],
};
