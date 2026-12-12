# Plan: marketing home by material and by use

_Conviction: ./conviction.md · Repo: cozy-ui · Branch: feat/marketing-home. Built directly (owner: "simple, do it yourself"); no implementer briefs._

## Approach
Order: hero -> Materials (live switch) -> Uses (web app, web game, 3D, AR/VR) -> install (`#install-with-ai`) -> proof (CommunityQuest) -> FAQ (`faq` export) -> BrandCta.
- Materials: `home/materials-data.ts` lists Original, Liquid Glass, Paper. A segmented switch sets `data-material` on a wrapper around a doc-stage (so the glass backdrop rule matches) holding the same cards; a palette switch sets `data-palette` there. Paper has `status: "soon"` (disabled item, "coming soon" note); one entry (`status: "ready"`) turns it on once `[data-material="paper"]` exists in the kit. No portals in the stage (they would escape the scope).
- Uses: `UseSections.tsx`. Web app = settings card + DataTable. Web game = Village HUD block (lazy example). 3D = Pump Station behind a click (`LazyStage`), so no three.js before interaction. AR/VR = live WebXR support probe (`navigator.xr.isSessionSupported`, after mount) instead of a second canvas.
- Each use has one primary action; small text links for the rest.

## Kept / merged / dropped
| Old block | Decision | Why |
|---|---|---|
| Hero, video, Product Hunt badge | kept (`home/Hero.tsx`), copy mentions materials | brand, required |
| CommunityQuest | kept, moved after install as proof | live data, self-contained |
| Spatial spotlight (4 text cards) | merged into 3D and AR/VR blocks | text-only, duplicated /docs/spatial |
| Game kit grids (GameKit, HomeNewKit) | dropped; one HUD demo plus links | duplicated /docs/game-ui; most of the page's weight |
| Four selling points | dropped | now the section headings and meta line |
| Examples grid (settings, press, palette tabs) | merged: settings and table into Web app; palettes into the material stage | |
| Demos grid | dropped; Tiny Farm linked, Playground in header/footer | |
| Install band, FAQ | kept verbatim; FAQ gains "Which materials" | required |

## Rules met
Tokens and `cz-*` only (`src/styles/home.css`, dead `home-*` rules removed from docs.css); no new motion; prerender unchanged (`/` still preloads the village HUD chunk); test `tests/home-materials.test.mjs`.

## Open questions
- AR/VR has no second canvas (probe plus link to Pump Station). Owner may want a headset-style stage.
- Paper copy ("A third material, in the works.") is a placeholder.
- The material switch is local to the stage, not the header's global toggle.
