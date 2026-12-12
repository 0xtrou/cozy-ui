# Stream B: time and HUD, then the pieces that need stream A's foundations (late)

One Haiku, one worktree (`git worktree add ../cozy-ui-B --detach <base>`, `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-B/node_modules`), the SOWs below IN THIS ORDER, from start to finish, at the same time as the three other streams. Dev server port / pointer-proof port: 4192 / 4196 (copy `tools/vite.sow.config.ts` to the worktree root as `vite.sow.config.ts`, never commit it). No stream keeps a generated file (`registry.json`, `public/r/*`, the `src/spatial/index.ts` component block, the READMEs): run `pnpm -s spatial:collect` to check, then revert them (see the worktree protocol at the foot of each SOW); Opus regenerates on integration. Files are disjoint between streams by construction (see plan.md "Streams").

Mark: FINAL = its code was written and run by the architect; specified, not run = written from reading the code, the review and the one fix pass catch what slips.

| # | SOW | Status |
|---|---|---|
| 1 | `sow-21-icon-box.md` (owns `icon.tsx`, `icon-source.ts` after batch-1 SOW 01) | FINAL (run) |
| 2 | `sow-22-ring-and-now.md` | FINAL (run) |
| 3 | `sow-23-rich-tooltip.md` (owns `spatial-tooltip.tsx`) | FINAL (run) |
| 4 | `sow-24-buff-bar-state.md` | FINAL (run) |
| 5 | `sow-25-buff-bar-parts.md` | FINAL (run) |
| 6 | `sow-26-buff-bar-component.md` | FINAL (run) |
| 7 | `sow-27-buff-bar-page.md` | FINAL (run) |
| 8 | `sow-28-buff-bar-proofs.md` | FINAL (run) |
| 9 | `sow-30-day-clock.md` | specified, not run |
| 10 | `sow-51-season-calendar.md` | specified, not run |
| 11 | `sow-29-growth-timer.md` (needs stream A's SOW 13 merged: start it last of the ring pieces) | specified, not run |
| 12 | `sow-31-quest-log.md` (needs SOW 11 and 14 from A) | specified, not run |
| 13 | `sow-32-achievements.md` (needs SOW 11, 14) | specified, not run |
| 14 | `sow-33-leaderboard.md` (needs SOW 11) | specified, not run |
