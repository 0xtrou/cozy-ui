import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "crafting", title: "Crafting", file: "crafting", extraFiles: ["game-core", "button", "input"], dependencies: ["class-variance-authority", "radix-ui"],
  description: "A recipe book with a workbench. The list has category tabs and search and marks what can be made now; the selected recipe shows its ingredients as slots with have / need (missing in red), the output, the time, a quantity stepper capped at the most the player can make, and a Craft button. An optional queue lists running jobs with progress bars and a Collect button. Stacks into one column on phones.",
  examples: [
    { id: "crafting-demo", description: "A village workshop. `onCraft` takes the ingredients from `have` and starts a job in `queue`; when it finishes, Collect hands over the output. The jade teapot is locked." },
    { id: "crafting-custom", title: "Controlled, capped and translated", description: "A controlled `selectedId`, no search box, `maxQty={5}` and Vietnamese `labels`." },
  ],
  usage: `import { Crafting, type Recipe, type CraftJob } from "@/components/ui/crafting"\n\nconst recipes: Recipe[] = [\n  {\n    id: "dumpling", name: "Rice dumplings", category: "cooking", icon: <Grain />,\n    ingredients: [{ id: "rice", name: "Rice", icon: <Grain />, qty: 3 }],\n    output: { name: "Rice dumplings", icon: <Grain />, qty: 2 },\n    time: 8_000,\n  },\n]\n\n<Crafting\n  recipes={recipes}\n  have={{ rice: 14 }}\n  queue={jobs}\n  onCraft={(recipe, qty) => game.startCraft(recipe.id, qty)}\n  onCollect={(job) => game.collect(job.id)}\n/>`,
  props: [
    { name: "recipes", type: "Recipe<T>[]", default: "", description: "{ id, name, icon?, category?, ingredients: { id, name, icon?, qty }[], output: { name, icon?, qty }, time?, locked?: { reason }, data? }. `time` is ms for one craft. A locked recipe stays in the list, dimmed, and cannot be crafted." },
    { name: "have", type: "Record<string, number>", default: "", description: "What the player has, keyed by ingredient `id`. Your game owns it." },
    { name: "categories", type: "{ id, label, icon? }[]", default: "from recipes", description: "Tabs. An \"All\" tab is added first. Without it, tabs come from the recipes' `category` values." },
    { name: "search", type: "boolean", default: "true", description: "Show the search box (matches the recipe and output names)." },
    { name: "selectedId / defaultSelectedId / onSelectedChange", type: "string | null / string | null / (recipe) => void", default: "null", description: "Control the recipe shown on the workbench." },
    { name: "onCraft", type: "(recipe, qty) => void", default: "", description: "Craft was pressed. Only called when `have` covers `qty` crafts. Take the ingredients and start the job in your game." },
    { name: "queue", type: "CraftJob<J>[]", default: "", description: "{ id, recipeId, qty, startedAt, endsAt, data? } with epoch ms times. Shown as a progress list." },
    { name: "onCollect", type: "(job, recipe) => void", default: "", description: "Collect was pressed on a finished job. Remove it from `queue` and give the output." },
    { name: "maxQty", type: "number", default: "99", description: "Largest quantity the stepper allows, on top of what the player can make." },
    { name: "labels", type: "Partial<CraftingLabels>", default: "English", description: "recipes, search, all, empty, pick, ingredients, makes, time, haveOf, craft, craftQty, quantity, decrease, increase, ready, missing, queue, collect, done, timeLeft." },
    { name: "maxCraftable(recipe, have)", type: "function", default: "", description: "Exported helper: how many times a recipe can be made with `have` (0 when locked or short)." },
  ],
  notes: [
    "The quantity stepper changes the needed amounts live, so a recipe the player can make once but not twice turns red at 2.",
    "Arrow keys move through the recipe list and the tabs. The slots are decorative: each ingredient row has one accessible label with its have / need.",
    "Reduced motion removes the hover lift and the progress transition.",
  ],
};
