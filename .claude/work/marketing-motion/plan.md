# Plan: marketing-motion home

Order: Hero (toy box) -> Anatomy of a press -> Materials stage -> Uses bento -> Tour (video) -> Install panel -> Community quest -> FAQ -> Closing CTA (+ brand CTA).

## Motion primitives (src/docs/site/motion.ts, motion-math.ts, motion.css section in docs.css)
- `motion-math.ts` (dependency-free, tested): clamp01, ease, `anatomy(p)` -> {explode, press, skin, step}.
- `motion.ts`: `prefersReducedMotion()`, `useInView`, `useReveal` (IO fallback), `usePointerParallax` (writes --px/--py, rAF), `useScrollProgress` (writes --p, rAF, passive listener).
- Reveal-on-view is IntersectionObserver only (changed: `animation-timeline: view()` dropped, the anatomy needs the progress in JS anyway and one mechanism is easier to keep reduced-motion safe): JS (after hydration) tags only below-the-fold elements `data-mo="pre"` then `data-mo="in"`. No JS / before hydration / reduced motion: nothing is ever hidden.
- All motion uses --cz-motion-* tokens and animates transform/translate/scale/rotate/opacity/clip-path only.

## Sections
1. Hero toy box: copy left (h1, lead, CTAs, meta, Product Hunt badge kept). Right: live kit components (Button x2, Switch, Progress, Badge, Slider, small Card) as floating layers; pointer parallax by depth (`--px/--py`), idle bob keyframes, all pressable. Re-skins with the global material (header menu / materials switch). Mobile: static grid, no parallax (coarse pointer).
2. Anatomy of a press: scrolls inside a 280vh track, inner sticky (native scroll, no jacking). `--p` 0..1 drives: explode (face/wall/shadow/highlight/label separate in 3D with labels), press, then skin Original -> Liquid Glass -> Paper silhouette ("soon"). A step list under it is always in the DOM. Under 720px, reduced motion, and without JS: no pin; a static exploded diagram plus a text list of the three skins.
3. Materials stage: existing switch + stage, wired to the global store and revealSwitch circular reveal (done); eyebrow/head reveal-on-view.
4. Uses bento: 12-col asymmetric grid (App 7, Game 5, 3D 5, AR/VR 7). Tiles keep the live demos (SSR content), "wake" with staggered pop-in when in view. 3D stays behind a click (no three.js on load). AR/VR tile keeps the live support check and links to `?xr=emulate` on the Pump Station.
5. Tour: the video moves out of the hero into its own calm section (hero stays light; video was the heaviest thing above the fold). Kept, not dropped: it is brand content and still reduced-motion safe (poster).
6. Install: one tactile panel: the command and the prompt; copy pops (scale spring + sparkles in kit colours via transform/opacity). CodeBlock gets `data-copied` pop; sparkles are an extra small component.
7. CommunityQuest: kept where it is (it has real data and own tests); folding it into the CTA would hide the proof.
8. Closing CTA: big pressable "Start building" (real cz-button, size lg, oversized) with a springy idle wiggle on hover; links to Installation + GitHub.

## Reduced motion
`prefers-reduced-motion: reduce`: no parallax, no bob, no reveal, no pin, no view transition, no sparkles; anatomy is a static diagram; all content visible.

## Dropped / changed vs today
Hero video leaves the hero (see 5). The uses alternating rows become a bento (same live demos). Nothing else removed: `#install-with-ai`, `faq` export, Product Hunt badge, CommunityQuest, BrandCta kept.
