// The AI agent install prompt has one source (src/docs/agent-prompt.md). The READMEs carry a copy;
// this fails when a copy drifts. Fix: node scripts/sync-agent-prompt.mjs
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PROMPT_FILE, READMES, synced } from "../scripts/sync-agent-prompt.mjs";

const prompt = readFileSync(PROMPT_FILE, "utf8");

for (const file of READMES) {
  test(`${file.split("/").slice(-2).join("/")} has the current agent prompt`, () => {
    const readme = readFileSync(file, "utf8");
    assert.equal(readme, synced(readme, prompt));
  });
}

test("the prompt names every install path and the exact commands", () => {
  for (const s of [
    "components.json",
    '"@cozy": "https://frameworks.solo.engineer/cozy-ui/r/{name}.json"',
    "npx shadcn@latest add @cozy/cozy-theme @cozy/button",
    "@0xtrou/cozy-ui/fonts.css",
    "@0xtrou/cozy-ui/styles.css",
    "@0xtrou/cozy-ui/cozy.css",
    "https://unpkg.com/@0xtrou/cozy-ui/dist/cozy.css",
    "data-palette",
    "<Toaster />",
    "claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp",
  ]) assert.ok(prompt.includes(s), `missing: ${s}`);
  assert.ok(!prompt.includes("```"), "no fenced blocks inside the prompt (the READMEs wrap it in one)");
});
