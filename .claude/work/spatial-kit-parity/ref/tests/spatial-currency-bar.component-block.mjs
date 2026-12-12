
const spatial = source("../src/spatial/components/spatial-currency-bar.tsx");
const parts = source("../src/spatial/currency-bar-parts.tsx");

test("the Spatial component is the 2D component's props, on the kit's parts, and draws no look of its own", () => {
  for (const prop of ["wallet", "currencies", "show", "onAdd", "addable", "caps", "highlight", "onHighlightEnd", "compact", "size", "orientation", "onCurrencySelect", "labels"]) {
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(spatial), `SpatialCurrencyBarProps has ${prop}`);
    assert.ok(new RegExp(`\\b${prop}\\??:`).test(bar), `and so does the 2D CurrencyBarProps`);
  }
  assert.ok(!spatial.includes("SpatialList"), "the bar is a row of a handful of chips, not a list the length of a bag");
  assert.ok(spatial.includes("useSpatialControl") && parts.includes("useSpatialControl"), "the chip button and the + are controls on the mirror");
  assert.ok(spatial.includes('kind: "status"'), "a chip that is no button is read as a status on the mirror");
  assert.ok(parts.includes("SpatialIcon"), "the currency's icon is drawn by SpatialIcon");
  assert.ok(parts.includes("CURRENCY_ANIMATION.rise") && parts.includes("CURRENCY_ANIMATION.shake"), "the deltas and the alert play the rules' animations");
  assert.ok(parts.includes("shadow={GLASS_FLOAT}"), "a glass chip casts the float of glass.css, the one the portrait's rule names too");
});

test("negative: a component that put its own colour in a chip would fail the boundary test's patterns", () => {
  assert.equal(/"#[0-9a-fA-F]{3,8}"|\brgba?\(/.test((spatial + parts).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "")), false, "no colour literal in the component or its parts");
  assert.equal(/rgba?\(/.test('shadow="0 6px 18px -8px rgb(0 0 0 / 0.35)"'), true, "and the pattern does catch one");
});
