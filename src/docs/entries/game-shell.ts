import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "game-shell",
  title: "Game Shell",
  file: "game-shell",
  extraFiles: ["button", "glyphs"],
  dependencies: [],
  description:
    "Desktop and mobile shell for games and simulations: a full-bleed stage, floating HUD slots that let clicks pass through, side panels that turn into touch bottom sheets on phones, and stacked overlays with LIFO Escape dismissal and focus restoration.",
  examples: [
    {
      id: "game-shell-demo",
      description:
        "Open Inventory, pick an item to open Item Info on top, then press Escape once to close only Item Info and return focus to the item, and Escape again to return focus and input to the stage. Narrow the viewport below 768 px to see the mobile bottom sheet flow.",
    },
  ],
  usage: `import {
  GameShell,
  GameShellStage,
  GameShellHud,
  GameShellPanel,
  GameShellOverlay,
} from "@/components/ui/game-shell"

<GameShell onStageFocus={() => resumeSceneInput()}>
  <GameShellStage label="Village viewport">
    <YourGameOr3DScene />
  </GameShellStage>
  <GameShellHud position="top">
    <Button onClick={() => setBagOpen(true)}>Inventory</Button>
  </GameShellHud>
  <GameShellPanel open={bagOpen} onOpenChange={setBagOpen} title="Inventory">
    <Inventory items={bag} onItemSelect={(item) => setInspected(item)} />
  </GameShellPanel>
  <GameShellOverlay open={!!inspected} onOpenChange={(o) => !o && setInspected(null)} title="Item details">
    {inspected && <ItemInfo item={inspected} variant="panel" />}
  </GameShellOverlay>
</GameShell>`,
  props: [
    { name: "layout", type: '"container" | "viewport"', default: '"container"', description: '"container" fills its parent (min 520 px); "viewport" fills 100dvh edge-to-edge.' },
    { name: "mobileBreakpoint", type: "number", default: "768", description: "Viewport width in px below which GameShellPanel switches from a docked side drawer to a touch-friendly bottom sheet." },
    { name: "onStageFocus", type: "() => void", default: "", description: "Fired when the last open layer closes and focus returns to GameShellStage." },
    { name: "onLayersChange", type: "(layers: readonly ShellLayer[]) => void", default: "", description: "Fired whenever the open LIFO layer stack changes." },
    { name: "GameShellHud position", type: '"top" | "bottom" | "top-left" | "top-right" | "bottom-left" | "bottom-right" | "full"', default: '"top"', description: "HUD anchor slot. The wrapper uses pointer-events: none so empty space passes clicks and touch to the stage." },
    { name: "GameShellPanel side / backdrop", type: '"left" | "right" / "auto" | "always" | "never"', default: '"right" / "auto"', description: '"auto" docks non-blockingly on desktop so you can still interact with the stage, and adds a tap-to-close backdrop on mobile.' },
    { name: "GameShellOverlay size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Modal layer that always stacks above open panels; Escape closes only the top layer." },
    { name: "useGameShell()", type: "hook", default: "", description: "Returns { layers, topLayerId, isMobile, closeTop, focusStage } for HUD indicators or custom actions." },
  ],
  notes: [
    "Layers close strictly LIFO: pressing Escape while Inventory and Item Info are both open closes Item Info first and restores focus to the item trigger inside Inventory; pressing Escape again closes Inventory and returns focus to GameShellStage.",
    "Empty space inside GameShellHud passes pointer and touch events straight through to GameShellStage.",
    "On mobile viewports (< mobileBreakpoint), panels become rounded bottom sheets with a grab handle, backdrop tap-to-close and safe-area padding.",
  ],
};
