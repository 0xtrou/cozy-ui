# Review of handoff SOW-03 (scroller thumb proofs, commit c78b024)

Verdict: **PASS**. The acceptance run was not blocked for me; I ran all of it.

- Diff: `proofs-scroller.mjs` byte-identical to `ref/`; `node --check` clean.
- `scroller-thumb-drag,scroller-camera-control`: exit 0,
  `PASS scroller-thumb-drag: thumb y 328 -> 424; first row "Plot 3, Luffa gourd," -> "Plot 6, Corn, Growin"; camera delta 0` and
  `PASS scroller-camera-control: drag on empty space moved the camera by 2.279` (SOW says 2.432; the SOW allows small differences), `2 of 2`.
- Negative A (`drag(..., 0, 96)` -> `0, 0`): `FAIL scroller-thumb-drag: the thumb moved 0 px down; expected more than 50`. Negative B (`144, 48` -> `0, 0`): `FAIL scroller-camera-control: ... moved the camera by only 0.028...; expected more than 0.5`. File restored (`cmp` equal to backup).
- Screenshot read: the negative-A image shows the table unscrolled (Plot 3 first), consistent; the positive run's evidence is the printed row texts.
- Server: own vite on 4198 with `server: { watch: null, hmr: false }`, `SPATIAL_POINTER_URL` set.
