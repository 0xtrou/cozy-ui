var e=`import { Badge } from "@/components/ui/badge";
import { CharacterPortrait, type PortraitMood } from "@/components/ui/character-portrait";

const moods: PortraitMood[] = ["neutral", "focus", "happy", "surprised"];

export default function CharacterPortraitDemo() {
  return (
    <div className="flex flex-wrap gap-4">
      {moods.map((mood) => (
        <div key={mood} className="flex flex-col items-center gap-2">
          <CharacterPortrait mood={mood} size={88} framed label={\`A face that looks \${mood}\`} />
          <Badge variant="outline">{mood}</Badge>
        </div>
      ))}
    </div>
  );
}
`;export{e as default};