// The cut-in: the rule words of .cz-cutin* (components.css 374-397) that the state module keeps, held to the stylesheet;
// the tones, the band's geometry, the layout arithmetic; the component's wiring by source text.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-cut-in.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import { CUT_IN_BAND, CUT_IN_CONTENT, CUT_IN_DEFAULT, CUT_IN_TEXT, CUT_IN_TONE, cutInBandCentre, cutInSkewDeg, cutInTextLeft } from "../src/spatial/cut-in-state.ts";

const component = readFileSync(new URL("../src/spatial/components/spatial-cut-in.tsx", import.meta.url), "utf8");

test("the band is the stylesheet's: 120cqw wide, 26u tall, skewed -6deg from the left, its outline and wall", () => {
  plastic.declares(".cz-cutin__band", "left: -10cqw", "width: 120cqw", "height: calc(var(--cz-moment-u) * 26)", "transform: skewY(-6deg)");
  plastic.declares('.cz-cutin[data-side="right"] .cz-cutin__band', "transform: skewY(6deg)");
  plastic.declares(".cz-cutin__bg", "border-block: calc(var(--cz-moment-u) * 1.1) solid var(--cz-outline)", "background: var(--cz-primary)");
  plastic.declares(".cz-cutin__band::after", "height: calc(var(--cz-moment-u) * 1.4)", "background: var(--cz-primary-wall)");
  assert.deepEqual({ ...CUT_IN_BAND }, { left: -10, width: 120, height: 26, borderU: 1.1, wallU: 1.4, skewDeg: 6 });
  assert.equal(CUT_IN_TONE.primary.wall, "var(--cz-primary-wall)");
});

test("each tone's band and wall are the rule's own (info's wall is the outline)", () => {
  plastic.declares('.cz-cutin[data-tone="secondary"] .cz-cutin__bg', "background: var(--cz-secondary)");
  plastic.declares('.cz-cutin[data-tone="secondary"] .cz-cutin__band::after', "background: var(--cz-secondary-wall)");
  plastic.declares('.cz-cutin[data-tone="success"] .cz-cutin__bg', "background: var(--cz-success)");
  plastic.declares('.cz-cutin[data-tone="success"] .cz-cutin__band::after', "background: var(--cz-success-wall)");
  plastic.declares('.cz-cutin[data-tone="info"] .cz-cutin__bg', "background: var(--cz-info)");
  plastic.declares('.cz-cutin[data-tone="info"] .cz-cutin__band::after', "background: var(--cz-outline)");
  plastic.declares('.cz-cutin[data-tone="reward"] .cz-cutin__bg', "background: var(--cz-reward)");
  plastic.declares('.cz-cutin[data-tone="reward"] .cz-cutin__band::after', "background: var(--cz-reward-wall)");
  plastic.declares('.cz-cutin[data-tone="danger"] .cz-cutin__bg', "background: var(--cz-danger)");
  plastic.declares('.cz-cutin[data-tone="danger"] .cz-cutin__band::after', "background: var(--cz-danger-wall)");
  assert.deepEqual(CUT_IN_TONE.info, { bg: "var(--cz-info)", wall: "var(--cz-outline)" });
  assert.deepEqual(CUT_IN_TONE.danger, { bg: "var(--cz-danger)", wall: "var(--cz-danger-wall)" });
});

test("the content, the portrait and the text are the rule's sizes in u", () => {
  plastic.declares(".cz-cutin__content", "padding-inline: calc(10cqw + var(--cz-moment-u) * 4)", "gap: calc(var(--cz-moment-u) * 3)");
  plastic.declares(".cz-cutin__portrait", "width: calc(var(--cz-moment-u) * 19)");
  plastic.declares(".cz-cutin__text", "gap: calc(var(--cz-moment-u) * 1.2)");
  plastic.declares(".cz-cutin__badges", "font-size: calc(var(--cz-moment-u) * 2.6)", "gap: calc(var(--cz-moment-u) * 1)");
  plastic.declares(".cz-cutin__title", "font-size: calc(var(--cz-moment-u) * 9)");
  plastic.declares(".cz-cutin .cz-speed-lines", "color: color-mix(in srgb, var(--cz-surface-top) 35%, transparent)");
  assert.deepEqual({ ...CUT_IN_CONTENT }, { inset: 10, pad: 4, gap: 3, portrait: 19 });
  assert.deepEqual({ ...CUT_IN_TEXT }, { gap: 1.2, badgesU: 2.6, badgeGap: 1, titleU: 9 });
});

test("the defaults are the 2D's: centre 76%, hold 1.05 s, slide in 0.22 s, out 0.25 s", () => {
  assert.deepEqual({ ...CUT_IN_DEFAULT }, { y: 76, hold: 1.05, slideIn: 0.22, slideOut: 0.25 });
});

test("the band's skew is the sheet's skewY: -6 from the left, +6 from the right", () => {
  assert.equal(cutInSkewDeg("left"), -6);
  assert.equal(cutInSkewDeg("right"), 6);
});

test("the text starts 4u from the view's edge, and past the portrait and its gap when there is one", () => {
  assert.equal(cutInTextLeft(false), 4);
  assert.equal(cutInTextLeft(true), 4 + 19 + 3);
});

test("the band's centre is y% down the view, measured from its centre", () => {
  assert.equal(cutInBandCentre(76, 1000), -260);
  assert.equal(cutInBandCentre(50, 1000), 0);
});

test("the component is wired to the cut-in's motion, the band paint and the title, and stands its own layer", () => {
  assert.match(component, /import \{ cutInState \} from "\.\.\/moment-state"/);
  assert.match(component, /const s = cutInState\(moment\.t, \{ at, hold, slideIn, slideOut \}, side\);/);
  assert.match(component, /if \(!s\.visible\) return null;/);
  assert.match(component, /useSpatialNote\(id \?\? "cut-in", "status", title\)/, "a live cut-in is a status note on the mirror");
  assert.match(component, /<SpatialDisplayText fontSize=\{titleSize\}/);
  assert.match(component, /return inLayer \? piece : <SpatialMomentLayer material=\{material\}>\{piece\}<\/SpatialMomentLayer>;/);
  assert.match(component, /paintCutInBand\(ctx, k, \{/);
});

test("the component writes no colour literal and exports one name", () => {
  assert.doesNotMatch(component, /#[0-9a-fA-F]{3,8}\b|rgba?\(|getContext\(|linear-gradient|radial-gradient/);
  assert.deepEqual(component.match(/export \{[^}]*\};/g), ["export { SpatialCutIn };"]);
});
