import { glyph } from "../src/equipment/art";
import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { S } from "../src/game/state";
import { saveKey } from "../src/game/config";
import { items, type Id } from "../src/equipment/catalog";
import { normalize, equip } from "../src/equipment/loadouts";
import {
  reward,
  grant,
  vault,
  roll,
  exclusive,
} from "../src/equipment/rewards";
import { risk, multiplier, rarityWeight } from "../src/equipment/modifiers";
import {
  gearStep,
  activation,
  report,
  killBonus,
  trigger,
} from "../src/equipment/runtime";
import { progress, readProgress, persist } from "../src/save/profile";
import { resetWorld } from "../src/game/lifecycle";
import { spawn } from "../src/enemies/roster";
import { hit, area, move } from "../src/systems/combat";
import { hurt, restore } from "../src/systems/health";
import { speed, fireRate, xpFactor, pull } from "../src/abilities/balance";
import { selectWorld, worlds } from "../src/worlds/registry";
import { simulate } from "../src/game/simulation";
vi.hoisted(() => {
  const storage = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => storage.get(k),
    setItem: (k: string, v: string) => storage.set(k, v),
  });
  vi.stubGlobal("document", {
    querySelectorAll: () => [],
    getElementById: () => ({ style: {}, animate() {} }),
  });
});
vi.mock("../src/render/sprites", () => ({ colors: Array(7).fill("#fff") }));
function load(...ids: Id[]) {
  const v = (progress.vault = normalize({ found: ids }));
  let slot = 0;
  for (const id of ids)
    expect(
      equip(
        v,
        "vanguard",
        items.find((i) => i.id === id)!.type === 2 ? 2 : slot++,
        id,
      ),
    ).toBe(true);
  resetWorld("vanguard");
}
const dummy = () =>
  Object.assign(spawn(0, 65, 0), { hp: 10000, max: 10000, speed: 0 });
beforeEach(() => {
  selectWorld(worlds[0]);
  S.demo = S.dev = null;
  S.mode = "play";
  S.testRun = false;
  S.low = true;
  S.acc = 0;
  progress.coins = 0;
  load();
  vi.spyOn(Math, "random").mockReturnValue(0.9);
});
afterEach(() => {
  vi.restoreAllMocks();
});
it("validates all 30 items, three slots and independent hero saves", () => {
  expect(
    [0, 1, 2].map((n) => items.filter((i) => i.type === n).length),
  ).toEqual([18, 6, 6]);
  expect(new Set(items.map((i) => glyph(i.id))).size).toBe(30);
  load("mirror", "seed", "engine");
  const v = vault();
  expect(equip(v, "kage", 0, "engine")).toBe(false);
  expect(equip(v, "kage", 2, "mirror")).toBe(false);
  expect(equip(v, "kage", 0, "seed")).toBe(true);
  expect(equip(v, "kage", 1, "seed")).toBe(false);
  expect(equip(v, "kage", 1, "blood")).toBe(false);
  persist();
  expect(readProgress().vault).toEqual(v);
  expect(equip(v, "kage", 0, null)).toBe(true);
  expect(v.sets.vanguard).toEqual(["mirror", "seed", "engine"]);
});
it("migrates V4.4 maps and hero index and removes invalid or duplicate equipment", () => {
  localStorage.setItem(
    saveKey,
    JSON.stringify({
      version: 2,
      hero: 2,
      coins: 77,
      worlds: { fire: { open: true, best: 171 } },
      vault: {
        found: ["seed", "seed", "bad"],
        sets: { kage: ["seed", "seed", "seed"] },
      },
    }),
  );
  const a = readProgress();
  expect(a.selectedHero).toBe("kage");
  expect(a.coins).toBe(77);
  expect(a.worlds.fire.best).toBe(171);
  expect(a.vault.found).toEqual(["seed"]);
  expect(a.vault.sets.kage).toEqual(["seed", null, null]);
});
it("awards milestones once and compensates duplicates, with no permanent dev rewards", () => {
  reward("level");
  reward("level");
  reward("kills");
  reward("endless", 60);
  grant("seed");
  expect(progress.coins).toBe(25);
  expect(vault().drops).toBe(4);
  for (const w of worlds) {
    selectWorld(w);
    reward("final");
    expect(readProgress().vault.found).toContain(exclusive[w.id]);
  }
  const before = localStorage.getItem(saveKey);
  S.dev = {
    coins: 0,
    heroes: ["vanguard"],
    selectedHero: "vanguard",
    abilities: [],
    evolutions: [],
    god: false,
  };
  S.testRun = true;
  grant("seed");
  reward("boss");
  expect(S.dev.coins).toBe(25);
  expect(localStorage.getItem(saveKey)).toBe(before);
});
it("exhausts only eligible pools", () => {
  for (let j = 0; j < 40; j++) roll();
  expect(vault().found).toHaveLength(20);
  expect(vault().found).not.toContain("fire");
});
it("applies additive damage, missing HP, distance and elemental schools under a hard cap", () => {
  load("blood", "range", "elements");
  S.p.hp = 10;
  const e = dummy();
  e.x = 300;
  S.p.mods.dragon = S.p.mods.frost = S.p.mods.bolt = 1;
  expect(multiplier(e, false)).toBeCloseTo(1 + 0.324 + 0.18 + 0.34);
  load("glass", "blood", "elements");
  S.p.hp = 1;
  S.p.mods.dragon = S.p.mods.frost = S.p.mods.bolt = 1;
  expect(multiplier(e, false)).toBe(2);
});
it("applies curses and health scaling to area hits", () => {
  load("heavy", "titan");
  expect(S.p.max).toBe(135);
  expect(speed()).toBeCloseTo(217 * 0.81);
  expect(risk()).toBe(0.88);
  const e = dummy();
  area(S.p, 100, 10, "#fff");
  expect(e.hp).toBe(9982);
  load("glass", "pact");
  expect(S.p.max).toBe(65);
  S.p.hp = 10;
  restore(20);
  expect(S.p.hp).toBe(19);
  expect(fireRate()).toBeCloseTo(4.14 * 1.16);
  load("gravity", "book");
  expect(xpFactor()).toBeCloseTo(1.08 * 1.35 * 1.15);
  expect(pull()).toBeCloseTo(118 * 1.4);
  const x = dummy();
  move(x, 0, 60);
  expect(x.x).toBeCloseTo(66.2);
});
it("applies mark and frost to hits, echoing only once without further triggers", () => {
  load("mirror", "mark");
  expect(risk()).toBe(1.22);
  const e = dummy();
  for (let j = 0; j < 4; j++) hit(e, 100, "#fff", S.p, true);
  gearStep();
  expect(e.hp).toBe(9490);
  expect(S.p.gear.mirror).toBe(4);
  expect(S.p.gear.pending).toHaveLength(0);
  load("ice");
  e.mult = 0.8;
  hit(e, 100);
  expect(e.hp).toBe(9362);
});
it("limits critical hits, seekers and cooldown recovery", () => {
  load("clock", "eye", "time");
  S.ready.star = 3;
  S.ready.atom = 8;
  const e = dummy();
  vi.mocked(Math.random).mockReturnValue(0.01);
  for (let j = 0; j < 40; j++) hit(e, 2);
  S.tick = 1;
  gearStep();
  expect(S.shots.length).toBe(1);
  expect(S.ready.star).toBeCloseTo(2.82);
  expect(S.ready.atom).toBe(8);
  S.tick = 720;
  gearStep();
  expect(S.ready.star).toBeCloseTo(2.82 - 1 / 60);
});
it("charges discharges and Infinity only from eligible actions", () => {
  load("storm", "engine");
  const e = dummy();
  for (let i = 0; i < 14; i++) hit(e, 1);
  for (let i = 0; i < 6; i++) activation();
  gearStep();
  expect(S.p.gear.damage).toBe(229);
  expect(S.p.gear.storm).toBe(0);
  report();
  report();
  expect(vault().damage).toBe(229);
});
it("bounds gravitational anomalies and spreads burns", () => {
  load("fire", "void", "abyss");
  const other = dummy();
  S.p.gear.voidKills = 11;
  for (let j = 0; j < 3; j++) {
    const e = dummy();
    e.x = 100;
    e.burn = 5;
    e.elite = true;
    hit(e, 20000);
  }
  S.tick = 30;
  gearStep();
  expect(other.burn).toBe(2.4);
  expect(other.x).toBeGreaterThan(65);
  expect(S.p.gear.zones).toHaveLength(2);
});
it("revives once, counters and respects low HP mitigation", () => {
  load("guard", "shell", "phoenix");
  const e = dummy();
  S.p.hp = 30;
  hurt(10);
  expect(S.p.hp).toBe(22);
  expect(e.hp).toBe(9925);
  S.p.inv = 0;
  hurt(999);
  expect(S.p.hp).toBe(45);
  expect(S.p.inv).toBe(3);
  S.p.inv = 0;
  hurt(999);
  expect(S.p.hp).toBe(0);
});
it("counts kills, soul charge and coin milestones", () => {
  load("soul", "coin");
  for (S.kills = 1; S.kills <= 75; S.kills++) killBonus();
  expect(progress.coins).toBe(8);
  expect(S.p.gear.fury).toBe(300);
  load("seed", "wind");
  S.p.hp = 35;
  trigger("seed");
  expect(S.p.hp).toBe(40);
  S.p.moving = true;
  for (let i = 1; i <= 120; i++) {
    S.tick = i;
    gearStep();
  }
  expect(speed()).toBeCloseTo(217 * 1.16);
});
it.each([30, 60, 120, 240])(
  "keeps burst and evolution timers fixed at %i FPS",
  (fps) => {
    load("unstable", "cosmos");
    S.spawnIn = 100;
    S.p.mods.power = 10;
    S.p.asc.power = true;
    for (let i = 0; i < fps * 10; i++) simulate(1 / fps);
    expect(S.tick).toBe(600);
    expect(risk()).toBe(1.4);
    expect(S.p.gear.charge).toBe(10);
    for (let i = 0; i < fps * 20; i++) simulate(1 / fps);
    expect(S.p.gear.uses).toBe(4);
    expect(S.p.gear.charge).toBe(0);
    expect(risk()).toBe(1);
  },
);

it("changes rarity weights without changing ability ownership", () => {
  load("dice");
  expect([0, 1, 2, 3].map(rarityWeight)).toEqual([1, 1.2, 1.45, 1.7]);
  expect(progress.abilities).toEqual([]);
});
