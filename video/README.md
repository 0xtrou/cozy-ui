# Cozy UI launch video

A 37 s, 1920×1080 video for X, made with [Remotion](https://www.remotion.dev) (free for individuals; companies above 3 people need a Remotion licence). Every component on screen is the real kit CSS (`public/r/cozy.css`), driven frame by frame; every sound is synthesized by `scripts/make-audio.mjs`, so there are no samples or music licences.

```bash
cd video
npm install
npm run render   # writes out/cozy-ui.mp4 (H.264 + AAC)
npm run studio   # preview and edit
```

Run `pnpm build` in the repo root first so `public/r/cozy.css` is current.
