const L = require('./recipe-lib.cjs');
(async () => {
  const b = await L.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.addInitScript(L.hook);
  await p.goto('http://localhost:4184/cozy-ui/docs/components/spatial-select', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.querySelector('canvas').scrollIntoView({ block: 'center' })); await p.waitForTimeout(3000);
  const at = await p.evaluate(() => { try { return window.__probeScreen('Corn'); } catch (e) { return String(e.stack); } });
  console.log('Corn at', at);
  const status = () => p.evaluate(() => [...document.querySelectorAll('body *')].filter(e=>e.children.length===0 && /^(Crop|Toppings):/.test(e.textContent)).map(e=>e.tagName+':'+e.textContent));
  console.log('before', await status());
  await p.mouse.move(at.x, at.y); await p.waitForTimeout(200);
  await p.mouse.down(); await p.waitForTimeout(100); await p.mouse.up(); await p.waitForTimeout(800);
  console.log('after', await status());
  await p.screenshot({ path: require('path').join(require('os').tmpdir(), 'select.png') });
  await b.close();
})();
