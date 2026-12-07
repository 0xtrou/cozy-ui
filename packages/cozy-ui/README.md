# @0xtrou/cozy-ui

**Cozy 3D components for React.** Chunky, toy-like controls you can press: a plastic face, a solid wall and a soft shadow, springy motion and five palettes. 54 components on Radix UI, including a full Data Table and game UI (Inventory, Item Info, Character Info, Gallery, Item Card, Game Map, Shop, Currency Bar, Purchase Dialog, Perk Picker, Skill Tree, Buff Bar, Quest Log, Achievements, Daily Reward, Plot Grid, Growth Timer, Day Clock, Dialogue Box, Reward Reveal, Game Menu, Crafting, Order Board, Leaderboard). Works with or without Tailwind.

<p align="center">
  <a href="https://www.producthunt.com/posts/cozy-ui?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-cozy-ui" target="_blank"><img src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=light" alt="Cozy UI on Product Hunt" width="250" height="54" /></a>
</p>


## Install with an AI agent

Paste this prompt into Claude Code, Cursor or GitHub Copilot. The agent detects your stack, picks the npm package, the shadcn registry or CSS only, installs it, adds the imports, renders one sample button and runs your build.

<!-- agent-prompt:start -->
```text
Install Cozy UI in this project. Cozy UI is an MIT React UI kit with shadcn/ui component APIs, built on Radix UI. Docs: https://frameworks.solo.engineer/cozy-ui/ (plain text: https://frameworks.solo.engineer/cozy-ui/llms.txt). Do the steps in order. Use the project's package manager (from the lock file: pnpm, yarn, bun or npm) for every install. Do not change unrelated code.

1. Detect the stack. Read package.json, the lock file and the config files, then tell me:
   - React version ("react" in package.json), or "no React".
   - Framework or bundler: Next.js (App Router or Pages Router), Vite, Remix / React Router, Astro, or other.
   - Tailwind CSS v4: yes if "tailwindcss" is version 4 or later, or a CSS file has @import "tailwindcss".
   - shadcn/ui: yes if components.json exists at the project root.

2. Pick exactly one path and tell me which and why:
   - A. shadcn registry: components.json exists AND Tailwind CSS v4 is used. The source is copied into the repo.
   - B. npm package: React 18 or 19, every other React case (no Tailwind, Tailwind v3, or no components.json).
   - C. CSS only: no React (Vue, Svelte, plain HTML, server templates).
   If React is older than 18, stop and tell me.

3. Install.
   - A. In components.json, add this key next to the existing ones:
       "registries": { "@cozy": "https://frameworks.solo.engineer/cozy-ui/r/{name}.json" }
     Then run: npx shadcn@latest add @cozy/cozy-theme @cozy/button
     Then install @fontsource/nunito.
   - B. Install @0xtrou/cozy-ui.
   - C. Nothing to install.

4. Add the styles once, at the app root.
   - A. In the global CSS file that imports Tailwind (for example app/globals.css or src/index.css), after the shadcn theme variables:
       @import "@fontsource/nunito/400.css";
       @import "@fontsource/nunito/200.css";
       @import "<relative path to the cozy.css the CLI wrote, usually styles/cozy.css>";
   - B. In the root entry file (Next.js App Router: app/layout.tsx; Pages Router: pages/_app.tsx; Vite: src/main.tsx; Remix / React Router: app/root.tsx):
       import "@0xtrou/cozy-ui/fonts.css";
       import "@0xtrou/cozy-ui/styles.css";
     If Tailwind CSS v4 is used, import "@0xtrou/cozy-ui/cozy.css" instead of "@0xtrou/cozy-ui/styles.css", so utilities are not shipped twice.
   - C. In the <head> of the main HTML template:
       <link rel="stylesheet" href="https://unpkg.com/@0xtrou/cozy-ui/dist/fonts.css" />
       <link rel="stylesheet" href="https://unpkg.com/@0xtrou/cozy-ui/dist/cozy.css" />
   In every path, give the page the kit's background and type in the global CSS:
       body { background: var(--cz-page); color: var(--cz-text); font-family: var(--cz-font-family); }

5. Palette (only if I asked for one). Set data-palette on the <html> element: village, meadow, lotus, river or lantern (dark). With no attribute the page follows the system: Village in light mode, Lantern in dark mode. For Liquid Glass, also set data-material="glass".

6. Verify with one sample. Add one button to an existing page:
   - A. import { Button } from "@/components/ui/button" (use the "ui" alias from components.json), then <Button variant="reward">Harvest</Button>
   - B. import { Button } from "@0xtrou/cozy-ui", then <Button variant="reward">Harvest</Button>
   - C. <button class="cz-button cz-button--reward">Harvest</button>
   If the app uses toast: mount <Toaster /> once at the root (B: import { Toaster, toast } from "@0xtrou/cozy-ui"; A: run npx shadcn@latest add @cozy/sonner, then import { Toaster } from "@/components/ui/sonner" and toast from "sonner").
   If the app uses Tooltip: wrap the root in <TooltipProvider> (B: from "@0xtrou/cozy-ui"; A: from "@/components/ui/tooltip").

7. Run the project's build and type check: the "build" and "typecheck" scripts in package.json if they exist, otherwise npx tsc --noEmit. Fix any error you caused.

8. Report the path you chose, every file you changed and the command results. Then suggest the Cozy UI MCP server, so you can look up components and props from the real docs:
   Claude Code: claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp
   Cursor, VS Code, Claude Desktop (mcpServers config): "cozy-ui": { "command": "npx", "args": ["-y", "@0xtrou/cozy-ui-mcp"] }
```
<!-- agent-prompt:end -->

Docs and live demos: **https://frameworks.solo.engineer/cozy-ui/**

| You are | Start here |
|---|---|
| A React team | `npm install @0xtrou/cozy-ui` (below) |
| On shadcn/ui and want to own the code | [shadcn registry](https://frameworks.solo.engineer/cozy-ui/docs/installation/#shadcn) |
| On Vue, Svelte or plain HTML | [CSS only](https://frameworks.solo.engineer/cozy-ui/docs/installation/#css): `cozy.css` from this package |
| Using an AI coding assistant | [The agent prompt](#install-with-an-ai-agent) and [`@0xtrou/cozy-ui-mcp`](https://www.npmjs.com/package/@0xtrou/cozy-ui-mcp) |
| A designer | `@0xtrou/cozy-ui/tokens.json` |

**Liquid glass:** add `data-material="glass"` to the page or a section. [Materials](https://frameworks.solo.engineer/cozy-ui/docs/materials/)

## Built-in game kit

Cozy UI ships ready-made game screens, not just buttons. They take plain data, emit events and keep no game rules, so they fit React state, a store, a server or an ECS. Read the [Build game UI guide](https://frameworks.solo.engineer/cozy-ui/docs/game-ui/).

| Component | What it gives you |
| --- | --- |
| [Inventory](https://frameworks.solo.engineer/cozy-ui/docs/components/inventory/) | Bag, chest or hotbar with drag and drop (mouse, touch, keyboard), stacking and merging, locked slots, tabs, search and sort |
| [Item Info](https://frameworks.solo.engineer/cozy-ui/docs/components/item-info/) | Item details and tooltips with rarity, stats, compare against equipped gear and action buttons |
| [Character Info](https://frameworks.solo.engineer/cozy-ui/docs/components/character-info/) | Character sheet: portrait, level and XP, bars, attributes with bonuses, status and equipment slots |
| [Gallery](https://frameworks.solo.engineer/cozy-ui/docs/components/gallery/) | Collection book with silhouettes until found, progress, filters and a big view |
| [Item Card](https://frameworks.solo.engineer/cozy-ui/docs/components/item-card/) | Collectible cards with rarity frames, elements, abilities, foil, 3D tilt and flip, plus `CardHand` and `CardGrid` |
| [Currency Bar](https://frameworks.solo.engineer/cozy-ui/docs/components/currency-bar/) | HUD wallet with animated amounts, floating deltas, caps, a get-more button and a "not enough" shake |
| [Shop](https://frameworks.solo.engineer/cozy-ui/docs/components/shop/) | In-game store with tabs, deals and countdowns, discounts, stock, owned items and real-money currency packs |
| [Purchase Dialog](https://frameworks.solo.engineer/cozy-ui/docs/components/purchase-dialog/) | The confirm step: quantity, total, balance before and after, get more, busy, success and error (your game charges) |
| [Perk Picker](https://frameworks.solo.engineer/cozy-ui/docs/components/perk-picker/) | Pick one perk on level-up, with rarity, reroll, skip and confirm |
| [Skill Tree](https://frameworks.solo.engineer/cozy-ui/docs/components/skill-tree/) | Talent tree with prerequisites, ranks, points, learn and refund, pan and zoom |
| [Buff Bar](https://frameworks.solo.engineer/cozy-ui/docs/components/buff-bar/) | Buffs and debuffs with countdown rings, stacks and tooltips |
| [Crafting](https://frameworks.solo.engineer/cozy-ui/docs/components/crafting/) | Recipe book and workbench with tabs, search, have / need ingredients, a quantity stepper and a craft queue |
| [Order Board](https://frameworks.solo.engineer/cozy-ui/docs/components/order-board/) | Delivery orders pinned like notes, with have / need items, rewards, countdowns and a delivered stamp |
| [Leaderboard](https://frameworks.solo.engineer/cozy-ui/docs/components/leaderboard/) | Ranking with a podium, rank changes, period tabs and the current player pinned |
| [Dialogue Box](https://frameworks.solo.engineer/cozy-ui/docs/components/dialogue-box/) | NPC conversation with typewriter text, speaker plate, portraits and numbered choices |
| [Reward Reveal](https://frameworks.solo.engineer/cozy-ui/docs/components/reward-reveal/) | Celebration modal with a chest or level-up hero and rewards that pop in with a rarity glow |
| [Game Menu](https://frameworks.solo.engineer/cozy-ui/docs/components/game-menu/) | Pause menu with a settings screen built from data (sliders, switches, selects, segmented) |
| [Plot Grid](https://frameworks.solo.engineer/cozy-ui/docs/components/plot-grid/) | Farm plots with tools, paint by dragging, growth stages, progress rings and drops from the inventory |
| [Growth Timer](https://frameworks.solo.engineer/cozy-ui/docs/components/growth-timer/) | Countdown ring, bar or chip for crops and crafting, with a paid speed-up |
| [Day Clock](https://frameworks.solo.engineer/cozy-ui/docs/components/day-clock/) | Time HUD with a sky dial, sun and moon, season and weather, plus a season calendar |
| [Quest Log](https://frameworks.solo.engineer/cozy-ui/docs/components/quest-log/) | Quest journal with tabs, objectives, rewards, time left, claim, track and abandon, plus a HUD QuestTracker |
| [Achievements](https://frameworks.solo.engineer/cozy-ui/docs/components/achievements/) | Badge grid with locked, hidden and unlocked states, progress, points, filter and an unlock toast |
| [Daily Reward](https://frameworks.solo.engineer/cozy-ui/docs/components/daily-reward/) | Login calendar with claimed, today, missed and upcoming days, streak and countdown; inline or in a dialog |
| [Game Map and MiniMap](https://frameworks.solo.engineer/cozy-ui/docs/components/game-map/) | A world map that works like a maps app (pins, clusters, place panel, search, filter chips, waypoints, clouds over unexplored land) and a HUD minimap with edge arrows |

```tsx
import { Inventory, ItemCard, GameMap, MiniMap, Shop } from "@0xtrou/cozy-ui"

<Inventory items={bag} onItemsChange={(next) => setBag(next)} slots={24} />
<Shop items={stock} wallet={wallet} onBuy={(item) => setPicked(item)} />
<ItemCard card={{ id: "carp", name: "River Carp", art: "/cards/carp.png", rarity: "rare", element: "water" }} />
<MiniMap {...world} onOpen={() => setMapOpen(true)} />
<GameMap {...world} search onMarkerSelect={(place) => travel(place)} />
```

See them together in the [Character Screen](https://frameworks.solo.engineer/cozy-ui/blocks/character-screen/), [Village HUD](https://frameworks.solo.engineer/cozy-ui/blocks/village-hud/) and [Village Shop](https://frameworks.solo.engineer/cozy-ui/blocks/village-shop/) blocks.

## Install

```bash
npm install @0xtrou/cozy-ui
```

```tsx
// once, in your root entry file (src/main.tsx, app/layout.tsx, pages/_app.tsx or app/root.tsx)
import "@0xtrou/cozy-ui/fonts.css";  // Nunito (optional)
import "@0xtrou/cozy-ui/styles.css"; // tokens, palettes, components, motion

import { Button, Card, CardTitle, Toaster, TooltipProvider, toast } from "@0xtrou/cozy-ui";

export default function App() {
  return (
    <TooltipProvider>
      <Toaster />
      <Card>
        <CardTitle>Rice paddy</CardTitle>
        <Button variant="reward" onClick={() => toast.success("Harvested!")}>Harvest</Button>
      </Card>
    </TooltipProvider>
  );
}
```

Give the page the kit's background and type:

```css
body { background: var(--cz-page); color: var(--cz-text); font-family: var(--cz-font-family); }
```

**Using Tailwind CSS v4 already?** Import `@0xtrou/cozy-ui/cozy.css` instead of `styles.css` (it leaves out the precompiled utilities) and let Tailwind scan the package: `@source "../node_modules/@0xtrou/cozy-ui/dist";`.

**Prefer to own the code?** Copy the components into your project with the shadcn CLI instead: see [Installation](https://frameworks.solo.engineer/cozy-ui/docs/installation/).

## Palettes

```html
<html data-palette="village">  <!-- village · meadow · lotus · river · lantern (dark) -->
```

With no attribute the page follows the system: Village in light mode, Lantern in dark mode. Put `data-palette` on any element to theme just that part.

## What's inside

Accordion, Alert, Avatar, Badge, Breadcrumb, Button, Calendar, Card, Checkbox, Data Table, Dialog, Dropdown Menu (with `DropdownMenuSearch`), Input, Label, Pagination, Popover, Progress, Radio Group, Select, Separator, Sheet, Skeleton, Slider, Switch, Table, Tabs, Textarea, Toast (sonner), Toggle Group, Tooltip, plus `cn`, `toast` and a set of glyphs. Design tokens: `@0xtrou/cozy-ui/tokens.json`.

Tree-shakable: each component is its own module, so your bundle only gets what you import. You can also import one directly: `import { Button } from "@0xtrou/cozy-ui/button"`.

Components are client components (`"use client"`), so they work in the Next.js App Router.

## License

MIT. Nunito is under the SIL Open Font License 1.1.
