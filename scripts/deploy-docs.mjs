#!/usr/bin/env node
/**
 * Docs deploy/check, driven by deploy/production.json. By hand only (needs `gh` logged in):
 *   node scripts/deploy-docs.mjs          dispatch pages.yml on main and wait for the run; fail if it fails
 *   node scripts/deploy-docs.mjs check    read-only: workflow is dispatch-only, last run succeeded, the public URLs
 *                                         answer as declared, DNS and Worker routes (when CLOUDFLARE_API_TOKEN is set) match
 * The GitHub Pages API is not reachable from the agent proxy, so the Pages source setting is documented in the
 * manifest, not diffed.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(ROOT, "deploy/production.json"), "utf8"));
const P = cfg.github_pages;
const gh = (...a) => { const r = spawnSync("gh", a, { encoding: "utf8" }); if (r.status !== 0) throw new Error(`gh ${a.join(" ")}: ${r.stderr}`); return r.stdout; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let problems = 0;
const diff = (m) => { problems++; console.log(`[deploy] DIFF ${m}`); };
const log = (m) => console.log(`[deploy] ${m}`);

if (process.argv[2] === "check") {
  const wf = readFileSync(join(ROOT, ".github/workflows", P.workflow), "utf8");
  const on = /^on:\n((?:  .*\n)+)/m.exec(wf)?.[1] ?? "";
  const triggers = [...on.matchAll(/^  ([a-z_]+):/gm)].map((m) => m[1]);
  if (triggers.join() !== P.triggers.join()) diff(`${P.workflow} triggers are [${triggers}], manifest says [${P.triggers}]`);
  const runs = JSON.parse(gh("api", `repos/${P.repo}/actions/workflows/${P.workflow}/runs?per_page=1`)).workflow_runs ?? [];
  if (!runs.length || runs[0].conclusion !== "success") diff(`last ${P.workflow} run is ${runs[0]?.conclusion ?? "missing"}`);
  for (const c of cfg.checks) {
    const res = await fetch(c.url, { redirect: "manual" });
    if (res.status !== c.status) diff(`${c.url}: status ${res.status}, expected ${c.status}`);
    if (c.location && !(res.headers.get("location") ?? "").endsWith(new URL(c.location).pathname)) diff(`${c.url}: location ${res.headers.get("location")}`);
    if (c.content_type && !(res.headers.get("content-type") ?? "").includes(c.content_type)) diff(`${c.url}: content-type ${res.headers.get("content-type")}`);
  }
  const t = process.env.CLOUDFLARE_API_TOKEN;
  if (t) {
    for (const d of cfg.cloudflare.dns) {
      const rows = ((await (await fetch(`https://api.cloudflare.com/client/v4/zones/${d.zone_id}/dns_records?name=${d.name}`, { headers: { Authorization: `Bearer ${t}` } })).json()).result ?? []);
      if (!rows.some((r) => r.type === d.type && r.content === d.content && r.proxied === d.proxied)) diff(`DNS ${d.name} is not ${d.type} ${d.content} proxied=${d.proxied}`);
    }
    for (const w of cfg.cloudflare.workers ?? []) {
      const routes = ((await (await fetch(`https://api.cloudflare.com/client/v4/zones/${w.zone_id}/workers/routes`, { headers: { Authorization: `Bearer ${t}` } })).json()).result ?? []);
      if (!routes.some((r) => r.pattern === w.route && r.script === w.name)) diff(`route ${w.route} does not run ${w.name}`);
      for (const r of routes) if ((cfg.retired.routes ?? []).includes(r.pattern)) diff(`retired route ${r.pattern} is back (${r.script})`);
    }
  } else log("CLOUDFLARE_API_TOKEN not set, skipping DNS check");
  log(problems ? `${problems} difference(s) from deploy/production.json` : "live state matches deploy/production.json");
  process.exit(problems ? 1 : 0);
}

const before = JSON.parse(gh("api", `repos/${P.repo}/actions/workflows/${P.workflow}/runs?per_page=1`)).workflow_runs?.[0]?.id ?? 0;
gh("api", "-X", "POST", `repos/${P.repo}/actions/workflows/${P.workflow}/dispatches`, "-f", "ref=main");
log("dispatched; waiting for the run");
for (let i = 0; i < 90; i++) {
  await sleep(10000);
  const run = JSON.parse(gh("api", `repos/${P.repo}/actions/workflows/${P.workflow}/runs?per_page=1`)).workflow_runs?.[0];
  if (run && run.id !== before && run.status === "completed") {
    log(`run ${run.id}: ${run.conclusion} ${run.html_url}`);
    process.exit(run.conclusion === "success" ? 0 : 1);
  }
}
throw new Error("timed out waiting for the Pages run");
