var e=`import * as React from "react";
import { toast } from "sonner";
import { PerkPicker } from "@/components/ui/perk-picker";
import { FIRST_THREE, draw } from "./perks-data";

export default function Demo() {
  const [perks, setPerks] = React.useState(FIRST_THREE);
  const [rerolls, setRerolls] = React.useState(2);
  return (
    <PerkPicker
      title="Level up!"
      subtitle="Pick one perk for your village."
      perks={perks}
      rerolls={rerolls}
      onReroll={() => { setRerolls((r) => r - 1); setPerks(draw(3, perks.map((p) => p.id))); }}
      onSkip={() => toast("Skipped, +50 coins")}
      skipLabel="Skip, +50 coins"
      onConfirm={(perk) => { toast.success(\`Picked \${typeof perk.name === "string" ? perk.name : perk.id}\`); setPerks(draw(3)); setRerolls(2); }}
    />
  );
}

`;export{e as default};