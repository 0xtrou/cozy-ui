import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PaletteButton, palettes } from "./PaletteButton";

export default function PaletteMenu({ palette, setPalette }: { palette: string; setPalette: (p: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <PaletteButton palette={palette} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>Palette</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={palette} onValueChange={setPalette}>
          <DropdownMenuRadioItem value="auto">Auto (light / dark)</DropdownMenuRadioItem>
          {palettes.map(([k, p]) => (
            <DropdownMenuRadioItem key={k} value={k}>
              <span className="site-swatch site-swatch--sm" style={{ background: `linear-gradient(135deg, ${p.colors.primary} 0 50%, ${p.colors.page} 50%)` }} />
              {p.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
