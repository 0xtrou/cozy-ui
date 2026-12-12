# SOW 07: the emulator package `@0xtrou/cozy-ui-xr-emulator`

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 01 · Parallel-safe: yes with SOW 09 (creates only files under `packages/cozy-ui-xr-emulator/`)_
_Status: todo · Assignee: implementer_

## Goal
Create a small, publishable package that installs an IWER-emulated Meta Quest headset as `navigator.xr`, for tests and for apps, separate from `@0xtrou/cozy-ui` so the kit's logic is untouched (owner Decision 2). It depends only on core `iwer`: no devui, no sem, no three.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `packages/cozy-ui-xr-emulator/package.json` | exact content below. Style copied from `packages/cozy-ui-mcp/package.json` (repository, bugs, keywords) and `packages/cozy-ui/package.json` (`exports`, `files`) |
| create | `packages/cozy-ui-xr-emulator/tsconfig.json` | exact content below |
| create | `packages/cozy-ui-xr-emulator/src/index.ts` | exact content below |
| create | `packages/cozy-ui-xr-emulator/README.md` | content outline below |
| create | `packages/cozy-ui-xr-emulator/LICENSE` | a copy of the root `LICENSE` (`cp LICENSE packages/cozy-ui-xr-emulator/LICENSE`) |

## API (exact)

`package.json`:
```json
{
  "name": "@0xtrou/cozy-ui-xr-emulator",
  "version": "0.1.0",
  "description": "Install an emulated Meta Quest headset (IWER) as navigator.xr, so WebXR VR and AR sessions can be entered and tested in a desktop browser without a headset. Built for Cozy Spatial, works with any WebXR app.",
  "license": "MIT",
  "author": "0xtrou",
  "homepage": "https://framework.solo.engineer/cozy-ui/",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/Cozy-UI-Framework/cozy-ui.git",
    "directory": "packages/cozy-ui-xr-emulator"
  },
  "bugs": { "url": "https://github.com/Cozy-UI-Framework/cozy-ui/issues" },
  "keywords": ["webxr", "emulator", "iwer", "vr", "ar", "meta-quest", "testing", "cozy-ui"],
  "type": "module",
  "sideEffects": false,
  "main": "./dist/index.js",
  "module": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
    "./package.json": "./package.json"
  },
  "files": ["dist", "README.md", "LICENSE"],
  "dependencies": { "iwer": "2.9.2" },
  "publishConfig": { "access": "public" }
}
```
`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "declaration": true,
    "outDir": "dist",
    "rootDir": "src",
    "skipLibCheck": true,
    "types": []
  },
  "include": ["src"]
}
```
`src/index.ts` (exact):
```ts
import { XRDevice, metaQuest2, metaQuest3, metaQuestPro } from "iwer";

export type XREmulatorDevice = "metaQuest3" | "metaQuestPro" | "metaQuest2";

export type InstallXREmulatorOptions = {
  /** Headset to emulate. Default "metaQuest3". */
  device?: XREmulatorDevice;
  /** Where the headset starts, in metres in the reference space: [x, y, z]. Default: the headset's own start pose. */
  pose?: [number, number, number];
};

export type XREmulatorHandle = {
  /** The IWER device: move the headset or controllers (device.position, device.controllers). */
  device: XRDevice;
  /** Restores navigator.xr and the other globals IWER replaced; the next install starts afresh. */
  uninstall: () => void;
};

const HEADSETS = { metaQuest3, metaQuestPro, metaQuest2 } as const;

let installed: XREmulatorHandle | undefined;

/**
 * Installs an emulated headset as navigator.xr. Call it BEFORE the app's XR store is created or used.
 * Idempotent: a second call returns the first handle and ignores its options. Throws if there is no navigator.
 */
export function installXREmulator(options: InstallXREmulatorOptions = {}): XREmulatorHandle {
  if (typeof navigator === "undefined") throw new Error("installXREmulator needs a browser: navigator is undefined");
  if (installed) return installed;
  const device = new XRDevice(HEADSETS[options.device ?? "metaQuest3"]);
  if (options.pose) {
    device.position.x = options.pose[0];
    device.position.y = options.pose[1];
    device.position.z = options.pose[2];
  }
  // A desktop Chromium already has a native navigator.xr; IWER skips installing unless forced.
  device.installRuntime({ forceInstall: true });
  installed = {
    device,
    uninstall: () => {
      device.uninstallRuntime();
      installed = undefined;
    },
  };
  return installed;
}
```

README outline (write each as a short section, plain English, no emoji):
1. What it is (one paragraph) and what it is not: it emulates a headset so a session can start; it is not a renderer, not a GPU, not a proof of frame rate or optics.
2. Install: `pnpm add -D @0xtrou/cozy-ui-xr-emulator` (not published yet: say "once published"; until then it is built in the repo with `pnpm build:xr-emulator`).
3. Use, in development only. Show exactly:
```ts
// main.tsx, before the app renders
if (import.meta.env.DEV && new URLSearchParams(location.search).has("xr-emulate")) {
  const { installXREmulator } = await import("@0xtrou/cozy-ui-xr-emulator");
  installXREmulator(); // before createRoot, before any XR store is used
}
```
and explain that `import.meta.env.DEV` is false in a production build, so the bundler drops the branch and the dynamic import, and production bundles do not carry `iwer`. Never import the package statically from app code.
4. API: the three types and the function, one line each, copied from `src/index.ts`.
5. In tests: Playwright example loading the dev server with the flag, then `page.getByRole("button", { name: "Enter VR" }).click()`.
6. Limits: SwiftShader/CI proves sessions, rendering and errors, not frame rate, optics, multiview, real controller or hand input. Depends only on core `iwer`; it must not import `three`.
7. Used by Cozy UI's `pnpm xr` check (link text only: `scripts/xr-check.mjs` in the repo).

## Steps
1. Create the five files as above.
2. `pnpm build:xr-emulator`; inspect `packages/cozy-ui-xr-emulator/dist/`.
3. Make sure `dist/` is not staged (it is git-ignored by SOW 01).

## Acceptance checks
Run each one. All must pass.
- [ ] `pnpm build:xr-emulator` exits 0 and `ls packages/cozy-ui-xr-emulator/dist` lists `index.js index.d.ts`
- [ ] `grep -c 'from "iwer"' packages/cozy-ui-xr-emulator/dist/index.js` prints `1`
- [ ] `grep -rc "three" packages/cozy-ui-xr-emulator/dist/index.js packages/cozy-ui-xr-emulator/src/index.ts` prints `0` for both files (the word "three" must not appear)
- [ ] `node -e "import('./packages/cozy-ui-xr-emulator/dist/index.js').then(m=>console.log(Object.keys(m).join(',')))"` prints `installXREmulator` (the module loads in Node without side effects; do NOT call the function in Node)
- [ ] `cd packages/cozy-ui-xr-emulator && npm pack --dry-run 2>&1 | grep -E "index.js|index.d.ts|README|LICENSE|package.json"` lists all five and no `src/` entry (this does NOT publish; never run `npm publish`)
- [ ] `git status --short` shows only files under `packages/cozy-ui-xr-emulator/` (and SOW 01's if uncommitted); `dist/` not listed
- [ ] `pnpm test` passes

## Do not touch
- `scripts/release.mjs` (publishing is the owner's later decision; never run `npm publish`).
- `package.json` at the root, `pnpm-workspace.yaml` (the package is not a workspace member), anything under `src/`.

## Commit
Leave staged. Suggested: `feat(xr-emulator): add @0xtrou/cozy-ui-xr-emulator, an IWER headset for tests and apps`.

## Amendments
_none_
