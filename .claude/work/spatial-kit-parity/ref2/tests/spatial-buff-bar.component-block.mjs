
const spatial = source("../src/spatial/components/spatial-buff-bar.tsx");
const parts = source("../src/spatial/buff-bar-parts.tsx");

test("the Spatial component is the 2D component's props, on the kit's parts, and draws no look of its own", () => {
  for (const prop of ["buffs", "onExpire", "onSelect", "max", "size", "orientation", "sort", "emptyText", "labels"]) {
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(spatial), `SpatialBuffBarProps has ${prop}`);
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(bar), `and so does the 2D BuffBarProps`);
  }
  assert.ok(spatial.includes('useSpatialGroup(barId, labels.bar, "list")') && spatial.includes('"listitem"'), "a list of items, as the 2D bar is");
  assert.ok(spatial.includes("useSpatialControl") && spatial.includes('useSpatialNote(`${barId}-${buff.id}-img`, "img", spoken)'), "a button with onSelect, a picture without");
  assert.ok(spatial.includes("<SpatialTooltip content={rows} maxWidth={BUFF_RULE.tip.maxWidth}"), "the tag is the tooltip given rows, at the rule's 280px");
  assert.ok(spatial.includes("useKitAnimation(BUFF_ANIMATION.blink)"), "an urgent chip plays the rule's blink");
  assert.ok(parts.includes("paintRing(") && parts.includes("BUFF_RING"), "the ring is the shared painter given the rule's circle");
  assert.ok(!/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test((spatial + parts).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")), "no colour literal in the component or its parts");
});

test("negative: a bar that did not fold its chips past max would have no overflow chip", () => {
  assert.ok(spatial.includes("sorted.slice(shown.length)") && spatial.includes("hidden.length > 0 &&"), "the chips past max are the overflow chip's");
  assert.equal(spatial.includes("sorted.slice(shown.length)") && !spatial.includes("hidden.length > 0 &&"), false);
});
