import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "perk-picker", title: "Perk Picker", file: "perk-picker", extraFiles: ["game-core", "button"], dependencies: ["radix-ui", "class-variance-authority"],
  description: "A \"Level up! Pick one\" screen: a few perk cards pop in, the player chooses one and confirms. Rarity colours the card edge, upgrades show \"Lv 2 → 3\" or \"New\", and the game can offer rerolls and a skip. Cards are a row on wide containers and a vertical list on narrow ones. Controlled or uncontrolled, with radiogroup keyboard support.",
  examples: [
    { id: "perk-picker-demo", description: "Three village perks of different rarities. Reroll (2 left) deals a new set and replays the reveal, Skip hands out coins, Take it confirms with a toast. Double-click or press Enter on a card to confirm it." },
    { id: "perk-picker-list", title: "List in a narrow card", description: "`variant=\"list\"` forces the vertical layout. Without it the picker switches by the width of its own container, not the screen." },
    { id: "perk-picker-locked", title: "Controlled, new and locked", description: "`value` and `onValueChange` keep the choice in your state. `locked` can be a reason string. A perk with `level: 0` shows \"New\"." },
  ],
  usage: `import { PerkPicker, type Perk } from "@/components/ui/perk-picker"\n\nconst perks: Perk[] = [\n  { id: "paddy", name: "Wider paddy", icon: <PaddyIcon />, rarity: "common", level: 1, maxLevel: 5, description: "Every plot grows bigger." },\n  { id: "net", name: "Lucky net", icon: "/icons/net.png", rarity: "rare", description: "Golden carp swim by." },\n]\n\n<PerkPicker\n  title="Level up!"\n  perks={perks}\n  rerolls={2}\n  onReroll={() => setPerks(drawPerks())}\n  onSkip={() => addCoins(50)}\n  skipLabel="Skip, +50 coins"\n  onConfirm={(perk) => applyPerk(perk.id)}\n/>`,
  props: [
    { name: "perks", type: "Perk<T>[]", default: "", description: "{ id, name, label?, icon?, description?, rarity?, tags?, level?, maxLevel?, stats?, locked?, data? }. `icon` is a React node or an image URL. A new array with different ids replays the reveal." },
    { name: "value / defaultValue / onValueChange", type: "string | null / (id, perk) => void", default: "null", description: "The chosen perk id. Arrow keys, click and tap change it." },
    { name: "onConfirm / confirmLabel", type: "(perk) => void / ReactNode", default: '"Take it"', description: "Setting onConfirm shows the confirm button. Double-click and Enter on a card confirm too." },
    { name: "title / subtitle", type: "ReactNode", default: '"Pick a perk"', description: "Heading and the line under it." },
    { name: "rerolls / onReroll", type: "number / () => void", default: "", description: "Shows \"Reroll (2)\"; disabled at 0. The game decides the new perks and passes a new `perks` array." },
    { name: "onSkip / skipLabel", type: "() => void / ReactNode", default: '"Skip"', description: "A secondary way out, e.g. \"Skip, +50 coins\"." },
    { name: "variant", type: '"cards" | "list"', default: "auto", description: "Auto uses cards when the container is at least 560px wide and a list below that." },
    { name: "renderPerk", type: "(perk, { selected, locked, index }) => ReactNode", default: "", description: "Replace the inside of a card; frame, selection and keyboard stay." },
    { name: "rarities", type: "Record<string, { label, color }>", default: "DEFAULT_RARITIES", description: "Your own rarity names and colours." },
    { name: "labels", type: "Partial<PerkPickerLabels>", default: "English", description: "title, new, upgrade (\"Lv {from} → {to}\"), max, confirm, reroll, skip, chosen (\"{name} chosen\"), locked, empty." },
  ],
  notes: [
    "Keyboard: the cards are a radio group. Arrow keys, Home and End move and select, Space selects, Enter selects and confirms. The choice is announced through a polite live region.",
    "The picker holds no rules. After a reroll or a confirm, pass a new `perks` array; an uncontrolled choice that is no longer offered is cleared.",
    "Reduced motion removes the staggered pop-in.",
  ],
};
