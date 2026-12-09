// Shapes for Cozy Spatial faces, in metres. Everything a surface extrudes starts here.
import * as THREE from "three";

/** Rounded rectangle THREE.Shape centred on (0, 0); the radius is clamped to a capsule. */
export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const hw = width / 2;
  const hh = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

/** Circle THREE.Shape centred on (0, 0). */
export function createCircleShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, Math.max(0, radius), 0, Math.PI * 2, false);
  return shape;
}

/** Outline shape for a face: its rounded rectangle, or its circle. */
export function createFaceShape(shape: "rect" | "circle", width: number, height: number, radius: number): THREE.Shape {
  return shape === "circle" ? createCircleShape(width / 2) : createRoundedRectShape(width, height, radius);
}

/** Path for the face outline on a canvas, in the same place createFaceShape puts it in 3D. */
export function traceFace(
  ctx: CanvasRenderingContext2D,
  shape: "rect" | "circle",
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  if (shape === "circle") {
    ctx.arc(x + width / 2, y + height / 2, Math.min(width, height) / 2, 0, Math.PI * 2);
  } else {
    traceRoundedRect(ctx, x, y, width, height, radius);
  }
  ctx.closePath();
}

/** Rounded rectangle path with quadratic corners, the curve createRoundedRectShape uses. */
export function traceRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
}

/**
 * Disposes a list of geometries, materials and textures together: the cleanup every surface owes the GPU.
 * Pass the memoised objects; nulls and undefined members are skipped.
 */
export function disposeGpu(...objects: Array<{ dispose?: () => void } | null | undefined>) {
  for (const object of objects) object?.dispose?.();
}
