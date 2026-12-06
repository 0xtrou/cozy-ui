var e=`import { toast } from "sonner";
import { PerkPicker } from "@/components/ui/perk-picker";
import { PERK_POOL } from "./perks-data";

export default function Demo() {
  return (
    <div className="mx-auto w-full max-w-[340px] rounded-[var(--cz-radius-lg)] border-[3px] border-[var(--cz-outline)] bg-[var(--cz-surface-sunken)] p-4">
      <PerkPicker
        variant="list"
        title="Pick a tool perk"
        defaultValue="hoe"
        perks={[PERK_POOL[5], PERK_POOL[6], PERK_POOL[7]]}
        onConfirm={(p) => toast(\`Upgraded \${typeof p.name === "string" ? p.name : p.id}\`)}
        confirmLabel="Upgrade"
      />
    </div>
  );
}
`;export{e as default};