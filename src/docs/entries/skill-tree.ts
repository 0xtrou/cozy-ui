import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "skill-tree", title: "Skill Tree", file: "skill-tree", extraFiles: ["game-core", "button"], dependencies: ["radix-ui", "class-variance-authority"],
  description: "A talent tree: skills on a grid, lines for prerequisites, points to spend. Nodes show their state at a glance (locked with a padlock, available with a soft glow, learned in the branch colour, maxed with a gold ring), multi-rank nodes show \"2/3\", and picking a node opens its details in a side panel (a bottom sheet on phones). Your game owns the ranks and the point balance; the tree tells you what changed. Big trees scale to the box and can be dragged and zoomed.",
  examples: [
    { id: "skill-tree-demo", description: "A farmer's tree with three branches. Click a node for details, press Learn (or double-click, or Enter on a focused node). Refunds are allowed unless another learned skill needs the node. +1 point and Level up unlock more; the keystone needs level 4 and a skill from each side." },
    { id: "skill-tree-simple", title: "Minimum props", description: "Only `nodes` and a height. No points means unlimited, `pannable={false}` scales the tree to fit the box, and the tree keeps the ranks itself." },
  ],
  usage: `import { SkillTree, canLearn, canRefund, spentPoints, type SkillNode } from "@/components/ui/skill-tree"\n\nconst nodes: SkillNode[] = [\n  { id: "till", name: "Tilling", x: 1, y: 0, maxRank: 3, branch: "fields", rankText: (r) => \`+\${r * 10}% speed\` },\n  { id: "irrigation", name: "Irrigation", x: 0, y: 1, requires: ["till"], kind: "notable", branch: "fields" },\n]\n\nconst [ranks, setRanks] = useState({})\nconst points = totalPoints - spentPoints(ranks, nodes)\n\n<SkillTree\n  nodes={nodes}\n  branches={{ fields: { label: "Fields", color: "#8DB84A" } }}\n  ranks={ranks}\n  onRanksChange={(next, change) => setRanks(next)}\n  points={points}\n  allowRefund\n  onReset={() => setRanks({})}\n/>`,
  props: [
    { name: "nodes", type: "SkillNode<T>[]", default: "", description: "{ id, name, label?, icon?, description?, x, y, requires?, requiresAny?, maxRank?, cost?, kind?, branch?, rankText?, requiresLevel?, data? }. x and y are grid cells (column, row); the tree is cropped to the cells in use." },
    { name: "requires / requiresAny", type: "string[]", default: "", description: "Node ids. `requires`: all must be learned (rank 1 or more). `requiresAny`: at least one. Both can be used on one node." },
    { name: "maxRank / cost", type: "number / number | number[]", default: "1 / 1", description: "Ranks, and points per rank: one number, or one entry per rank (the last repeats), e.g. [1, 1, 2]." },
    { name: "kind", type: '"small" | "notable" | "keystone"', default: '"small"', description: "Circle, rounded square, big diamond." },
    { name: "rankText", type: "(rank) => ReactNode", default: "", description: "Effect at a rank. The details show it for the current and the next rank." },
    { name: "branches / legend", type: "Record<string, { label, color?, icon? }> / boolean", default: "- / true", description: "Colours by `node.branch` (default: a palette colour per branch). The legend shows when branches are given." },
    { name: "ranks / defaultRanks / onRanksChange", type: "Record<string, number>", default: "{}", description: "Ranks per node id. `onRanksChange(next, { id, from, to, node })` fires after each learn or refund; in controlled mode apply `next`." },
    { name: "points", type: "number", default: "unlimited", description: "Points the player can spend. Learning is disabled when the next rank costs more. The tree does not subtract: use `total - spentPoints(ranks, nodes)`. A number shows the counter." },
    { name: "level", type: "number", default: "", description: "Player level for `requiresLevel` (no level means no check)." },
    { name: "allowRefund", type: "boolean", default: "false", description: "Adds a Refund button to the details. Blocked while a learned node depends on the node." },
    { name: "onReset", type: "() => void | boolean", default: "", description: "Shows a Reset all button (disabled with nothing learned); the game decides the cost. Uncontrolled ranks are cleared too, unless you return false." },
    { name: "selected / defaultSelected / onSelect", type: "string | null / (node | null) => void", default: "none", description: "Selected node id and callback with the node (null when closed)." },
    { name: "cellSize / height", type: "number / number | string", default: "88 / 480", description: "Pixels between cells at zoom 1, and the box height. The tree scales down to the box width, but not below 80%." },
    { name: "pannable", type: "boolean", default: "true", description: "Drag to pan and zoom (buttons, Ctrl or ⌘ + wheel) when the tree is bigger than the box. False scales the whole tree to fit." },
    { name: "renderNode / renderDetails", type: "(node, state) => ReactNode", default: "", description: "Replace a node's icon area or the whole details panel. `state` has status, rank, maxRank, cost, learnable, refundable, learn() and refund()." },
    { name: "labels", type: "Partial<SkillTreeLabels>", default: "English", description: "Every built-in text, including the aria-live announcements and \"{name}\", \"{rank}\", \"{max}\" placeholders." },
    { name: "canLearn(node, ranks, nodes, { points, level })", type: "{ ok, reason? }", default: "", description: "Pure helper. reason is \"maxed\", \"requires\", \"level\" or \"points\" (checked in that order)." },
    { name: "canRefund(node, ranks, nodes) / spentPoints(ranks, nodes)", type: "boolean / number", default: "", description: "Pure helpers. canRefund is false when it is the last rank and a learned node needs it." },
  ],
  notes: [
    "State: each node is locked (prerequisites or level missing), available (rank 0 and unlocked), learned (some ranks) or maxed. It is exposed as `data-state`; `data-learnable` marks nodes that can be learned right now (they pulse, except under reduced motion).",
    "Keyboard: arrow keys move to the nearest node in that direction, Space selects, Enter selects and learns, Escape closes the details. Learning, refunding and why a learn was blocked are announced through an aria-live region.",
    "Pan and zoom never take over the page: a plain wheel scrolls the page, Ctrl or ⌘ + wheel zooms. On touch, drags pan only along the axes where the tree overflows, so the page can still scroll.",
  ],
};
