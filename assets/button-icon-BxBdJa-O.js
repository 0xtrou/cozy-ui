var e=`import { Button } from "@/components/ui/button";
import { CheckGlyph, SearchGlyph } from "@/components/ui/glyphs";

export default function ButtonWithIcon() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="success"><CheckGlyph /> Ready</Button>
      <Button variant="outline"><SearchGlyph /> Find a friend</Button>
    </div>
  );
}
`;export{e as default};