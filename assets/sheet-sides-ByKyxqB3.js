var e=`import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Barn, Sprout, Tools, Tree } from "@/docs/art";

const sides = ["top", "right", "bottom", "left"] as const;

export default function SheetSides() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {sides.map((side) => (
        <Sheet key={side}>
          <SheetTrigger asChild><Button variant={side === "bottom" ? "reward" : "secondary"} className="capitalize">{side}</Button></SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>{side === "bottom" ? "Build" : \`From the \${side}\`}</SheetTitle>
              <SheetDescription>{side === "bottom" ? "A bottom sheet suits phones: thumbs reach it." : "Sheets keep the page visible behind them."}</SheetDescription>
            </SheetHeader>
            <ToggleGroup type="single" defaultValue="fields" aria-label="Category">
              <ToggleGroupItem value="fields"><Sprout />Fields</ToggleGroupItem>
              <ToggleGroupItem value="trees"><Tree />Trees</ToggleGroupItem>
              <ToggleGroupItem value="barn"><Barn />Barn</ToggleGroupItem>
              <ToggleGroupItem value="tools"><Tools />Tools</ToggleGroupItem>
            </ToggleGroup>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  );
}
`;export{e as default};