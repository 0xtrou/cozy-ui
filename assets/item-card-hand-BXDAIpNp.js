var e=`import { useState } from "react";
import { CardHand } from "@/components/ui/item-card";
import { CARDS } from "./game-data";

export default function ItemCardHand() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <div className="grid w-full gap-2">
      <CardHand cards={CARDS.slice(0, 6)} size={170} selectedId={selected} onSelect={(c) => setSelected((s) => (s === c.id ? null : c.id))} disabledIds={["gem"]} />
      <p className="text-center text-sm text-text-muted">{selected ? \`Selected: \${CARDS.find((c) => c.id === selected)?.name}\` : "Pick a card to play."}</p>
    </div>
  );
}
`;export{e as default};