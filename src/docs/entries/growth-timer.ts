import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "growth-timer", title: "Growth Timer", file: "growth-timer", extraFiles: ["game-core", "economy-core", "button", "glyphs"], dependencies: ["radix-ui"],
  description: "A countdown for anything that takes time: crops, crafting, cooking, building. It shows progress between `startedAt` and `endsAt` as a ring, a bar or a chip, updates live, says \"Ready!\" with a small pop when done and can offer a paid speed-up. Times are absolute epoch ms, like BuffBar.",
  examples: [
    { id: "growth-timer-demo", description: "One end time drives a ring, a bar and a chip. Speed up costs 2 gems and the wallet marks it unaffordable when short. `onComplete` fires once." },
    { id: "growth-timer-variants", title: "Sizes, paused, done and custom format", description: "`size`, `paused`, the done state and `format` for your own time text." },
    { id: "growth-timer-cards", title: "In crafting cards", description: "A bar inside each crafting card, each with its own speed-up price." },
  ],
  usage: `import { GrowthTimer } from "@/components/ui/growth-timer"\n\n<GrowthTimer\n  variant="bar"\n  label="Rice paddy"\n  icon={<Grain />}\n  startedAt={plot.plantedAt}\n  endsAt={plot.endsAt}\n  speedUp={{ cost: { currency: "gem", amount: 2 } }}\n  wallet={wallet}\n  onSpeedUp={() => game.finishNow(plot.id)}\n  onComplete={() => game.markReady(plot.id)}\n/>`,
  props: [
    { name: "startedAt", type: "number", default: "", description: "Start, epoch ms (Date.now() scale)." },
    { name: "endsAt", type: "number", default: "", description: "End, epoch ms." },
    { name: "variant", type: '"ring" | "bar" | "chip"', default: '"ring"', description: "Round dial with the time inside, a labelled progress bar, or a small pill." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Ring 56, 72 or 104 px; bar thickness; chip height." },
    { name: "paused", type: "boolean", default: "false", description: "Freezes the display at the moment it was paused, with a dashed look. Push `endsAt` back by the paused time when you resume." },
    { name: "label", type: "ReactNode", default: "", description: "What is growing. Also names the timer for screen readers (use `ariaLabel` when it is not a string)." },
    { name: "icon", type: "ReactNode", default: "", description: "A React node or an image URL beside the label (bar, chip) or inside the ring." },
    { name: "format", type: "(msLeft) => ReactNode", default: "", description: "Custom time text. Default \"4:32\", \"1:05:09\", \"2d 4h\"." },
    { name: "onComplete", type: "() => void", default: "", description: "Called once when the timer reaches 0 while shown. Not called for a timer already over when it first appeared." },
    { name: "speedUp", type: "{ cost: CurrencyPrice; label? }", default: "", description: "Adds a button with the price (`{ currency: \"gem\", amount: 2 }`). Hidden when done." },
    { name: "onSpeedUp", type: "() => void", default: "", description: "Take the payment and move `endsAt` to now. Not called while `wallet` cannot cover the cost." },
    { name: "wallet / currencies", type: "Wallet / Record<string, Currency>", default: "", description: "Mark an unaffordable speed-up; icons and names for the price. Same objects as CurrencyBar and Shop." },
    { name: "labels", type: "Partial<GrowthTimerLabels>", default: "English", description: "ready, timeLeft (\"{time} left\"), paused, speedUp, announce (\"{label} is ready\")." },
  ],
  notes: [
    "The element has role=\"timer\" with a spoken summary (\"Rice paddy: 4m left\"). Seconds are not announced; finishing is announced once through a polite live region.",
    "Changing `endsAt` (a speed-up, a restart) starts a fresh timer: `onComplete` can fire again for the new end time.",
    "Reduced motion stops the pop and the ring transition.",
  ],
};
