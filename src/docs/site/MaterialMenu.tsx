import * as React from "react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MATERIALS, resolveMaterial } from "../pages/home/materials-data";
import { revealSwitch } from "./view-transition";
import { MaterialButton, MaterialGlyph } from "./MaterialButton";

export default function MaterialMenu({ material, setMaterial }: { material: string; setMaterial: (id: string) => void }) {
  const trigger = React.useRef<HTMLButtonElement>(null);
  const pick = (id: string) => {
    if (trigger.current) void revealSwitch(trigger.current, () => setMaterial(id));
    else setMaterial(id);
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <MaterialButton ref={trigger} material={material} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="site-mat-menu">
        <DropdownMenuLabel>Material</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={resolveMaterial(material).id} onValueChange={pick}>
          {MATERIALS.map((m, i) => {
            const soon = m.status === "soon";
            return (
              <DropdownMenuRadioItem
                key={m.id}
                value={m.id}
                disabled={soon}
                className="site-mat-item"
                style={{ "--i": i } as React.CSSProperties}
                aria-label={soon ? `${m.name}, coming soon` : m.name}
                aria-describedby={`site-mat-tag-${m.id}`}
              >
                <span className="site-mat-item__swatch"><MaterialGlyph attr={m.attr} size={34} /></span>
                <span className="site-mat-item__text">
                  <span className="site-mat-item__name">{m.name}{soon && <Badge variant="outline" className="site-mat-item__soon">Soon</Badge>}</span>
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
