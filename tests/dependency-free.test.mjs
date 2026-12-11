// Every module a test imports is dependency-free. The pull request workflow runs the tests without node_modules
// (the template job: node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs), so a test that reaches a
// module importing three, react or any other package fails there and nowhere else: this names it before that.
// A module that needs a package keeps it apart from its pure part, as paint.ts (the painters) is apart from
// texture.ts (three) and fonts.ts (react), and geometry.ts (the canvas paths) from shapes.ts (three).
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);

/**
 * The import specifiers a module loads at run time: its static imports and the modules it re-exports from. A
 * declaration of types alone ("import type", "export type") is struck out before the module runs and is not one.
 */
const specifiersOf = (text) =>
  [...text.matchAll(/^import\s+(?!type\s)[^;]*?\sfrom\s+["']([^"']+)["']|^export\s+(?!type\s)(?:\{[^}]*\}|\*)\s+from\s+["']([^"']+)["']/gm)].map(([, a, b]) => a ?? b);
const short = (file) => fileURLToPath(file).replace(process.cwd() + "/", "");

test("every module a test imports is dependency-free: no package but node's own, all the way down", () => {
  const problems = [];
  const seen = new Set();
  /** Walks the imports of a module and names the chain by which a package is reached. */
  const walk = (file, chain) => {
    const path = fileURLToPath(file);
    if (seen.has(path)) return;
    seen.add(path);
    let text;
    try {
      text = readFileSync(file, "utf8");
    } catch {
      return;
    }
    for (const specifier of specifiersOf(text)) {
      if (/^node:/.test(specifier)) continue;
      // A bare name is a package: the chain that reaches it is what has to change.
      if (!specifier.startsWith(".") && !specifier.startsWith("/")) {
        problems.push(`${specifier} <- ${[...chain, specifier.replace(process.cwd() + "/", "")].join(" -> ")}`);
        continue;
      }
      const base = new URL(specifier, file);
      // Sources keep extensionless imports (the registry copies them into user projects): the hook adds .ts.
      if (/\.[a-z]+$/i.test(base.pathname)) walk(base, [...chain, short(base)]);
      else for (const extension of [".ts", ".tsx"]) walk(new URL(base.href + extension, base), [...chain, specifier]);
    }
  };
  for (const name of readdirSync(new URL("tests", root)).filter((name) => name.endsWith(".test.mjs"))) {
    const helpers = specifiersOf(readFileSync(new URL(`tests/${name}`, root), "utf8")).filter((specifier) => specifier.startsWith("."));
    // The test itself, then the helpers beside it that it loads (kit-css.mjs, resolve-ts.mjs).
    const test = new URL(`tests/${name}`, root);
    for (const [entry, chain] of [[test, [`tests/${name}`]], ...helpers.map((helper) => [new URL(helper, test), [`tests/${name}`, `tests/${new URL(helper, test).pathname.split("/").pop()}`]])]) {
      for (const specifier of specifiersOf(readFileSync(entry, "utf8"))) {
        if (/^node:/.test(specifier) || (!specifier.startsWith(".") && !specifier.startsWith("/"))) {
          if (!/^node:/.test(specifier)) problems.push(`${specifier} <- ${chain.join(" -> ")}`);
          continue;
        }
        const base = new URL(specifier, entry);
        if (/\.[a-z]+$/i.test(base.pathname)) walk(base, [...chain, short(base)]);
        else for (const extension of [".ts", ".tsx"]) walk(new URL(base.href + extension, base), [...chain, specifier]);
      }
    }
  }
  assert.deepEqual(problems, [], "a test reaches a package:");
  // The walk read something: every test file and the helpers beside them.
  assert.ok(seen.size > readdirSync(new URL("tests", root)).length, `${seen.size} modules walked`);
});
