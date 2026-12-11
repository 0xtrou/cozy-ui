var e=`// Which pointer hit comes first when a floating layer (SpatialLayer) is on stage. A layer draws over the scene
// whatever its distance from the camera, so it has to be reached first the same way: in the order the layers
// are drawn, not in the order the ray meets things. Pure and dependency-free: the tests run without
// node_modules, and the marks it reads are the ones the layer puts on its own objects.

/** What a hit is worth by the layer it stands in: the order the layer is drawn in, and whether what was hit keeps everything behind it out of reach (the board of a layer, the scrim of a modal one). */
export type LayerMark = { order: number; solid: boolean };

/** Enough of a three.js object to walk up from a hit to the layer it stands in. */
export type LayeredNode = { parent?: LayeredNode | null; userData?: Record<string, unknown> };

/** The layer an object stands in: its own mark, or the one of the nearest group above it. Null outside every layer. */
export function layerMarkOf(object: LayeredNode): LayerMark | null {
  for (let node: LayeredNode | null | undefined = object; node; node = node.parent) {
    const mark = node.userData?.spatialLayer;
    if (mark) return mark as LayerMark;
  }
  return null;
}

const orderOf = (mark: LayerMark | null) => mark?.order ?? 0;

/**
 * The hits of one pointer event as they are handed out, the way the scene is drawn: those of the highest
 * layer first, and inside a layer in the order they came (nearest first). Nothing is kept of what a layer
 * holds out of reach, which is the board of any layer, and the whole scrim of a modal one: what is dropped
 * is not pressed, and is no longer hovered.
 */
export function layersFirst<T extends { object: LayeredNode }>(hits: readonly T[], markOf: (object: LayeredNode) => LayerMark | null = layerMarkOf): T[] {
  const marked = hits.map((hit) => ({ hit, mark: markOf(hit.object) }));
  let wall = 0;
  for (const { mark } of marked) if (mark?.solid && mark.order > wall) wall = mark.order;
  // Array.prototype.sort keeps the order of what compares equal, which is what keeps a layer's own order.
  return marked.filter(({ mark }) => orderOf(mark) >= wall).sort((a, b) => orderOf(b.mark) - orderOf(a.mark)).map(({ hit }) => hit);
}
`;export{e as default};