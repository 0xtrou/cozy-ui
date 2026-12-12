// The home page's motion primitives: the scroll story maths and the reduced-motion behaviour. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { anatomy, clamp01, span, trackProgress } from "../src/docs/site/motion-math.ts";
import { canParallax, prefersReducedMotion } from "../src/docs/site/motion-env.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const fakeWindow = (rules) => { globalThis.window = { matchMedia: (q) => ({ matches: !!rules[q] }) }; };
const noWindow = () => { delete globalThis.window; };

test("clamp01 and span are clamped", () => {
  assert.equal(clamp01(-3), 0); assert.equal(clamp01(9), 1);
  assert.equal(span(5, 0, 10), 0.5); assert.equal(span(-1, 0, 10), 0); assert.equal(span(99, 0, 10), 1);
});

test("trackProgress goes 0 -> 1 across the tall track and is 0 when there is nothing to scroll", () => {
  assert.equal(trackProgress(100, 2400, 800), 0);
  assert.equal(trackProgress(0, 2400, 800), 0);
  assert.equal(trackProgress(-800, 2400, 800), 0.5);
  assert.equal(trackProgress(-1600, 2400, 800), 1);
  assert.equal(trackProgress(-5000, 2400, 800), 1);
  assert.equal(trackProgress(0, 600, 800), 0);
});

test("anatomy: explodes, comes back to press, then re-skins Original -> Liquid Glass -> Paper", () => {
  assert.equal(anatomy(0).explode, 0);
  assert.ok(anatomy(0.26).explode > 0.99);
  assert.equal(anatomy(0.45).explode, 0);
  assert.ok(anatomy(0.42).press > 0.9);
  assert.equal(anatomy(0.2).press, 0);
  assert.deepEqual([0.1, 0.55, 0.7, 0.95].map((p) => anatomy(p).skin), ["plastic", "plastic", "glass", "paper"]);
  assert.deepEqual([0, 0.1, 0.4, 0.9].map((p) => anatomy(p).step), [0, 1, 2, 3]);
  for (let p = -0.5; p <= 1.5; p += 0.01) { const a = anatomy(p); assert.ok(a.explode >= 0 && a.explode <= 1 && a.press >= 0 && a.press <= 1); }
});

test("prefersReducedMotion and canParallax follow the media queries and never throw without a window", () => {
  noWindow();
  assert.equal(prefersReducedMotion(), false);
  assert.equal(canParallax(), false);
  fakeWindow({ "(prefers-reduced-motion: reduce)": true, "(hover: hover) and (pointer: fine)": true });
  assert.equal(prefersReducedMotion(), true);
  assert.equal(canParallax(), false, "no parallax under reduced motion");
  fakeWindow({ "(hover: hover) and (pointer: fine)": true });
  assert.equal(prefersReducedMotion(), false);
  assert.equal(canParallax(), true);
  fakeWindow({});
  assert.equal(canParallax(), false, "no parallax without a fine pointer");
  noWindow();
});

test("every motion hook checks reduced motion, and the stylesheet has a reduced-motion twin", () => {
  const src = read("src/docs/site/motion.ts");
  assert.match(src, /canParallax\(\)/);
  assert.equal((src.match(/prefersReducedMotion\(\)/g) ?? []).length >= 2, true);
  const css = read("src/styles/motion.css");
  const rm = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  for (const sel of [".mo-reveal", ".toybox__bob", ".home-sparks", ".toybox__item"]) assert.ok(rm.includes(sel), sel);
  assert.match(css, /\.mo-reveal\[data-seen="false"\]/);
});

test("content is never hidden before JS: reveals start visible and only hide after the client measures", () => {
  const hook = read("src/docs/site/motion.ts");
  assert.match(hook, /useState\(true\)/);
  assert.match(hook, /setSeen\(false\)/);
  const css = read("src/styles/motion.css");
  assert.doesNotMatch(css.replace(/\.mo-reveal\[data-seen="false"\]/g, ""), /opacity:\s*0;[^}]*\}\s*\.mo-reveal(?!\[)/);
  assert.match(css, /\.anatomy__track\[data-live\] \{ height: 300vh/);
});

test("the home has the creative sections and keeps the anchors", () => {
  const home = read("src/docs/pages/Home.tsx");
  for (const s of ["<Anatomy />", "<MaterialsSection />", "<UsesSection />", "<InstallPanel />", "<ClosingCta />", "<CommunityQuest />"]) assert.ok(home.includes(s), s);
  assert.match(home, /export \{ faq \}/);
  assert.match(read("src/docs/pages/home/InstallPanel.tsx"), /id="install-with-ai"/);
  assert.match(read("src/docs/pages/home/Hero.tsx"), /producthunt\.com/);
});
