// Keeps the WebXR emulator out of the kit: @0xtrou/cozy-ui never imports the emulator package or iwer, the emulator
// package depends on iwer alone and never on three, useCozyXR never starts an emulator, and the runner
// (scripts/xr-check.mjs) keeps its key assertions. Only node: modules are imported (the PR workflow runs without node_modules).
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, path), "utf8");
const json = (path) => JSON.parse(read(path));

/** Source files under a directory, skipping node_modules, dist and .git. Not .md: docs name the emulator on purpose. */
const sources = (dir) => {
  const found = [];
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    if (["node_modules", "dist", ".git"].includes(entry.name)) continue;
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) found.push(...sources(path));
    else if (/\.(ts|tsx|js|mjs|json)$/.test(entry.name) && entry.name !== "package-lock.json") found.push(path);
  }
  return found;
};

test("the kit never imports the emulator package or iwer", () => {
  const kit = [
    ...readdirSync(join(root, "src"), { withFileTypes: true })
      .filter((e) => e.name !== "docs" && !["main.tsx", "entry-server.tsx"].includes(e.name))
      .flatMap((e) => (e.isDirectory() ? sources(`src/${e.name}`) : [`src/${e.name}`])),
    ...sources("packages/cozy-ui"),
  ];
  const problems = kit.filter((file) => /@0xtrou\/cozy-ui-xr-emulator|from\s+["']iwer|["']iwer["']|@iwer\//.test(read(file)));
  assert.deepEqual(problems, [], "the kit names the emulator:");
});

test("the emulator package depends on iwer alone and never imports three", () => {
  const pkg = json("packages/cozy-ui-xr-emulator/package.json");
  assert.equal(pkg.name, "@0xtrou/cozy-ui-xr-emulator");
  assert.notEqual(pkg.private, true);
  assert.deepEqual(Object.keys(pkg.dependencies), ["iwer"]);
  assert.match(pkg.dependencies.iwer, /^\d+\.\d+\.\d+$/);
  assert.equal(pkg.peerDependencies, undefined);
  for (const file of sources("packages/cozy-ui-xr-emulator/src")) {
    assert.doesNotMatch(read(file), /from\s+["'](three|@react-three\/|@iwer\/)|require\(["'](three|@react-three\/|@iwer\/)/, `${file} imports three`);
  }
});

test("iwer is an exact devDependency of the repo and not a dependency", () => {
  const pkg = json("package.json");
  assert.match(pkg.devDependencies.iwer, /^\d+\.\d+\.\d+$/);
  assert.equal(pkg.dependencies.iwer, undefined);
  assert.equal(pkg.devDependencies.iwer, json("packages/cozy-ui-xr-emulator/package.json").dependencies.iwer);
  assert.equal(pkg.scripts.xr, "node scripts/xr-check.mjs");
  assert.ok(pkg.scripts["build:xr-emulator"].startsWith("tsc -p packages/cozy-ui-xr-emulator"));
  const kit = json("packages/cozy-ui/package.json");
  for (const field of ["dependencies", "peerDependencies", "devDependencies"]) {
    const names = Object.keys(kit[field] ?? {});
    assert.ok(!names.includes("iwer") && !names.includes("@0xtrou/cozy-ui-xr-emulator"), `packages/cozy-ui ${field} names the emulator`);
  }
});

test("useCozyXR is unchanged: it never starts an emulator", () => {
  const xr = read("src/spatial/xr.tsx");
  assert.equal(xr.split("createXRStore({ emulate: false })").length - 1, 1);
  assert.equal(xr.split("emulat").length - 1, 1, "xr.tsx mentions emulation only in that line");
});

test("the docs flag is opt-in and loads the package lazily", () => {
  const flag = read("src/docs/xr-flag.ts");
  assert.ok(flag.includes('get("xr") === "emulate"'));
  assert.ok(flag.includes('import("@0xtrou/cozy-ui-xr-emulator")'));
  assert.doesNotMatch(flag, /^import .*cozy-ui-xr-emulator/m);
  const main = read("src/main.tsx");
  assert.ok(main.includes("xrEmulateRequested(") && main.includes("else mount()"));
});

test("the runner keeps its assertions and never moves the headset", () => {
  const runner = read("scripts/xr-check.mjs");
  for (const part of ["immersive-vr", "immersive-ar", "xr=emulate", "Multiple instances of Three", "/emulate-", "pageerror", "swiftshader", "MIN_COLORS", "Offer superseded"]) {
    assert.ok(runner.includes(part), `xr-check.mjs lost "${part}"`);
  }
  for (const part of ["position", "forceInstall", "iwer"]) assert.ok(!runner.includes(part), `xr-check.mjs must not contain "${part}"`);
});
