// shots_results.js — the closed page: winners landing (frames at 200 / 600 / 1400 / 2600 ms), award 1 ranked,
// every entry, at 1000 px and 390 px. USAGE: node shots_results.js <page.html> <out dir>
const { chromium } = require("/opt/npm-tools/node_modules/playwright");
const path = require("path");
const [page_, out] = process.argv.slice(2);
(async function () {
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const [tag, w, h] of [["d", 1000, 760], ["m", 390, 844]]) {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    await p.goto("file://" + path.resolve(page_) + "#gfx=webgl2");
    await p.waitForFunction(function () {
      return window.__zg && window.__zg.ready && document.querySelector(".vt-win");
    }, null, { timeout: 30000 });
    const t0 = Date.now();
    for (const ms of [200, 600, 1400, 2600]) {
      await p.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
      if (tag === "d" || ms === 2600) {
        await p.screenshot({ path: path.join(out, tag + "_win_" + ms + ".png") });
      }
    }
    for (const [name, k] of [["award1", 1], ["award4", 3], ["everyone", 1]]) {
      for (let i = 0; i < k; i++) {
        await p.click("#vt-next");
      }
      await p.waitForTimeout(500);
      await p.screenshot({ path: path.join(out, tag + "_" + name + ".png") });
    }
    await p.close();
  }
  await browser.close();
})();
