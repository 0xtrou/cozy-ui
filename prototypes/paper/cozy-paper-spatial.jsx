'use client';
/* Cozy Paper for Cozy Spatial (3D).
   Spatial only knows "plastic" | "glass", so this wrapper re-skins the kit's lit meshes as coloured pencil on paper,
   using the same Paper + Pencil as the 2D painter (paper-pencil.js):
   - one seamless wax tile (how much pencil sits on each spot of the sheet), drawn once;
   - every surface keeps the colour Spatial gives it (hover/press animations still work): the shader turns that colour into
     ONE pencil on white paper, solved so the surface still averages to the kit colour (pencil = paper + (colour - paper) / coverage);
   - mapped triplanar in the object's own space (scaled to metres), so it never stretches whatever the mesh's UVs are and stays
     put on the surface when a panel moves; each material gets its own offset,
     so neighbouring parts are coloured by "a different stroke";
   - matte: roughness 1, no metal.
   Usage: <SpatialProvider><Canvas> <SpatialPaper> ...SpatialPanel / SpatialButton / SpatialGauge... </SpatialPaper> </Canvas></SpatialProvider> */
import * as React from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { paintWaxTile, PAPER } from './paper-pencil.js';

let shared = null;
function waxTexture(opts) {
  if (shared) return shared;
  const { canvas, coverage } = paintWaxTile({ size: 1024, tip: 2.4, length: [60, 140], ...opts });
  const map = new THREE.CanvasTexture(canvas); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8; map.colorSpace = THREE.NoColorSpace;
  shared = { map, coverage }; return shared;
}
/** does a painted plane show what is behind it (a label on its own plane) or is it a solid face? Sampled, not every texel. */
function seeThrough(img) {
  try {
    const w = img?.width, h = img?.height; if (!w || !h) return false;
    const c = document.createElement('canvas'), k = Math.min(1, 64 / Math.max(w, h)); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height).data;
    let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 128) clear++; return clear > d.length / 4 * 0.5;   // mostly clear: a label plane (a round face in a square canvas is ~21% clear)
  } catch (e) { return false; }
}
const paperLinear = new THREE.Color().setRGB(PAPER[0] / 255, PAPER[1] / 255, PAPER[2] / 255, THREE.SRGBColorSpace);

/** Re-skin one material in place.
 *  Lit meshes (panel walls, rims, gauge, outline hull): the whole surface becomes one pencil on paper.
 *  Spatial's painted faces (unlit planes with a canvas texture: panel face, button face, labels): the flat colour areas become
 *  pencil on paper, while text and icons are kept crisp: a texel that stands out from its blurred surroundings is left as is. */
export function paperifyMaterial(m, wax, { scale = 3.6, ink = 1, box = null, tint = null, tintAmount = 0.35, outline = null } = {}) {
  if (!m || m.userData.cozyPaper || m.isMeshPhysicalMaterial) return false;
  const lit = m.isMeshStandardMaterial && !m.map && !m.transparent, painted = m.isMeshBasicMaterial && m.map && m.opacity > 0.5;
  if (!lit && !painted) return false;
  if (lit) { m.roughness = 1; m.metalness = 0; m.envMapIntensity = 0.3; }
  const uniforms = { ppMap: { value: wax.map }, ppScale: { value: scale }, ppCov: { value: wax.coverage }, ppInk: { value: ink }, ppPaper: { value: paperLinear }, ppOff: { value: new THREE.Vector2(Math.random() * 10, Math.random() * 10) }, ppBoxMin: { value: box ? box.min.clone() : new THREE.Vector3(-1, -1, -1) }, ppBoxMax: { value: box ? box.max.clone() : new THREE.Vector3(1, 1, 1) }, ppReveal: { value: 1 }, ppLitMax: { value: 1 }, ppOutS: { value: new THREE.Vector3(...(outline || [-9, -9, -9]).map((v) => v / 255)) }, ppLineL: { value: lineLinear(outline) }, ppSee: { value: painted && seeThrough(m.map.image) ? 1 : 0 }, ppTint: { value: new THREE.Vector3(...(tint || PAPER).map((v) => v / 255)) }, ppTintAmt: { value: tint ? tintAmount : 0 }, ppTexel: { value: new THREE.Vector2(1 / ((m.map && m.map.image && m.map.image.width) || 512), 1 / ((m.map && m.map.image && m.map.image.height) || 512)) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPPpos; varying vec3 vPPnrm; varying vec3 vPPloc;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vPPloc = transformed; vPPpos = transformed * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vPPnrm = ${lit ? 'objectNormal' : 'vec3(0.0, 0.0, 1.0)'};   // object space: the pencil stays on the object when it moves (XR panels are dragged around)`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPPpos; varying vec3 vPPnrm; varying vec3 vPPloc; uniform vec3 ppBoxMin, ppBoxMax; uniform sampler2D ppMap; uniform float ppScale, ppCov, ppInk; uniform vec3 ppPaper; uniform vec2 ppOff, ppTexel; uniform vec3 ppTint; uniform float ppTintAmt, ppReveal, ppSee, ppLitMax; uniform vec3 ppOutS, ppLineL;\nvec3 ppS(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); } vec3 ppL(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }')
      .replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec3 w = pow(abs(normalize(vPPnrm)), vec3(4.0)); w /= (w.x + w.y + w.z);
          vec3 p = vPPpos / ppScale;
          // the outline is drawn with its own, darker pencil (as in 2D): Spatial paints every outline (the band a piece stands on,
          // the border on its face) in --cz-outline, which Paper keeps soft for cards; on a piece it would read as a pale ring
          float ppLine = 1.0 - smoothstep(0.04, 0.09, length(ppS(diffuseColor.rgb) - ppOutS)); diffuseColor.rgb = mix(diffuseColor.rgb, ppLineL, ppLine);
          vec4 tx = texture2D(ppMap, p.zy + ppOff), ty = texture2D(ppMap, p.xz + ppOff), tz = texture2D(ppMap, p.xy + ppOff);
          float wax = tx.r * w.x + ty.r * w.y + tz.r * w.z, clk = tx.g * w.x + ty.g * w.y + tz.g * w.z;
          // motion: the hand moves across the piece (top-left to bottom-right) laying patches in the tile's own stroke order;
          // the content is written in last, left to right (same schedule as 2D: colouring by 0.8, content 0.7-1)
          vec2 rel = ${painted ? 'vMapUv' : 'clamp((vPPloc.xy - ppBoxMin.xy) / max(ppBoxMax.xy - ppBoxMin.xy, vec2(1e-4)), 0.0, 1.0)'};
          float drawT = 0.05 + 0.7 * (0.55 * clamp((rel.x + 1.0 - rel.y) * 0.5, 0.0, 1.0) + 0.45 * clk);
          float shown = clamp((ppReveal - drawT) / 0.06, 0.0, 1.0), written = clamp((ppReveal - 0.7 - 0.28 * rel.x) / 0.04, 0.0, 1.0);
          ${painted ? `
          vec3 around = vec3(0.0); float far = 0.0;                                  // a ring of samples ~12 texels out
          for (int k = 0; k < 12; k++) { float a = float(k) * 0.5236; vec4 q4 = texture2D(map, vMapUv + vec2(cos(a), sin(a)) * ppTexel * 12.0); vec3 q = q4.rgb; around += q; far = max(far, max(length(ppS(diffuseColor.rgb) - ppS(q)), 1.0 - q4.a)); }
          around /= 12.0;
          float near = 0.0;                                                          // is there lettering within ~26 texels?
          for (int k = 0; k < 12; k++) { float a = float(k) * 0.5236 + 0.26; vec4 q4 = texture2D(map, vMapUv + vec2(cos(a), sin(a)) * ppTexel * 26.0); near = max(near, length(ppS(diffuseColor.rgb) - ppS(q4.rgb))); }
          float ink2 = max(smoothstep(0.07, 0.16, far), step(diffuseColor.a, 0.98));   // (labels on see-through planes stay as drawn too)                                  // text, icons, rules (and a hair around them): keep as drawn
          vec3 base = mix(diffuseColor.rgb, around, ink2);                         // the flat colour under it
          ` : 'vec3 base = diffuseColor.rgb; float ink2 = 0.0;'}
          // solve in sRGB (how the eye mixes paper and pigment); a dark colour needs more wax, so press harder there
          vec3 P = ppS(ppPaper), B = ppS(base);
          // near-white surfaces (cards, gauge faces) take a little of the secondary colour, as in 2D: otherwise there is no pencil to see
          float pale = 1.0 - smoothstep(0.06, 0.2, max(max(P.r - B.r, P.g - B.g), P.b - B.b) / max(P.g, 1e-3));
          B = mix(B, ppTint, ppTintAmt * pale);
          vec3 T = mix(P, B, ppInk);
          vec3 need3 = (P - T) / max(P, vec3(1e-3)); float need = max(max(need3.r, need3.g), need3.b);
          float cov = max(ppCov, need * 1.05);
          float w2 = clamp(1.0 - pow(1.0 - wax, cov / ppCov), 0.0, 1.0);           // harder pressure: same strokes, fewer gaps
          float under = 0.85 * smoothstep(0.35, 0.85, need);                       // strong colours get an even first layer, so the paper only peeks through
          // a CTA (a strong colour): the hand presses harder over the middle, where the label sits, and eases off toward the rim
          vec3 hc = (ppBoxMax + ppBoxMin) * 0.5, hs = max((ppBoxMax - ppBoxMin) * 0.5, vec3(1e-3));
          vec2 q = max(abs(${painted ? '(vMapUv - 0.5) * 2.0 * hs.xy' : 'vPPloc.xy - hc.xy'}) - hs.xy * vec2(0.62, 0.42), 0.0);
          float zone = 1.0 - smoothstep(0.0, hs.y * 0.45, length(q));
          float focus = zone * smoothstep(0.35, 0.6, need);
          // Where the label sits on a strong colour, solve for a colour the label stays readable on (same rule as 2D):
          // the label is light or dark, whichever reads better on the colour (as the kit's on-colours are chosen); the paper
          // specks lighten the face, so aim the pencil at 6:1 (WCAG AA 4.5 with room), changing lightness only.
          float lightLabel;
          {
            vec3 tl = ppL(T); float L = dot(tl, vec3(0.2126, 0.7152, 0.0722));
            float cw = 1.05 / (L + 0.05), cd = (L + 0.05) / 0.07; lightLabel = step(cd, cw);                    // vs white, vs a near-black label (L 0.02)
            float goal = cw >= cd ? min(L, 1.05 / 6.0 - 0.05) : max(L, 6.0 * 0.07 - 0.05);
            vec3 safe = cw >= cd ? ppS(tl * goal / max(L, 1e-4)) : ppS(mix(tl, vec3(1.0), (goal - L) / max(1.0 - L, 1e-4)));
            T = mix(T, safe, zone * smoothstep(0.35, 0.6, need));
          }
          need3 = (P - T) / max(P, vec3(1e-3)); need = max(need, max(max(need3.r, need3.g), need3.b)); cov = max(cov, need * 1.05);
          w2 = 1.0 - pow(1.0 - w2, 0.85 + 0.9 * focus);
          under *= 0.75 + 0.25 * focus + (1.0 - smoothstep(0.35, 0.6, need)) * 0.4;
          w2 = under + (1.0 - under) * w2; cov = under + (1.0 - under) * min(cov, 1.0);
          ${painted ? 'w2 = mix(w2, 1.0, 0.5 * smoothstep(0.07, 0.16, max(near, far)));     // colour carefully, solidly, around the letters so they read' : ''}
          vec3 pencil = clamp(P + (T - P) / cov, 0.0, 1.0);                          // one pencil...
          vec3 drawn = ppL(mix(P, pencil, w2 * shown));                             // ...on white paper
          // under the label, a gap in the wax must not become a light speck the label is lost on: the grain stays, but no texel
          // there is lighter (for a light label) or darker (for a dark one) than 5:1 against it
          {
            float Ld = dot(drawn, vec3(0.2126, 0.7152, 0.0722)), capW = 1.05 / 5.0 - 0.05, capD = 5.0 * 0.07 - 0.05;
            vec3 toW = drawn * min(1.0, capW / max(Ld, 1e-4)), toD = mix(drawn, vec3(1.0), clamp((capD - Ld) / max(1.0 - Ld, 1e-4), 0.0, 1.0));
            drawn = mix(drawn, mix(toD, toW, lightLabel), focus * shown);
          }
          diffuseColor.rgb = mix(drawn, diffuseColor.rgb, ink2 * mix(written, 1.0, ppSee));
          diffuseColor.a *= mix(1.0, written, ppSee);
          diffuseColor.rgb = mix(diffuseColor.rgb, ppL(mix(ppS(diffuseColor.rgb), P, 0.4 * (1.0 - wax))), ppLine * ink2);   // the outline is wax on grain too: small gaps                              // see-through label planes: written in
        }`);
    // paper does not shine: light may shade it (the walls, the underside) but never lift it above the pencil's colour,
    // so a bevel turned to the light shows no bright rim
    if (lit) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = min(outgoingLight, diffuseColor.rgb * ppLitMax);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => (lit ? 'cozyPaperLit' : 'cozyPaperPainted');
  m.userData.cozyPaper = true; m.userData.ppU = uniforms; m.needsUpdate = true; return true;
}

const cssColor = (name) => { try { const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); const c = document.createElement('canvas').getContext('2d'); c.fillStyle = v; const h = c.fillStyle; return h[0] === '#' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : null; } catch (e) { return null; } };
// squash & stretch as the last stroke lands (same curve as pp-land in cozy-paper.css): [scaleX, scaleY] at time t (0..1)
const LAND = [[0.8, 1, 1], [0.85, 1.03, 0.955], [0.91, 0.985, 1.025], [0.96, 1.006, 0.995], [1, 1, 1]];
function land(t) { if (t <= 0.8 || t >= 1) return [1, 1]; for (let i = 1; i < LAND.length; i++) if (t <= LAND[i][0]) { const [a, x0, y0] = LAND[i - 1], [b, x1, y1] = LAND[i], f = (t - a) / (b - a); return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f]; } return [1, 1]; }
/** the outline pencil: --cz-outline taken 45% toward a deep plum, as dark as the plastic outline (linear, for the shader) */
function lineLinear(outline) {
  if (!outline) return new THREE.Vector3(0, 0, 0);
  const d = outline.map((v, i) => v + ([40, 12, 24][i] - v) * 0.45), c = new THREE.Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, THREE.SRGBColorSpace);
  return new THREE.Vector3(c.r, c.g, c.b);
}
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** motion: each piece is drawn in front of you when it first appears (not when Spatial swaps its material on hover/press).
 *  Containers first, what sits on them after (by depth under <SpatialPaper>), left to right; duration in seconds. */
export function SpatialPaper({ scale = 3.6, ink = 1, tile, tint, tintAmount = 0.35, motion = 'cartoon', duration = 1.2, speed = 1, progress, children }) {
  const live = React.useRef([]);
  const tone = React.useMemo(() => tint || cssColor('--cz-secondary'), [tint]), outline = React.useMemo(() => cssColor('--cz-outline'), []);
  const group = React.useRef(); const wax = React.useMemo(() => waxTexture(tile), []); const n = React.useRef(0);
  // Spatial re-creates materials when palette / state changes, so re-scan a few times a second
  useFrame(({ clock }) => {
    const now = clock.elapsedTime, dur = duration * speed, style = motion === true ? 'cartoon' : motion || 'none';
    if (progress !== undefined) {   // fixed (docs, screenshots): every piece at this point of its drawing, landing included
      const k = land(progress);
      group.current?.children.forEach((c) => { if (!c.userData.ppScale0) c.userData.ppScale0 = c.scale.clone(); const b0 = c.userData.ppScale0; c.scale.set(b0.x * k[0], b0.y * k[1], b0.z); });
      group.current?.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m?.userData.ppU) m.userData.ppU.ppReveal.value = progress; }); });
    }
    else live.current = live.current.filter(({ u, o }) => {
      // like hand-drawn animation: the drawing advances on twos (12 steps a second); while it is being drawn the strokes
      // shiver a little from step to step (line boil), and the piece lands with a small squash & stretch when done
      const cartoon = o.userData.ppStyle === 'cartoon', raw = (now - o.userData.ppStart) / dur, stepN = Math.floor(Math.max(0, now - o.userData.ppStart) * 12), s = Math.min(1.1, Math.max(0, cartoon ? stepN / (12 * dur) : raw));
      u.ppReveal.value = s;
      if (!u.ppOff0) u.ppOff0 = u.ppOff.value.clone();
      const b = cartoon && s < 0.8 ? 0.0025 : 0; u.ppOff.value.set(u.ppOff0.x + Math.sin(stepN * 12.9898) * b, u.ppOff0.y + Math.sin(stepN * 78.233) * b);
      const root = cartoon && o.userData.ppLander ? o.userData.ppRoot : null; if (root) { if (!root.userData.ppScale0) root.userData.ppScale0 = root.scale.clone(); const k = land(raw), b0 = root.userData.ppScale0; root.scale.set(b0.x * k[0], b0.y * k[1], b0.z); }
      return raw < 1.1;
    });
    if (!group.current || (n.current++ % 15)) return;
    const wp = new THREE.Vector3();
    group.current.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
      if (!m || m.userData.cozyPaper) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      if (!paperifyMaterial(m, wax, { scale, ink, box: o.geometry.boundingBox, tint: tone, tintAmount, outline })) return;
      const u = m.userData.ppU;
      if (o.userData.ppStart === undefined) {   // first time this piece shows: schedule its drawing
        // opt out per object: userData.ppMotion = 'none' | 'draw' | 'cartoon' on the piece or any parent (most specific wins)
        let own; for (let q = o; q && !own; q = q.parent) own = q.userData?.ppMotion;
        const st = reducedMotion() ? 'none' : own || style;
        if (st === 'none' || st === false) { o.userData.ppStart = -1e9; return; }
        o.userData.ppStyle = st;
        let depth = 0, root = o; for (let q = o.parent; q && q !== group.current; q = q.parent) { depth++; root = q; }
        o.userData.ppRoot = root;   // the component this piece belongs to (direct child of <SpatialPaper>): it lands as a whole,
        if (!root.userData.ppLanding) { root.userData.ppLanding = true; o.userData.ppLander = true; }   // timed by its first piece
        o.getWorldPosition(wp); o.userData.ppStart = now + Math.min(depth, 8) * 0.12 * speed + Math.max(0, wp.x + 3) * 0.08 * speed;
      }
      if (progress === undefined && now - o.userData.ppStart < dur * 1.1) { u.ppReveal.value = Math.max(0, (now - o.userData.ppStart) / dur); live.current.push({ u, o }); }
    }); });
  });
  return <group ref={group}>{children}</group>;
}
