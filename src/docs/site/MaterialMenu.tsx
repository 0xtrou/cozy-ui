import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MATERIALS, resolveMaterial } from "../pages/home/materials-data";
import { MaterialButton, MaterialGlyph } from "./MaterialButton";

export default function MaterialMenu({ material, setMaterial }: { material: string; setMaterial: (id: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <MaterialButton material={material} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="site-mat-menu">
        <DropdownMenuLabel>Material</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={resolveMaterial(material).id} onValueChange={setMaterial}>
          {MATERIALS.map((m) => {
            const soon = m.status === "soon";
            return (
              <DropdownMenuRadioItem
                key={m.id}
                value={m.id}
                disabled={soon}
                className="site-mat-item"
                aria-label={soon ? `${m.name}, coming soon` : m.name}
                aria-describedby={`site-mat-tag-${m.id}`}
              >
                <MaterialGlyph attr={m.attr} size={24} />
                <span className="site-mat-item__text">
                  <span className="site-mat-item__name">{m.name}{soon && <Badge variant="outline">Soon</Badge>}</span>
                  <span id={`site-mat-tag-${m.id}`} className="site-mat-item__tag">{m.tagline}</span>
                </span>
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
