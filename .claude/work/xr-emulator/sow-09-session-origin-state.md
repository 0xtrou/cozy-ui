# SOW 09: kit, pure module `session-origin.ts` and its test

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: none (collect needs `node_modules`: run it after SOW 01 has installed) · Parallel-safe: yes with SOW 07 (shares no file); it owns the generated files `registry.json`, `public/r/*` and the READMEs until SOW 10, which re-runs collect_
_Status: todo · Assignee: implementer_

## Goal
Put the arithmetic of "where the user stands when a WebXR session starts" in a dependency-free kit module with tests, as PLAYBOOK sections 9 and 10 require. Serves owner Decision 4 (the scene must be in front of the user at session start).

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/spatial/session-origin.ts` | exact content below; imports nothing |
| create | `tests/spatial-session-origin.test.mjs` | tests below. Copy the header and import style from `tests/spatial-control.test.mjs` (`import ... from "../src/spatial/session-origin.ts"`) |
| modify (generated) | `registry.json`, `public/r/*`, READMEs | by `pnpm spatial:collect` only; never by hand |

## API (exact)
`src/spatial/session-origin.ts`:
```ts
// Where the user stands when a WebXR session starts. In a session the user's feet are the XR origin (the
// `local-floor` reference space), which is the world origin unless something moves it. A scene modelled around
// the world origin therefore surrounds the user and is behind and under their eyes. The scene stays where it is
// (so every scene-space number and the AR tabletop keep their meaning) and the user is put back from the point
// they are meant to look at. Pure arithmetic: no three, no React.

export type SessionKind = "vr" | "ar";

/** Metres between the user and the point the scene is aimed at. The 2.4 m wide console fits a 90 degree view at 2 m; an AR scene is set down at 0.6 scale. */
export const SESSION_DISTANCE: Record<SessionKind, number> = { vr: 2, ar: 1.8 };

/**
 * The position of the user's feet: on the floor (y = 0), `distance` metres from `aim` on the +z side, so that
 * looking straight ahead (down -z, the way a session starts) they face `aim`. Only aim's x and z are read.
 * A distance that is not a finite number above 0 falls back to SESSION_DISTANCE[kind].
 */
export function sessionOriginPosition(
  aim: [number, number, number],
  kind: SessionKind,
  distance: number = SESSION_DISTANCE[kind],
): [number, number, number] {
  const metres = Number.isFinite(distance) && distance > 0 ? distance : SESSION_DISTANCE[kind];
  return [aim[0], 0, aim[2] + metres];
}
```
Tests (`node:test`, `node:assert/strict`), exact cases:
1. `SESSION_DISTANCE` deep-equals `{ vr: 2, ar: 1.8 }`.
2. `sessionOriginPosition([0, 0.7, 0], "vr")` deep-equals `[0, 0, 2]`; `("ar")` deep-equals `[0, 0, 1.8]`.
3. `sessionOriginPosition([0.5, 3, -1], "vr")` deep-equals `[0.5, 0, 1]` (y of aim is ignored; z adds the distance).
4. `sessionOriginPosition([0, 0, 0], "ar", 3)` deep-equals `[0, 0, 3]`.
5. Bad distances fall back: for each of `0`, `-1`, `NaN`, `Infinity`: `sessionOriginPosition([0, 0, 0], "vr", d)` deep-equals `[0, 0, 2]`.
6. y is always 0: `sessionOriginPosition([1, 9, 1], "ar")[1] === 0`.
7. Does not mutate: `const aim = [1, 2, 3]; sessionOriginPosition(aim, "vr"); assert.deepEqual(aim, [1, 2, 3])`.

## Steps
1. Create `src/spatial/session-origin.ts` with the exact content.
2. Create the test file with the seven cases.
3. Run `pnpm spatial:collect` (PLAYBOOK section 10/11): it adds `spatial/session-origin.ts` to the `spatial-core` item of `registry.json`, regenerates `public/r/*` and the READMEs. Do not hand-edit them.
4. Do NOT export the module from `src/spatial/index.ts` here (SOW 10 does, with the component).

## Acceptance checks
Run each one. All must pass.
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-session-origin.test.mjs` passes, 7 tests
- [ ] `pnpm spatial:check` prints `everything is in step`
- [ ] `pnpm test` passes (`tests/spatial-boundary.test.mjs`, `tests/dependency-free.test.mjs`, `tests/spatial-collect.test.mjs` included)
- [ ] `grep -c "^import" src/spatial/session-origin.ts` prints `0`
- [ ] `git status --short` shows `src/spatial/session-origin.ts`, `tests/spatial-session-origin.test.mjs`, `registry.json`, files under `public/r/`, and at most READMEs under `src/spatial/`; nothing else

## Do not touch
- `src/spatial/index.ts`, `src/spatial/xr.tsx`, `src/docs/**`, `package.json`.

## Commit
Leave staged. Suggested: `feat(spatial): add session-origin, where the user stands at the start of a WebXR session`.

## Amendments
_none_
