import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Served by a Cloudflare Worker (static assets, wrangler.jsonc) at https://frameworks.solo.engineer/cozy-ui/.
// The docs build goes to dist/cozy-ui/ so file paths match URL paths; dist/ is the Worker's assets root.
export default defineConfig(({ mode }) => ({
  base: mode === "single" ? "./" : "/cozy-ui/",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  build:
    mode === "single"
      ? { outDir: "dist-single", assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 10_000, rollupOptions: { output: { codeSplitting: false } } }
      : { outDir: "dist/cozy-ui", emptyOutDir: true, chunkSizeWarningLimit: 600, manifest: true },
}));
