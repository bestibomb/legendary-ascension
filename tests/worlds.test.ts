import { normalize } from "../src/equipment/loadouts";
import { it, expect, vi, beforeEach } from "vitest";
import { worlds, selectWorld, loadout } from "../src/worlds/registry";
import { recordBoss, records } from "../src/worlds/progression";
import {
  trigger,
  climate,
  climateStep,
  hazard,
  storm,
} from "../src/worlds/environment";
import { act, native } from "../src/worlds/units";
import { arrival, hazards, chief, defeatedBoss } from "../src/bosses/campaign";
import { S } from "../src/game/state";
import { resetWorld } from "../src/game/lifecycle";
import { award, progress, readProgress, flushRun } from "../src/save/profile";
import { hit } from "../src/systems/combat";
import { step } from "../src/game/simulation";
import { entries } from "../src/ui/library";
import { assignAbility } from "../src/shop/preview";
import { schedule, saveKey } from "../src/game/config";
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
        lastElementChild: { firstElementChild: { style: {} } },
      })),
      animate() {},
      style: {},
    }),
    querySelectorAll: () => [],
  });
});
vi.mock("../src/render/sprites", () => ({ colors: Array(7).fill("#fff") }));
beforeEach(() => {
  S.demo = null;
  S.mode = "play";
  S.low = true;
  S.dev = null;
  S.testRun = false;
  loadout.seed = 10;
  loadout.hero = 0;
  Object.assign(progress, {
    worlds: records({}),
    coins: 0,
    bosses: 0,
    wins: 0,
  });
});
it("migrates only facts recorded in a v1 save", () => {
  localStorage.setItem(
    saveKey,
    JSON.stringify({
      version: 1,
      wins: 1,
      bosses: 9,
      best: 1311,
      coins: 157,
      abilities: ["dragon"],
    }),
  );
  const p = readProgress();
  expect(p.worlds.arena).toMatchObject({ best: 1311, clears: 1, bosses: 9 });
  expect(p.worlds.fire.open).toBe(false);
  expect([p.coins, p.abilities]).toEqual([157, ["dragon"]]);
});
it("requires both routes and original victory for Sanctuary", () => {
  const s = records({});
  for (const [i, id, opens] of [
    [0, 0, "fire"],
    [1, 7, "ice"],
    [1, 7, "cyber"],
    [2, 7, "toxic"],
    [3, 7, "void"],
  ] as const) {
    recordBoss(s, worlds[i], id);
    expect(s[opens].open).toBe(true);
  }
  for (const i of [4, 5]) recordBoss(s, worlds[i], 7);
  expect(s.sky.open).toBe(false);
  recordBoss(s, worlds[0], 7);
  expect(s.sky.open).toBe(true);
});
for (const w of worlds.slice(1)) {
  it(w.id + " · exact campaign gate, every phase, one-time payout", () => {
    selectWorld(w);
    resetWorld();
    S.spawnIn = 999;
    expect(w.timeline.slice(0, 7)).toEqual(schedule.slice(0, 7));
    S.tick = 71999;
    step();
    const b = S.boss!;
    expect(b.name).toBe(w.boss);
    expect(S.won).toBe(false);
    for (let stage = 1; stage <= w.phases.length; stage++) {
      expect(b.stage).toBe(stage);
      for (const attack of w.patterns[stage - 1]) {
        b.wait = 0;
        chief(b, 0, 290);
        expect(b.wait, attack).toBeGreaterThan(0);
      }
      hit(b, 1e9);
      if (b.hp > 0) chief(b, 0, 290);
    }
    expect(S.won).toBe(true);
    defeatedBoss(b);
    expect(progress.coins).toBe(Math.floor(765 * w.mult) + w.first);
    flushRun();
    expect(readProgress().worlds[w.id]).toMatchObject({
      claimed: true,
      best: 1200,
      clears: 1,
    });
    resetWorld();
    arrival(7);
    defeatedBoss(S.boss!);
    expect(S.earned).toBe(Math.floor(750 * w.mult));
  });
  it(
    w.id + " · event lifecycle, hazards, enemy attacks and test isolation",
    () => {
      selectWorld(w);
      resetWorld();
      S.testRun = true;
      S.dev = {
        heroes: ["vanguard"],
        selectedHero: "vanguard",
        coins: 0,
        abilities: [],
        evolutions: [],
        god: true,
      };
      trigger();
      expect(storm()).toBe(true);
      for (let i = 0; i < 2; i++) hazard(i);
      expect(S.fields.length).toBe(2);
      for (let i = 0; i < 3; i++) {
        const e = native(i, 95, 0)!;
        for (let j = 0; j < 320; j++) act(e, 0, 95);
        expect(Number.isFinite(e.x)).toBe(true);
      }
      for (let j = 0; j < 1000; j++) hazards();
      expect(S.fields.every((f) => f.life <= 0)).toBe(true);
      S.time = climate.until;
      climateStep();
      const paid = S.earned;
      climateStep();
      expect(S.earned).toBe(paid);
      expect(paid).toBeGreaterThan(0);
      award(750, false, true, true, 7);
      expect(progress.coins).toBe(0);
      expect(progress.worlds[w.id].clears).toBe(0);
    },
  );
  it(w.id + " · all hero loadouts under evolved late-game effects", () => {
    selectWorld(w);
    S.testRun = true;
    S.dev = {
      heroes: ["vanguard"],
      selectedHero: "vanguard",
      coins: 0,
      abilities: [],
      evolutions: [],
      god: true,
    };
    for (let i = 0; i < 3; i++) {
      loadout.hero = i;
      resetWorld((["vanguard", "aegis", "kage"] as const)[i]);
      S.p.xp = -1e6;
      Object.keys(entries).forEach((k) => assignAbility(k, 10, true));
      S.tick = 71999;
      step();
      for (let j = 0; j < 3; j++) native(j);
      hazard(0);
      hazard(1);
      for (let j = 0; j < 180; j++) step();
      expect(S.enemies.every((e) => Number.isFinite(e.hp + e.x + e.y))).toBe(
        true,
      );
      expect(S.enemies.length).toBeLessThanOrEqual(260);
      expect(S.p.hp).toBeGreaterThan(0);
    }
  });
}
import { choose, advance } from "../src/systems/progression";
import { randomSeed } from "../src/worlds/registry";
it.runIf(!!import.meta.env.VITE_LONG_RUN).each(worlds)(
  "plays $name through Endless",
  (w) => {
    const original = Math.random;
    Math.random = randomSeed(2026);
    try {
      selectWorld(w);
      loadout.hero = worlds.indexOf(w) % 3;
      S.testRun = true;
      S.dev = {
        heroes: ["vanguard"],
        selectedHero: "vanguard",
        coins: 0,
        abilities: [],
        evolutions: [],
        god: true,
      };
      const hero = (["vanguard", "aegis", "kage"] as const)[loadout.hero];
      const gear = normalize({
        found: ["storm", "mirror", "cosmos", "engine", "abyss"],
      });
      gear.sets[hero] = [
        "storm",
        "mirror",
        (["cosmos", "engine", "abyss"] as const)[loadout.hero],
      ];
      S.dev.vault = gear;
      resetWorld(hero);
      Object.keys(entries).forEach((k) => assignAbility(k, 10, true));
      let events = 0;
      while (S.tick < 81000 && S.mode !== "victory" && S.p.hp > 0) {
        if (S.mode === "play") {
          const was = storm();
          step();
          if (!was && storm()) events++;
        } else if (S.mode === "reward" || S.mode === "upgrade") choose(0);
        else break;
      }
      console.log("Full run", S.time, S.defeated, S.kills, events, S.mode, S.earned);
      expect(S.p.gear.damage).toBeGreaterThan(0);
      expect(S.mode).toBe("victory");
      expect(S.defeated).toBe(8);
      if (w.event) expect(events).toBeGreaterThan(0);
      else expect(events).toBe(0);
      S.forever = true;
      advance();
      step();
      expect(S.mode).toBe("play");
      expect(S.p.mods.blade).toBe(10);
    } finally {
      Math.random = original;
    }
  },
  240000,
);
it("keeps coins fractional until a whole coin is payable", () => {
  selectWorld(worlds[1]);
  resetWorld();
  for (let i = 0; i < 20; i++) award(1);
  expect(S.earned).toBe(23);
  expect(progress.coins).toBe(23);
});
it("telegraphs lava and uses its exact radius", () => {
  selectWorld(worlds[1]);
  resetWorld();
  hazard(1);
  const f = S.fields[0];
  for (let i = 0; i < 60; i++) hazards();
  expect(S.p.hp).toBe(100);
  S.p.x = f.r + 1;
  for (let i = 0; i < 18; i++) hazards();
  expect(S.p.hp).toBe(100);
  S.p.x = f.r - 1;
  hazards();
  expect(S.p.hp).toBe(93);
});
it("bounds stacked poison and clears status after leaving", () => {
  selectWorld(worlds[4]);
  resetWorld();
  for (let i = 0; i < 10; i++) hazard(0);
  expect(S.fields).toHaveLength(4);
  for (let i = 1; i <= 86; i++) {
    S.tick = i;
    S.time = i / 60;
    climateStep();
    hazards();
  }
  expect(S.p.hp).toBe(94);
  S.time = 4;
  climateStep();
  expect(S.p.hp).toBe(94);
  resetWorld();
  expect(climate.poison).toBe(0);
});
it("defers events through boss fights and resets world effects", () => {
  selectWorld(worlds[6]);
  resetWorld();
  arrival(0);
  S.time = climate.next;
  trigger();
  climateStep();
  expect(storm()).toBe(false);
  hazard(0);
  expect(S.fields.length).toBeGreaterThan(0);
  selectWorld(worlds[0]);
  resetWorld();
  trigger();
  hazard(0);
  expect(S.fields).toHaveLength(0);
  expect(storm()).toBe(false);
});

import { held } from "../src/game/config";
it.runIf(!!import.meta.env.VITE_ECONOMY)(
  "samples fresh Arena runs",
  () => {
    const original = Math.random;
    try {
      for (let i = 0; i < 12; i++) {
        Math.random = randomSeed(100 + i);
        selectWorld(worlds[0]);
        S.mode = "play";
        Object.assign(progress, {
          coins: 0,
          kills: 0,
          abilities: [],
          evolutions: [],
          vault: normalize(),
        });
        resetWorld("vanguard");
        while (S.tick < 72000 && S.p.hp > 0) {
          if (S.mode === "play") {
            held.clear();
            if (i >= 6)
              held.add(
                ["KeyW", "KeyD", "KeyS", "KeyA"][Math.floor(S.tick / 120) % 4],
              );
            step();
          } else if (["upgrade", "reward"].includes(S.mode)) choose(0);
          else break;
        }
        console.log(
          "Economy",
          i,
          Math.floor(S.time),
          S.kills,
          S.defeated,
          progress.coins,
        );
      }
    } finally {
      held.clear();
      Math.random = original;
    }
  },
  120000,
);
