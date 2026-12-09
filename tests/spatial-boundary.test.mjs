// The boundaries of Cozy Spatial. A component assembles surfaces, text and parts and decides no look of its
// own: the look of every material, colour, shadow and shape is decided once in the foundation modules, so a
// component that paints its own drifts from the kit. And the registry and the docs pages carry every
// foundation file, so what a project installs is what the components import.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const list = (path) => readdirSync(new URL(path, import.meta.url)).sort();

const COMPONENTS = "../src/spatial/components/";
/** Where a component may import from: React, three, fiber, the 2D kit's types, a foundation module, the component it embeds. */
const COMPONENT_IMPORTS = /^(react|three|@react-three\/fiber|@\/components\/ui\/[\w/-]+|\.\.\/[a-z-]+|\.\/spatial-(button|label|panel|gauge))$/;

test("a component assembles surfaces, text and parts and decides no look of its own", () => {
  const files = list(COMPONENTS).filter((file) => file.endsWith(".tsx"));
  assert.deepEqual(
    files,
    ["spatial-button.tsx", "spatial-checkbox.tsx", "spatial-gauge.tsx", "spatial-label.tsx", "spatial-panel.tsx", "spatial-radio-group.tsx", "spatial-slider.tsx", "spatial-switch.tsx", "spatial-toggle-group.tsx"],
    "the components the kit has in 3D so far",
  );

  const forbidden = [
    [/\bnew THREE\.\w*Material\b/, "a three.js material"],
    [/<mesh(Basic|Standard|Physical|Normal|Lambert|Phong|Toon|Depth|Shader)Material\b/, "a three.js material element"],
    [/\b(createRoundedRectShape|createCircleShape|createFaceShape|createRingShape|traceRoundedRect|traceFace)\b/, "the anatomy of a surface"],
    [/\bnew THREE\.Shape\b/, "a face shape of its own"],
    [/getContext\(/, "a canvas of its own"],
    [/create(Linear|Radial|Conic)Gradient\(/, "a gradient of its own"],
    [/"#[0-9a-fA-F]{3,8}"/, "a colour literal"],
    [/\brgba?\(/, "a colour literal"],
  ];
  for (const file of files) {
    // The code, not what it says about itself: comments may name a colour or a material.
    const source = read(COMPONENTS + file).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    for (const [pattern, what] of forbidden) {
      const found = source.match(pattern);
      assert.equal(found, null, `${file} makes ${what}: ${found?.[0]}`);
    }
    for (const [, specifier] of source.matchAll(/from "([^"]+)"/g)) {
      assert.ok(COMPONENT_IMPORTS.test(specifier), `${file} imports "${specifier}", outside the foundation`);
    }
  }
});

test("nothing in src/spatial reaches for drei: the kit stays on three and fiber alone", () => {
  for (const dir of ["../src/spatial/", COMPONENTS]) {
    for (const file of list(dir).filter((f) => /\.tsx?$/.test(f))) {
      assert.ok(!read(dir + file).includes("@react-three/drei"), `${file} imports drei`);
    }
  }
});

test("the registry and every spatial docs page carry each foundation file", () => {
  const foundation = list("../src/spatial/")
    .filter((file) => /\.tsx?$/.test(file) && file !== "index.ts")
    .map((file) => "spatial/" + file);
  assert.ok(foundation.length >= 16, "the foundation modules this PR adds are present");

  const registry = JSON.parse(read("../registry.json"));
  const core = registry.items.find((item) => item.name === "spatial-core");
  assert.deepEqual(core.files.map((file) => file.target).sort(), foundation);

  for (const name of ["spatial-button", "spatial-checkbox", "spatial-gauge", "spatial-label", "spatial-panel", "spatial-radio-group", "spatial-slider", "spatial-switch", "spatial-toggle-group"]) {
    const entry = read(`../src/docs/entries/${name}.ts`);
    const listed = JSON.parse(`[${entry.match(/extraFiles: \[([^\]]*)\]/)[1]}]`);
    for (const file of foundation) assert.ok(listed.includes(file), `${name} docs page does not list ${file}`);
    const item = registry.items.find((candidate) => candidate.name === name);
    assert.ok(item.registryDependencies.includes("Cozy-UI-Framework/cozy-ui/spatial-core"), `${name} does not depend on spatial-core`);
  }
});
