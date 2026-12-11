var e=`// What the props of "Props & camera" are painted with, decided once here from the palette's roles (read through the
// theme, never a literal): the trunk takes the soft outline, the shadow the outline, and the leaves one of three greens
// of the palette's success role, chosen by a tone so a grove of trees is not one flat green.
// Dependency-free, so the tests run without node_modules. Its one import of the material helpers is mixHexColors.
import { mixHexColors } from "./material";
import type { SpatialPalette } from "./tokens";

export type TreePaint = { trunk: string; leaf: string; shadow: string };

/** Three greens of the palette: tone 0, 1 and 2, wrapping for any integer. */
export function treePaint(colors: SpatialPalette, tone: number): TreePaint {
  const k = ((Math.round(tone) % 3) + 3) % 3;
  const share = [0.5, 0.3, 0.7][k];
  return { trunk: colors.outlineSoft, leaf: mixHexColors(colors.success, colors.successBright, share), shadow: colors.outline };
}
`;export{e as default};