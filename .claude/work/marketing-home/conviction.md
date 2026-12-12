# Conviction: a clean marketing home, organised by material and by use

_Slug: marketing-home · Opened: 2026-12-12 · Owner confirmed: yes, 2026-12-12 ("đúng làm đi em")_

## Goal
- In the owner's words: "làm lại marketing page đi em, tổ chức lại lại layout, vì giờ mình có nhiều material rồi (original, liquid glass, và sắp tới là paper)" · "tổ chức lại cho clean, nhiều mục đích em nhé, cho web application, web game, 3d, ar/vr,..." · "để chuẩn bị release cho paper material".
- Restated: rebuild the docs home page (`src/docs/pages/Home.tsx`, served at framework.solo.engineer/cozy-ui/) around two axes, so a visitor finds their case at once: **materials** (Original plastic, Liquid Glass, Paper soon) and **uses** (web application, web game, 3D, AR/VR). Clean, short, each block with a real live demo and one clear next step. It is the stage on which the paper material will be released.

## Why it matters
The home has grown by accretion: a hero, a community quest, a spatial spotlight with four text cards, two game-kit blocks, four selling points, an examples grid, an install band, demos, FAQ. Materials are only a line in the meta text ("· Liquid Glass") and the use cases are mixed together. The kit now has two materials and a third is coming; the release of Paper needs a page where materials are a first-class choice and where each audience (app builders, game makers, 3D and XR builders) sees its own path.

## Taste and principles (shown by the owner across this work)
- Cozy, toy-like, tactile; "UI you can press". Live components, not screenshots, wherever possible.
- Clean: fewer, clearer sections; one idea per section; one primary action per section.
- Materials are switched live on the same components (`data-material="plastic" | "glass"`, Paper later): same kit, three feels.
- Every colour, size, radius, shadow and duration from the kit's tokens and `cz-*` classes; no invented design values (repo rule).
- Honest: Paper is shown as "coming soon" until it is in the kit (it is not in `src/` today; its prototype is on branch `feat/paper-material`, `prototypes/paper/`). Nothing claims a feature the kit does not have.
- Truth in copy: counts (components, palettes) read from data (`components.length`, palettes list), as today.

## Non-negotiables
- Repo rules: Conventional Commits; PR template + `scripts/check-pr.mjs` (a visual change needs before/after screenshots at 390 px and 1280 px, light palette and Lantern (dark)); husky `pre-commit` (`pnpm contrast`, `pnpm test`) and `pre-push` (`pnpm typecheck`, `pnpm build:package`) never bypassed; `pnpm build` (prerender) passes and the prerendered home has no hydration error.
- Styles use only `--cz-*` variables and `cz-*`/docs classes; animations use `translate`/`scale`/`rotate`; motion stops under `prefers-reduced-motion`; WCAG AA in every palette; keyboard and screen reader work.
- 2D pages stay free of three.js: any 3D on the home is lazy-loaded and only when scrolled to or asked for (as the docs' spatial stages already do).
- SEO and links: keep the page's existing anchors that are linked from outside (`#install-with-ai`) and the FAQ data (`faq` export) unless the plan says why; keep the Product Hunt badge; prerender keeps working (`scripts/prerender.mjs`).
- Commit identity (DEC-010): author/committer `trou <109982124+0xtrou@users.noreply.github.com>`, trailers `Co-Authored-By:` and `Claude-Session:`.
- Nothing merged, deployed or released without the owner's yes.

## Done means
- [ ] The home reads top to bottom as: hero (what Cozy UI is, primary CTA) → materials (Original / Liquid Glass / Paper "coming soon", switched live on the same components) → uses (Web app, Web game, 3D, AR/VR: each a block with a live demo and a link to its docs/demo) → install → proof/FAQ → footer CTA. Exact order and merging decided by the plan.
- [ ] Switching material on the home changes the live components (plastic ↔ glass) with no reload; Paper slot is present, labelled coming soon, and ready to be turned on by one flag/entry when the material lands.
- [ ] Screenshots at 390 px and 1280 px, in a light palette and in Lantern, looked at by Opus; no horizontal overflow (as `scripts/screenshots.mjs` checks).
- [ ] `pnpm contrast`, `pnpm test`, `pnpm typecheck`, `pnpm build` pass; the built home has no console error; Lighthouse-style basics not worse: no 3D bundle loaded before interaction.
- [ ] Draft PR from `feat/marketing-home` with the template filled in.

## Out of scope
- Bringing Paper into the kit (next goal, its own conviction: "sau khi xong thì bắt đầu plan full paper").
- Other docs pages (Materials, Spatial, Game UI pages) beyond the links the home needs; the XR emulator (paused on `feat/xr-emulator`).
- New brand assets (logo, video) unless the plan shows one is needed and the owner agrees.

## Open questions
- None blocking. The plan proposes the section order, what of today's home is kept, merged or dropped (e.g. CommunityQuest, the two game-kit blocks, the examples grid), and lists it for the owner in the PR.

## Decisions
- 2026-12-12: rebuild the home around materials and uses (owner). Order: marketing home first, then plan the full Paper material with the workflow (owner: "sau khi xong thì bắt đầu plan full paper (đi theo workflow nhé)"); the XR emulator waits.
- 2026-12-12: order of work: marketing home and the XR emulator (planned in parallel), then the full Paper material (owner: "phần emulator lên trước phần paper luôn em nhé").
- 2026-12-12: Paper prototype saved on branch `feat/paper-material` (`prototypes/paper/`), not wired into the kit (owner approved the push).

## Outcome
_pending_
