import * as React from "react";
import { SpatialItemCard, type SpatialCardData } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { Fish, Pumpkin, Sprout } from "@/docs/art";
import { Gem, Lantern } from "@/docs/art/game";

/** The console's desk top, the ground the cards stand on. */
const DESK_TOP = 0.71;

/** A md card stands 336 design px tall (the 5/7 of its 240), at the kit's metres per design px. */
const CARD_PX = 0.00375;

/** The village set of the 2D demo, its pieces read as strings. */
const CARP: SpatialCardData = {
  id: "carp",
  name: "River Carp",
  icon: <Fish />,
  rarity: "uncommon",
  element: "water",
  stat: { label: "HP", value: "60" },
  type: "Fish · River",
  abilities: [{ name: "Splash", cost: "1", value: "20", text: "Water two plots next to this card." }],
  flavor: "Jumps highest at dawn, near the bamboo bridge.",
  footer: { number: "012/060", set: "Village Set" },
};
const LANTERN: SpatialCardData = {
  id: "lantern",
  name: "Paper Lantern",
  icon: <Lantern />,
  rarity: "epic",
  element: "ember",
  stat: { label: "HP", value: "80" },
  type: "Decor · Festival",
  abilities: [
    { name: "Warm Glow", cost: "1", text: "Friends who visit stay one more turn." },
    { name: "Night Market", cost: "3", value: "50", text: "Earn 50 coins after sunset." },
  ],
  footer: { number: "041/060", set: "Village Set" },
};
const GEM: SpatialCardData = {
  id: "gem",
  name: "Moon Gem",
  icon: <Gem />,
  rarity: "legendary",
  element: "moon",
  stat: { label: "HP", value: "150" },
  type: "Treasure",
  abilities: [{ name: "Full Moon", cost: "3", value: "99", text: "Once a game: every crop grows at once." }],
  flavor: "Only appears when the moon is full.",
  footer: { number: "060/060", set: "Village Set" },
  badge: "New",
};
const SPROUT: SpatialCardData = {
  id: "sprout",
  name: "Corn Sprout",
  icon: <Sprout />,
  rarity: "common",
  element: "leaf",
  stat: { label: "HP", value: "40" },
  type: "Seed · Summer",
  abilities: [{ name: "Grow", cost: "1", value: "10", text: "Draw a card." }],
  footer: { number: "003/060", set: "Village Set" },
};
const PUMPKIN: SpatialCardData = {
  id: "pumpkin",
  name: "Giant Pumpkin",
  icon: <Pumpkin />,
  rarity: "rare",
  element: "earth",
  stat: { label: "HP", value: "120" },
  type: "Crop · Autumn",
  abilities: [{ name: "Heavy Harvest", cost: "2", value: "×3", text: "Your next harvest gives three times the coins." }],
  flavor: "Took a whole season and a lot of patience.",
  footer: { number: "027/060", set: "Village Set" },
};

/** A row of cards standing on the desk: each at its own width, evenly along the row. */
function OnDesk({ widths, children }: { widths: number[]; children: React.ReactNode[] }) {
  const span = widths.reduce((sum, one) => sum + one * CARD_PX, 0) + (widths.length - 1) * 0.16;
  let x = -span / 2;
  return (
    <group position={[0, DESK_TOP + 0.0005, 0.03]}>
      {React.Children.map(children, (child, i) => {
        const w = widths[i] * CARD_PX;
        const at = x + w / 2;
        x += w + 0.16;
        return (
          <group position={[at, (widths[i] * 7 * CARD_PX) / 5 / 2, 0]}>{child}</group>
        );
      })}
    </group>
  );
}

export default function SpatialItemCardDemo() {
  const [tilt, setTilt] = React.useState(true);
  const [picked, setPicked] = React.useState("lantern");
  const [log, setLog] = React.useState("");
  return (
    <SpatialDemoFrame
      toggles={[{ id: "tilt", label: "Tilt", checked: tilt, onChange: setTilt }]}
      status={log || `Chosen: ${picked}`}
      camera={{ position: [0.1, 1.5, 4.4], fov: 38 }}
      target={[0, 1.15, 0]}
      orbit={{ minDistance: 2.2, maxDistance: 9 }}
    >
      <CozyConsole />
      {/* The village set at md, its states side by side: the epic lantern chosen (its reward ring and its 8px
         rise, its holo foil over the face), the legendary moon gem turned to its back, the corn sprout's
         silhouette for a card that is not collected yet, and the rare pumpkin at lg — every part of it scaled
         by its width. Rest on a card and it leans toward the pointer, its foil and glare following; press one
         and it is chosen (or, with Flip on the console, it turns over). */}
      <OnDesk widths={[240, 240, 240, 320]}>
        <SpatialItemCard card={CARP} tilt={tilt} onSelect={(c) => setLog(`Played ${c.name}.`)} />
        <SpatialItemCard card={LANTERN} tilt={tilt} selected={picked === "lantern"} onSelect={(c) => { setPicked(c.id); setLog(`Chose ${c.name}.`); }} />
        <SpatialItemCard card={GEM} tilt={tilt} defaultFlipped onFlippedChange={(f) => setLog(f ? "The Moon Gem turns to its back." : "The Moon Gem turns face up.")} flipOnClick />
        <SpatialItemCard card={PUMPKIN} size={320} tilt={tilt} onSelect={(c) => setLog(`Played ${c.name}.`)} />
      </OnDesk>
      {/* The silhouette: the sunken face, the dashed edge carried by its wash, the "???" and "Not collected
         yet" of the rule, the art in brightness(0). */}
      <group position={[0, DESK_TOP + (160 * 7 * CARD_PX) / 5 / 2 + 0.9, -1.2]}>
        <SpatialItemCard card={SPROUT} size="sm" owned={false} />
      </group>
    </SpatialDemoFrame>
  );
}
