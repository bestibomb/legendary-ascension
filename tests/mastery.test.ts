import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { S } from "../src/game/state";
import { resetWorld, state } from "../src/game/lifecycle";
import {
  progress,
  flushRun,
  readProgress,
  award,
  trackTime,
  mastery,
  recordEvolution,
  persist,
} from "../src/save/profile";
import { saveKey } from "../src/game/config";
import {
  modKeys,
  run,
  waveSize,
  payout,
  charges,
  resetRun,
  type Mod,
} from "../src/ascension/run";
import { claim, update } from "../src/ascension/mastery";
import { challenges } from "../src/ascension/catalog";
import { upgradePool, rollCards, validLock } from "../src/ascension/pool";
import { selectWorld, worlds, randomSeed } from "../src/worlds/registry";
import { arrival, defeatedBoss } from "../src/bosses/campaign";
import { spawn } from "../src/enemies/roster";
import { move } from "../src/systems/combat";
import { sustain, hurt, restore } from "../src/systems/health";
import {
  action,
  choose,
  levelUp,
  targetCard,
  advance,
  cancelTarget,
} from "../src/systems/progression";
import { instant, legends } from "../src/abilities/catalog";
import { need } from "../src/abilities/balance";
import { buy } from "../src/shop/store";
vi.hoisted(() => {
  const storage = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => storage.get(k),
    setItem: (k: string, v: string) => storage.set(k, v),
  });
  vi.stubGlobal("document", {
    body: { dataset: {}, classList: { contains: () => true } },
    getElementById: () => ({
      classList: { remove() {} },
      setAttribute() {},
      dataset: {},
      children: Array.from({ length: 8 }, () => ({
        classList: { add() {} },
        lastElementChild: { firstElementChild: { style: {} } },
      })),
      animate() {},
      style: {},
    }),
    querySelectorAll: () => [],
  });
});
vi.mock("../src/render/sprites", () => ({ colors: Array(7).fill("#fff") }));

function start(...ids: Mod[]) {
  progress.mastery.selected = ids;
  resetWorld();
}
beforeEach(() => {
  S.demo = null;
  S.dev = null;
  S.mode = "play";
  S.low = true;
  S.testRun = false;
  S.best = 0;
  localStorage.setItem(saveKey, "{}");
  Object.assign(progress, readProgress());
  selectWorld(worlds[0]);
  vi.spyOn(Math, "random").mockImplementation(randomSeed(101));
  start();
});
afterEach(() => vi.restoreAllMocks());
it("has 30 unique milestones and pays the full catalog only once", () => {
  const m = progress.mastery;
  for (const c of challenges) update(m, c.metric, c.target);
  expect(Object.keys(m.completed)).toHaveLength(30);
  expect(claim(m, progress, "first-blood")).toBe(250);
  expect(claim(m, progress, "first-blood")).toBe(0);
  expect(claim(m, progress)).toBe(32550);
  persist();
  const saved = readProgress();
  expect(claim(saved.mastery, saved)).toBe(0);
  expect(saved.coins).toBe(32800);
});
it.each([1, 2, 3])(
  "imports recorded evidence from v%i without granting coins",
  (version) => {
    localStorage.setItem(
      saveKey,
      JSON.stringify({
        version,
        coins: 75,
        best: 3800,
        kills: 10000,
        bosses: 50,
        wins: 4,
        abilities: Object.keys(legends),
      }),
    );
    const p = readProgress();
    expect(p.coins).toBe(75);
    expect(Object.keys(p.mastery.completed).sort()).toEqual(
      [
        "first-blood",
        "mass-destruction",
        "boss-hunter",
        "legendary-hunter",
        "legendary-collector",
        "cosmic-master",
        "survivor",
        "eternal-survivor",
      ].sort(),
    );
    localStorage.setItem(saveKey, JSON.stringify(p));
    expect(readProgress().mastery).toEqual(p.mastery);
  },
);
it("does not treat shop purchase or offers as evolution", () => {
  progress.coins = 7500;
  buy("thunder");
  S.p.mods.thunder = 9;
  S.bonusPick = true;
  expect(rollCards()).toContain("thunder");
  expect(progress.mastery.values.evolutions).toBe(0);
  S.choices = ["thunder"];
  S.mode = "reward";
  choose(0);
  expect(progress.mastery.values.evolutions).toBe(1);
  S.p.mods.power = 10;
  S.choices = ["power"];
  S.mode = "upgrade";
  choose(0);
  expect(progress.mastery.values.peak).toBe(2);
  start();
  recordEvolution();
  expect(progress.mastery.values).toMatchObject({ peak: 2, evolutions: 3 });
});
it("records clean time and Endless separately", () => {
  S.time = 299;
  hurt(1);
  S.time = 300;
  trackTime();
  expect(progress.mastery.completed.untouchable).toBeUndefined();
  start();
  S.time = 3600;
  trackTime();
  expect(progress.mastery.completed.untouchable).toBeTruthy();
  expect(progress.mastery.values.endless).toBe(0);
  S.forever = true;
  trackTime();
  expect(progress.mastery.completed["endless-legend"]).toBeTruthy();
});
it("snapshots three distinct modifiers and pays once through Endless", () => {
  start("glass", "blood", "fury", "glass", "drought");
  progress.mastery.selected = [];
  expect(run.active).toEqual(["blood", "glass", "fury"]);
  expect(S.p.max).toBe(50);
  expect(spawn(0, 100, 0).hp).toBe(21);
  arrival(7);
  const e = S.boss!;
  expect(e.max).toBe(235000 * 1.5);
  S.p.hp = 4;
  defeatedBoss(e);
  defeatedBoss(e);
  expect(progress.mastery.values).toMatchObject({
    modified: 3,
    vanguard: 1,
    clutch: 1,
  });
  expect(progress.mastery.modifiedWins).toBe(1);
  expect(progress.coins).toBe(1237);
  expect(run.extra).toBe(487);
  run.uses.lock = 0;
  S.rewards = S.p.xp = 0;
  S.forever = true;
  advance();
  expect(run.uses.lock).toBe(0);
  expect(run.active).toHaveLength(3);
  expect(progress.coins).toBe(1237);
  state("home");
  resetWorld();
  expect(run.active).toEqual([]);
  expect(run.uses).toEqual(charges);
  expect(S.p.max).toBe(100);
});
it("leaves first clears flat and preserves fractions", () => {
  expect(payout(1000, 1.5, 60, 0).coins).toBe(2400);
  selectWorld(worlds[1]);
  start("drought", "glass", "elite");
  expect(run.bonus).toBe(80);
  for (let i = 0; i < 100; i++) award(1);
  expect(progress.coins).toBe(207);
  expect(run.extra).toBe(92);
  award(100, false, true, true, 7);
  expect(progress.coins).toBe(414 + worlds[1].first);
});
it("applies movement, elite and wave scaling once", () => {
  start("crowd", "elite", "frenzy");
  expect(
    Array.from({ length: 10 }, () => waveSize(1)).reduce((a, b) => a + b),
  ).toBe(14);
  S.time = 70;
  vi.mocked(Math.random).mockReturnValue(0.25);
  const e = spawn(0, 0, 0);
  expect(e.elite).toBe(true);
  move(e, 0, 60);
  expect(e.x).toBeCloseTo(1.25);
});
it("blocks passive regeneration but allows healing", () => {
  start("curse");
  S.p.hp = 40;
  S.p.mods.regen = 10;
  S.p.asc.regen = true;
  S.tick = 60;
  sustain();
  expect(S.p.hp).toBe(40);
  expect(upgradePool()).not.toContain("regen");
  restore(5);
  expect(S.p.hp).toBe(45);
});
it("halves random legendary priority outcomes with eligible lower tiers", () => {
  S.p.mods.power = 10;
  S.p.waiting.power = 0;
  S.p.level = 6;
  expect(rollCards()[0]).toBe("power");
  resetRun(["drought"]);
  let n = 0;
  for (let i = 0; i < 2000; i++) if (rollCards()[0] === "power") n++;
  expect(n).toBeGreaterThan(900);
  expect(n).toBeLessThan(1100);
  S.bonusPick = true;
  expect(rollCards()[0]).toBe("power");
});
function ready() {
  run.lastInput = -Infinity;
}
it("keeps a lock on reroll and expires protection on the next pick", () => {
  S.p.xp = need();
  levelUp();
  const k = S.choices[0];
  action("lock");
  ready();
  targetCard(0);
  expect(run.locked).toBe(k);
  ready();
  action("reroll");
  expect(S.choices).toContain(k);
  expect(run.uses.reroll).toBe(2);
  S.p.xp = need();
  choose(S.choices.findIndex((x) => x !== k));
  expect(S.choices).toContain(k);
  expect(run.locked).toBe("");
  expect(run.uses.lock).toBe(1);
  run.locked = "hole";
  expect(validLock()).toBe("");
});
it("requires confirmation for an owned ability and never offers it again", () => {
  S.mode = "upgrade";
  S.choices = ["blade", "power", "bolt"];
  S.p.mods.blade = 5;
  action("banish");
  ready();
  targetCard(0);
  expect(run.uses.banish).toBe(2);
  cancelTarget();
  ready();
  action("banish");
  ready();
  targetCard(0);
  ready();
  targetCard(0);
  expect(run.uses.banish).toBe(1);
  expect(S.p.mods.blade).toBe(5);
  expect(S.choices).not.toContain("blade");
  for (let i = 0; i < 100; i++)
    expect(rollCards().some((k) => k === "blade" || legends[k])).toBe(false);
});
it("skips once with equipment healing and handles queued picks", () => {
  S.p.gear.has.add("pact");
  S.p.hp = 50;
  S.rewards = 2;
  levelUp();
  action("skip");
  action("skip");
  expect(S.p.hp).toBe(54.5);
  expect(S.mode).toBe("reward");
  expect(S.p.level).toBe(1);
  expect(run.uses.skip).toBe(2);
  ready();
  action("skip");
  expect(S.mode).toBe("play");
});
it("keeps charges when only three instant fallbacks remain", () => {
  for (const k of upgradePool()) run.banished.add(k);
  S.p.xp = need();
  levelUp();
  expect(S.choices.every(instant)).toBe(true);
  expect(new Set(S.choices).size).toBe(3);
  action("reroll");
  expect(run.uses.reroll).toBe(3);
  choose(0);
  expect(S.mode).toBe("play");
});
it("updates one history entry across flushes and Endless", () => {
  start("glass");
  S.time = 1200;
  S.won = true;
  flushRun();
  S.time = 1320;
  S.forever = true;
  flushRun();
  const m = readProgress().mastery;
  expect(m.recent).toHaveLength(1);
  expect(m.recent[0]).toMatchObject({
    seconds: 1320,
    mods: ["glass"],
    endless: true,
    cleared: true,
  });
  start();
  flushRun();
  expect(progress.mastery.recent).toHaveLength(2);
});
it("isolates simulated progress, claims, settings and runs", () => {
  const before = JSON.stringify(progress);
  S.dev = {
    coins: 0,
    heroes: ["vanguard"],
    selectedHero: "vanguard",
    abilities: [],
    evolutions: [],
    god: true,
  };
  S.testRun = true;
  mastery().selected = modKeys.slice(0, 3);
  resetWorld();
  update(mastery(), "kills", 100000);
  claim(mastery(), S.dev);
  award(500, true, true, true, 7);
  recordEvolution();
  S.time = 5000;
  trackTime();
  expect(S.dev.coins).toBe(5500);
  expect(JSON.stringify(progress)).toBe(before);
});
