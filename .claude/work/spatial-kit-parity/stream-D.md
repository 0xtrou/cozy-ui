# Stream D: moments and motion, the interactive card, the "Motion & video" section

One Haiku, one worktree (`git worktree add ../cozy-ui-D --detach <base>`, `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-D/node_modules`), the SOWs below IN THIS ORDER, from start to finish, at the same time as the three other streams. Dev server port / pointer-proof port: 4194 / 4198 (copy `tools/vite.sow.config.ts` to the worktree root as `vite.sow.config.ts`, never commit it). No stream keeps a generated file (`registry.json`, `public/r/*`, the `src/spatial/index.ts` component block, the READMEs): run `pnpm -s spatial:collect` to check, then revert them (see the worktree protocol at the foot of each SOW); Opus regenerates on integration. Files are disjoint between streams by construction (see plan.md "Streams").

Mark: FINAL = its code was written and run by the architect; specified, not run = written from reading the code, the review and the one fix pass catch what slips.

| # | SOW | Status |
|---|---|---|
| 1 | `sow-40-moment-foundation.md` (owns `sections.ts`; adds the section) | specified, not run |
| 2 | `sow-41-display-text.md` | specified, not run |
| 3 | `sow-47-speed-lines.md` (speed lines and flash) | specified, not run |
| 4 | `sow-42-cut-in.md` | specified, not run |
| 5 | `sow-43-skill-charge.md` (needs 47) | specified, not run |
| 6 | `sow-44-victory-banner.md` | specified, not run |
| 7 | `sow-45-scoreboard.md` (scoreboard and combo counter) | specified, not run |
| 8 | `sow-46-character-portrait.md` | specified, not run |
| 9 | `sow-50-card-interactive.md` (owns `spatial-panel.tsx`) | specified, not run |
| 10 | `sow-49-cozy-frame.md` | specified, not run |
| 11 | `sow-48-game-moments.md` (last: it plays the others) | specified, not run |
