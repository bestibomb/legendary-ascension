// Run after npm run build with playwright-core available to Node.
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const { mkdirSync } = require("node:fs");
const assert = require("node:assert/strict");
const out = process.argv[2];
if (out) mkdirSync(out, { recursive: true });
async function verify() {
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const errors = [];
    const p = await browser.newPage({
      viewport: { width: 1280, height: 760 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(6000);
    p.on("pageerror", (e) => errors.push(e.message));
    const shot = async (n) => {
      if (out) await p.screenshot({ path: out + "/" + n + ".png" });
    };
    const click = async (selector) => p.locator(selector).click();
    const close = async () => {
      await p.keyboard.press("Escape");
      await p.waitForSelector("dialog[open]", { state: "detached" });
    };
    await p.goto(pathToFileURL(process.cwd() + "/dist/play.html").href);
    await p.waitForSelector("#records svg");
    for (const [width, height] of [
      [1280, 760],
      [1024, 650],
      [768, 1024],
      [390, 844],
      [360, 740],
      [320, 568],
      [915, 430],
      [844, 390],
      [667, 375],
      [568, 320],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(300);
      const result = await p.evaluate(() => {
        const box = (s) => document.querySelector(s).getBoundingClientRect();
        const nav = [...document.querySelectorAll("#homeNav button")];
        const styles = nav.map((b) => {
          const s = getComputedStyle(b);
          return [
            s.backgroundImage,
            s.border,
            s.color,
            s.height,
            Math.round(b.getBoundingClientRect().width),
          ].join("/");
        });
        const overlap = (a, b) =>
          a.bottom > b.top &&
          a.top < b.bottom &&
          a.left < b.right &&
          a.right > b.left;
        return {
          uniform: new Set(styles).size === 1,
          graphite: styles[0].includes("41, 47, 57"),
          count: nav.length,
          icons: nav.every((b) => b.querySelector("svg")),
          visible: nav.every((b) => {
            const r = b.getBoundingClientRect();
            return (
              r.bottom <= innerHeight &&
              r.left >= 0 &&
              r.right <= innerWidth &&
              b.scrollWidth <= b.clientWidth + 1 &&
              b.contains(
                document.elementFromPoint(
                  r.x + r.width / 2,
                  r.y + r.height / 2,
                ),
              )
            );
          }),
          overlap: [".brand", "#route", ".controls"].filter((s) =>
            overlap(box(s), box(".launch")),
          ),
        };
      });
      console.log(width, height, JSON.stringify(result));
      await shot("home-" + width);
      if (
        !result.uniform ||
        !result.graphite ||
        !result.visible ||
        result.count !== 8 ||
        !result.icons ||
        result.overlap.length
      )
        errors.push(JSON.stringify({ width, result }));
    }
    await p.setViewportSize({ width: 1280, height: 760 });
    for (const id of [
      "heroes",
      "worlds",
      "relics",
      "catalog",
      "shop",
      "records",
      "effects",
      "challenges",
      "modifiers",
    ]) {
      await click("#" + id);
      await p.waitForSelector("dialog[open]");
      await p.waitForTimeout(230);
      await shot(id);
      if (id === "worlds") {
        for (const [width, height] of [
          [1414, 855],
          [390, 844],
          [844, 390],
        ]) {
          await p.setViewportSize({ width, height });
          await p.waitForTimeout(300);
          for (let i = 0; i < 7; i++) {
            await click(`#atlas [data-world="${i}"]`);
            const gap = await p.locator("#atlas").evaluate((dialog) => {
              dialog.scrollTop = dialog.scrollHeight;
              const bottom =
                dialog.getBoundingClientRect().top +
                dialog.clientTop +
                dialog.clientHeight;
              const last = Math.max(
                ...[...dialog.querySelectorAll("nav button,#chooseWorld")].map(
                  (b) => b.getBoundingClientRect().bottom,
                ),
              );
              return bottom - last;
            });
            assert(
              gap >= -1 && gap <= 25,
              `World ${i + 1}, ${width}px, bottom gap ${gap}px`,
            );
          }
          await shot("worlds-end-" + width);
        }
        await p.setViewportSize({ width: 1280, height: 760 });
      }
      if (id === "catalog") {
        const legendary = p.locator("#library button:has(.chrome)");
        assert.equal(await legendary.count(), 10);
        for (const row of await legendary.all()) {
          await row.click();
          assert.equal(await row.getAttribute("aria-pressed"), "true");
          assert(
            await row.locator(".chrome").evaluate((label) => {
              const style = getComputedStyle(label);
              return (
                label.textContent.trim() &&
                style.backgroundClip === "text" &&
                style.backgroundImage !== "none"
              );
            }),
          );
        }
        await click("#library button[value=laser]");
        await shot("catalog-laser");
      }
      if (id === "heroes") {
        const blur = await p
          .locator("#overlay")
          .evaluate((el) => getComputedStyle(el, "::backdrop").backdropFilter);
        console.log("Heroes backdrop", blur);
        assert.equal(blur, "blur(4px)");
        await p.setViewportSize({ width: 390, height: 844 });
        await p.waitForTimeout(350);
        await shot("heroes-mobile");
        await p.setViewportSize({ width: 1280, height: 760 });
      }
      if (id === "shop") {
        await click('[data-tab="1"]');
        await shot("evolutions");
      }
      if (id === "modifiers") await click("#mod-fury");
      await close();
    }
    await click("#play");
    await p.waitForTimeout(400);
    await shot("hud");
    await click("#pause");
    assert.match(await p.locator("#activeMods").innerText(), /Boss Fury/);
    await shot("pause");
    await click("#menu");
    await click("#devOpen");
    await click("#devPanel details:has(#devDraw) summary");
    await click("#devDraw");
    await p.waitForSelector("#tactics button");
    await shot("level");
    await click("[data-action=skip]");
    await p.waitForSelector('body[data-mode="play"]');
    await click("#devOpen");
    await p.selectOption("#devTime", "1200");
    await click("#jump");
    await p.waitForSelector('body[data-mode="over"]', { timeout: 45000 });
    await shot("results");
    await click("#menu");
    await click("#devOpen");
    await click("#devMoney");
    await click("#devClose");
    await click("#shop");
    await click('[data-tab="0"]');
    await click('[data-inspect="thunder"]');
    await click('[data-buy="thunder"]');
    await p.waitForSelector(".sheet[open]");
    await p.waitForTimeout(250);
    await shot("confirm");
    await p.keyboard.press("Escape");
    await p.waitForSelector(".sheet", { state: "detached" });
    await click('[data-buy="thunder"]');
    await click('.sheet button[value="buy"]');
    await p.waitForSelector("#tile-thunder .badge.owned");
    await close();
    await p.reload();
    await p.waitForSelector("#records svg");
    assert.equal(await p.locator("#wallet").textContent(), "0");
    assert.equal(await p.locator("#modCount").textContent(), "1");
    const phone = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    phone.on("pageerror", (e) => errors.push(e.message));
    phone.setDefaultTimeout(6000);
    await phone.goto(p.url());
    await phone.locator("#records svg").waitFor();
    await phone.evaluate(() =>
      localStorage.setItem(
        "legendary_ascension_phaser_v1",
        JSON.stringify({
          version: 3,
          coins: 4567,
          abilities: ["thunder"],
          kills: 1000,
          heroes: ["vanguard", "aegis"],
          selectedHero: "aegis",
          mastery: { claimed: ["first-blood"], selected: ["glass"] },
        }),
      ),
    );
    await phone.reload();
    await phone.locator("#challenges").tap();
    assert.equal(await phone.locator("#claimAll").isDisabled(), true);
    await phone.locator("#closeMaster").tap();
    await phone.locator("#heroes").tap();
    await phone.setViewportSize({ width: 844, height: 390 });
    await phone.locator("#closeMenu").tap();
    await phone.locator("#modifiers").tap();
    await phone.locator("#mod-fury").tap();
    await phone.locator("#closeMaster").tap();
    await phone.reload();
    await phone.locator("#records svg").waitFor();
    const saved = await phone.evaluate(() =>
      JSON.parse(localStorage.getItem("legendary_ascension_phaser_v1")),
    );
    assert.equal(saved.coins, 4567);
    assert.deepEqual(saved.abilities, ["thunder"]);
    assert.equal(saved.selectedHero, "aegis");
    assert.deepEqual(saved.mastery.claimed, ["first-blood"]);
    assert.deepEqual(saved.mastery.selected, ["glass", "fury"]);
    assert.deepEqual(errors, []);
    console.log("Chrome UI and save checks passed");
  } finally {
    await browser.close();
  }
}
verify().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
