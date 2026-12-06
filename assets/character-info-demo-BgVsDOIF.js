var e=`import { Button } from "@/components/ui/button";
import { CharacterInfo } from "@/components/ui/character-info";
import { MAI } from "./game-data";

export default function CharacterInfoDemo() {
  return (
    <CharacterInfo
      character={MAI}
      onEquipmentSelect={(slot) => console.log("open", slot.label)}
      actions={<><Button size="sm" variant="reward">Visit farm</Button><Button size="sm" variant="secondary">Send gift</Button></>}
    />
  );
}
`;export{e as default};