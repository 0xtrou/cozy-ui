// Checks a commit message against the same Conventional Commits rule that scripts/check-pr.mjs
// applies to PR titles. Run by the Husky commit-msg hook:
//   node scripts/check-commit.mjs .git/COMMIT_EDITMSG
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/check-commit.mjs <commit-msg-file>");
  process.exit(1);
}

const subject = readFileSync(file, "utf8").split("\n")[0].trim();
// Merge and revert commits are written by Git, not by a person.
if (/^(Merge |Revert ")/.test(subject)) process.exit(0);

const TYPES = "feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert";
if (!new RegExp(`^(${TYPES})(\\([a-z0-9-]+\\))?!?: \\S.{2,}$`).test(subject)) {
  console.error(
    `Commit subject must follow Conventional Commits: "fix(slider): thumb jumps on touch". Got: "${subject}"\n` +
      `Types: ${TYPES.replaceAll("|", ", ")}. Skip once with --no-verify.`,
  );
  process.exit(1);
}
