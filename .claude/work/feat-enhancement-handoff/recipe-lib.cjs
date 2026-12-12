const { chromium } = require('playwright');
exports.launch = () => chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
exports.hook = () => {
  const roots = new Set(); let id = 0;
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { renderers: new Map(), supportsFiber: true, isDisabled: false,
    inject(r) { id++; this.renderers.set(id, r); return id; },
    onCommitFiberRoot(rid, root) { roots.add(root); }, onCommitFiberUnmount() {}, onPostCommitFiberRoot() {}, checkDCE() {} };
  const stores = () => [...roots].filter(r => r.containerInfo && typeof r.containerInfo.getState === 'function');
  // every host object under a fiber whose props.label === label, that takes a pointer press
  window.__probeRoots = () => stores();
  window.__probeFind = (label, nth = 0) => {
    const out = [];
    for (const root of stores()) {
      const st = root.containerInfo.getState();
      const walk = (f, inLabel) => {
        for (let c = f; c; c = c.sibling) {
          const here = inLabel || (c.memoizedProps && c.memoizedProps.label === label && typeof c.type !== 'string');
          const o = c.stateNode && (c.stateNode.isObject3D ? c.stateNode : c.stateNode.object);
          if (here && typeof c.type === 'string' && o && o.isObject3D && c.memoizedProps && c.memoizedProps.onPointerDown) { out.push({ obj: o, st }); }
          else if (c.child) walk(c.child, here);
        }
      };
      walk(root.current.child, false);
    }
    return out;
  };
  window.__probeScreen = (label, nth = 0) => {
    const hits = window.__probeFind(label);
    if (!hits[nth]) return null;
    const { obj, st } = hits[nth];
    obj.updateWorldMatrix(true, true);
    const THREE_Box = obj.geometry ? obj.geometry : null;
    if (THREE_Box && !THREE_Box.boundingBox) THREE_Box.computeBoundingBox();
    const bb = THREE_Box.boundingBox; const c = bb.min.clone().add(bb.max).multiplyScalar(0.5).applyMatrix4(obj.matrixWorld);
    c.project(st.camera);
    const r = st.gl.domElement.getBoundingClientRect();
    return { x: r.left + (c.x + 1) / 2 * r.width, y: r.top + (1 - c.y) / 2 * r.height, count: hits.length };
  };
};
