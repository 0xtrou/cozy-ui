# SOW 08: docs flag `?xr=emulate`

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 07 · Parallel-safe: no (owns `vite.config.ts`, `tsconfig.json`, `src/main.tsx`, `src/docs/xr-flag.ts`)_
_Status: todo · Assignee: implementer_

## Goal
Let the docs site install the emulator from the new package when the URL has `?xr=emulate`, before React mounts, so a contributor without a headset can try VR/AR and `pnpm xr` can test the same path apps use. Without the flag the site behaves exactly as today.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/docs/xr-flag.ts` | exact content below. The file name matters: Vite names the lazy chunk after it, and it must NOT match `/emulate-[^/]*\.js/` |
| modify | `src/main.tsx` | mount through the flag, below |
| modify | `vite.config.ts` | add one alias to `resolve.alias` |
| modify | `tsconfig.json` | add one entry to `compilerOptions.paths` |

## API (exact)
`src/docs/xr-flag.ts`:
```ts
// Docs only. `?xr=emulate` installs an emulated Meta Quest 3 (@0xtrou/cozy-ui-xr-emulator) so the docs stage's
// "Enter WebXR VR/AR" buttons work in a desktop browser. Without the flag nothing is loaded or changed. `pnpm xr`
// (scripts/xr-check.mjs) opens the docs with this flag.

/** True when the page was opened with ?xr=emulate. */
export const xrEmulateRequested = (search: string): boolean => new URLSearchParams(search).get("xr") === "emulate";

/** Loads the emulator package (its own chunk, with iwer) and installs it. Call before the app mounts. */
export async function installDocsEmulator(): Promise<void> {
  const { installXREmulator } = await import("@0xtrou/cozy-ui-xr-emulator");
  installXREmulator();
}
```
`vite.config.ts`: in `resolve: { alias: { "@": ... } }` add a second key:
```ts
"@0xtrou/cozy-ui-xr-emulator": path.resolve(import.meta.dirname, "./packages/cozy-ui-xr-emulator/src/index.ts"),
```
`tsconfig.json`: `"paths": { "@/*": ["./src/*"], "@0xtrou/cozy-ui-xr-emulator": ["./packages/cozy-ui-xr-emulator/src/index.ts"] }`.

`src/main.tsx`: replace the last block (from the line `// Pages are prerendered ...` to the `hydrateRoot/createRoot` line) so that mounting is a function called at once when there is no flag, and after the install when there is:
```tsx
import { installDocsEmulator, xrEmulateRequested } from "@/docs/xr-flag";
// ...
const mount = () => {
  // Pages are prerendered for search engines; hydrate when markup is present.
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
};
// ?xr=emulate (docs only): install the emulated headset before anything reads navigator.xr.
if (xrEmulateRequested(window.location.search)) void installDocsEmulator().then(mount, mount);
else mount();
```
(`then(mount, mount)`: if the emulator fails to load, the site still mounts.) Keep the analytics `import()` line as is, after this block. Keep the import line order: put the new import after `import { stripBase } ...`.

## Steps
1. Create `src/docs/xr-flag.ts`.
2. Edit `vite.config.ts` and `tsconfig.json`.
3. Edit `src/main.tsx` as shown; do not change anything else in it.
4. `pnpm typecheck`, `pnpm build`.
5. Inspect the build: `ls dist/assets | grep -i -E "xr-flag|iwer"`.

## Acceptance checks
Run each one. All must pass.
- [ ] `pnpm typecheck` exits 0
- [ ] `pnpm build` exits 0 (then `git checkout packages/cozy-ui-mcp/data.json` if changed)
- [ ] `ls dist/assets | grep -c "^xr-flag-"` prints `1` and `ls dist/assets | grep -c "^emulate-"` prints `1` (the second is the pre-existing `@pmndrs/xr` chunk; our chunk must not be named `emulate-*`)
- [ ] `for f in dist/assets/index-*.js; do grep -l "installRuntime" "$f"; done` prints nothing (iwer is only in lazy chunks, never in the entry chunk)
- [ ] Manual with the real flag (a short Node check, run from the repo root): start `node -e "import('vite').then(async v=>{const s=await v.preview({preview:{port:4182,strictPort:true},logLevel:'error'});console.log('up');setTimeout(()=>s.close(),20000)})" &`, wait 3 s, then `curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:4182/cozy-ui/docs/components/spatial-button/?xr=emulate"` prints `200`. (The full browser proof is SOW 02's `pnpm xr`.)
- [ ] `pnpm test` passes
- [ ] `git status --short` shows only the four files above

## Do not touch
- `src/spatial/**`, `src/docs/spatial/**`, `vite.lib.config.ts`, `package.json`, `src/entry-server.tsx`.

## Commit
Leave staged. Suggested: `feat(docs): install the emulated headset with ?xr=emulate`.

## Amendments
_none_
