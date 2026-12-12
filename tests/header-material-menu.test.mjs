// The header material menu and the shared material store. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { canSetMaterial, DEFAULT_MATERIAL, materialAttrFor, MATERIALS, resolveMaterial } from "../src/docs/pages/home/materials-data.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const byId = (id) => MATERIALS.find((m) => m.id === id);

test("materials map to the data-material attribute: plastic removes it, others use their attr", () => {
  assert.equal(materialAttrFor(byId("plastic")), null);
  assert.equal(materialAttrFor(byId("glass")), "glass");
  assert.equal(materialAttrFor({ ...byId("paper"), status: "ready" }), "paper");
});

test("not-ready and unknown materials cannot be set and fall back to plastic", () => {
  assert.equal(canSetMaterial("glass"), true);
  assert.equal(canSetMaterial("plastic"), true);
  assert.equal(canSetMaterial("paper"), byId("paper").status === "ready");
  assert.equal(canSetMaterial("nope"), false);
  for (const stored of [null, undefined, "", "nope"]) assert.equal(resolveMaterial(stored).id, DEFAULT_MATERIAL);
  const soon = MATERIALS.map((m) => (m.id === "paper" ? { ...m, status: "soon" } : m));
  assert.equal(resolveMaterial("paper", soon).id, DEFAULT_MATERIAL);
  assert.equal(canSetMaterial("paper", soon), false);
  const ready = soon.map((m) => (m.id === "paper" ? { ...m, status: "ready" } : m));
  assert.equal(resolveMaterial("paper", ready).id, "paper");
  assert.equal(canSetMaterial("paper", ready), true);
});

test("the store keeps the cz-material key, guards with canSetMaterial and respects reduced motion", () => {
  const src = read("src/docs/site/palette.ts");
  assert.match(src, /const MKEY = "cz-material"/);
  assert.match(src, /if \(!canSetMaterial\(id\)/);
  assert.match(src, /removeAttribute\("data-material"\)/);
  assert.doesNotMatch(src, /startViewTransition/);
});

test("revealSwitch feature-detects View Transitions and reduced motion, and both switches use it", () => {
  const vt = read("src/docs/site/view-transition.ts");
  assert.match(vt, /export async function revealSwitch\(origin: Origin, apply: \(\) => void\): Promise<void>/);
  assert.match(vt, /startViewTransition/);
  assert.match(vt, /prefers-reduced-motion: reduce/);
  assert.match(read("src/docs/site/MaterialMenu.tsx"), /revealSwitch\(/);
  assert.match(read("src/docs/pages/home/MaterialsSection.tsx"), /revealSwitch\(/);
});

test("the header menu reads MATERIALS, disables soon items and uses radio semantics", () => {
  const menu = read("src/docs/site/MaterialMenu.tsx");
  assert.match(menu, /MATERIALS\.map/);
  assert.match(menu, /m\.status === "soon"/);
  assert.match(menu, /DropdownMenuRadioItem/);
  assert.doesNotMatch(menu, /"paper"|"glass"/);
  const header = read("src/docs/site/Header.tsx");
  assert.match(header, /lazy\(\(\) => import\("\.\/MaterialMenu"\)\)/);
  assert.doesNotMatch(header, /setMaterial\(glass/);
});

test("the home switch shares the global store", () => {
  const src = read("src/docs/pages/home/MaterialsSection.tsx");
  assert.match(src, /useMaterial\(\)/);
  assert.doesNotMatch(src, /useState\(DEFAULT_MATERIAL\)/);
});

test("the header motion stops under prefers-reduced-motion", () => {
  const css = read("src/styles/docs.css");
  const tail = css.slice(css.indexOf(".site-mat-btn__stack"));
  assert.match(tail, /@media \(prefers-reduced-motion: reduce\)[^]*\.site-mat-item/);
  assert.match(tail, /::view-transition-new\(\*\)/);
});
