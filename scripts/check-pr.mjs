// Checks a pull request against .github/pull_request_template.md.
// CI passes the title and body through env (PR_TITLE, PR_BODY); locally:
//   PR_TITLE="fix(slider): …" node scripts/check-pr.mjs path/to/body.md
import { readFileSync } from "node:fs";

const title = process.env.PR_TITLE ?? "";
const raw = process.argv[2] ? readFileSync(process.argv[2], "utf8") : process.env.PR_BODY ?? "";
const body = raw.replace(/<!--[\s\S]*?-->/g, "").replace(/\r\n/g, "\n");
const errors = [];

// title: Conventional Commits
const TYPES = "feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert";
if (!new RegExp(`^(${TYPES})(\\([a-z0-9-]+\\))?!?: \\S.{2,}$`).test(title)) {
  errors.push(`Title must follow Conventional Commits, e.g. "fix(slider): thumb jumps on touch" (types: ${TYPES.replaceAll("|", ", ")}). Got: "${title}"`);
}

// sections
const sections = {};
for (const part of body.split(/^## /m).slice(1)) {
  const nl = part.indexOf("\n");
  sections[part.slice(0, nl === -1 ? undefined : nl).trim().toLowerCase()] = nl === -1 ? "" : part.slice(nl + 1).trim();
}
const section = (name) => sections[name.toLowerCase()];
const meaningful = (text = "") =>
  text
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-*]|\d+\.)\s*/, "").trim())
    .filter(Boolean).length > 0;
/** Text of a "- Label: value" item, including its indented continuation lines. */
function field(text = "", label) {
  const lines = text.split("\n");
  const i = lines.findIndex((l) => new RegExp(`^- ${label}\\b`).test(l));
  if (i === -1) return "";
  const out = [lines[i].slice(lines[i].indexOf(":") + 1)];
  for (const l of lines.slice(i + 1)) {
    if (/^- /.test(l)) break;
    out.push(l);
  }
  return out.join("\n");
}
const ticked = (text = "", label) => new RegExp(`^\\s*- \\[[xX]\\] ${label}`, "m").test(text);

if (!meaningful(section("Summary"))) errors.push("Summary is empty: say what changes and why.");

const types = section("Type of change") ?? "";
const anyType = /^\s*- \[[xX]\]/m.test(types);
if (!anyType) errors.push("Tick at least one box under “Type of change”.");

if (ticked(types, "Bug fix")) {
  const bug = section("Bug details");
  if (!bug) errors.push("“Bug fix” is ticked but the “Bug details” section is missing.");
  else {
    for (const name of ["Steps to reproduce", "Root cause", "Fix"]) {
      if (!meaningful(field(bug, name))) errors.push(`Bug details: fill in “${name}”.`);
    }
    if (!/(#\d+|https?:\/\/\S+|no issue)/i.test(bug)) errors.push("Bug details: link the issue (e.g. “Fixes #12”) or write “no issue”.");
  }
}
if (ticked(types, "New component or feature")) {
  const feat = section("Feature details");
  if (!feat) errors.push("“New component or feature” is ticked but the “Feature details” section is missing.");
  else for (const name of ["What it adds", "Why"]) {
    if (!meaningful(field(feat, name))) errors.push(`Feature details: fill in “${name}”.`);
  }
}
if (ticked(types, "Breaking change") && !meaningful(section("Breaking changes"))) {
  errors.push("“Breaking change” is ticked: describe what breaks and how to migrate under “Breaking changes”.");
}
if (/^\s*- \[[xX]\] (Visual change|Motion|New component or feature)/m.test(types)) {
  const shots = section("Screenshots") ?? "";
  if (!/!\[|<img|https?:\/\/\S+\.(png|jpe?g|gif|webp|mp4|mov)|github\.com\/user-attachments/i.test(shots)) {
    errors.push("Visual, motion and component changes need screenshots (before/after, 390 px and 1280 px) under “Screenshots”.");
  }
}
const checklist = section("Checklist") ?? "";
for (const item of ["`pnpm build` passes", "`pnpm contrast` passes"]) {
  if (!checklist.includes(`- [x] ${item}`) && !checklist.includes(`- [X] ${item}`)) errors.push(`Checklist: tick “${item.replaceAll("`", "")}”.`);
}

if (errors.length) {
  console.log(`PR check failed (${errors.length}):\n${errors.map((e) => `  - ${e}`).join("\n")}`);
  process.exit(1);
}
console.log("PR check passed.");
