const { chromium } = require("playwright-core"),
  fs = require("fs"),
  assert = require("node:assert/strict");
const out = process.argv[2],
  before = process.argv.includes("--before");
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const errors = [];
    const p = await b.newPage({
      viewport: { width: 1366, height: 840 },
      reducedMotion: "reduce",
      hasTouch: true,
    });
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => errors.push(e.message));
    const shot = async (n) => {
      await p.waitForTimeout(260);
      await p.screenshot({ path: out + "/" + n + ".png" });
    };
    const click = (s) => p.locator(s).first().click();
    const key = "legendary_ascension_phaser_v1";
    await p.goto(
      require("node:url").pathToFileURL(process.cwd() + "/dist/play.html").href,
    );
    await p.waitForSelector("#records svg");
    await click("#relics");
    await shot("locked");
    const ids = await p
      .locator("#vault [data-id]")
      .evaluateAll((bs) => bs.map((x) => x.dataset.id));
    assert.equal(ids.length, 30);
    await p.evaluate(
      ({ key, ids }) =>
        localStorage.setItem(
          key,
          JSON.stringify({
            version: 3,
            heroes: ["vanguard", "aegis", "kage"],
            coins: 9234,
            vault: {
              found: ids,
              sets: { vanguard: ["clock", "soul", "phoenix"] },
              drops: 34,
              duplicates: 4,
            },
          }),
        ),
      { key, ids },
    );
    await p.reload();
    await click("#relics");
    await click('[data-id="clock"]');
    await shot("inventory");
    await p.setViewportSize({ width: 390, height: 844 });
    await shot("mobile");
    if (before) return;
    await p.locator('[data-id="glass"]').tap();
    await shot("cursed");
    assert.match(await p.locator("#vault .risk").innerText(), /35%/);
    await p.locator('[data-slot="1"]').tap();
    assert.equal(
      await p.locator(".comparison h3").innerText(),
      "Soul Collector",
    );
    await p.locator('[data-put="1"]').tap();
    await p.setViewportSize({ width: 844, height: 390 });
    await shot("landscape");
    await p.locator('[data-put="-1"]').tap();
    await p.setViewportSize({ width: 1366, height: 840 });
    await p.selectOption("#gearHero", "aegis");
    await click('[data-id="engine"]');
    assert.equal(await p.locator("#vault [data-put]").count(), 1);
    await click('[data-put="2"]');
    await p.selectOption("#gearHero", "vanguard");
    await click('[data-id="soul"]');
    await click('[data-put="1"]');
    await p.selectOption('#vault [aria-label="Category"]', "2");
    await p.selectOption('#vault [aria-label="Rarity"]', "0");
    assert.equal(await p.locator("#vault [data-id]").count(), 0);
    await p.selectOption('#vault [aria-label="Rarity"]', "-1");
    await p.selectOption('#vault [aria-label="Category"]', "-1");
    await p.selectOption('#vault [aria-label="Sort"]', "Name");
    const icons = await p
      .locator("#vault [data-id] svg")
      .evaluateAll((nodes) => nodes.map((el) => el.innerHTML));
    assert.equal(new Set(icons).size, 30);
    for (const id of ids) {
      await click('[data-id="' + id + '"]');
      assert.equal(
        await p.locator("#vault article h2").textContent(),
        await p.locator('[data-id="' + id + '"] span').textContent(),
      );
    }
    await p.keyboard.press("Escape");
    await p.reload();
    await click("#play");
    await shot("hud");
    assert.equal(await p.locator("#gearStrip svg").count(), 3);
    const state = await p.evaluate(
      (k) => JSON.parse(localStorage.getItem(k)),
      key,
    );
    assert.deepEqual(state.vault.sets.vanguard, ["clock", "soul", "phoenix"]);
    assert.deepEqual(state.vault.sets.aegis, [null, null, "engine"]);
    assert.equal(state.coins, 9234);
    assert.deepEqual(errors, []);
    console.log("Vault checks passed");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
