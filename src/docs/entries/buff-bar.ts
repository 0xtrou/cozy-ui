import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "buff-bar", title: "Buff Bar", file: "buff-bar", extraFiles: ["game-core", "tooltip"], dependencies: ["radix-ui"],
  description: "Active effects on the HUD. Each buff or debuff is a round icon with a countdown ring, a short time label (\"4:32\", \"2h\"), a stacks badge and a tooltip with the name, description, source and time left. Debuffs use the danger colour, and under 10 seconds an icon gently blinks. Timers use absolute end times.",
  examples: [
    { id: "buff-bar-demo", description: "Well fed, a Rainy day debuff, a permanent Festival spirit with 3 stacks and a 12 second Tea break. `onExpire` removes each buff when its timer ends; the buttons add and refresh. Hover, focus or tap an icon." },
    { id: "buff-bar-sizes", title: "Sizes, overflow and vertical", description: "`size`, `max` with a \"+n\" chip that lists the rest, `orientation=\"vertical\"` and `sort=\"none\"`." },
  ],
  usage: `import { BuffBar, type Buff } from "@/components/ui/buff-bar"\n\nconst buffs: Buff[] = [\n  { id: "fed", name: "Well fed", icon: <BowlIcon />, endsAt: Date.now() + 120_000, duration: 120_000, source: "Rice dumplings" },\n  { id: "rain", name: "Rainy day", kind: "debuff", endsAt: Date.now() + 45_000, duration: 45_000 },\n  { id: "fest", name: "Festival spirit", stacks: 3 },\n]\n\n<BuffBar buffs={buffs} onExpire={(b) => removeBuff(b.id)} />`,
  props: [
    { name: "buffs", type: "Buff<T>[]", default: "", description: "{ id, name, label?, icon?, description?, kind?, stacks?, endsAt?, duration?, source?, data? }. No endsAt means permanent. `icon` is a React node or an image URL." },
    { name: "onExpire", type: "(buff) => void", default: "", description: "Called once when a timer reaches 0. Remove the buff from `buffs`; until then it is hidden." },
    { name: "onSelect", type: "(buff) => void", default: "", description: "Makes the icons buttons." },
    { name: "max", type: "number", default: "all", description: "Icons shown; the rest go into a \"+n\" chip with a tooltip list." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "40, 52 or 64 px icons." },
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "Direction of the row." },
    { name: "sort", type: '"time" | "none"', default: '"time"', description: "\"time\": debuffs first, then the soonest to end, permanent last. \"none\" keeps your order." },
    { name: "emptyText", type: "ReactNode", default: "", description: "Shown when empty. Without it the component renders nothing." },
    { name: "labels", type: "Partial<BuffBarLabels>", default: "English", description: "bar, timeLeft (\"{time} left\"), permanent, debuff, source, more (\"{count} more effects\")." },
  ],
  notes: [
    "Without `duration` the ring starts full when the buff is first shown and empties until `endsAt`.",
    "Tooltips open on hover and keyboard focus; a tap opens and closes them on touch screens. The component has its own TooltipProvider.",
    "Reduced motion stops the blink and the ring transition.",
  ],
};
