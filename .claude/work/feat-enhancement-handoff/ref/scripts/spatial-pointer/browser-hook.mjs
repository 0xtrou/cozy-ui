// Runs INSIDE the page (Playwright serialises it with toString): it may not use anything from this module.
// Installs a minimal React DevTools hook before the app loads, so every committed React root is remembered, and
// defines the lookups the proofs call: window.__rootCount, __where, __thumbWhere, __camera.
export function installHook() {
  const roots = new Set();
  let nextId = 0;
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    renderers: new Map(),
    supportsFiber: true,
    isDisabled: false,
    inject(renderer) {
      nextId += 1;
      this.renderers.set(nextId, renderer);
      return nextId;
    },
    onCommitFiberRoot(_id, root) {
      roots.add(root);
    },
    onCommitFiberUnmount() {},
    onPostCommitFiberRoot() {},
    checkDCE() {},
  };

  // An R3F root's containerInfo is the zustand store: getState() is the live { camera, gl, scene, ... }.
  const stores = () => [...roots].filter((root) => root.containerInfo && typeof root.containerInfo.getState === "function");
  // R3F 9: a host fiber's stateNode is an instance; the THREE object is its .object.
  const objectOf = (fiber) => {
    const node = fiber.stateNode;
    return node ? (node.isObject3D ? node : node.object) : null;
  };
  const matches = (spec, props) => (spec.label !== undefined ? props.label === spec.label : !!(props.marker && props.marker.label === spec.marker));

  // Every host object that takes onPointerDown under a component whose props match `spec` ({ label } or { marker }).
  const find = (spec) => {
    const hits = [];
    for (const root of stores()) {
      const store = root.containerInfo.getState();
      const walk = (first, inside) => {
        for (let fiber = first; fiber; fiber = fiber.sibling) {
          const props = fiber.memoizedProps;
          const here = inside || (typeof fiber.type !== "string" && !!props && matches(spec, props));
          const object = typeof fiber.type === "string" ? objectOf(fiber) : null;
          if (here && object && object.isObject3D && props && props.onPointerDown) hits.push({ object, store });
          else if (fiber.child) walk(fiber.child, here);
        }
      };
      walk(root.current.child, false);
    }
    return hits;
  };

  const toPage = (point, store) => {
    point.project(store.camera);
    const rect = store.gl.domElement.getBoundingClientRect();
    return { x: rect.left + ((point.x + 1) / 2) * rect.width, y: rect.top + ((1 - point.y) / 2) * rect.height };
  };

  window.__rootCount = () => stores().length;

  // The page coordinates of the centre of the nth pressable object for `spec`, or null. `count` is how many matched.
  window.__where = (spec, nth) => {
    const hits = find(spec);
    const hit = hits[nth];
    if (!hit || !hit.object.geometry) return null;
    const { object, store } = hit;
    object.updateWorldMatrix(true, true);
    if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
    const box = object.geometry.boundingBox;
    const centre = box.min.clone().add(box.max).multiplyScalar(0.5).applyMatrix4(object.matrixWorld);
    return { ...toPage(centre, store), count: hits.length };
  };

  // The scrollbar thumb of a SpatialScroller has no label and no handler of its own: it is the SpatialSurface drawn
  // with tone "reward", a shade, flat relief, plain finish and no border or band; its parent group (thumbRef) is
  // moved every frame to where the thumb is. Page coordinates of that group's origin (the thumb's centre).
  window.__thumbWhere = () => {
    const found = [];
    for (const root of stores()) {
      const store = root.containerInfo.getState();
      const walk = (first) => {
        for (let fiber = first; fiber; fiber = fiber.sibling) {
          const p = fiber.memoizedProps;
          if (typeof fiber.type !== "string" && p && p.tone === "reward" && p.shade && p.relief === "flat" && p.finish === "plain" && p.border === 0 && p.band === 0 && p.animate === false) {
            let host = fiber.return;
            while (host && typeof host.type !== "string") host = host.return;
            const group = host && objectOf(host);
            if (group) found.push({ group, store });
          } else if (fiber.child) walk(fiber.child);
        }
      };
      walk(root.current.child);
    }
    if (!found.length) return null;
    const { group, store } = found[0];
    group.updateWorldMatrix(true, false);
    const at = group.position.clone();
    group.getWorldPosition(at);
    return { ...toPage(at, store), count: found.length };
  };

  // The first store's camera: position then quaternion, 7 numbers.
  window.__camera = () => {
    const store = stores()[0].containerInfo.getState();
    const c = store.camera;
    return [c.position.x, c.position.y, c.position.z, c.quaternion.x, c.quaternion.y, c.quaternion.z, c.quaternion.w];
  };
}
