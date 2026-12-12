# Conviction: a creative, moving marketing home

_Slug: marketing-motion · Opened: 2026-12-12 · Continues `marketing-home` (PR #39, merged, deployed) · Owner confirmed the direction: yes, 2026-12-12_

## Goal
- In the owner's words: "đúng, nhưng làm xịn hơn nữa đi, motions xịn một chút" · "không chỉ menu, ý anh là toàn bộ trang marketing, layout thì tiếp tục nghĩ thêm layout sáng tạo + motions luôn đi".
- Restated: take the home that PR #39 reorganised (hero → materials → uses → install → community → FAQ → CTA) and make it **memorable**: a more creative layout and premium, toy-like motion across the whole page, plus the header material menu (in progress on this branch, see Decisions). The information architecture of #39 stays (materials and uses are the two axes); the way it is staged changes.

## Why it matters
The page is the release stage for Paper and the first thing people see from Product Hunt. Today it is clean but static: centred blocks, a video, cards. Cozy UI's promise is "UI you can press"; the page itself should feel pressable, springy and alive, so the kit sells itself in the first ten seconds.

## Creative direction (Opus's proposal; the architect turns it into a layout, may improve it, must say what it changed)
1. **Hero as a toy box.** The headline stays text (SEO, prerender), but the right side becomes a live composition of real kit components (buttons, a gauge, a toggle, a card, a chip) that floats with a subtle pointer parallax / tilt and that the visitor can actually press. It re-skins live when the material changes. The video can move lower or be dropped; the plan decides.
2. **"Anatomy of a press" (new, scroll-driven).** One giant cozy button pinned while you scroll: it explodes into its layers (face, wall, shadow, highlight, label), names them, then presses itself, then re-skins Original → Liquid Glass → (Paper, soon silhouette). Explains the kit and the materials in one gesture.
3. **Materials as a stage, not a toggle.** The material switch drives a View-Transition reveal (circular, from the clicked control) on the shared stage; the same reveal is used by the header menu. Header menu and home switch share one global store.
4. **Uses as a bento.** Web app, Web game, 3D, AR/VR as an asymmetric bento grid; each tile has a live mini demo that wakes (animates in) when it scrolls into view; 3D and XR tiles stay lazy (no three.js before interaction or view). The AR/VR tile links to the emulated-XR demo (`?xr=emulate`, PR #40).
5. **Install as a satisfying moment.** The prompt and the command become a tactile panel; copying pops (scale + a small confetti/sparkle in kit colours).
6. **Closing CTA you press.** A big pressable "Start building" that really presses.
7. **Motion system, not one-offs.** A small set of shared motion primitives for the home (reveal-on-view, stagger, spring press, parallax, view-transition helper), built on the kit's tokens (`--cz-motion-fast|base|slow`, `--cz-motion-ease-out|bounce|spring`). CSS scroll-driven animations (`animation-timeline: view()`) where supported, IntersectionObserver fallback.

## Taste and principles
- Cozy, toy-like, tactile; springy, never slick-corporate. Motion has purpose: it explains (anatomy), rewards (press, copy), or orients (reveal, stagger). No motion for its own sake, no scroll-jacking: native scrolling always.
- Live components, not screenshots.
- Clean: the #39 order and clarity are kept; creativity must not hide the next step.
- Honest copy: counts from data, Paper "coming soon" until it is in the kit.

## Non-negotiables
- Everything from `marketing-home/conviction.md` Non-negotiables still binds (repo gates, PR template, `--cz-*` only, translate/scale/rotate/opacity only, AA contrast in every palette, keyboard and screen reader, prerender with no hydration error, `#install-with-ai` anchor, `faq` export, Product Hunt badge, commit identity DEC-010, no merge/deploy without the owner's yes).
- **Reduced motion:** under `prefers-reduced-motion: reduce` every animation, parallax, reveal and view transition is off; content is fully visible and static. Content is never hidden until JS runs (no blank page if JS fails or before hydration).
- **Performance:** no new runtime dependencies; no three.js on first load; animate only compositor-friendly properties; no layout shift from reveals; 390 px mobile works (no horizontal overflow, pinned sections degrade to a simple stack on small screens if needed).

## Done means
- [ ] The home has the creative sections above (or the architect's documented improvement of them), all live components.
- [ ] Header material menu (Original / Liquid Glass / Paper soon) with motion; header and home share the material; switch uses the reveal transition.
- [ ] Reduced-motion run: no animation, everything visible.
- [ ] Screenshots at 390 px and 1280 px, light palette and Lantern, plus mid-animation frames (anatomy, reveal), looked at by Opus; no horizontal overflow; no console error.
- [ ] `pnpm contrast`, `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm build:package` pass; tests cover the material store and the motion primitives' reduced-motion behaviour.
- [ ] PR with the template filled in; merge and deploy only on the owner's yes.

## Out of scope
- Paper material in the kit (next goal).
- Other docs pages, except a link target the home needs.
- New brand assets (video, logo).

## Open questions (non-blocking; the plan proposes, the PR lists them)
- Keep or drop the hero video.
- Keep CommunityQuest where it is, or fold it into the closing CTA.

## Decisions
- 2026-12-12: header material menu with premium motion, sharing the store with the home switch (owner: "đúng, nhưng làm xịn hơn nữa đi, motions xịn một chút"). Dispatched to one Sonnet agent on this branch before the scope grew; its result becomes stream 0 / the base of this plan.
- 2026-12-12: scope grows to the whole marketing home, creative layout + motion (owner: "không chỉ menu, ý anh là toàn bộ trang marketing…").

## Outcome
_pending_
