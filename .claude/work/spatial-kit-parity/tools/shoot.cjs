// Screenshot of the canvas of a Spatial docs page, for the visual checks of a SOW.
//   node tools/shoot.cjs <url> <out.png> [width=1280] [--glass] [--click "label"]... [--wait ms]
// Opens the page in the pre-installed Chromium (the same WebGL flags the pointer proofs use), waits for the scene to
// mount, scrolls the canvas into view, optionally switches Liquid Glass on (the "Liquid Glass" toggle of the demo frame)
// and presses mirror nodes by label (the DOM mirror, as a keyboard would), then writes the canvas to <out.png>.
// A press plays an animation: a canvas screenshot takes about a second, so a transient (a delta pill, a shake) is gone
// before it is taken; to see one, lengthen its duration in your worktree for the check only and put it back.
const { chromium } = require("playwright");
(async () => {
  const args = process.argv.slice(2);
  const flag = (name) => args.includes(name);
  const all = (name) => args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
  const [url, out, width = "1280"] = args.filter((a, i) => !a.startsWith("--") && !all("--click").includes(a) && args[i - 1] !== "--wait");
  const wait = Number(all("--wait")[0] ?? 0);
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => !/Hydration failed/.test(e.message) && errors.push(e.message));
  await page.goto(url, { waitUntil: "load" });
  await page.waitForSelector("[data-spatial-mirror]", { timeout: 60000 });
  await page.waitForTimeout(4000);
  const canvas = page.locator("canvas").first();
  await canvas.scrollIntoViewIfNeeded();
  if (flag("--glass")) {
    await page.getByText("Liquid Glass").first().click();
    await page.waitForTimeout(1500);
  }
  for (const label of all("--click")) {
    await page.evaluate((l) => {
      const node = [...document.querySelectorAll("[data-spatial-mirror]")].find((e) => e.getAttribute("aria-label") === l || e.textContent === l);
      if (!node) throw new Error(`no mirror node "${l}"`);
      node.click();
    }, label);
    await page.waitForTimeout(400);
  }
  if (wait) await page.waitForTimeout(wait);
  await canvas.screenshot({ path: out });
  console.log(errors.length ? `page errors: ${errors.join(" | ")}` : "no page errors", "->", out);
  await browser.close();
})();
