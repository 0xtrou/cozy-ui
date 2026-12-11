// The kit's avatar (avatar-state.ts) held against the rule that draws it (.cz-avatar in components.css, its
// Liquid Glass half in glass.css) and the 2D component that renders it (src/components/ui/avatar.tsx): its
// sizes, the tilt of :hover, the gem its fallback paints itself with, and what Liquid Glass keeps. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssColor, cssColorString, cssGradient } from "../src/spatial/css.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import { resolveTextStyle } from "../src/spatial/text-style.ts";
import { parseOuterShadows } from "../src/spatial/shadows.ts";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import { AVATAR, AVATAR_FALLBACK, AVATAR_GLASS, AVATAR_HOVER, AVATAR_SIZE_RULE } from "../src/spatial/avatar-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/avatar.tsx");
const spatial = source("../src/spatial/components/spatial-avatar.tsx");

test("the numbers are the ones .cz-avatar is drawn with", () => {
  plastic.declares(
    ".cz-avatar",
    "width: 48px",
    "height: 48px",
    "border: var(--cz-border-thick) solid var(--cz-outline)",
    "border-radius: var(--cz-radius-full)",
    "background: var(--cz-accent)",
    "box-shadow: 0 4px 0 var(--cz-outline), 0 10px 8px -5px var(--cz-contact)",
    "overflow: hidden",
    "transition: rotate var(--cz-motion-base) var(--cz-motion-ease-bounce), translate var(--cz-motion-base) var(--cz-motion-ease-bounce)",
  );
  plastic.declares(".cz-avatar--sm", "width: 36px", "height: 36px", "border-width: var(--cz-border-thin)");
  plastic.declares(".cz-avatar--lg", "width: 72px", "height: 72px");
  plastic.declares(".cz-avatar img", "object-fit: cover");
  // The disc and its border, per size, and the 4px of outline under it.
  assert.deepEqual([AVATAR.size.sm, AVATAR.size.default, AVATAR.size.lg], [36, 48, 72]);
  assert.deepEqual([AVATAR_SIZE_RULE.sm.border, AVATAR_SIZE_RULE.default.border, AVATAR_SIZE_RULE.lg.border], ["thin", "thick", "thick"]);
  assert.deepEqual([tokens.border.thin, tokens.border.thick], [2, 3]);
  assert.equal(AVATAR.drop, 4);
  assert.ok(plastic.declaration(".cz-avatar", "box-shadow").includes("0 4px 0 var(--cz-outline)"));
  assert.deepEqual([tokens.radius.full], [999]);
  // The 2D component names these sizes.
  assert.ok(twoDee.includes('size?: "sm" | "default" | "lg"'), "the 2D avatar has the three sizes");
  assert.ok(twoDee.includes("cz-avatar--${size}"), "the 2D avatar names its size class");
});

test("hovering leans the disc 6deg back and stands it 2px taller, on the rule's own transition", () => {
  plastic.declares(".cz-avatar:hover", "rotate: -6deg", "translate: 0 -2px");
  assert.deepEqual([AVATAR_HOVER.turn, AVATAR_HOVER.rise], [-6, 2]);
  // The transition the rule names is the tween the component gives it: --cz-motion-base, on ease-bounce.
  assert.equal(
    plastic.declaration(".cz-avatar", "transition"),
    "rotate var(--cz-motion-base) var(--cz-motion-ease-bounce), translate var(--cz-motion-base) var(--cz-motion-ease-bounce)",
  );
  assert.deepEqual([tokens.motion.base, tokens.motion.easeBounce], [220, [0.34, 1.56, 0.64, 1]]);
  assert.ok(spatial.includes("hovered ? AVATAR_HOVER.turn : 0, tokens.motion.base, tokens.motion.easeBounce"), "the tilt is the rule's transition, tweened");
  assert.ok(spatial.includes("(-turn.current * Math.PI) / 180"), "a CSS turn of -6deg leans the disc back");
  // Hover is the pointer's alone: no control, no key, no mirror.
  assert.ok(spatial.includes("onPointerOver"), "the disc leans when the pointer is over it");
  assert.ok(!spatial.includes("registerMirror") && !spatial.includes("useSpatialControl"), "the avatar takes no place on the mirror, as the 2D disc takes no role");
});

test("the fallback paints the rule's radial gem, and the initials are inked as it inks them", () => {
  plastic.declares(
    ".cz-avatar__fallback",
    "background: radial-gradient(circle at 35% 25%, color-mix(in srgb, var(--cz-secondary) 55%, #fff) 0 15%, var(--cz-secondary) 55%, var(--cz-secondary-wall) 100%)",
    "color: var(--cz-secondary-text)",
    "font-size: var(--cz-font-size-md)",
  );
  plastic.declares(".cz-avatar--sm .cz-avatar__fallback", "font-size: var(--cz-font-size-sm)");
  plastic.declares(".cz-avatar--lg .cz-avatar__fallback", "font-size: var(--cz-font-size-xl)");
  assert.equal(plastic.declaration(".cz-avatar__fallback", "background"), AVATAR_FALLBACK.background);
  assert.equal(plastic.declaration(".cz-avatar__fallback", "color"), AVATAR_FALLBACK.ink);
  // The gem reads: a circle about 35% across and 25% down, four stops over the two places of its first colour.
  const gem = cssGradient(AVATAR_FALLBACK.background, theme);
  assert.deepEqual([gem.shape, gem.circle, gem.at[0].percent, gem.at[1].percent], ["radial", true, 35, 25]);
  const mix = cssColorString(cssColor("color-mix(in srgb, var(--cz-secondary) 55%, #fff)", theme));
  assert.deepEqual(
    gem.stops.map((stop) => [stop.color, stop.at.percent]),
    [
      [mix, 0],
      [mix, 15],
      [cssColorString(cssColor("var(--cz-secondary)", theme)), 55],
      [cssColorString(cssColor("var(--cz-secondary-wall)", theme)), 100],
    ],
  );
  // The initials, per size: sm, md and xl at the weight the fallback inherits.
  assert.deepEqual(resolveTextStyle(tokens, AVATAR_SIZE_RULE.sm.initials), { size: tokens.font.sizeSm, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight });
  assert.deepEqual(resolveTextStyle(tokens, AVATAR_SIZE_RULE.default.initials), { size: tokens.font.sizeMd, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeightTight });
  assert.deepEqual(resolveTextStyle(tokens, AVATAR_SIZE_RULE.lg.initials), { size: tokens.font.sizeXl, weight: tokens.font.weightRegular, lineHeight: tokens.font.lineHeight });
  assert.deepEqual([tokens.font.sizeSm, tokens.font.sizeMd, tokens.font.sizeXl], [14, 16, 24]);
  // The image is SpatialImage's, fitted as the 2D img is.
  assert.ok(spatial.includes("<SpatialImage"), "the disc's picture is a SpatialImage");
  assert.ok(spatial.includes('fit="cover"'), "the picture fills the disc as object-fit: cover does");
});

test("under Liquid Glass the disc keeps its colour and floats on the glass token's shadow", () => {
  glass.declares(".cz-avatar", "border-color: rgb(255 255 255 / 0.7)", "box-shadow: var(--cz-glass-rim), var(--cz-glass-float)");
  // The float is the token's own words, kept once and read back from the sheet.
  assert.equal(glass.declaration('[data-material="glass"]', "--cz-glass-float"), AVATAR_GLASS.float);
  assert.deepEqual(
    parseOuterShadows(AVATAR_GLASS.float).map(({ x, y, blur, spread, alpha }) => [x, y, blur, spread, alpha]),
    [
      [0, 8, 22, -8, 0.28],
      [0, 2, 5, 0, 0.08],
    ],
  );
  assert.ok(spatial.includes("<SpatialCast size={sizeM} radius={radius} shadow={AVATAR_GLASS.float} />"), "the float is a SpatialCast");
  // The disc keeps its background (the glass rule changes no fill), so the face is opaque and carries no sheen.
  assert.ok(spatial.includes("fillAlpha={glass ? 1 : undefined}"), "the glass disc keeps the accent it is");
  assert.ok(spatial.includes("sheen={false}"), "the glass rule lays no sheen on the avatar");
});

test("the page says where the avatar stands, and what it does not carry", () => {
  const entry = source("../src/docs/entries/spatial-avatar.ts");
  assert.ok(entry.includes('section: "Data display"'), "avatar is a Data display page, as in the 2D sidebar");
  assert.ok(entry.includes("order: 20"), "the avatar stands after the badge of its section");
  assert.ok(entry.includes("not carried"), "the page names what is not carried");
  // The avatar animates nothing of the kit: its one motion is the tween of :hover.
  assert.ok(!spatial.includes("kitAnimation") && !spatial.includes("SpatialLoop"), "no animation of the kit is played here");
});
