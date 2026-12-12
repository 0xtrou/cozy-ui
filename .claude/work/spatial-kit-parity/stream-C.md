# Stream C: progression, farm and story (no foundation of its own: every piece is composed)

One Haiku, one worktree (`git worktree add ../cozy-ui-C --detach <base>`, `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-C/node_modules`), the SOWs below IN THIS ORDER, from start to finish, at the same time as the three other streams. Dev server port / pointer-proof port: 4193 / 4197 (copy `tools/vite.sow.config.ts` to the worktree root as `vite.sow.config.ts`, never commit it). No stream keeps a generated file (`registry.json`, `public/r/*`, the `src/spatial/index.ts` component block, the READMEs): run `pnpm -s spatial:collect` to check, then revert them (see the worktree protocol at the foot of each SOW); Opus regenerates on integration. Files are disjoint between streams by construction (see plan.md "Streams").

Mark: FINAL = its code was written and run by the architect; specified, not run = written from reading the code, the review and the one fix pass catch what slips.

| # | SOW | Status |
|---|---|---|
| 1 | `sow-34-perk-picker.md` | specified, not run |
| 2 | `sow-39-game-menu.md` | specified, not run |
| 3 | `sow-37-dialogue-box.md` | specified, not run |
| 4 | `sow-36-plot-grid.md` | specified, not run |
| 5 | `sow-38-game-shell.md` | specified, not run |
| 6 | `sow-35-skill-tree.md` (the largest; pan and zoom) | specified, not run |
