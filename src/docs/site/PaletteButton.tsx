import * as React from "react";
import tokens from "@/tokens/tokens.json";

export const palettes = Object.entries(tokens.palettes as Record<string, { label: string; colors: Record<string, string> }>);

/** The header's palette button. Also the placeholder shown until the menu chunk loads. */
export const PaletteButton = React.forwardRef<HTMLButtonElement, { palette: string } & React.ComponentProps<"button">>(
  function PaletteButton({ palette, ...props }, ref) {
    const current = palettes.find(([k]) => k === palette)?.[1];
    return (
      <button ref={ref} type="button" className="site-icon-btn" aria-label={`Palette: ${current?.label ?? "Auto"}`} title="Palette" {...props}>
        <span
          className="site-swatch"
          style={{ background: current ? `linear-gradient(135deg, ${current.colors.primary} 0 50%, ${current.colors.page} 50%)` : "conic-gradient(#C65A3A 0 25%, #3F6E2A 0 50%, #2D6A92 0 75%, #1B1828 0)" }}
        />
      </button>
    );
  },
);
