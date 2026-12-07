import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// GitHub Pages serves dist/ at https://0xtrou.github.io/cozy-ui/; the cozy-ui-docs Worker proxies it at
// https://frameworks.solo.engineer/cozy-ui/. Both paths start with /cozy-ui/, the base.
export default defineConfig(({ mode }) => ({
  base: mode === "single" ? "./" : "/cozy-ui/",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  build:
    mode === "single"
      ? { outDir: "dist-single", assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 10_000, rollupOptions: { output: { codeSplitting: false } } }
      : { chunkSizeWarningLimit: 600, manifest: true },
}));
