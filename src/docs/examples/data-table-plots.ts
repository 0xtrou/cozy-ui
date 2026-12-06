// Sample data shared by the data table examples (a made-up village: 32 plots).
export type Status = "Ripe" | "Growing" | "Wilted" | "Empty";
export type Plot = { id: string; name: string; crop: string; owner: string; status: Status; yield: number; area: number; planted: string };

const crops = ["Rice", "Sweet potato", "Luffa gourd", "Bananas", "Water spinach", "Corn", "Peanuts"];
const owners = ["Ox", "Cat", "Goat", "Dog", "Pig", "Monkey", "Rooster", "Rat"];
const statuses: Status[] = ["Ripe", "Growing", "Growing", "Ripe", "Wilted", "Growing", "Empty"];

export const plots: Plot[] = Array.from({ length: 32 }, (_, i) => {
  const status = statuses[(i * 3) % statuses.length];
  return {
    id: `P-${String(i + 1).padStart(3, "0")}`,
    name: `${["North", "East", "Pond", "Bamboo", "Well", "Temple", "River", "Gate"][i % 8]} plot ${Math.floor(i / 8) + 1}`,
    crop: status === "Empty" ? "—" : crops[(i * 5) % crops.length],
    owner: owners[(i * 7) % owners.length],
    status,
    yield: status === "Empty" ? 0 : 80 + ((i * 137) % 640),
    area: 2 + ((i * 3) % 7),
    planted: `2026-11-${String(1 + ((i * 11) % 28)).padStart(2, "0")}`,
  };
});

export const statusTone = { Ripe: "success", Growing: "secondary", Wilted: "destructive", Empty: "outline" } as const;
