var e=`import { Button } from "@/components/ui/button";
import { CharacterInfo, type Character } from "@/components/ui/character-info";
import { Gallery } from "@/components/ui/gallery";
import { FRIENDS } from "./game-data";

export default function GalleryCharacters() {
  return (
    <Gallery<Character>
      className="w-full"
      title="Villagers"
      progressLabel="Met"
      entries={FRIENDS}
      cardSize={120}
      renderDetail={(e) => e.data ? <CharacterInfo character={e.data} variant="compact" style={{ width: "100%", maxWidth: "none", margin: 0 }} /> : null}
      detailActions={() => <Button size="sm" variant="reward">Visit</Button>}
    />
  );
}
`;export{e as default};