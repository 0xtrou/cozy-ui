# Stream A: economy, rewards, the mirror group foundation, and the handoff remainder

One Haiku, one worktree (`git worktree add ../cozy-ui-A --detach <base>`, `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-A/node_modules`), the SOWs below IN THIS ORDER, from start to finish, at the same time as the three other streams. Dev server port / pointer-proof port: 4191 / SPATIAL_POINTER_PORT 4195 (copy `tools/vite.sow.config.ts` to the worktree root as `vite.sow.config.ts`, never commit it). No stream keeps a generated file (`registry.json`, `public/r/*`, the `src/spatial/index.ts` component block, the READMEs): run `pnpm -s spatial:collect` to check, then revert them (see the worktree protocol at the foot of each SOW); Opus regenerates on integration. Files are disjoint between streams by construction (see plan.md "Streams").

Mark: FINAL = its code was written and run by the architect; specified, not run = written from reading the code, the review and the one fix pass catch what slips.

| # | SOW | Status |
|---|---|---|
| 1 | handoff `sow-01b-harness-hardening.md` (in `../feat-enhancement-handoff/`) | FINAL (run) |
| 2 | `sow-05-currency-bar-state-test.md` | FINAL (run; SOW 04 is being implemented from the ref) |
| 3 | `sow-06-currency-bar-parts.md` | FINAL (run) |
| 4 | `sow-07-currency-bar-component.md` | FINAL (run) |
| 5 | `sow-08-currency-bar-page.md` | FINAL (run) |
| 6 | `sow-09-currency-bar-proofs.md` (owns the proofs glob entry) | FINAL (run) |
| 7 | `sow-11-mirror-group-foundation.md` (owns `input.tsx`, `mirror-state.ts`) | FINAL (run) |
| 8 | `sow-12-wallet-group.md` | FINAL (run) |
| 9 | `sow-13-price-tag.md` | FINAL for code (tests run once, never drawn) |
| 10 | `sow-14-reward-chip.md` | specified, not run |
| 11 | `sow-15-order-board.md` | specified, not run |
| 12 | `sow-16-shop.md` | specified, not run |
| 13 | `sow-17-purchase-dialog.md` | specified, not run |
| 14 | `sow-18-crafting.md` | specified, not run |
| 15 | `sow-19-daily-reward.md` | specified, not run |
| 16 | `sow-20-reward-reveal.md` | specified, not run |
