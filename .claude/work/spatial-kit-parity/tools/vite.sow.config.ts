// A dev server for a SOW's own worktree that does not share the optimiser's cache with the owner's server on 4184:
// node_modules is a symlink to the real one, and two servers writing node_modules/.vite at once make each other
// reload. Copy this file to the root of YOUR worktree as vite.sow.config.ts (never commit it), then:
//   VITE_CONFIG_NATIVE_IGNORE_WARNING=true pnpm exec vite --config vite.sow.config.ts --port <4190+NN> --strictPort
// and delete the file when you are done.
import { defineConfig, mergeConfig } from "vite";
import base from "./vite.config.ts";

export default defineConfig((env) => mergeConfig((base as (env: unknown) => object)(env), { cacheDir: `/tmp/cozy-ui-vite-cache-${process.pid}` }));
