# Paper material: prototype (not part of the kit yet)

A third material for Cozy UI next to plastic and Liquid Glass: coloured pencil on paper. Kept here so the work is
not lost; it is not wired into `src/`, the build, the tests or the package. Bringing it into the kit is planned
separately (conviction workflow), and this folder is removed when that lands.

- `paper-pencil.js`: the 2D painter (Paper + Pencil, wax grain, outline pencil, CTA contrast solve) and the
  cartoon draw-on motion (`initPaperPencil(root, { motion, pencil })`, `replayPaper`, stroke clocks, SMIL playback,
  feature-gated fallbacks).
- `cozy-paper.css`: `data-material="paper"` skin, motion states, opt-in/out (`data-pp-motion`, `--pp-motion`,
  `data-pp-pencil`, `--pp-pencil`), the `<head>` snippet.
- `cozy-paper-spatial.jsx`: `<SpatialPaper>` for Cozy Spatial (three.js shader re-skin, outline pencil, label
  contrast clamp, 3D draw-on motion, `'use client'`). Checked on three 0.159 and 0.187, and in VR/AR through IWER.
- `card.html`, `demo.html`, `test/*.html`: 2D pages; `demo-src/*`: 3D / XR demo sources (esbuild entries).
- `guideline/`: the design guideline page as published to an artifact.

Build the demo bundles (from a folder with `@0xtrou/cozy-ui`, three, fiber, xr, react installed):

    npx esbuild demo-src/pp-init.js --bundle --outfile=demo-src/pp.js --format=iife
    npx esbuild demo-src/spatial.jsx --bundle --outfile=demo-src/spatial.js --format=iife --jsx=automatic --loader:.js=jsx --define:process.env.NODE_ENV='"production"'
    npx esbuild test/entry.js --bundle --outfile=guideline/pp.js --format=iife --minify
