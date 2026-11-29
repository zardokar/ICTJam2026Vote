// shots.js — screenshots of every screen of the vote page at Koh's desktop width and a phone, driven through the
// ballot functions (no network). USAGE: node shots.js <page.html> <out dir>
const { chromium } = require("/opt/npm-tools/node_modules/playwright");
const path = require("path");
const [page_, out] = process.argv.slice(2);
const VIEWS = [["d", 1000, 760], ["m", 390, 844]];
const STEPS = [
  ["sign", "0"],
  ["id", "V.signedIn(s,'student.demo@gmail.com'); s.sid='1234567'"],
  ["award1_pop", "s.sid='123456789'; V.next(s); V.pick(s,'G2',200,300)", "pop"],
  ["award1", ""],
  ["award1_hover", "", "hover"],
  ["award4", "V.next(s); V.pick(s,'G5',0,0); V.next(s); V.pick(s,'G14',0,0); V.next(s); V.pick(s,'A3',0,0)"],
  ["review", "V.next(s)"],
  ["done", "V.sentOk(s)"]
];
(async function () {
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const [tag, w, h] of VIEWS) {
    const p = await browser.newPage({ viewport: { width: w, height: h } });
    await p.goto("file://" + path.resolve(page_) + "#gfx=webgl2");
    await p.waitForFunction(function () {
      return window.__zg && window.__zg.ready && document.getElementById("vt");
    }, null, { timeout: 30000 });
    for (const [name, js, act] of STEPS) {
      await p.evaluate("(function(){const V=ZG.vote,s=window.__zg.state;" + js + "})()");
      await p.waitForTimeout(act === "pop" ? 110 : 450);
      if (act === "hover") {
        await p.hover("#vt-grid .vt-cell:nth-child(3) .vt-card");
        await p.waitForTimeout(200);
      }
      await p.screenshot({ path: path.join(out, tag + "_" + name + ".png") });
    }
    await p.close();
  }
  await browser.close();
})();
