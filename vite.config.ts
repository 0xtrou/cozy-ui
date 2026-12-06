import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Served from GitHub Pages at https://cozy-ui.solo.engineer/
export default defineConfig(({ mode }) => ({
  base: mode === "single" ? "./" : "/",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  build:
    mode === "single"
      ? { outDir: "dist-single", assetsInlineLimit: 100_000_000, cssCodeSplit: false, chunkSizeWarningLimit: 10_000, rollupOptions: { output: { codeSplitting: false } } }
      : { chunkSizeWarningLimit: 600, manifest: true },
}));
