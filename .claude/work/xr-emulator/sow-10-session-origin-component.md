# SOW 10: kit, `SpatialSessionOrigin` component, exports and the docs stages

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 09 · Parallel-safe: no (owns `src/spatial/xr.tsx`, `src/spatial/index.ts`, `src/docs/spatial/demo-stage.tsx`, `src/docs/spatial/pump-station-scene.tsx` and the generated files)_
_Status: todo · Assignee: implementer_

## Goal
Add an opt-in kit component that puts the user in front of the scene when a WebXR session starts, and mount it in the two docs stages. This fixes "the scene is not in front of the user at session start" (owner Decision 4) without touching `useCozyXR`.

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `src/spatial/xr.tsx` | import `XROrigin`; import `sessionOriginPosition` and `SessionKind`; new component `SpatialSessionOrigin` + its props type, placed after `SpatialArPlacementRig`; add it to the final `export { ... }` line |
| modify | `src/spatial/index.ts` | export the component, its props type, and the pure module's names |
| modify | `src/docs/spatial/demo-stage.tsx` | mount `<SpatialSessionOrigin>` inside `<XR>` in `SpatialDemoCanvas` |
| modify | `src/docs/spatial/pump-station-scene.tsx` | mount it inside `<XR>` in `PumpStationScene` |
| modify (generated) | `registry.json`, `public/r/*`, READMEs | by `pnpm spatial:collect` |

## API (exact)
In `src/spatial/xr.tsx`:
```tsx
import { createXRStore, XR, XROrigin } from "@react-three/xr";
import { sessionOriginPosition } from "./session-origin";

export type SpatialSessionOriginProps = {
  /** The session the app is in (CozyXRHandle xrState.sessionMode). "none" renders nothing. */
  session: CozyXRSessionState["sessionMode"];
  /** The point of the scene to bring in front of the user, in metres. Only x and z are read: the user stands on the floor. Default [0, 0, 0]. */
  aim?: [number, number, number];
  /** Metres between the user and aim. Default SESSION_DISTANCE: 2 in VR, 1.8 in AR. */
  distance?: number;
};

/**
 * Puts the user in front of the scene when a WebXR session starts. In a session the user's feet are the XR origin,
 * the world origin unless this moves it, so a scene modelled around the origin would surround them. Render it inside
 * <XR>; it moves the user, never the scene, so scene coordinates and AR placement keep their meaning.
 */
function SpatialSessionOrigin({ session, aim = [0, 0, 0], distance }: SpatialSessionOriginProps) {
  if (session === "none") return null;
  const kind: SessionKind = session === "immersive-ar" ? "ar" : "vr";
  return <XROrigin position={sessionOriginPosition(aim, kind, distance)} />;
}
```
Final export line of `xr.tsx` becomes `export { XR, SpatialOrbitControls, SpatialArPlacementRig, SpatialSessionOrigin };`.

In `src/spatial/index.ts`: find the block `} from "./xr";` that exports values (it contains `XR,` and `useCozyXR,` near line 253) and add `SpatialSessionOrigin,` to it; in the type block from `"./xr"` (contains `CozyXRSessionState`) add `SpatialSessionOriginProps,`. Add a new block next to them:
```ts
export { SESSION_DISTANCE, sessionOriginPosition } from "./session-origin";
export type { SessionKind } from "./session-origin";
```

Docs stages:
- `demo-stage.tsx`: add `SpatialSessionOrigin,` to the import list from `"@/spatial"` (alphabetical among the existing names). In `SpatialDemoCanvas`, before `return (`, add:
```tsx
// Where the user stands in a session: the scene's aim point (on the tabletop, the scene as it was set down), on the floor.
const sessionAim: [number, number, number] = table ? [placed[0], 0, placed[2]] : [target[0], 0, target[2]];
```
and as the first child inside `<XR store={store}>` (before the `{/* In a real session ... */}` comment) add `<SpatialSessionOrigin session={xrState.sessionMode} aim={sessionAim} />`.
- `pump-station-scene.tsx`: add `SpatialSessionOrigin,` to the import list from `"@/spatial"` (after `SpatialPanel,`) and as the first child inside `<XR store={store}>` (before `{/* Cozy workshop floor */}`) add `<SpatialSessionOrigin session={xrState.sessionMode} />` (the pump is at the origin: default aim).

## Steps
1. Edit `xr.tsx` as above (import line at the top changes from `import { createXRStore, XR } from "@react-three/xr";`).
2. Edit `src/spatial/index.ts`.
3. Edit the two docs stages.
4. `pnpm spatial:collect` (xr.tsx changed), then `pnpm typecheck`.
5. Do not change `useCozyXR`, `SpatialArPlacementRig`, `SpatialProvider` or `SpatialSessionContext`.

## Acceptance checks
Run each one. All must pass.
- [ ] `pnpm spatial:check` prints `everything is in step`
- [ ] `pnpm typecheck` exits 0
- [ ] `pnpm test` passes
- [ ] `grep -n "emulate: false" src/spatial/xr.tsx` still prints the `createXRStore({ emulate: false })` line, once
- [ ] `grep -c "SpatialSessionOrigin" src/spatial/xr.tsx src/spatial/index.ts src/docs/spatial/demo-stage.tsx src/docs/spatial/pump-station-scene.tsx` prints at least 3, 2, 2, 2 for the four files (xr.tsx: type, function, export)
- [ ] `pnpm build` exits 0 (afterwards `git checkout packages/cozy-ui-mcp/data.json` if it changed)
- [ ] `pnpm build:package` exits 0 and `grep -l "SpatialSessionOrigin" packages/cozy-ui/dist/spatial/index.js` prints the file (the package carries the new export); `grep -c "iwer" packages/cozy-ui/dist/spatial/xr.js` prints `0`
- [ ] The in-browser proof is SOW 02's `pnpm xr` (default pose, no headset move); not repeated here
- [ ] `git status --short` shows only the four source files, `registry.json`, `public/r/*` and READMEs

## Do not touch
- `useCozyXR` and everything else in `xr.tsx` apart from the additions; `src/spatial/layer.tsx`; any component under `src/spatial/components/`; `src/main.tsx`, `vite.config.ts` (SOW 08).

## Commit
Leave staged. Suggested: `fix(spatial): put the user in front of the scene when a WebXR session starts`.

## Amendments
_none_
