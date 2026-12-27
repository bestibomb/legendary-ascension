// Run against the portable build. Only the isolated browser profile receives test currency.
const { chromium } = require("playwright-core");
const { mkdirSync } = require("node:fs");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const out = process.argv[2] || "dist/art";
mkdirSync(out, { recursive: true });
async function check() {
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const errors = [];
    const p = await browser.newPage({
      viewport: { width: 1280, height: 760 },
      hasTouch: true,
    });
    p.setDefaultTimeout(5000);
    p.on("pageerror", (e) => errors.push(e.message));
    const shot = async (n) => {
      await p.waitForTimeout(300);
      await p.screenshot({ path: out + "/" + n + ".png" });
    };
    const tap = (s) => p.locator(s).tap();
    const resize = async (width, height) => {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(300);
    };
    await p.goto(pathToFileURL(process.cwd() + "/dist/play.html").href);
    await p.waitForSelector("#records svg");
    await tap("#heroes");
    for (const key of ["vanguard", "aegis", "kage"]) {
      await tap("[data-inspect=" + key + "]");
      await shot(key);
      if (key === "aegis") {
        await tap("[data-hero=aegis]");
        await shot("practice");
        await tap("#demoClose");
      }
    }
    await tap('[data-tab="0"]');
    await tap("[data-inspect=hole]");
    assert.match(await p.locator("[data-buy]").innerText(), /7[.,]?500/);
    assert.equal(await p.locator("[data-buy]").isDisabled(), true);
    await shot("hole");
    for (const [w, h] of [
      [768, 1024],
      [390, 844],
      [320, 568],
      [568, 320],
      [844, 390],
    ]) {
      await resize(w, h);
      await tap("[data-inspect=thunder]");
      await shot("shop-" + w);
      for (const selector of ["#closeMenu", "[data-buy]", "[data-demo]"]) {
        const r = await p.locator(selector).boundingBox();
        assert(
          r &&
            r.x >= 0 &&
            r.y >= 0 &&
            r.x + r.width <= w + 1 &&
            r.y + r.height <= h + 1,
          selector + " " + w + " " + JSON.stringify(r),
        );
      }
    }
    await resize(1280, 760);
    await tap("[data-demo=thunder]");
    await tap("#demoFinal");
    await p.waitForTimeout(950);
    await shot("thunder");
    await tap("#demoClose");
    await tap("#closeMenu");
    await tap("#catalog");
    const keys = await p
      .locator("#library button")
      .evaluateAll((bs) => bs.map((b) => b.value));
    assert.equal(keys.length, 19);
    const pairs = [];
    for (const key of keys) {
      await tap("#library button[value=" + key + "]");
      const pair = await p.evaluate(() => [
        document.querySelector("#page h2").innerHTML,
        document.querySelector("#page section svg").outerHTML +
          document.querySelector("#page section strong").textContent,
      ]);
      pairs.push(pair);
    }
    await tap("#closeMenu");
    const sheet = await browser.newPage({
      viewport: { width: 1250, height: 920 },
    });
    await sheet.addScriptTag({
      content: require("esbuild").buildSync({
        entryPoints: ["src/abilities/art.ts"],
        write: false,
        bundle: true,
        format: "iife",
        globalName: "icons",
      }).outputFiles[0].text,
    });
    const extra = await sheet.evaluate(() =>
      ["heal", "shield", "boost", "sweep"].map(
        (k) => icons.illustration(k, false) + k,
      ),
    );
    await sheet.evaluate(
      ({ pairs, extra }) => {
        document.body.style =
          "display:grid;grid-template-columns:1fr 1fr;gap:3px;background:#0a1019;color:white;font:600 14px Arial";
        document.head.innerHTML =
          "<style>div{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;background:#191e27;height:87px}section{display:flex;align-items:center;gap:12px;padding:0 12px}svg{width:72px;height:72px;flex:none}</style>";
        document.body.innerHTML =
          pairs
            .map(
              ([a, b]) =>
                "<div><section>" +
                a +
                "</section>→<section>" +
                b +
                "</section></div>",
            )
            .join("") +
          "<div style='display:flex'>" +
          extra.map((s) => "<section>" + s + "</section>").join("") +
          "</div>";
      },
      { pairs, extra },
    );
    const drawings = await sheet
      .locator("svg")
      .evaluateAll((s) => s.map((x) => x.innerHTML));
    assert.equal(new Set(drawings).size, 42);
    await sheet.screenshot({ path: out + "/abilities.png", fullPage: true });
    await sheet.close();
    const key = "legendary_ascension_phaser_v1";
    await p.evaluate(
      (k) =>
        localStorage.setItem(k, JSON.stringify({ version: 3, coins: 9000 })),
      key,
    );
    await p.reload();
    await tap("#heroes");
    await tap("[data-inspect=kage]");
    await tap("[data-buy=kage]");
    await tap(".sheet [value=buy]");
    await p.waitForTimeout(400);
    await tap("[data-select=kage]");
    await tap("#closeMenu");
    await p.reload();
    await tap("#shop");
    await tap('[data-tab="1"]');
    await tap("[data-inspect=bolt]");
    await tap("[data-buy=bolt]");
    await tap(".sheet [value=buy]");
    await p.waitForSelector(".dossier .owned");
    await shot("purchased");
    const state = await p.evaluate(
      (k) => JSON.parse(localStorage.getItem(k)),
      key,
    );
    assert.equal(state.selectedHero, "kage");
    assert.equal(state.coins, 4500);
    assert(state.evolutions.includes("bolt"));
    await tap("#closeMenu");
    await tap("#devOpen");
    await shot("developer");
    await tap("#summon");
    await p.waitForTimeout(1800);
    await shot("boss");
    console.log("In-game monitor", await p.locator("#live").textContent());
    const frames = await p.evaluate(
      () =>
        new Promise((resolve) => {
          let start = performance.now(),
            n = 0;
          function frame(t) {
            n++;
            if (t - start >= 1500) resolve([n, Math.round(t - start)]);
            else requestAnimationFrame(frame);
          }
          requestAnimationFrame(frame);
        }),
    );
    console.log(
      "Browser rAF callbacks and elapsed ms during boss scene",
      frames,
    );
    await p.reload();
    await tap("#devOpen");
    await p.selectOption("#devKey", "blade");
    await p.locator("#devEvo").check();
    await tap("#devOnly");
    await p.waitForTimeout(850);
    await shot("combat");
    await p.reload();
    await tap("#devOpen");
    await tap("#devPanel details:has(#devDraw) summary");
    await tap("#devDraw");
    await p.waitForSelector("#tactics button");
    await resize(390, 844);
    await shot("level-mobile");
    await resize(844, 390);
    await shot("level-wide");
    assert.deepEqual(errors, []);
    console.log("Art checks passed");
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
