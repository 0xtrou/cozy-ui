import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "quest-log", title: "Quest Log", file: "quest-log", extraFiles: ["game-core", "economy-core", "reward-core", "button", "tabs", "dialog", "glyphs"], dependencies: ["radix-ui", "class-variance-authority"],
  description: "A quest journal. A list with Active and Completed tabs (with counts) next to a details panel: objectives with progress, rewards (currencies and items), time left and who gave the quest. Buttons to claim finished quests, track them for the HUD and abandon active ones (with a confirm). On a phone the details replace the list with a back button. `QuestTracker` is the compact HUD companion that lists the tracked quests and their objectives. The game owns every quest and its status.",
  examples: [
    { id: "quest-log-demo", description: "Select a quest, pin it, abandon one, and claim the finished carp quest. \"Work on Planting season\" adds progress until the quest completes. The game flips `status`, pays out and shows a toast." },
    { id: "quest-log-tracker", title: "HUD tracker", description: "`QuestTracker` in the corner of a scene: only quests with `tracked: true` that are active or complete." },
    { id: "quest-log-phone", title: "Phone layout", description: "In a box narrower than 640 px the log is a stacked view: pick a quest, read the details, go back." },
  ],
  usage: `import { QuestLog, QuestTracker, type Quest } from "@/components/ui/quest-log"\n\nconst quests: Quest[] = [\n  {\n    id: "paddy", title: "Planting season", status: "active", tracked: true,\n    giver: { name: "Auntie Mei", icon: <RabbitFace /> },\n    endsAt: Date.now() + 3 * 3_600_000,\n    objectives: [{ id: "sow", label: "Sow rice seeds", current: 6, target: 10 }],\n    rewards: [{ currency: "coin", amount: 120 }, { item: rice }],\n  },\n]\n\n<QuestLog\n  quests={quests}\n  onClaim={(q) => game.claim(q.id)}\n  onTrack={(q, tracked) => game.track(q.id, tracked)}\n  onAbandon={(q) => game.abandon(q.id)}\n/>\n\n// HUD, anywhere on screen\n<QuestTracker quests={quests} />`,
  props: [
    { name: "quests", type: "Quest<T>[]", default: "", description: "{ id, title, description?, giver?: { name, icon? }, category?, objectives: { id, label, current, target }[], rewards?: Reward[], status, endsAt?, tracked?, data? }. status is \"active\", \"complete\", \"claimed\" or \"failed\"." },
    { name: "rewards (in a quest)", type: "({ currency, amount } | { item, quantity? })[]", default: "", description: "Currency ids match the `currencies` map; items are `GameItem`s." },
    { name: "currencies", type: "Record<string, Currency>", default: "coin, gem", description: "Names and icons for reward currencies." },
    { name: "selectedId / defaultSelectedId / onSelect", type: "string | null / (quest | null) => void", default: "", description: "Selected quest. `onSelect(null)` is the phone back button. With nothing selected, wide boxes show the first quest in the tab." },
    { name: "filter / defaultFilter / onFilterChange", type: '"active" | "completed"', default: '"active"', description: "The tab. Active holds active and complete quests, Completed holds claimed and failed ones." },
    { name: "onClaim", type: "(quest) => void", default: "", description: "Claim button, shown only when status is \"complete\". Set the status to \"claimed\" and pay out." },
    { name: "onTrack", type: "(quest, tracked) => void", default: "", description: "Pin button for active and complete quests. Update `tracked`. Hidden without it." },
    { name: "onAbandon", type: "(quest) => void", default: "", description: "Shown for active quests; asks for confirmation first. Hidden without it." },
    { name: "height", type: "number | string", default: "460", description: "Height of the scrolling list and details." },
    { name: "labels", type: "Partial<QuestLogLabels>", default: "English", description: "log, active, completed, empty, pick, back, objectives, rewards, from, timeLeft, expired, noLimit, summary, progress, ready, claimed, failed, track, tracking, claim, abandon, abandonTitle, abandonBody, abandonConfirm, abandonCancel, tracker, turnIn." },
    { name: "QuestTracker: quests", type: "Quest<T>[]", default: "", description: "Pass all quests; shows the tracked ones that are active or complete." },
    { name: "QuestTracker: max / showObjectives / title / onSelect", type: "number / boolean / ReactNode / (quest) => void", default: "3 / true / none / none", description: "How many quests, whether to list objectives (otherwise one overall bar), a heading, and a click handler for the quest names." },
  ],
  notes: [
    "Time left is a live countdown to `endsAt`. When it passes, the details say \"Out of time\"; changing the status is up to the game.",
    "Claim, track and abandon only call back. Nothing changes until your state does.",
    "`QuestTracker` renders nothing when no quest is tracked. Give it a `className` to place it, e.g. `absolute right-3 top-3`.",
  ],
};
