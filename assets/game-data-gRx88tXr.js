var e=`// Sample items and characters shared by the game component examples.
import type { Character } from "@/components/ui/character-info";
import type { GalleryEntry } from "@/components/ui/gallery";
import type { GameItem } from "@/components/ui/game-core";
import type { InventorySlots } from "@/components/ui/inventory";
import type { CardData } from "@/components/ui/item-card";
import { Coin, Fish, Grain, Pumpkin, Sprout, Tools, Tree } from "@/docs/art";
import { BuffaloFace, CatFace, DuckFace, Gem, Hoe, Lantern, RabbitFace, StrawHat, Teapot, WateringCan } from "@/docs/art/game";

export const ITEMS: Record<string, GameItem> = {
  rice: { id: "rice", name: "Rice seeds", icon: <Grain />, quantity: 24, maxStack: 99, rarity: "common", category: "seeds", type: "Seed · Spring", description: "Plant in a flooded paddy. Ready in 4 minutes.", value: 5, stats: [{ label: "Grow time", value: "4 min", amount: 4, better: "lower" }, { label: "Yield", value: "×3", amount: 3 }] },
  rice2: { id: "rice2", name: "Rice seeds", icon: <Grain />, quantity: 9, maxStack: 99, rarity: "common", category: "seeds", type: "Seed · Spring", description: "Plant in a flooded paddy. Ready in 4 minutes.", value: 5 },
  sprout: { id: "sprout", name: "Corn seeds", icon: <Sprout />, quantity: 12, maxStack: 99, rarity: "uncommon", category: "seeds", type: "Seed · Summer", description: "Tall stalks, sweet ears. Likes sun.", value: 12 },
  pumpkin: { id: "pumpkin", name: "Giant pumpkin", icon: <Pumpkin />, quantity: 2, maxStack: 10, rarity: "rare", category: "crops", type: "Crop · Autumn", description: "Wins ribbons at the harvest fair.", value: 95, stats: [{ label: "Weight", value: "38 kg" }] },
  fish: { id: "fish", name: "River carp", icon: <Fish />, quantity: 3, maxStack: 20, rarity: "uncommon", category: "fish", type: "Fish · River", description: "Caught at dawn near the bamboo bridge.", value: 40 },
  coin: { id: "coin", name: "Lucky coin", icon: <Coin />, quantity: 1, rarity: "epic", category: "treasure", type: "Charm", description: "Rubbing it before a harvest feels right.", value: 300, stats: [{ label: "Luck", value: "+10%", amount: 10 }] },
  gem: { id: "gem", name: "Moon gem", icon: <Gem />, rarity: "legendary", category: "treasure", type: "Gem", description: "Glows softly on festival nights.", value: 1200, corner: "★" },
  hat: { id: "hat", name: "Straw hat", icon: <StrawHat />, rarity: "uncommon", category: "gear", type: "Head", description: "Keeps the noon sun off. Smells like summer.", value: 60, level: 3, stats: [{ label: "Heat resist", value: "+4", amount: 4 }, { label: "Charm", value: "+1", amount: 1 }] },
  hat2: { id: "hat2", name: "Lotus hat", icon: <StrawHat />, rarity: "rare", category: "gear", type: "Head", description: "Woven by the best hands in the village.", value: 180, level: 8, stats: [{ label: "Heat resist", value: "+7", amount: 7 }, { label: "Charm", value: "+3", amount: 3 }] },
  can: { id: "can", name: "Watering can", icon: <WateringCan />, rarity: "common", category: "gear", type: "Tool", description: "Waters three tiles in a row.", value: 40, meter: 0.6, corner: "2" },
  hoe: { id: "hoe", name: "Iron hoe", icon: <Hoe />, rarity: "uncommon", category: "gear", type: "Tool", description: "Tills soil twice as fast as wood.", value: 90, meter: 0.85, corner: "1" },
  lantern: { id: "lantern", name: "Paper lantern", icon: <Lantern />, quantity: 4, maxStack: 10, rarity: "rare", category: "decor", type: "Decoration", description: "Hang it by the door for the mid-autumn festival.", value: 70 },
  teapot: { id: "teapot", name: "Jade teapot", icon: <Teapot />, rarity: "epic", category: "decor", type: "Decoration", description: "Guests stay longer when it is on the table.", value: 420 },
  tree: { id: "tree", name: "Banana sapling", icon: <Tree />, quantity: 2, maxStack: 10, rarity: "common", category: "seeds", type: "Tree", description: "Fruits every three days once grown.", value: 30 },
  tools: { id: "tools", name: "Repair kit", icon: <Tools />, quantity: 5, maxStack: 20, rarity: "common", category: "gear", type: "Consumable", description: "Fixes one tool's durability.", value: 15 },
};

export const BAG: InventorySlots = [
  ITEMS.rice, ITEMS.sprout, ITEMS.pumpkin, null, ITEMS.fish, ITEMS.coin,
  ITEMS.hat2, ITEMS.lantern, ITEMS.rice2, ITEMS.tree, null, ITEMS.gem,
  ITEMS.teapot, ITEMS.tools, null, null, null, null,
];

export const CATEGORIES = [
  { id: "seeds", label: "Seeds", icon: <Sprout /> },
  { id: "crops", label: "Crops", icon: <Pumpkin /> },
  { id: "fish", label: "Fish", icon: <Fish /> },
  { id: "gear", label: "Gear", icon: <Tools /> },
  { id: "decor", label: "Decor", icon: <Lantern /> },
  { id: "treasure", label: "Treasure", icon: <Gem /> },
];

const RANK: Record<string, number> = { legendary: 0, epic: 1, rare: 2, uncommon: 3, common: 4 };
export const SORTS = [
  { id: "rarity", label: "Sort by rarity", compare: (a: GameItem, b: GameItem) => (RANK[a.rarity ?? "common"] ?? 9) - (RANK[b.rarity ?? "common"] ?? 9) || a.name.localeCompare(b.name) },
  { id: "name", label: "Sort A–Z", compare: (a: GameItem, b: GameItem) => a.name.localeCompare(b.name) },
];

export const MAI: Character = {
  name: "Mai",
  title: "Rice farmer",
  portrait: <CatFace />,
  level: 12,
  rarity: "rare",
  xp: { value: 640, max: 1000 },
  bars: [
    { id: "hp", label: "Health", value: 82, max: 100, tone: "success" },
    { id: "energy", label: "Energy", value: 35, max: 60, tone: "info" },
    { id: "mood", label: "Mood", value: 9, max: 10, tone: "reward", valueText: "Cheerful" },
  ],
  status: [{ id: "fed", label: "Well fed", tone: "success" }, { id: "rain", label: "Rain soon", tone: "info" }],
  attributes: [
    { id: "str", label: "Strength", value: 12, bonus: 2 },
    { id: "dex", label: "Craft", value: 9 },
    { id: "cha", label: "Charm", value: 14, bonus: 3 },
    { id: "luck", label: "Luck", value: 7 },
  ],
  equipment: [
    { id: "head", label: "Head", item: ITEMS.hat, placeholder: <StrawHat /> },
    { id: "tool", label: "Tool", item: ITEMS.hoe, placeholder: <Hoe /> },
    { id: "charm", label: "Charm", item: null, placeholder: <Coin /> },
    { id: "pet", label: "Pet", item: null, locked: true },
  ],
  description: "Wakes before the roosters. Knows every paddy by name.",
};

export const PARTY: Character[] = [
  { name: "Mai", title: "Rice farmer", portrait: <CatFace />, level: 12, bars: [{ id: "hp", label: "Health", value: 82, max: 100 }, { id: "en", label: "Energy", value: 35, max: 60, tone: "info" }] },
  { name: "Bao", title: "Fisher", portrait: <BuffaloFace />, level: 9, bars: [{ id: "hp", label: "Health", value: 40, max: 90, tone: "danger" }, { id: "en", label: "Energy", value: 50, max: 60, tone: "info" }] },
  { name: "Lan", title: "Lantern maker", portrait: <RabbitFace />, level: 15, bars: [{ id: "hp", label: "Health", value: 70, max: 70 }, { id: "en", label: "Energy", value: 12, max: 60, tone: "info" }] },
];

export const COLLECTION: GalleryEntry[] = [
  { id: "carp", name: "River carp", image: <Fish />, rarity: "uncommon", group: "fish", caption: "River · Dawn", description: "Common in slow water. Best caught before the sun is high.", badge: "×3" },
  { id: "pumpkin", name: "Giant pumpkin", image: <Pumpkin />, rarity: "rare", group: "crops", caption: "Autumn", description: "Needs rich soil and a lot of patience." },
  { id: "gem", name: "Moon gem", image: <Gem />, rarity: "legendary", group: "treasure", caption: "Festival night", description: "Only appears when the moon is full.", badge: "New" },
  { id: "lantern", name: "Paper lantern", image: <Lantern />, rarity: "rare", group: "decor", caption: "Workshop", description: "Red paper, bamboo ribs, warm light." },
  { id: "teapot", name: "Jade teapot", image: <Teapot />, rarity: "epic", group: "decor", unlocked: false },
  { id: "rice", name: "Rice", image: <Grain />, rarity: "common", group: "crops", caption: "Spring", description: "The village eats it every day." },
  { id: "coin", name: "Lucky coin", image: <Coin />, rarity: "epic", group: "treasure", unlocked: false },
  { id: "corn", name: "Corn", image: <Sprout />, rarity: "uncommon", group: "crops", caption: "Summer", description: "Grilled at the night market." },
  { id: "banana", name: "Banana tree", image: <Tree />, rarity: "common", group: "crops", unlocked: false },
  { id: "hat", name: "Straw hat", image: <StrawHat />, rarity: "uncommon", group: "decor", caption: "Market", description: "Every farmer owns at least two." },
];

export const FRIENDS: GalleryEntry<Character>[] = [
  { id: "mai", name: "Mai", image: <CatFace />, rarity: "rare", caption: "Rice farmer", data: MAI },
  { id: "bao", name: "Bao", image: <BuffaloFace />, rarity: "uncommon", caption: "Fisher", data: PARTY[1] },
  { id: "lan", name: "Lan", image: <RabbitFace />, rarity: "epic", caption: "Lantern maker", data: PARTY[2] },
  { id: "vit", name: "Vịt", image: <DuckFace />, rarity: "legendary", unlocked: false },
];

/* Collectible cards (ItemCard). Original village set. */
export const CARDS: CardData[] = [
  { id: "carp", name: "River Carp", art: <Fish />, rarity: "uncommon", element: "water", stat: { label: "HP", value: 60 }, type: "Fish · River", abilities: [{ name: "Splash", cost: 1, value: 20, text: "Water two plots next to this card." }], flavor: "Jumps highest at dawn, near the bamboo bridge.", footer: { number: "012/060", set: "Village Set" } },
  { id: "pumpkin", name: "Giant Pumpkin", art: <Pumpkin />, rarity: "rare", element: "earth", stat: { label: "HP", value: 120 }, type: "Crop · Autumn", abilities: [{ name: "Heavy Harvest", cost: 2, value: "×3", text: "Your next harvest gives three times the coins." }], flavor: "Took a whole season and a lot of patience.", footer: { number: "027/060", set: "Village Set" } },
  { id: "lantern", name: "Paper Lantern", art: <Lantern />, rarity: "epic", element: "ember", stat: { label: "HP", value: 80 }, type: "Decor · Festival", abilities: [{ name: "Warm Glow", cost: 1, text: "Friends who visit stay one more turn." }, { name: "Night Market", cost: 3, value: 50, text: "Earn 50 coins after sunset." }], footer: { number: "041/060", set: "Village Set" } },
  { id: "gem", name: "Moon Gem", art: <Gem />, rarity: "legendary", element: "moon", stat: { label: "HP", value: 150 }, type: "Treasure", abilities: [{ name: "Full Moon", cost: 3, value: 99, text: "Once a game: every crop grows at once." }], flavor: "Only appears when the moon is full.", footer: { number: "060/060", set: "Village Set" }, badge: "New" },
  { id: "sprout", name: "Corn Sprout", art: <Sprout />, rarity: "common", element: "leaf", stat: { label: "HP", value: 40 }, type: "Seed · Summer", abilities: [{ name: "Grow", cost: 1, value: 10, text: "Draw a card." }], footer: { number: "003/060", set: "Village Set" } },
  { id: "teapot", name: "Jade Teapot", art: <Teapot />, rarity: "rare", element: "spirit", stat: { label: "HP", value: 90 }, type: "Decor · Home", abilities: [{ name: "Tea Time", cost: 2, text: "Heal 30 energy for each friend in the village." }], footer: { number: "033/060", set: "Village Set" } },
  { id: "hat", name: "Straw Hat", art: <StrawHat />, rarity: "common", element: "sun", stat: { label: "HP", value: 50 }, type: "Gear · Head", abilities: [{ name: "Shade", cost: 1, text: "Ignore the next heat wave." }], footer: { number: "008/060", set: "Village Set" } },
  { id: "can", name: "Watering Can", art: <WateringCan />, rarity: "uncommon", element: "water", stat: { label: "HP", value: 55 }, type: "Gear · Tool", abilities: [{ name: "Shower", cost: 2, value: 30, text: "Water a whole row." }], footer: { number: "015/060", set: "Village Set" } },
];
`;export{e as default};