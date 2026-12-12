/* Cozy Paper — coloured-pencil painter (prototype)
   Every component in a data-material="paper" scope is *drawn*, not textured:
   a clay wall, a wash of its own colour, hundreds of short crayon strokes in slightly different shades of that colour
   (they stop short of the edge, so the edge is ragged like real crayon), heavier shading toward the bottom, paper pits,
   and a broken double pencil outline. The result is a per-element canvas used as the element's ::before background.
   No dependencies.  initPaperPencil() -> dispose()                                                     */

const TAU = Math.PI * 2;
const rad = (d) => (d * Math.PI) / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = (R) => (R() + R() + R() + R() - 2) * 1.7;

/* ---- colour helpers (everything is [r,g,b] 0-255) ---- */
let probeCtx;
export function toRGB(css) {
  probeCtx ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  probeCtx.canvas.width = probeCtx.canvas.height = 1;
  probeCtx.clearRect(0, 0, 1, 1); probeCtx.fillStyle = '#000'; probeCtx.fillStyle = css; probeCtx.fillRect(0, 0, 1, 1);
  const d = probeCtx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255];
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const shade = (c, t) => (t >= 0 ? mix(c, [255, 255, 255], t) : mix(c, [40, 12, 24], -t));
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

/* ---- hand-wobbled rounded rectangle as a polygon ---- */
function roundedPoly(w, h, r, R) {
  r = clamp(r, 0, Math.min(w, h) / 2);
  const pts = [], step = 3;
  const arc = (cx, cy, a0) => { const n = Math.max(2, Math.ceil((r * Math.PI) / 2 / step)); for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI / 2); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  const line = (x0, y0, x1, y1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let i = 1; i < n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]); };
  arc(r, r, Math.PI); line(r, 0, w - r, 0); arc(w - r, r, -Math.PI / 2); line(w, r, w, h - r); arc(w - r, h - r, 0); line(w - r, h, r, h); arc(r, h - r, Math.PI / 2); line(0, h - r, 0, r);
  // low-frequency wobble along the outline (±~1px), different phases per shape
  const p1 = R() * TAU, p2 = R() * TAU, p3 = R() * TAU, N = pts.length;
  return pts.map(([x, y], i) => { const s = i / N * TAU; const k = Math.sin(s * 2 + p1) * 0.08; const cx = w / 2, cy = h / 2, dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1; return [x + (dx / d) * k, y + (dy / d) * k]; });
}
function inside(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
function tracePoly(g, poly) { g.beginPath(); poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }

/* =====================================================================================================
   PAPER + PENCIL. Instead of painting a texture, we make a sheet of paper and a coloured pencil, then draw.
   - Paper: a grain height field (peaks catch wax, valleys stay white) and one wax buffer per pencil.
   - Pencil: colour, tip radius, pressure, wax softness. Moving it along a path stamps the round tip every
     ~0.7 device px; at each pixel the tip's contact (pressure x tip profile) has to beat the depth of the
     paper there, so light pressure only marks the peaks and heavy pressure fills the valleys too.
   - Hand: long back-and-forth hatching (zigzag, one direction, without lifting the pencil), in overlapping
     patches, the way a person colours in a shape; then the outline with a sharper, darker pencil.
   ===================================================================================================== */
const TN = 512; const grainCache = new Map();
function paperGrain(cells = [1, 2, 8], weights = [0.45, 0.4, 0.15]) {   // tileable, isotropic, rank-equalised (height h covers a fraction h of the sheet)
  const key = cells.join() + '|' + weights.join(); if (grainCache.has(key)) return grainCache.get(key);
  const N = TN, R = rng(1337);
  const octave = (cell) => {
    const n = N / cell, grid = new Float32Array(n * n); for (let i = 0; i < grid.length; i++) grid[i] = R();
    const out = new Float32Array(N * N);
    for (let y = 0; y < N; y++) {
      const gy = y / cell, y0 = gy | 0, fy = gy - y0, sy = fy * fy * (3 - 2 * fy), y1 = (y0 + 1) % n;
      for (let x = 0; x < N; x++) {
        const gx = x / cell, x0 = gx | 0, fx = gx - x0, sx = fx * fx * (3 - 2 * fx), x1 = (x0 + 1) % n;
        const ab = grid[y0 * n + x0] + (grid[y0 * n + x1] - grid[y0 * n + x0]) * sx, cd = grid[y1 * n + x0] + (grid[y1 * n + x1] - grid[y1 * n + x0]) * sx;
        out[y * N + x] = ab + (cd - ab) * sy;
      }
    }
    return out;
  };
  const oct = cells.map(octave), t = new Float32Array(N * N);
  for (let i = 0; i < t.length; i++) { let v = 0; for (let k = 0; k < oct.length; k++) v += oct[k][i] * weights[k]; t[i] = v; }
  const idx = new Uint32Array(N * N); for (let i = 0; i < idx.length; i++) idx[i] = i; idx.sort((p, q) => t[p] - t[q]);
  const eq = new Float32Array(N * N); for (let i = 0; i < idx.length; i++) eq[idx[i]] = i / (idx.length - 1);
  grainCache.set(key, eq); return eq;
}
export const PAPER = [255, 251, 244];
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

/* small HSL helpers for per-component pencil jitter */
function rgb2hsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2; if (M === m) return [0, 0, l]; const d = M - m, s = l > 0.5 ? d / (2 - M - m) : d / (M + m); const h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; }
function hsl2rgb([h, s, l]) { h = ((h % 360) + 360) % 360 / 360; if (!s) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = (t) => { t = (t + 1) % 1; return 255 * (t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p); }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)]; }
export function jitterColor(c, dh = 0, ds = 0, dl = 0) { const [h, s, l] = rgb2hsl(c); return hsl2rgb([h + dh, clamp(s * (1 + ds), 0, 1), clamp(l + dl, 0, 1)]); }

/* ---------------------------------------------------------------- the paper */
export class Paper {
  /** w,h in CSS px; origin (ox,oy) lets callers keep a margin around the drawing */
  constructor(w, h, { dpr = 2, color = PAPER, seed = 1, origin = [0, 0], grain = [[1, 2, 4], [0.5, 0.35, 0.15]], wrap = false } = {}) {
    this.wrap = wrap; this.dpr = dpr; this.W = Math.ceil(w * dpr); this.H = Math.ceil(h * dpr); this.color = color; this.origin = origin;
    this.grain = paperGrain(...grain); const R = rng(seed * 31 + 7); this.gx = (R() * TN) | 0; this.gy = (R() * TN) | 0;
    this.wax = new Map();   // pencil -> Float32Array of wax on each pixel (0..1)
    this.timed = false; this.tick = 0; this.clocks = new Map();   // motion: when (in stamps) each pixel got its colour
  }
  clockOf(pencil) { let c = this.clocks.get(pencil); if (!c) { c = new Float32Array(this.W * this.H).fill(Infinity); this.clocks.set(pencil, c); } return c; }
  height(x, y) { return this.grain[((y + this.gy) % TN) * TN + ((x + this.gx) % TN)]; }
  waxOf(pencil) { let a = this.wax.get(pencil); if (!a) { a = new Float32Array(this.W * this.H); this.wax.set(pencil, a); } return a; }
  /** a shape mask (0..1 per pixel) rasterised from a canvas path builder fn(g) in CSS px */
  mask(fn) {
    const c = document.createElement('canvas'); c.width = this.W; c.height = this.H; const g = c.getContext('2d', { willReadFrequently: true });
    g.scale(this.dpr, this.dpr); g.translate(this.origin[0], this.origin[1]); g.fillStyle = '#fff'; fn(g);
    const d = g.getImageData(0, 0, this.W, this.H).data, m = new Float32Array(this.W * this.H); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] / 255; return m;
  }
  coverage(pencil, mask) { const a = this.waxOf(pencil); let s = 0, n = 0; for (let i = 0; i < a.length; i += 3) if (mask[i] > 0.99) { s += a[i]; n++; } return n ? s / n : 0; }
}

/* ---------------------------------------------------------------- the pencil */
export class Pencil {
  /** tip: radius in CSS px; pressure 0..1; wax: how much one pass lays down; color may be set later */
  constructor({ color = null, tip = 1.6, pressure = 0.6, wax = 0.55 } = {}) { Object.assign(this, { color, tip, pressure, wax }); }
  /** draw along pts ([x,y] CSS px). pressureAt(t 0..1) modulates pressure; clip: mask the wax is allowed on */
  draw(paper, pts, { pressureAt = null, clip = null } = {}) {
    const { dpr, W, H, origin, grain, gx, gy, wrap } = paper, A = paper.waxOf(this), r = this.tip * dpr, ri = Math.ceil(r), step = 1.5;
    if (!this._k || this._kr !== r) {   // the tip, once: pixel offsets and how firmly each touches (rounded: softer at the rim)
      const k = []; for (let y = -ri; y <= ri; y++) for (let x = -ri; x <= ri; x++) { const d2 = (x * x + y * y) / (r * r); if (d2 < 1) k.push(x, y, 1 - d2 * 0.85); }
      this._k = Float32Array.from(k); this._kr = r;
    }
    const K = this._k, rate = this.wax * step / (2 * r), C = paper.timed ? paper.clockOf(this) : null;   // a pixel is under the tip for ~2r/step stamps per pass
    let total = 0; for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * dpr;
    if (!total) return;
    let done = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay) * dpr, n = Math.max(1, Math.ceil(L / step));
      for (let s = 0; s < n; s++) {
        const now = paper.tick++, t = s / n, cx = Math.round((ax + (bx - ax) * t + origin[0]) * dpr), cy = Math.round((ay + (by - ay) * t + origin[1]) * dpr);
        if (!wrap && (cx < -ri || cy < -ri || cx > W + ri || cy > H + ri)) continue;
        const p = this.pressure * (pressureAt ? pressureAt((done + L * t) / total, ax + (bx - ax) * t, ay + (by - ay) * t) : 1);
        for (let q = 0; q < K.length; q += 3) {
          let x = cx + K[q], y = cy + K[q + 1];
          if (wrap) { x = ((x % W) + W) % W; y = ((y % H) + H) % H; } else if (x < 0 || y < 0 || x >= W || y >= H) continue;   // a tiling sheet wraps around
          const j = y * W + x, m = clip ? clip[j] : 1; if (m <= 0) continue;
          const bite = (p * K[q + 2] - 1 + grain[(((y + gy) & 511) << 9) | ((x + gx) & 511)]) * 3;   // must reach down into the grain
          if (bite > 0) { A[j] += (1 - A[j]) * (bite > 1 ? 1 : bite) * rate * m; if (C && A[j] > 0.12 && C[j] > now) C[j] = now; }
        }
      }
      done += L;
    }
  }
}

/* ---------------------------------------------------------------- the hand */
/** colour a shape the way people do: long zigzag hatching in one direction, in overlapping patches */
function hatchShape(paper, pencil, poly, w, h, R, { angle = 145, spacing = 2.2, length = [38, 80], clip, field = null }) {
  const th = rad(angle), dx = Math.cos(th), dy = Math.sin(th), px = -dy, py = dx;   // along stroke / across
  const proj = poly.map(([x, y]) => [x * dx + y * dy, x * px + y * py]);
  const uMin = Math.min(...proj.map((p) => p[0])), uMax = Math.max(...proj.map((p) => p[0])), vMin = Math.min(...proj.map((p) => p[1])), vMax = Math.max(...proj.map((p) => p[1]));
  const hx = R() * 9, hy = R() * 9, hand = (x, y) => 0.88 + 0.12 * Math.sin(x / 27 + hx) * Math.sin(y / 21 + hy);   // uneven hand pressure
  for (let u = uMin - length[1] * 0.5; u < uMax; u += length[0] * 0.75) {
    for (let v = vMin - 4; v < vMax + 4;) {
      const L = length[0] + R() * (length[1] - length[0]), passes = 6 + ((R() * 10) | 0), sp = spacing * (0.85 + R() * 0.3);
      const u0 = u + (R() - 0.5) * L * 0.6, pts = [];
      for (let k = 0; k < passes; k++) {
        const vv = v + k * sp, a = u0 + (R() - 0.5) * L * 0.4, b = u0 + L + (R() - 0.5) * L * 0.4, bow = (R() - 0.5) * 2.4;   // ragged ends: no visible patch edges
        const [s, e] = k % 2 ? [b, a] : [a, b];
        for (const t of [0, 0.5, 1]) { const uu = s + (e - s) * t, vb = vv + (t === 0.5 ? bow : 0) + (t - 0.5) * sp * 0.8; pts.push([uu * dx + vb * px, uu * dy + vb * py]); }
      }
      const cx = (u0 + L / 2) * dx + v * px, cy = (u0 + L / 2) * dy + v * py;
      pencil.draw(paper, pts, { clip, pressureAt: (t, x, y) => hand(cx, cy) * (0.9 + 0.1 * Math.sin(t * 40 + v)) * (t < 0.04 ? 0.7 + t * 7.5 : 1) * (field ? field(x, y) : 1) });
      v += passes * sp * (0.65 + R() * 0.2);   // patches overlap a little, like a person refilling
    }
  }
}

/**
 * Paint one component: make the paper, pick the pencils, draw. Returns {canvas, pad, lift}.
 * o: fill, line, wall [r,g,b]; radius, lift, pale, dpr, seed, pad, hatch (deg), pressure (0..1), ink (0..1, lighter hand)
 * The face pencil's colour is solved after drawing so the face *averages* to mix(paper, fill, ink).
 */
export function paintPencil(w, h, o) {
  const { fill, line, wall, radius = 14, lift = 0, pale = false, dpr = 2, seed = 1, pad = 5, hatch = 145, paper: paperColor = PAPER } = o;
  const ink = o.ink ?? 1, pressure = o.pressure ?? (pale ? 1.5 : 1.7);
  const R = rng(seed), W = w + pad * 2, H = h + pad * 2 + lift;
  const poly = roundedPoly(w, h, radius, R);
  const paper = new Paper(W, H, { dpr, seed, color: paperColor, origin: [pad, pad], grain: o.grain }); paper.timed = !!o.timed; paper.hatch = hatch;
  const face = paper.mask((g) => { tracePoly(g, poly); g.fill(); });
  const wallM = lift > 0 ? paper.mask((g) => { g.translate(0, lift); tracePoly(g, poly); g.fill(); g.translate(0, -lift); g.fillRect(w * 0.12, h - 2, w * 0.76, lift + 3); }) : null;

  // pencils
  const facePencil = new Pencil({ tip: o.tip ?? 1.6, pressure, wax: o.wax ?? 0.6 });
  const wallPencil = new Pencil({ color: wall, tip: 2, pressure: 0.95, wax: 0.7 });

  // draw: the wall, the face (hatching + a firmer pass just inside the edge), then the outline
  if (wallM) {   // only the strip of wall that shows under the face gets coloured
    for (let i = 0; i < wallM.length; i++) wallM[i] *= 1 - face[i];
    const y0 = h - Math.min(radius, h / 2) - 2, band = [[0, y0], [w, y0], [w, h + lift + 1], [0, h + lift + 1]];
    hatchShape(paper, wallPencil, band, w, h + lift, R, { angle: hatch, spacing: 1.6, length: [24, 50], clip: wallM });
  }
  // focus (CTA): the hand presses harder and goes over again where the label sits, and eases off toward the rim.
  // o.focus = the content box {x, y, w, h} in CSS px; the dense part wraps it with a soft edge.
  const F = o.focus, soft = 16, grow = 7;
  const focusAt = F ? (x, y) => { const qx = Math.max(Math.abs(x - (F.x + F.w / 2)) - F.w / 2 - grow, 0), qy = Math.max(Math.abs(y - (F.y + F.h / 2)) - F.h / 2 - grow, 0); return 1 - smooth(0, soft, Math.hypot(qx, qy)); } : null;
  hatchShape(paper, facePencil, poly, w, h, R, { angle: hatch, spacing: facePencil.tip * (o.spacing ?? 1.4), length: o.length ?? [38, 80], clip: face, field: focusAt ? (x, y) => 0.82 + 0.22 * focusAt(x, y) : null });
  let focusM = null;
  if (focusAt) {   // a second, thicker pass over the content: denser and darker in the middle
    focusM = new Float32Array(face.length);
    for (let i = 0; i < face.length; i++) { const x = (i % paper.W) / dpr - pad, y = ((i / paper.W) | 0) / dpr - pad; focusM[i] = face[i] * focusAt(x, y); }
    const tip0 = facePencil.tip, p0 = facePencil.pressure; facePencil.tip = tip0 * 1.25; facePencil.pressure = p0 * 0.72;
    const fp = [[F.x - grow - soft, F.y - grow - soft], [F.x + F.w + grow + soft, F.y - grow - soft], [F.x + F.w + grow + soft, F.y + F.h + grow + soft], [F.x - grow - soft, F.y + F.h + grow + soft]];
    hatchShape(paper, facePencil, fp, w, h, R, { angle: hatch, spacing: facePencil.tip * 1.9, length: [24, 56], clip: focusM });
    facePencil.tip = tip0; facePencil.pressure = p0;
  }
  facePencil.draw(paper, insetPoly(w, h, radius, 2.2, seed + 1), { clip: face, pressureAt: () => 1.08 });
  // (the border is drawn separately below, on top of the coloured sheet)

  // the face pencil's colour: whatever makes the face average to the token (lighter with ink < 1)
  // strong colours (buttons, badges): an even first layer under the hatching, so the paper only peeks through and labels read
  const under = o.under ?? 0;
  if (under > 0) { const A = paper.waxOf(facePencil); for (let i = 0; i < A.length; i++) { const u = focusM ? under * (0.6 + 0.4 * focusM[i]) + (0.92 - under) * focusM[i] * 0.85 : under; A[i] = u + (1 - u) * A[i]; } }
  // Where the label sits (o.focus), the colour is solved there, at full strength: the label zone averages to the
  // token itself, so a CTA label keeps the contrast its token was designed for (WCAG); the rim is lighter by design.
  const zone = focusM ? focusM.map((v, i) => (v > 0.8 ? face[i] : 0)) : face;
  const cov = Math.max(0.2, paper.coverage(facePencil, zone));
  const strength = focusM ? 1 : ink;
  const target = focusM && o.focusFill ? o.focusFill : fill;
  facePencil.color = paperColor.map((p, k) => clamp(p + ((target[k] - p) * strength) / cov, 0, 255));

  // develop the sheet
  const out = new ImageData(paper.W, paper.H), D = out.data;
  const Af = paper.waxOf(facePencil), Aw = paper.waxOf(wallPencil);
  const wallPaper = mix(paperColor, wall, 0.3);
  for (let i = 0; i < Af.length; i++) {
    const fa = face[i], wa = wallM ? wallM[i] : 0; let r = 0, g = 0, b = 0, a = 0;
    if (wa > 0) { const d = Aw[i]; r = wallPaper[0] + (wall[0] - wallPaper[0]) * d; g = wallPaper[1] + (wall[1] - wallPaper[1]) * d; b = wallPaper[2] + (wall[2] - wallPaper[2]) * d; a = wa; }
    if (fa > 0) { const d = Af[i], c = facePencil.color; const fr = paperColor[0] + (c[0] - paperColor[0]) * d, fg = paperColor[1] + (c[1] - paperColor[1]) * d, fb = paperColor[2] + (c[2] - paperColor[2]) * d; r += (fr - r) * fa; g += (fg - g) * fa; b += (fb - b) * fa; a += (1 - a) * fa; }
    const j = i * 4; D[j] = r; D[j + 1] = g; D[j + 2] = b; D[j + 3] = a * 255;
  }
  const canvas = document.createElement('canvas'); canvas.width = paper.W; canvas.height = paper.H; const g = canvas.getContext('2d'); g.putImageData(out, 0, 0);
  const border = drawBorder(g, paper, poly, lift, line, pale, dpr, pad, R, face);
  const motion = o.timed ? motionPlan(paper, out, border, line, [facePencil, wallPencil], face, wallM) : null;
  return { canvas, pad, lift, pencil: facePencil.color, motion };
}
/* the border, drawn on its own with a darker, sharper pencil, on top of the coloured sheet.
   Firm pressure so it reads clearly, but it is still wax on grain: grainy edges, small gaps, a slight wobble,
   and two passes that never sit exactly on top of each other. */
function drawBorder(g, paper, poly, lift, line, pale, dpr, pad, R, face) {
  const pen = new Pencil({ tip: pale ? 1.7 : 1.45, pressure: 1.2, wax: 1 });
  const wob = (pts, amp, ph) => { const n = pts.length; return pts.map(([x, y], i) => { const a = (i / n) * TAU; const k = Math.sin(a * 3 + ph) * amp + Math.sin(a * 11 + ph * 2) * amp * 0.4; const j = (i + 1) % n, tx = pts[j][0] - x, ty = pts[j][1] - y, l = Math.hypot(tx, ty) || 1; return [x - (ty / l) * k, y + (tx / l) * k]; }); };
  const closed = (p) => [...p, p[0], p[1]];
  const ph1 = R() * 9, ph2 = R() * 9;
  const outline = (shape, press) => {
    pen.draw(paper, closed(wob(shape, 0.35, ph1)), { pressureAt: (t) => press * (0.95 + 0.07 * Math.sin(t * 29 + ph1)) });
    pen.draw(paper, closed(wob(shape, 0.5, ph2)), { pressureAt: (t) => press * (0.82 + 0.1 * Math.sin(t * 19 + ph2)) });
  };
  if (lift > 0) outline(poly.map(([x, y]) => [x, y + lift]), 0.9);
  const A = paper.waxOf(pen), wallLine = new Float32Array(A); A.fill(0);
  const wallClock = paper.timed ? Float32Array.from(paper.clockOf(pen)) : null; if (wallClock) paper.clockOf(pen).fill(Infinity);
  outline(poly, 1);
  const img = g.getImageData(0, 0, paper.W, paper.H), D = img.data, dd = paper.timed ? new Float32Array(A.length) : null;
  for (let i = 0; i < A.length; i++) {
    const d = Math.min(1, Math.max(A[i], wallLine[i] * (1 - face[i])) * 1.25); if (d <= 0.01) continue; if (dd) dd[i] = d;
    const j = i * 4, a0 = D[j + 3] / 255, a = a0 + (1 - a0) * d;
    for (let k = 0; k < 3; k++) D[j + k] = (D[j + k] * a0 * (1 - d) + line[k] * d) / a;
    D[j + 3] = a * 255;
  }
  g.putImageData(img, 0, 0);
  return dd ? { d: dd, clock: paper.clockOf(pen), wallClock } : null;
}

/* ---------------------------------------------------------------- motion: play the drawing back, stroke by stroke
   Every stamp of every pencil was numbered while drawing (Paper.timed), and each pixel remembers the stamp that coloured it.
   motionPlan turns that into a schedule in 0..1 of the component's own time:
     0.00-0.30  the outline is sketched first (the face's, then the wall line), the way people draw a shape before colouring it;
     0.18-0.80  the colouring, patch by patch, in the order the hand laid it (face, then the wall strip under it);
     0.70-1.00  (content: written in by CSS, left to right, see cozy-paper.css)
   A pixel no stroke reached (the even under-layer) takes the time of the nearest stroke. */
export const MOTION = { outline: [0, 0.28], fill: [0.28, 0.82], content: [0.76, 1], ramp: 0.035, fps: 12 };   // fps: drawn "on twos", like hand-drawn animation
function nearestTime(T, W, H, r) {   // fill unset times from the nearest set ones (min filter, rows then columns), a few rounds
  const tmp = new Float32Array(T.length);
  for (let round = 0; round < 3; round++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let m = Infinity; for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < W) { const v = T[y * W + xx]; if (v < m) m = v; } } tmp[y * W + x] = m; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (T[i] !== Infinity) continue; let m = Infinity; for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < H) { const v = tmp[yy * W + x]; if (v < m) m = v; } } T[i] = m; }
  }
}
function norm(T, mask, a, b) {   // stamp numbers -> a..b (by rank of the first and last stamp that coloured something)
  let lo = Infinity, hi = -Infinity; for (let i = 0; i < T.length; i++) if (mask(i) && T[i] !== Infinity) { if (T[i] < lo) lo = T[i]; if (T[i] > hi) hi = T[i]; }
  const k = hi > lo ? (b - a) / (hi - lo) : 0; for (let i = 0; i < T.length; i++) if (mask(i)) T[i] = T[i] === Infinity ? b : a + (T[i] - lo) * k;
}
function motionPlan(paper, sheet, border, line, [facePencil, wallPencil], face, wallM) {
  const { W, H } = paper, n = W * H, [f0, f1] = MOTION.fill, [o0, o1] = MOTION.outline;
  const tf = Float32Array.from(paper.clockOf(facePencil)), tw = Float32Array.from(paper.clockOf(wallPencil));
  nearestTime(tf, W, H, 6); if (wallM) nearestTime(tw, W, H, 6);
  norm(tf, (i) => face[i] > 0, f0, f0 + (f1 - f0) * (wallM ? 0.85 : 1)); if (wallM) norm(tw, (i) => wallM[i] > 0, f0 + (f1 - f0) * 0.7, f1);
  const sf = new Float32Array(n); for (let i = 0; i < n; i++) sf[i] = face[i] > 0 ? tf[i] : wallM && wallM[i] > 0 ? tw[i] : f1;
  const sb = new Float32Array(n);
  if (border) {
    const tb = Float32Array.from(border.clock), tl = border.wallClock ? Float32Array.from(border.wallClock) : null;
    norm(tb, (i) => border.d[i] > 0, o0, o0 + (o1 - o0) * (tl ? 0.75 : 1)); if (tl) norm(tl, (i) => border.d[i] > 0, o0 + (o1 - o0) * 0.75, o1);
    for (let i = 0; i < n; i++) { const a = tb[i], b = tl ? tl[i] : Infinity; sb[i] = Math.min(a === Infinity ? o1 : a, b === Infinity ? o1 : b); }
  }
  return { W, H, rgba: sheet.data, sf, sb, d: border ? border.d : new Float32Array(n), line, pencil: facePencil.color, dpr: paper.dpr, hatch: paper.hatch ?? 145 };
}
/** draw the sheet as it is at time s (0..1) into ImageData img */
export function motionFrame(m, s, img) {
  const D = img.data, { rgba, sf, sb, d, line } = m, r = MOTION.ramp, n = sf.length;
  for (let i = 0; i < n; i++) {
    const j = i * 4; let ka = (s - sf[i]) / r; ka = ka <= 0 ? 0 : ka >= 1 ? 1 : ka;
    let a0 = (rgba[j + 3] / 255) * ka, cr = rgba[j], cg = rgba[j + 1], cb = rgba[j + 2];
    let db = d[i]; if (db > 0) { let kb = (s - sb[i]) / r; kb = kb <= 0 ? 0 : kb >= 1 ? 1 : kb; db *= kb; }
    if (db > 0.01) { const a = a0 + (1 - a0) * db; cr = (cr * a0 * (1 - db) + line[0] * db) / a; cg = (cg * a0 * (1 - db) + line[1] * db) / a; cb = (cb * a0 * (1 - db) + line[2] * db) / a; a0 = a; }
    D[j] = cr; D[j + 1] = cg; D[j + 2] = cb; D[j + 3] = a0 * 255;
  }
}
function insetPoly(w, h, r, d, seed) { const p = roundedPoly(w - 2 * d, h - 2 * d, Math.max(0, r - d), rng(seed)).map(([x, y]) => [x + d, y + d]); return [...p, p[0]]; }

/** A square crayon-coloured tile (used for Cozy Spatial materials): fill colour, strokes in shades of it, paper pits. */
export function paintCrayonTile(color, size = 256, seed = 1) {
  const R = rng(seed), c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.fillStyle = css(color); g.fillRect(0, 0, size, size); g.lineCap = 'round';
  const wrap = (fn) => { for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) fn(ox, oy); };
  for (let i = 0; i < size * size / 14; i++) {
    const x = R() * size, y = R() * size, th = rad(40 + gauss(R) * 4), L = 7 + R() * 16, dx = Math.cos(th) * L, dy = Math.sin(th) * L;
    const col = shade(color, (R() - 0.5) * 0.26), a = 0.3 + R() * 0.5, lw = 1 + R() * 1.2;
    wrap((ox, oy) => { if (x + ox < -L || x + ox > size + L || y + oy < -L || y + oy > size + L) return; g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + dx, y + oy + dy); g.strokeStyle = css(col, a); g.lineWidth = lw; g.stroke(); });
  }
  for (let i = 0; i < size * size * 0.016; i++) { g.fillStyle = css([255, 255, 255], 0.2 + R() * 0.4); g.beginPath(); g.arc(R() * size, R() * size, 0.45 + R() * 0.55, 0, TAU); g.fill(); }
  return c;
}

/**
 * A seamless square of coloured-pencil wax, for 3D (Cozy Spatial). Same paper, same pencil, same hand:
 * zigzag patches scattered uniformly over a sheet that wraps around, so it tiles without seams.
 * Returns { canvas, coverage }: grey = how much wax sits on each texel (white = full, black = bare paper).
 * The shader turns it into the same two inks as the 2D painter: paper + one pencil per surface colour.
 */
export function paintWaxTile({ size = 512, seed = 7, hatch = 145, tip = 2.2, pressure = 1.7, wax = 0.6, spacing = 1.4, length = [40, 90] } = {}) {
  const R = rng(seed), paper = new Paper(size, size, { dpr: 1, seed, wrap: true }), pen = new Pencil({ tip, pressure, wax }); paper.timed = true;
  const th = rad(hatch), dx = Math.cos(th), dy = Math.sin(th), px = -dy, py = dx, sp0 = tip * spacing;
  const patches = Math.round((size * size * 3) / (((length[0] + length[1]) / 2) * 11 * sp0));
  for (let n = 0; n < patches; n++) {
    const cx = R() * size, cy = R() * size, L = length[0] + R() * (length[1] - length[0]), passes = 6 + ((R() * 10) | 0), sp = sp0 * (0.85 + R() * 0.3), pts = [];
    for (let k = 0; k < passes; k++) {
      const v = (k - passes / 2) * sp, a = -L / 2 + (R() - 0.5) * L * 0.4, b = L / 2 + (R() - 0.5) * L * 0.4, bow = (R() - 0.5) * 2.4;
      const [s0, e0] = k % 2 ? [b, a] : [a, b];
      for (const t of [0, 0.5, 1]) { const u = s0 + (e0 - s0) * t, vb = v + (t === 0.5 ? bow : 0) + (t - 0.5) * sp * 0.8; pts.push([cx + u * dx + vb * px, cy + u * dy + vb * py]); }
    }
    const ph = R() * 9; pen.draw(paper, pts, { pressureAt: (t) => 0.9 + 0.1 * Math.sin(t * 40 + ph) });
  }
  // a person looks over the sheet and fills the spots they missed, so no bare hole is left anywhere
  const A0 = paper.waxOf(pen), cell = Math.round(tip * 8);
  for (let y = 0; y < size; y += cell) for (let x = 0; x < size; x += cell) {
    let s = 0, n = 0; for (let yy = y; yy < y + cell; yy += 2) for (let xx = x; xx < x + cell; xx += 2) { s += A0[(yy % size) * size + (xx % size)]; n++; }
    if (s / n > 0.45) continue;
    const cx = x + cell / 2, cy = y + cell / 2, L = length[0] * 0.6, pts = [];
    for (let k = 0; k < 7; k++) { const v = (k - 3.5) * sp0, [a, b] = k % 2 ? [L / 2, -L / 2] : [-L / 2, L / 2]; pts.push([cx + a * dx + v * px, cy + a * dy + v * py], [cx + b * dx + v * px, cy + b * dy + v * py]); }
    pen.draw(paper, pts);
  }
  const A = paper.waxOf(pen), c = document.createElement('canvas'); c.width = c.height = size;
  const img = new ImageData(size, size); let sum = 0;
  // R = wax; G = when it was drawn (0..1, in stroke order: for motion, the 3D shader plays the drawing back); B = wax
  const T = paper.clockOf(pen); let hi = 0; for (let i = 0; i < T.length; i++) if (T[i] !== Infinity && T[i] > hi) hi = T[i];
  for (let i = 0; i < A.length; i++) { const v = A[i] * 255; sum += A[i]; img.data[i * 4] = img.data[i * 4 + 2] = v; img.data[i * 4 + 1] = T[i] === Infinity ? 255 : (T[i] / hi) * 255; img.data[i * 4 + 3] = 255; }
  c.getContext('2d').putImageData(img, 0, 0);
  return { canvas: c, coverage: sum / A.length };
}

/* ===================================================================== binding to the DOM */
const TARGETS = [
  // [selector, options]
  ['.cz-button:not(.cz-button--ghost)', { lift: 6, kind: 'button', ink: 0.9, pressure: 1.9, under: 0.55 }],
  ['.cz-card, .cz-dialog, .cz-popover, .cz-toast, .cz-iteminfo, .cz-daily, .cz-menu, .cz-sheet, .cz-alert', { lift: 6, pale: true, tint: 0.42, ink: 0.55 }],
  ['.cz-craft__recipe, .cz-quests__row, .cz-ach__badge, .cz-daily__tile, .cz-dialogue__choice, .cz-orders__note, .cz-reward__item', { lift: 4, pale: true, tint: 0.2, ink: 0.6 }],
  ['.cz-slot, .cz-currency', { lift: 0, pale: true, tint: 0.28, ink: 0.6 }],
  ['.cz-badge, .cz-status--pill, .cz-character__level, .cz-dialogue__name', { lift: 2, ink: 0.7 }],
  ['.cz-timer__fill, .cz-gauge__bar-fill', { lift: 0, pad: 2 }],
];
const ALL = TARGETS.map((t) => t[0]).join(',');
let uid = 1;

function optionsFor(el) { for (const [sel, o] of TARGETS) if (el.matches(sel)) return o; return null; }
function inPaper(el) { const m = el.closest('[data-material]'); return !!m && m.dataset.material === 'paper'; }
const resolveVar = (el, name, fallback) => {
  const p = document.createElement('i'); p.style.cssText = `position:absolute;visibility:hidden;color:var(${name}, transparent)`; el.appendChild(p);
  const c = getComputedStyle(p).color; p.remove(); const rgb = toRGB(c); return rgb[3] > 0.05 ? rgb : fallback;
};

const relL = (c) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const contrast = (a, b) => { const x = relL(a), y = relL(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// The pencil leaves paper specks, so a pencilled face reads lighter than its token. For a CTA we solve the label zone
// against a target that keeps WCAG AA with margin (CTA_CONTRAST), moving only lightness toward the side away from the label.
const CTA_CONTRAST = 6;
function labelSafe(fill, label) {
  if (contrast(fill, label) >= CTA_CONTRAST) return fill;
  const dark = relL(label) > relL(fill); let t = fill;
  for (let i = 1; i <= 40 && contrast(t, label) < CTA_CONTRAST; i++) t = dark ? shade(fill, -i * 0.02) : mix(fill, [255, 255, 255], i * 0.02);
  return t;
}

function paint(el) {
  const o = optionsFor(el); if (!o) return;
  const r = el.getBoundingClientRect(); const w = el.offsetWidth, h = el.offsetHeight; if (w < 4 || h < 4) return;
  el.setAttribute('data-paper-raw', ''); const cs = getComputedStyle(el); const bg = toRGB(cs.backgroundColor); const rr = parseFloat(cs.borderTopLeftRadius) || 12; el.removeAttribute('data-paper-raw');
  const surface = resolveVar(el, '--cz-surface', [250, 240, 232]);
  let fill = bg[3] > 0.2 ? bg : surface;
  if (o.tint) { const tone = resolveVar(el, '--cz-secondary', [244, 195, 207]); fill = mix(fill, tone, o.tint); }
  if (o.kind === 'button') fill = mix(fill, [255, 255, 255], 0.06);
  const pencil = resolveVar(el, '--cz-outline', [140, 90, 104]);
  const line = o.kind === 'button' ? mix(fill, [60, 24, 36], 0.65) : mix(shade(fill, -0.66), pencil, 0.35);   // border: darker, so it reads clearly
  const wallVar = resolveVar(el, o.kind === 'button' ? '--wall' : '--cz-surface-wall', mix(fill, [120, 60, 70], 0.3));
  const wall = o.kind === 'button' ? mix(wallVar, shade(fill, -0.3), 0.55) : mix(shade(wallVar, -0.06), surface, 0.35);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  // randomness: CSS hands each element a position in four co-prime cycles (2,3,5,7 -> 210 combinations, see cozy-paper.css);
  // that picks its own pencil out of the box: a slightly different hue/chroma/lightness, hand pressure and stroke angle.
  const num = (n) => parseFloat(cs.getPropertyValue(n)) || 0;
  const c1 = num('--pp-r2'), c2 = num('--pp-r3'), c3 = num('--pp-r5'), c4 = num('--pp-r7');
  const J = rng(1 + c1 * 1 + c2 * 2 + c3 * 6 + c4 * 30 + (num('--pp-seed') | 0) * 210);
  const sg = () => J() * 2 - 1;
  const amt = cs.getPropertyValue('--pp-random').trim() === '' ? 1 : num('--pp-random');
  fill = jitterColor(fill, sg() * 7 * amt, sg() * 0.12 * amt, sg() * 0.025 * amt);
  const ink = clamp(cs.getPropertyValue('--pp-ink').trim() ? num('--pp-ink') : (o.ink ?? 1), 0.1, 1);
  const hatch = 145 + sg() * 5 * amt, pressure = clamp((o.pressure ?? (o.pale ? 1.5 : 1.7)) + sg() * 0.08 * amt, 0.3, 2);
  const seed = Number(el.dataset.paperSeed || (el.dataset.paperSeed = uid++ * 7919 + c1 * 13 + c2 * 101 + c3 * 1009 + c4 * 10007));
  const key = `${w}x${h}|${fill.map((x) => x | 0)}|${o.kind}|${ink}`, size = `${w}x${h}`;
  if (el.dataset.paperKey === key && (el.hasAttribute('data-paper-art') || el.__ppPending)) return;
  // motion: the first time a component shows up it is drawn in front of you; a new colour at the same size is drawn over the old one
  const mode = !motionCtl || !motionWanted(el, cs) ? null : !el.__ppDrawn ? 'enter' : el.__ppSize === size ? 'redraw' : null;
  let focus = null;
  if (o.kind === 'button') {   // what the CTA wraps: its label / icon, measured where they actually sit
    const rg = document.createRange(); rg.selectNodeContents(el); const cr = rg.getBoundingClientRect();
    if (cr.width > 2 && cr.height > 2) focus = { x: (cr.left - r.left) * (w / r.width), y: (cr.top - r.top) * (h / r.height), w: cr.width * (w / r.width), h: cr.height * (h / r.height) };
  }
  const { canvas, pad, lift, motion } = paintPencil(w, h, { fill, line, wall, radius: Math.min(rr, h / 2), lift: o.lift, pale: !!o.pale, dpr, seed, pad: o.pad ?? 5, hatch, pressure, ink, under: o.under, focus, focusFill: focus ? labelSafe(fill, toRGB(cs.color)) : null, timed: !!mode });
  const art = `url(${canvas.toDataURL('image/png')})`;
  if (motionCtl) motionCtl.cancel(el);
  el.style.setProperty('--pp-pad', pad + 'px'); el.style.setProperty('--pp-lift', lift + 'px');
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.dataset.paperKey = key; el.__ppDrawn = true; el.__ppSize = size;
  if (mode) motionCtl.add(el, { mode, art, motion, pad, cssW: w + pad * 2, cssH: h + pad * 2 + lift, area: w * h });
  else { el.style.setProperty('--pp-art', art); el.setAttribute('data-paper-art', ''); el.removeAttribute('data-pp-wait'); }
}

/* ---------------------------------------------------------------- motion controller
   The drawing is played back by the browser itself: an SVG (as the ::before background) holds the coloured sheet, the outline
   and a map of when each pixel was drawn; an SMIL animation sweeps a threshold through that map (feComponentTransfer), so no
   script runs per frame. Script only decides WHEN each component starts, so a screen is drawn like a picture:
   - a component starts when it scrolls into view (IntersectionObserver),
   - a component inside another waits until its container is mostly drawn (CHILD_AFTER),
   - siblings follow each other a little apart (STAGGER), in document order,
   - bigger things take longer (duration from area), clamped so nothing drags.
   Off with prefers-reduced-motion, or --pp-motion: none on any element (inherited). */
const CHILD_AFTER = 0.8, STAGGER = 90;
const durationFor = (area, mode) => Math.round(Math.min(1300, Math.max(480, 380 + Math.sqrt(area) * 2.6)) * (mode === 'redraw' ? 0.6 : 1));
let motionCtl = null;
/** Which motion this element gets: 'cartoon' (default: on twos, a pencil draws, line boil, lands with squash & stretch),
 *  'draw' (the same drawing order, smooth, no pencil, no landing) or 'none'.
 *  Opt in / out, most specific wins:  data-pp-motion="..." on the element or an ancestor  >  --pp-motion in CSS (inherited)
 *  >  initPaperPencil(root, { motion }) (the default for the page).
 *  Always off with prefers-reduced-motion, and off when the kit's own motion is switched off (--cz-motion-base: 0ms). */
let motionDefault = 'cartoon', pencilDefault = true;
/** Show the pencil while it draws (cartoon only)? data-pp-pencil="show | none" on the element or an ancestor > --pp-pencil
 *  in CSS > initPaperPencil(root, { pencil }) (default: shown). Off, the drawing plays exactly the same, without the pencil. */
function pencilShown(el, cs = getComputedStyle(el)) {
  const v = (el.closest('[data-pp-pencil]')?.getAttribute('data-pp-pencil') || cs.getPropertyValue('--pp-pencil').trim() || (pencilDefault ? 'show' : 'none')).toLowerCase();
  return !(v === 'none' || v === 'off' || v === 'false' || v === 'hide');
}
/* What the browser can play. Missing a piece only drops that piece; the component is always painted:
   - the drawing itself needs SMIL in SVG images and color-mix() (every current browser; without them: no motion, art at once),
   - the content sweep needs registered custom properties (@property: Chrome 85, Safari 16.4, Firefox 128; else content shows at once),
   - the landing needs the individual `scale` property and additive Web Animations (else no squash & stretch). */
const can = (() => { let c = null; return () => c || (c = (() => {
  const css = typeof CSS !== 'undefined' && CSS.supports ? CSS.supports.bind(CSS) : () => false;
  const draw = typeof SVGAnimateElement !== 'undefined' && css('color', 'color-mix(in srgb, red 50%, transparent)') && typeof URL !== 'undefined' && !!URL.createObjectURL;
  const add = (() => { try { return typeof KeyframeEffect !== 'undefined' && new KeyframeEffect(null, [], { composite: 'add' }).composite === 'add'; } catch (e) { return false; } })();
  return { draw, sweep: draw && typeof CSS !== 'undefined' && 'registerProperty' in CSS, land: draw && css('scale', '1') && add };
})()); })();
function motionMode(el, cs = getComputedStyle(el)) {
  if (!can().draw) return 'none';
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return 'none';
  if (kitMotionScale(cs) === 0) return 'none';
  const attr = el.closest('[data-pp-motion]')?.getAttribute('data-pp-motion'), v = (attr || cs.getPropertyValue('--pp-motion').trim() || motionDefault).toLowerCase();
  return v === 'none' || v === 'off' || v === 'false' ? 'none' : v === 'draw' ? 'draw' : 'cartoon';
}
const motionWanted = (el, cs) => motionMode(el, cs) !== 'none';
/** follow the kit's motion tokens: --cz-motion-base is 220ms by default; an app that slows or speeds the kit (or sets it to 0)
 *  slows, speeds (or switches off) the drawing too */
function kitMotionScale(cs) { const v = cs.getPropertyValue('--cz-motion-base').trim(); if (!v) return 1; const ms = v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000; return Number.isFinite(ms) ? ms / 220 : 1; }
function png(W, H, fill) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const im = g.createImageData(W, H); fill(im.data); g.putImageData(im, 0, 0); return c.toDataURL('image/png'); }
/* Played like hand-drawn animation:
   - on twos: the drawing advances in steps at MOTION.fps (12 a second), not smoothly;
   - a pencil does the drawing: the dark one traces the outline, then the colour pencil scribbles the fill, following where
     the strokes actually land (the centre of what each step adds), then it lifts away;
   - line boil: the outline shivers a little from step to step while it is being drawn, and settles when done;
   - squash & stretch: the piece lands with a small squash when the colouring is done (CSS, see cozy-paper.css). */
const MARGIN = 48;   // room around the sheet for the pencil while it draws (CSS px)
const easeInOut = (t) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2;
function pencilSVG(color, line, k) {   // a coloured pencil, tip at 0,0, lying up and to the right; k = device px per CSS px
  const c = `rgb(${color.map((v) => v | 0)})`, l = `rgb(${line.map((v) => v | 0)})`, ink = 'rgb(59,42,46)';
  return `<g transform="scale(${k}) rotate(-48)" stroke="${ink}" stroke-width="0.9" stroke-linejoin="round">` +
    `<path d="M0 0 L11 -4.2 L11 4.2 Z" fill="#f2d2a2"/><path d="M0 0 L3.8 -1.45 L3.8 1.45 Z" fill="${l}" stroke="none"/>` +
    `<path d="M11 -4.2 H50 V4.2 H11 Z" fill="${c}"/><path d="M11 -1.4 H50" stroke="rgba(255,255,255,.45)" stroke-width="1.2"/>` +
    `<path d="M50 -4.2 H53.5 V4.2 H50 Z" fill="#c9c3c4"/><path d="M53.5 -4.2 H58 Q60 -4.2 60 -2 V2 Q60 4.2 58 4.2 H53.5 Z" fill="#f4a3b0"/></g>`;
}
export function motionSVG(h, dur, under = null, cartoon = true, withPencil = cartoon) {
  const m = h.motion, { W, H } = m, n = W * H, r = MOTION.ramp, k = m.dpr, M = MARGIN * k;
  const N = cartoon ? Math.max(6, Math.round((dur / 1000) * MOTION.fps)) : Math.max(24, Math.round((dur / 1000) * 60)), S = Array.from({ length: N + 1 }, (_, i) => easeInOut(i / N) * (1 + r));
  const sheet = png(W, H, (D) => D.set(m.rgba));
  const outline = png(W, H, (D) => { for (let i = 0; i < n; i++) { const j = i * 4; D[j] = m.line[0]; D[j + 1] = m.line[1]; D[j + 2] = m.line[2]; D[j + 3] = Math.min(255, m.d[i] * 255); } });
  const time = png(W, H, (D) => { for (let i = 0; i < n; i++) { const j = i * 4; D[j] = m.sf[i] * 255; D[j + 1] = m.sb[i] * 255; D[j + 3] = 255; } });
  // where the pencil is at each step: the centre of what that step adds (outline first, then the colouring)
  const [o1] = [MOTION.outline[1]], [, f1] = MOTION.fill, sx = new Float64Array(N + 1), sy = new Float64Array(N + 1), sc = new Float64Array(N + 1);
  const binOf = (t) => { let lo = 1, hi = N; while (lo < hi) { const mid = (lo + hi) >> 1; if (S[mid] < t) lo = mid + 1; else hi = mid; } return lo; };
  for (let i = 0; i < n; i += 3) {
    const t = m.d[i] > 0.3 && m.sb[i] < o1 ? m.sb[i] : m.rgba[i * 4 + 3] > 40 ? m.sf[i] : Infinity; if (t === Infinity) continue;
    const b = binOf(t); sx[b] += i % W; sy[b] += (i / W) | 0; sc[b]++;
  }
  const th = ((m.hatch ?? 145) * Math.PI) / 180, zx = Math.cos(th) * 7 * k, zy = Math.sin(th) * 7 * k;
  const first = sc.findIndex((c) => c > 0);   // the pencil starts where the first stroke goes
  const pos = [], which = []; let px = first > 0 ? sx[first] / sc[first] : W * 0.5, py = first > 0 ? sy[first] / sc[first] : 0, last = 0;
  for (let i = 0; i <= N; i++) {
    const drawing = i > 0 && S[i - 1] < f1 + r;
    if (sc[i]) { px = sx[i] / sc[i]; py = sy[i] / sc[i]; last = i; }
    const fill = S[i] > o1 + r * 0.5, z = fill && drawing ? (i % 2 ? 1 : -1) : 0;   // scribbling back and forth along the strokes
    pos.push(drawing || i === 0 ? [px + z * zx, py + z * zy] : [px + 40 * k, py - 46 * k]);   // done: the pencil lifts off
    which.push(fill ? 1 : 0);
  }
  const keyT = Array.from({ length: N + 1 }, (_, i) => (i / N).toFixed(4)).join(';');
  const step = (vals) => `values="${vals.join(';')}" keyTimes="${keyT}" calcMode="discrete" dur="${dur}ms" fill="freeze"`;
  const R = rng(W * 7 + H), boil = (amp) => !cartoon ? step(Array(N + 1).fill('0,0')) : step(Array.from({ length: N + 1 }, (_, i) => (i === N || S[i] > f1 ? '0,0' : `${((R() - 0.5) * amp * k).toFixed(2)},${((R() - 0.5) * amp * k).toFixed(2)}`)));
  const gate = (id, row) => `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${row} 0 0 0"/><feComponentTransfer><feFuncA type="linear" slope="${-1 / r}" intercept="0"><animate attributeName="intercept" ${step(S.map((v) => (v / r).toFixed(3)))}/></feFuncA></feComponentTransfer></filter>`;
  const img = (href, extra = '') => `<image href="${href}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" ${extra}/>`;
  const pencil = (i, col) => `<g opacity="0">${pencilSVG(col, m.line, k)}<animate attributeName="opacity" ${step(which.map((w, j) => (w === i && j < N && (j === 0 || S[j - 1] < f1 + r) ? 1 : 0)))}/>` +
    `<animateTransform attributeName="transform" type="translate" ${step(pos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`))}/></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${h.cssW + MARGIN * 2}" height="${h.cssH + MARGIN * 2}" viewBox="${-M} ${-M} ${W + 2 * M} ${H + 2 * M}"><!--${Math.random()}--><defs>${gate('gf', '1 0')}${gate('gb', '0 1')}` +
    `<mask id="mf" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" style="mask-type:alpha">${img(time, 'filter="url(#gf)"')}</mask>` +
    `<mask id="mb" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" style="mask-type:alpha">${img(time, 'filter="url(#gb)"')}</mask></defs>` +
    (under ? img(under) : '') + `<g><animateTransform attributeName="transform" type="translate" ${boil(0.5)}/>${img(sheet, 'mask="url(#mf)"')}</g>` +
    `<g><animateTransform attributeName="transform" type="translate" ${boil(1.3)}/>${img(outline, 'mask="url(#mb)"')}</g>` +
    (withPencil ? `${pencil(0, mix(m.line, [40, 20, 30], 0.2))}${pencil(1, m.pencil)}` : '') + '</svg>';
  return URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
}
/* The kit's own entrance (a toast's pop, a dialog's bounce-in...) would otherwise play while the piece is still hidden,
   waiting for its turn: hold it, and let it play when the drawing starts, so both are seen together. Endless loops are left alone. */
function holdKit(el) {   // called while the piece waits, every frame: an entrance can start late (e.g. on data-mounted)
  if (!el.getAnimations) return; const held = el.__ppKit || (el.__ppKit = []);
  for (const a of el.getAnimations()) if (a.effect?.target === el && a.playState === 'running' && !held.includes(a) && a.effect.getTiming().iterations !== Infinity) { a.pause(); held.push(a); }
}
function releaseKit(el) { el.__ppKit?.forEach((a) => { try { a.play(); } catch (e) { /* removed meanwhile */ } }); el.__ppKit = null; }
function makeMotion(parentOf) {
  const pending = new Map(), running = new Map(), lastStart = new WeakMap(); let raf = 0;
  const io = typeof IntersectionObserver === 'function' ? new IntersectionObserver((es) => { es.forEach((e) => { e.target.__ppVis = e.isIntersecting; }); kick(); }, { rootMargin: '0px 0px -6% 0px' }) : null;
  const progress = (el) => { const a = running.get(el); if (a) return (performance.now() - a.t0) / a.dur; return pending.has(el) || el.hasAttribute('data-pp-wait') ? 0 : 1; };
  const finish = (el) => {
    const a = running.get(el); if (!a) return; running.delete(el); clearTimeout(a.timer); a.anims?.forEach((x) => x.cancel());
    el.style.setProperty('--pp-art', a.h.art); el.style.setProperty('--pp-pad', a.h.pad + 'px'); el.removeAttribute('data-pp-drawing'); el.style.removeProperty('--pp-dur');
    setTimeout(() => URL.revokeObjectURL(a.url), 100);
  };
  const start = (el, h, now) => {
    pending.delete(el); el.__ppPending = false;
    const cs = getComputedStyle(el), style = motionMode(el, cs);
    const speed = (parseFloat(cs.getPropertyValue('--pp-speed')) || 1) * kitMotionScale(cs);   // --pp-speed: 2 = twice as slow (for reviewing motion)
    const old = h.mode === 'redraw' && /url\("?([^")]+)"?\)/.exec(el.style.getPropertyValue('--pp-art'));   // the old drawing stays under the new one
    const dur = durationFor(h.area, h.mode) * speed, url = motionSVG(h, dur, old ? old[1] : null, style === 'cartoon', style === 'cartoon' && pencilShown(el, cs));
    el.style.setProperty('--pp-dur', dur + 'ms'); el.style.setProperty('--pp-art', `url(${url})`);
    el.style.setProperty('--pp-pad', h.pad + MARGIN + 'px');   // the drawing SVG has room around it for the pencil
    // the kit's own transitions (its plastic shadow fading out) must not play in front of the drawing: off for one frame only,
    // so the kit's hover / press transitions keep working while it draws
    el.setAttribute('data-pp-snap', ''); requestAnimationFrame(() => requestAnimationFrame(() => el.removeAttribute('data-pp-snap')));
    el.setAttribute('data-paper-art', ''); el.setAttribute('data-pp-drawing', h.mode); el.removeAttribute('data-pp-wait'); releaseKit(el);
    // Web Animations, composited with whatever the kit animates (its own enter pops, hover scale, translate): never replaces them
    const anims = [];
    if (h.mode === 'enter' && el.animate) {
      const [c0, c1] = MOTION.content;
      if (can().sweep) anims.push(el.animate([{ '--pp-c': 0 }, { '--pp-c': 1 }], { duration: dur * (c1 - c0), delay: dur * c0, easing: style === 'cartoon' ? 'steps(4, jump-end)' : 'cubic-bezier(.3,0,.5,1)', fill: 'both' }));
      if (style === 'cartoon' && can().land) anims.push(el.animate([{ scale: '1', offset: 0 }, { scale: '1', offset: 0.8 }, { scale: '1.03 0.955', offset: 0.85 }, { scale: '0.985 1.025', offset: 0.91 }, { scale: '1.006 0.995', offset: 0.96 }, { scale: '1', offset: 1 }],
        { duration: dur, composite: 'add', fill: 'none' }));   // squash & stretch as the last stroke lands, on top of the kit's own scale
    }
    running.set(el, { h, t0: now, dur, url, anims, timer: setTimeout(() => finish(el), dur + 60) });
  };
  const tick = () => {
    raf = 0; const now = performance.now(); let waiting = false;
    for (const [el, h] of pending) {
      if (!el.isConnected) { pending.delete(el); continue; }
      if (h.mode === 'enter') holdKit(el);
      if (io && !el.__ppVis) continue;
      waiting = true;
      const parent = parentOf(el); if (parent && progress(parent) < CHILD_AFTER) continue;
      const key = parent || document; if (now < (lastStart.get(key) || 0) + STAGGER) continue;
      lastStart.set(key, now); start(el, h, now);
    }
    if (waiting || running.size) raf = requestAnimationFrame(tick);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  return {
    hold(el) { if (!el.__ppDrawn && !el.hasAttribute('data-paper-art') && motionWanted(el, getComputedStyle(el))) { el.setAttribute('data-pp-wait', ''); holdKit(el); } },
    add(el, h) { pending.set(el, h); el.__ppPending = true; if (h.mode === 'enter') { el.setAttribute('data-pp-wait', ''); holdKit(el); } if (io) io.observe(el); else el.__ppVis = true; kick(); },
    cancel(el) { if (pending.delete(el)) { el.__ppPending = false; releaseKit(el); } if (running.has(el)) finish(el); },
    disconnect() { io?.disconnect(); cancelAnimationFrame(raf); for (const el of [...running.keys()]) finish(el); for (const [el, h] of pending) { el.__ppPending = false; releaseKit(el); el.style.setProperty('--pp-art', h.art); el.setAttribute('data-paper-art', ''); el.removeAttribute('data-pp-wait'); } pending.clear(); },
  };
}
/** draw these components again, in front of the viewer (all painted components under root when no element is given) */
export function replayPaper(root = document) {
  const els = root.matches?.(ALL) ? [root] : [...root.querySelectorAll(ALL)];
  for (const el of els) { motionCtl?.cancel(el); el.__ppDrawn = false; delete el.dataset.paperKey; el.removeAttribute('data-paper-art'); el.style.removeProperty('--pp-art'); motionCtl?.hold(el); el.__ppSchedule?.(el); }
}

export function initPaperPencil(root = document, { motion = 'cartoon', pencil = true } = {}) {
  pencilDefault = pencil !== false && pencil !== 'none';
  motionDefault = motion === true ? 'cartoon' : motion === false ? 'none' : String(motion);   // per element: data-pp-motion / --pp-motion
  const queue = new Set(); let raf = 0;
  const parentOf = (el) => { const p = el.parentElement?.closest(ALL); return p && inPaper(p) ? p : null; };
  if (!motionCtl) motionCtl = makeMotion(parentOf);   // always there: a page can default to none and opt elements in
  if (motionCtl) document.documentElement.classList.add('pp-motion'); window.__ppReady = true;   // see the <head> snippet in cozy-paper.css
  const flush = () => {   // a few elements per frame, so the page never freezes while the pencils work
    raf = 0; const t0 = performance.now();
    for (const el of queue) { queue.delete(el); if (el.isConnected) { if (inPaper(el)) paint(el); else { el.removeAttribute('data-paper-art'); el.style.removeProperty('--pp-art'); } } if (performance.now() - t0 > 24) break; }
    if (queue.size) raf = requestAnimationFrame(flush);
  };
  const schedule = (el) => { queue.add(el); if (!raf) raf = requestAnimationFrame(flush); };
  const ro = new ResizeObserver((es) => es.forEach((e) => schedule(e.target)));
  const watch = (el) => { if (!el.__pp) { el.__pp = true; ro.observe(el); el.__ppSchedule = schedule; if (inPaper(el)) motionCtl?.hold(el); } schedule(el); };
  const scan = (n) => { if (n.nodeType !== 1) return; if (n.matches?.(ALL)) watch(n); n.querySelectorAll?.(ALL).forEach(watch); };
  scan(root.documentElement || root);
  const mo = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach(scan);
      else if (m.attributeName === 'data-material' || m.attributeName === 'data-palette') document.querySelectorAll(ALL).forEach(watch);
      else if (!m.target.hasAttribute?.('data-paper-raw') && m.attributeName !== 'data-paper-art' && m.attributeName !== 'style') { const t = m.target.closest?.(ALL); if (t) schedule(t); }
    }
  });
  mo.observe(root.documentElement || root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'data-state', 'data-selected', 'aria-selected', 'aria-pressed', 'disabled', 'data-rarity', 'data-material', 'data-palette', 'data-today', 'data-big'] });
  document.fonts?.ready.then(() => document.querySelectorAll(ALL).forEach(schedule));
  return () => { mo.disconnect(); ro.disconnect(); motionCtl?.disconnect(); motionCtl = null; };
}
