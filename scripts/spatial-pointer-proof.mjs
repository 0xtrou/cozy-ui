// Pointer proofs of the Spatial components: real mouse presses on the real canvas of the docs pages, read back from
// the page. Usage: pnpm spatial:pointer [outDir]. Prints PASS/FAIL per proof, writes a screenshot per proof into
// outDir (default: a new temp directory), exits 1 if any proof fails.
// SPATIAL_POINTER_ONLY=name,name runs only those proofs; SPATIAL_POINTER_URL reuses a running dev server.
import { mkdirSync, mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser, openDemo, startServer } from "./spatial-pointer/harness.mjs";
const modules = readdirSync(fileURLToPath(new URL("./spatial-pointer/", import.meta.url)))
  .filter((file) => /^proofs-[a-z0-9-]+\.mjs$/.test(file))
  .sort();
/** Every proof of every `scripts/spatial-pointer/proofs-*.mjs`, in the order of the file names: a module is added by adding a file, and nothing here is edited. */
const all = [];
for (const file of modules) {
  const { proofs } = await import(`./spatial-pointer/${file}`);
  if (!Array.isArray(proofs)) throw new Error(`${file} does not export \`proofs\` as an array`);
  all.push(...proofs);
}
const seen = new Set();
for (const proof of all) {
  if (seen.has(proof.name)) throw new Error(`two proofs are named "${proof.name}"`);
  seen.add(proof.name);
}
const only = process.env.SPATIAL_POINTER_ONLY ? process.env.SPATIAL_POINTER_ONLY.split(",") : null;
const out = process.argv[2] ? resolve(process.argv[2]) : mkdtempSync(join(tmpdir(), "spatial-pointer-"));
mkdirSync(out, { recursive: true });

const known = new Set(all.map((proof) => proof.name));
for (const name of only ?? []) if (!known.has(name)) console.log(`WARN unknown proof name in SPATIAL_POINTER_ONLY: ${name}`);

let failed = 0;
let ran = 0;
const server = await startServer();
const browser = await launchBrowser();
try {
  for (const proof of all) {
    if (only && !only.includes(proof.name)) continue;
    ran += 1;
    let page = null;
    try {
      const opened = await openDemo(browser, server.base, proof.page);
      page = opened.page;
      const evidence = await proof.run({ page, errors: opened.errors });
      console.log(`PASS ${proof.name}: ${evidence}`);
    } catch (error) {
      failed += 1;
      console.log(`FAIL ${proof.name}: ${error.message.split("\n")[0]}`);
    } finally {
      if (page) {
        await page.screenshot({ path: join(out, `${proof.name}.png`) }).catch(() => {});
        await page.close().catch(() => {});
      }
    }
  }
} finally {
  await browser.close();
  await server.close();
}
console.log(`${ran - failed} of ${ran} proofs passed. Screenshots: ${out}`);
process.exitCode = failed || ran === 0 ? 1 : 0;
