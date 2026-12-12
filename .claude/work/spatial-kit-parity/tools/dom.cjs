// Dumps the DOM mirror of a Spatial docs page as an indented outline (role, name, text): node tools/dom.cjs <url> [selector] [label of a mirror node to press first]
const { chromium } = require("playwright");
(async () => {
  const [,, url, sel = "[data-spatial-mirror]"] = process.argv;
  const b = await chromium.launch({ args: ["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errs=[]; p.on("pageerror", e => !/Hydration/.test(e.message) && errs.push(e.message));
  await p.goto(url, { waitUntil: "load" });
  await p.waitForSelector("[data-spatial-mirror]", { timeout: 60000 }); await p.waitForTimeout(3500); if (process.argv[4]) { await p.evaluate((l) => [...document.querySelectorAll("[data-spatial-mirror]")].find(e => e.textContent === l).click(), process.argv[4]); await p.waitForTimeout(1500); }
  console.log(await p.evaluate((s) => { const root = document.querySelector(s)?.closest("[data-spatial-mirror]")?.parentElement ?? document.body; const dump = (n, d=0) => [...n.children].map(c => "  ".repeat(d) + `<${c.tagName.toLowerCase()}${c.getAttribute("role")?` role=${c.getAttribute("role")}`:""}${c.getAttribute("aria-label")?` label="${c.getAttribute("aria-label")}"`:""}> ${c.children.length? "" : JSON.stringify(c.textContent)}\n` + dump(c, d+1)).join(""); return dump(document.querySelector("[data-spatial-mirror]").parentElement); }, sel));
  console.log("errors:", errs.join("|") || "none");
  await b.close();
})();
