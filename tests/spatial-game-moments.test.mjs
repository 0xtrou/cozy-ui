// The game moments: the component is one SpatialClock around one SpatialMomentLayer, both drawn at `time`; the demo's
// timeline is the 2D combo's (src/docs/examples/moments-combo.tsx), held by reading both sources. Run:
// node --import ./tests/resolve-ts.mjs --test tests/spatial-game-moments.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const component = readFileSync(new URL("../src/spatial/components/spatial-game-moments.tsx", import.meta.url), "utf8");
const demo = readFileSync(new URL("../src/docs/examples/spatial-game-moments-demo.tsx", import.meta.url), "utf8");
const twoD = readFileSync(new URL("../src/docs/examples/moments-combo.tsx", import.meta.url), "utf8");

test("the component is a SpatialMomentLayer inside a SpatialClock at the given time", () => {
  assert.match(component, /import \{ SpatialClock \} from "\.\.\/clock";/);
  assert.match(component, /import \{ SpatialMomentLayer \} from "\.\.\/moment";/);
  assert.match(component, /<SpatialClock time=\{time\}>/, "the time is the clock's: ignoring it fails here");
  assert.match(component, /<SpatialMomentLayer distance=\{distance\} scale=\{scale\} material=\{material\}>/);
  assert.deepEqual(component.match(/export \{[^}]*\};/g), ["export { SpatialGameMoments };"]);
});

test("the demo's timeline is the 2D combo's: the same starts, charge, flash and banner times", () => {
  for (const at of ["0.6", "2.0", "3.4", "5.7", "6.0"]) {
    assert.ok(twoD.includes(at), `the 2D combo has ${at}`);
    assert.ok(demo.includes(at), `the demo has ${at}`);
  }
  assert.match(demo, /<SpatialSkillCharge at=\{3\.4\} from=\{3\.7\} to=\{5\.3\} until=\{5\.7\} name=\{\["SUN", "BLAZE!!"\]\} \/>/);
  assert.match(twoD, /from=\{3\.7\}\s+to=\{5\.3\}\s+until=\{5\.7\}/);
  assert.match(demo, /<SpatialScreenFlash at=\{\[5\.7, 6\.0\]\} \/>/);
  assert.match(twoD, /ScreenFlash at=\{\[5\.7, 6\.0\]\}/);
});

test("the demo draws every piece in one SpatialGameMoments, on one time, and plays it with a Play control", () => {
  assert.match(demo, /<SpatialGameMoments time=\{time\}>/);
  assert.match(demo, /requestAnimationFrame\(tick\)/);
  assert.match(demo, /label=\{playing \? "Pause" : "Play"\}/);
});

test("the component writes no colour literal and exports one name", () => {
  assert.doesNotMatch(component, /#[0-9a-fA-F]{3,8}\b|rgba?\(|getContext\(|linear-gradient|radial-gradient/);
});
