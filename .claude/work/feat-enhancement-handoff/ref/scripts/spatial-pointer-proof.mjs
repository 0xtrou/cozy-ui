// Pointer proofs of the Spatial components: real mouse presses on the real canvas of the docs pages, read back from
// the page. Usage: pnpm spatial:pointer [outDir]. Prints PASS/FAIL per proof, writes a screenshot per proof into
// outDir (default: a new temp directory), exits 1 if any proof fails.
// SPATIAL_POINTER_ONLY=name,name runs only those proofs; SPATIAL_POINTER_URL reuses a running dev server.
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { launchBrowser, openDemo, startServer } from "./spatial-pointer/harness.mjs";
import { proofs as selectProofs } from "./spatial-pointer/proofs-select.mjs";
import { proofs as menuProofs } from "./spatial-pointer/proofs-menu.mjs";
import { proofs as facetProofs } from "./spatial-pointer/proofs-facet.mjs";
import { proofs as scrollerProofs } from "./spatial-pointer/proofs-scroller.mjs";
import { proofs as mapProofs } from "./spatial-pointer/proofs-map.mjs";

const all = [...selectProofs, ...menuProofs, ...facetProofs, ...scrollerProofs, ...mapProofs];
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
