var e=`import { CharacterInfo } from "@/components/ui/character-info";
import { PARTY } from "./game-data";

export default function CharacterInfoParty() {
  return (
    <div className="flex w-full flex-wrap items-stretch justify-center gap-3">
      {PARTY.map((c) => <CharacterInfo key={String(c.name)} character={c} variant="compact" />)}
    </div>
  );
}
`;export{e as default};