import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { S } from "../src/game/state";
import { resetWorld, state } from "../src/game/lifecycle";
import { held, prices, schedule, saveKey } from "../src/game/config";
import { step, simulate } from "../src/game/simulation";
import { award, owned, progress, readProgress } from "../src/save/profile";
import { buy } from "../src/shop/store";
import {
  eligible,
  evolved,
  legends,
  forms,
  upgrades,
  instant,
} from "../src/abilities/catalog";
import {
  need,
  damage,
  dragonScale,
  speed,
  fireRate,
} from "../src/abilities/balance";
import { rollCards, empower } from "../src/systems/progression";
import { hit } from "../src/systems/combat";
import { spawn } from "../src/enemies/roster";
import { arrival, chief } from "../src/bosses/campaign";
import { assignAbility } from "../src/shop/preview";
import { hurt } from "../src/systems/health";
import {
  bindTouchMovement,
  resetTouchMovement,
  touchMove,
} from "../src/ui/touch";
vi.hoisted(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => storage.get(k),
    setItem: (k: string, v: string) => storage.set(k, v),
  });
  vi.stubGlobal("document", {
    getElementById: () => ({ animate() {}, style: {} }),
    querySelectorAll: () => [],
  });
});
vi.mock("../src/render/sprites", () => ({ colors: Array(7).fill("#fff") }));
beforeEach(() => {
  let seed = 412;
  vi.spyOn(Math, "random").mockImplementation(
    () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
  );
  S.dev = null;
  S.testRun = false;
  S.low = true;
  S.mode = "play";
  Object.assign(progress, {
    heroes: ["vanguard"],
    selectedHero: "vanguard",
    coins: 0,
    abilities: [],
    evolutions: [],
    kills: 0,
    wins: 0,
    bosses: 0,
  });
  held.clear();
  resetWorld();
  S.spawnIn = 999;
});
afterEach(() => {
  resetTouchMovement();
  vi.restoreAllMocks();
});
it("keeps normalized movement, attack stats and XP thresholds", () => {
  held.add("KeyW");
  held.add("ArrowRight");
  for (let j = 0; j < 60; j++) step();
  expect(Math.hypot(S.p.x, S.p.y)).toBeCloseTo(217);
  expect([speed(), fireRate(), damage(), need()]).toEqual([
    217,
    3.6 * 1.15,
    18,
    9,
  ]);
  S.p.mods.power = 10;
  S.p.mods.rate = 10;
  S.p.level = 100;
  expect(damage()).toBe(187);
  expect(fireRate()).toBeCloseTo(8.28);
  expect(need()).toBe(1197);
});
it("supports every standard and native evolution", () => {
  expect(Object.keys(upgrades).filter((k) => !instant(k))).toHaveLength(19);
  expect([1, 3, 5, 7, 10].map(dragonScale)).toEqual([1, 1.25, 1.6, 2, 2.5]);
  for (const k in forms) {
    for (let n = 1; n <= 10; n++) {
      empower(k);
      expect(S.p.mods[k]).toBe(n);
    }
    expect(eligible(k)).toBe(["power", "magnet"].includes(k));
    progress.evolutions.push(k);
    expect(eligible(k)).toBe(true);
    empower(k);
    expect(evolved(k)).toBe(true);
    expect(eligible(k)).toBe(false);
  }
  for (const k in legends) {
    for (let j = 0; j < 10; j++) empower(k);
    expect(evolved(k)).toBe(true);
  }
  expect(rollCards().every(instant)).toBe(true);
});
it("scales healing and consumes emergency recovery once", () => {
  assignAbility("vitality", 10, false);
  S.p.hp = 100;
  assignAbility("regen", 10, false);
  for (let j = 0; j < 60; j++) step();
  expect(S.p.hp).toBeCloseTo(103.3);
  assignAbility("regen", 10, true);
  hurt(500);
  expect(S.p.hp).toBe(90);
  S.p.inv = 0;
  hurt(500);
  expect(S.p.hp).toBe(0);
});
it("checks purchase price and ownership, reload and test wallet", () => {
  expect(saveKey).toBe("legendary_ascension_phaser_v1");
  expect(owned("hole")).toBe(false);
  expect(owned("star")).toBe(false);
  award(prices.dragon);
  expect(buy("star")).toBeFalsy();
  expect(buy("dragon")).toBe(true);
  expect(buy("dragon")).toBeFalsy();
  expect(readProgress().abilities).toEqual(["dragon"]);
  expect(progress.coins).toBe(0);
  S.dev = {
    heroes: ["vanguard"],
    selectedHero: "vanguard",
    coins: prices.star,
    abilities: [],
    evolutions: [],
    god: true,
  };
  expect(buy("star")).toBe(true);
  award(100, true, true, true);
  expect(readProgress().coins).toBe(0);
  expect(progress.wins).toBe(0);
  expect(progress.abilities).toEqual(["dragon"]);
});
it("awards each minute and hundred kills", () => {
  for (let j = 0; j < 100; j++) hit(spawn(0, 200, 0), 500);
  S.tick = 3599;
  step();
  expect(progress.coins).toBe(125);
  expect(progress.kills).toBe(100);
});
it.each([150, 240, 360])("introduces the next enemy at %i s", (seconds) => {
  S.tick = seconds * 60 - 1;
  step();
  expect(S.enemies[0].type).toBe([150, 240, 360].indexOf(seconds) + 4);
});
it.each([45, 120, 210, 300, 420, 600, 780, 1200])(
  "schedules and gates boss at %i s",
  (seconds) => {
    S.tick = seconds * 60 - 2;
    step();
    expect(S.boss).toBeNull();
    step();
    const b = S.boss!,
      id = schedule.findIndex(([s]) => s === seconds);
    expect(b.id).toBe(id);
    arrival(id);
    expect(S.bosses.length).toBe(1);
    for (let i = 1; i <= [1, 1, 1, 1, 1, 3, 3, 4][id]; i++) {
      expect(b.stage).toBe(i);
      hit(b, 1e8);
      if (b.hp > 0) chief(b, 0, 240);
    }
    expect(S.boss).toBeNull();
    expect(S.won).toBe(id === 7);
    expect(S.rewards).toBe(id === 6 ? 2 : 1);
    expect(progress.coins).toBe(
      (id === 7 ? 750 : id === 6 ? 250 : 100) + (seconds % 60 === 0 ? 15 : 0),
    );
  },
);

it("keeps spawn-order collision candidates across grid boundaries", async () => {
  const { indexTargets, shotNeighbors } =
    await import("../src/systems/targets");
  const a = spawn(0, 95, 0),
    b = spawn(0, 97, 0);
  indexTargets();
  expect(shotNeighbors({ x: 96, y: -1 })).toEqual([a, b]);
});

import { fx, envelope, density } from "../src/render/quality";
import { entries } from "../src/ui/library";

it("keeps the rebalanced fixed-seed combat trace across graphics presets", () => {
  const initial = { ...fx };
  try {
    for (let q = 0; q < 4; q++) {
      let seed = 123;
      vi.mocked(Math.random).mockImplementation(
        () =>
          (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
      );
      resetWorld("vanguard", false);
      S.testRun = true;
      S.dev = {
        heroes: ["vanguard"],
        selectedHero: "vanguard",
        coins: 0,
        abilities: [],
        evolutions: [],
        god: true,
      };
      S.low = q === 0;
      fx.quality = q;
      fx.particles = q !== 0;
      fx.shaders = q > 0;
      fx.trails = q > 1;
      Object.keys(entries).forEach((k) => assignAbility(k, 10, true));
      S.p.xp = -1e6;
      arrival(6);
      arrival(7);
      S.charge = 100;
      for (let i = 0; i < 360; i++) step();
      expect([
        S.kills,
        S.bosses.map((b) => b.hp),
        S.p.xp,
        S.shots.length,
        S.fields.length,
        S.enemies.length,
      ]).toEqual([9, [67338, 192334], -999995, 18, 32, 2]);
      expect(S.fx.length).toBeLessThanOrEqual(360);
    }
  } finally {
    Object.assign(fx, initial);
  }
});
it("fades in and out on simulation time and respects disabled particles", () => {
  expect(envelope(0, 1)).toBe(0);
  expect(envelope(1, 1)).toBe(1);
  expect(envelope(1, 0)).toBe(0);
  const prev = fx.particles;
  try {
    fx.particles = false;
    expect(density(50)).toBe(0);
  } finally {
    fx.particles = prev;
  }
});

import { Pacer, estimate } from "../src/game/timing";
import { paint } from "../src/render/interpolate";
import { swept, along, indexTargets } from "../src/systems/targets";
import { dt } from "../src/game/config";
it("preserves combat, healing, movement and scheduled boss across render caps", () => {
  const results = [30, 60, 120, 240, 0].map((limit) => {
    resetWorld();
    vi.mocked(Math.random).mockReturnValue(0.65);
    S.tick = 43 * 60;
    S.acc = 0;
    S.spawnIn = 999;
    S.p.hp = 50;
    S.p.mods.regen = 10;
    S.p.mods.laser = 5;
    held.add("KeyD");
    const e = spawn(0, 320, 0);
    e.hp = e.max = 1e6;
    e.speed = 0;
    S.p.inv = 5;
    const pacer = new Pacer();
    let draws = 0;
    for (let i = 0; i <= 720; i++) {
      const elapsed = pacer.accept((i * 1000) / 360, limit);
      if (elapsed === undefined) continue;
      draws++;
      simulate(elapsed / 1000);
      paint(S.acc, () => {});
    }
    expect(draws).toBe(1 + 2 * (limit || 360));
    expect(S.time).toBe(45);
    expect(S.boss?.id).toBe(0);
    expect(S.p.x).toBeCloseTo(434);
    expect(S.p.hp).toBeCloseTo(53.3);
    expect(e.hp).toBeLessThan(1e6);
    return [
      S.p.x,
      S.p.hp,
      S.p.fire,
      S.ready.laser,
      e.hp,
      S.tick,
      S.shots.map((s) => s.x),
      S.boss?.wait,
    ];
  });
  for (const r of results) expect(r).toEqual(results[0]);
});
it("restores simulation poses after fractional draws, including failed draws", () => {
  held.add("KeyW");
  S.p.mods.laser = 2;
  S.p.mods.blade = 2;
  step();
  const laser = S.fields.find((f) => f.kind === "laser")!;
  const before = [S.p.y, S.cam.y, laser.a, S.spin, S.time];
  step();
  const after = [S.p.y, S.cam.y, laser.a, S.spin, S.time];
  for (const fraction of [0.25, 0.5, 0.75]) {
    paint(dt * fraction, () =>
      [S.p.y, S.cam.y, laser.a, S.spin, S.time].forEach((value, i) =>
        expect(value).toBeCloseTo(
          before[i] + fraction * (after[i] - before[i]),
        ),
      ),
    );
  }
  expect(() =>
    paint(dt / 2, () => {
      throw Error("test");
    }),
  ).toThrow("test");
  expect([S.p.y, S.cam.y, laser.a, S.spin, S.time]).toEqual(after);
});
it("bounds stalls and detects crossings through multiple spatial bins", () => {
  S.acc = 0;
  simulate(5);
  expect(S.tick).toBe(6);
  const e = spawn(0, 150, 0),
    p = { x: 390, y: 0 };
  indexTargets();
  expect([...along(p, 360, 0)]).toContain(e);
  expect(swept(p, 360, 0, e, e.r + 5)).toBe(true);
  expect(swept(p, 360, 0, { x: 150, y: 50 }, 15)).toBe(false);
});
it("estimates common refresh rates despite occasional missed callbacks", () => {
  for (const hz of [60, 90, 120, 144, 165, 180, 240, 360]) {
    expect(
      estimate(
        Array.from({ length: 60 }, (_, i) => (i % 7 ? 1000 : 2000) / hz),
      ),
    ).toBe(hz);
  }
});

import {
  selectHero,
  selectedHero,
  persist,
  flushRun,
} from "../src/save/profile";
import { roster, critical, resistance } from "../src/heroes/registry";
import { reach, touchesArc } from "../src/heroes/weapons";
import { xpFactor, pull, novaRadius } from "../src/abilities/balance";
import { bladePos } from "../src/abilities/weapons";
it("migrates v1 saves and validates ownership at purchase, reload and run start", () => {
  const old = {
    version: 1,
    coins: 3200,
    abilities: ["star"],
    evolutions: ["speed"],
    kills: 11,
    bosses: 4,
    wins: 1,
    best: 302,
  };
  localStorage.setItem(saveKey, JSON.stringify(old));
  expect(readProgress()).toMatchObject({
    ...old,
    version: 3,
    heroes: ["vanguard"],
    selectedHero: "vanguard",
  });
  localStorage.setItem(
    saveKey,
    JSON.stringify({
      ...old,
      heroes: ["kage", "kage", "fake"],
      selectedHero: "aegis",
    }),
  );
  expect(readProgress()).toMatchObject({
    heroes: ["vanguard", "kage"],
    selectedHero: "vanguard",
  });
  Object.assign(progress, old);
  S.mode = "home";
  expect(selectHero("kage")).toBe(false);
  progress.selectedHero = "aegis";
  resetWorld();
  expect(S.p.hero).toBe("vanguard");
  for (const id of ["aegis", "kage"] as const) {
    expect(buy(id)).toBe(true);
    expect(buy(id)).toBeFalsy();
    expect(selectHero(id)).toBe(true);
    expect(readProgress().selectedHero).toBe(id);
    resetWorld();
    expect(S.p.hero).toBe(id);
  }
  expect(progress.coins).toBe(200);
  expect(readProgress()).toMatchObject({
    ...old,
    version: 3,
    coins: 200,
    heroes: roster,
  });
  S.mode = "play";
  S.time = 313;
  flushRun();
  expect(readProgress().heroBest.kage).toBe(313);
});
it("isolates hero previews and developer unlocks from ownership and rewards", () => {
  persist();
  const before = localStorage.getItem(saveKey);
  S.demo = { k: "hero", n: 1, acc: 0, hero: "kage" };
  resetWorld("kage");
  award(500, true);
  expect(buy("kage")).toBeFalsy();
  S.demo = null;
  S.dev = {
    heroes: ["vanguard"],
    selectedHero: "vanguard",
    abilities: [],
    evolutions: [],
    coins: 1500,
    god: true,
  };
  S.mode = "home";
  expect(buy("kage")).toBe(true);
  selectHero("kage");
  S.testRun = true;
  resetWorld();
  expect(S.p.hero).toBe("kage");
  S.mode = "play";
  award(800, true);
  flushRun();
  S.dev = null;
  S.testRun = false;
  expect(selectedHero()).toBe("vanguard");
  expect(localStorage.getItem(saveKey)).toBe(before);
});
it("sweeps only the active sword sector and never hits a target twice", () => {
  resetWorld("aegis");
  vi.mocked(Math.random).mockReturnValue(0.9);
  const dummy = (d: number, a: number) =>
    Object.assign(spawn(1, d, a), { speed: 0, hp: 500, max: 500 });
  const far = dummy(211, 0);
  step();
  expect(S.p.swing).toBeUndefined();
  const center = dummy(95, 0),
    left = dummy(140, -1.1),
    right = dummy(140, 1.1),
    behind = dummy(130, Math.PI);
  for (let i = 0; i < 32; i++) step();
  expect(S.shots.length).toBe(0);
  expect([center, left, right, behind, far].map((e) => e.hp)).toEqual([
    449, 449, 449, 500, 500,
  ]);
  expect(touchesArc(S.p, behind, 3, 3.3, reach())).toBe(true);
});
it("stacks health, resistance, regen and scalable geometry once", () => {
  resetWorld("aegis");
  expect(S.p.max).toBe(140);
  expect(speed()).toBeCloseTo(195.3);
  hurt(20);
  expect(S.p.hp).toBe(123);
  assignAbility("vitality", 10, true);
  expect(S.p.max).toBe(364);
  expect(resistance()).toBeCloseTo(0.303);
  S.p.hp = 100;
  S.p.mods.regen = 10;
  S.tick = 59;
  step();
  expect(S.p.hp).toBeCloseTo(106.006);
  S.p.mods.blade = 10;
  S.p.mods.nova = 10;
  expect(novaRadius()).toBeCloseTo(379.2);
  expect(bladePos(0).r).toBe(144);
  expect(pull()).toBe(118);
  assignAbility("laser", 1, false);
  step();
  expect(S.fields.find((f) => f.kind === "laser")?.r).toBeCloseTo(266.4);
  resetWorld("aegis", false);
  expect(S.p.max).toBe(100);
  expect(reach()).toBe(136);
  resetWorld("aegis");
  expect(S.p.max).toBe(140);
});
it("uses percentage points for all Kage crits and multiplies Vanguard projectile velocity and XP", () => {
  resetWorld("kage");
  expect(speed()).toBeCloseTo(271.25);
  expect(S.p.max).toBe(75);
  expect(critical(false)).toBeCloseTo(0.29);
  expect(critical(true, 10)).toBeCloseTo(0.49);
  expect(critical(true, 70)).toBe(1);
  vi.mocked(Math.random).mockReturnValue(0.28);
  const enemy = spawn(1, 210, 0);
  hit(enemy, 20);
  expect(enemy.hp).toBe(68);
  step();
  expect(S.shots[0].kunai).toBe(true);
  expect(fireRate()).toBeCloseTo(5.375);
  resetWorld("vanguard");
  spawn(1, 210, 0);
  S.gems.push({ x: 0, y: 0, value: 1, v: 0, active: true });
  step();
  expect(S.p.xp).toBe(1.15);
  expect(Math.hypot(S.shots[0].vx, S.shots[0].vy)).toBeCloseTo(759);
  S.p.mods.magnet = 10;
  S.p.asc.magnet = true;
  expect(xpFactor()).toBeCloseTo(2.875);
  S.gems.push({ x: 0, y: 0, value: 1, v: 0, active: true });
  step();
  expect(S.p.xp).toBe(4.025);
});
it.each(roster)(
  "%s keeps the signature outside the card pool and combat stable across frame caps",
  (id) => {
    const traces = [30, 60, 120, 240, 360].map((cap) => {
      resetWorld(id);
      S.acc = 0;
      S.spawnIn = 999;
      S.p.xp = -500;
      vi.mocked(Math.random).mockReturnValue(0.75);
      const e = spawn(1, 120, 0);
      e.speed = 0;
      e.hp = e.max = 1e6;
      for (let i = 0; i < cap * 3; i++) {
        simulate(1 / cap);
        paint(S.acc, () => {});
      }
      expect(S.tick).toBe(180);
      expect(S.p.dealt).toBeGreaterThan(0);
      expect(Object.keys(S.p.mods)).toEqual(Object.keys(upgrades));
      return [S.p.dealt, S.p.fire, S.shots.length];
    });
    traces.forEach((row) => expect(row).toEqual(traces[0]));
  },
);
it.each(roster)(
  "%s compares weapon damage, early waves and max evolutions",
  (id) => {
    S.testRun = true;
    function init() {
      let seed = 412;
      vi.mocked(Math.random).mockImplementation(
        () =>
          (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
      );
      resetWorld(id);
      S.spawnIn = 999;
      S.p.xp = -1e6;
      S.p.inv = 60;
    }
    init();
    const target = spawn(1, 120, 0);
    target.speed = 0;
    target.hp = target.max = 1e6;
    for (let i = 0; i < 1200; i++) step();
    const dps = S.p.dealt / 20;
    init();
    for (let j = 0; j < 20; j++) spawn(0, 250 + j * 6, (Math.PI * j) / 10);
    S.p.inv = 0;
    for (let i = 0; i < 300; i++) step();
    const wave = [S.kills, S.p.hp];
    init();
    arrival(0);
    const boss = S.boss!;
    boss.fixed = { x: 120, y: 0 };
    boss.x = 120;
    boss.y = 0;
    for (let i = 0; i < 600; i++) step();
    const bossDamage = S.p.dealt;
    init();
    Object.keys(entries).forEach((k) => assignAbility(k, 10, true));
    expect(Object.keys(entries).every(evolved)).toBe(true);
    arrival(7);
    S.charge = 100;
    for (let i = 0; i < 300; i++) step();
    expect(S.p.dealt).toBeGreaterThan(0);
    console.log(id, { dps, wave, bossDamage, lateDamage: S.p.dealt });
    expect(dps).toBeGreaterThan(60);
    expect(bossDamage).toBeGreaterThan(500);
    expect(wave[0]).toBeGreaterThan(5);
  },
);

it.each([
  ["aegis", 1.55, 2.48, 2.976],
  ["vanguard", 4.14, 8.28, 11.178],
  ["kage", 5.375, 9.675, 13.06125],
] as const)(
  "scales Fire Rate+ and Overdrive for %s",
  (id, base, max, burst) => {
    resetWorld(id);
    for (let n = 0; n <= 10; n++)
      expect(fireRate(n)).toBeCloseTo(base + ((max - base) * n) / 10);
    S.p.mods.rate = 10;
    S.p.asc.rate = true;
    Object.assign(spawn(1, 100, 0), { speed: 0, hp: 10000, max: 10000 });
    step();
    expect(S.p.interval).toBeCloseTo(1 / burst);
    for (let i = 0; i < 120; i++) step();
    expect(S.p.interval).toBeCloseTo(1 / max);
  },
);

it.each(Object.keys(prices))(
  "charges the exact configured price once for %s",
  (k) => {
    const cost = prices[k];
    progress.coins = cost - 1;
    expect(buy(k)).toBeFalsy();
    expect(progress.coins).toBe(cost - 1);
    progress.coins = cost * 2;
    expect(buy(k)).toBe(true);
    expect(buy(k)).toBeFalsy();
    expect(progress.coins).toBe(cost);
    expect(readProgress()[legends[k] ? "abilities" : "evolutions"]).toContain(
      k,
    );
  },
);
it("gates both premium powers in upgrade and boss pools and preserves recorded purchases", () => {
  expect(Object.keys(prices)).toHaveLength(17);
  expect(Math.max(...Object.values(prices))).toBe(7500);
  for (const k of ["hole", "thunder"]) expect(prices[k]).toBe(7500);
  for (const bonus of [false, true]) {
    S.bonusPick = bonus;
    for (let i = 0; i < 100; i++)
      expect(rollCards().some((k) => !!legends[k])).toBe(false);
  }
  for (const k of ["hole", "thunder"]) {
    progress.coins = 7500;
    expect(buy(k)).toBe(true);
    expect(rollCards()).toContain(k);
  }
  for (const version of [1, 2, 3]) {
    localStorage.setItem(saveKey, JSON.stringify({ ...progress, version }));
    const migrated = readProgress();
    expect(migrated.abilities).toEqual(["hole", "thunder"]);
    localStorage.setItem(saveKey, JSON.stringify(migrated));
    expect(readProgress()).toEqual(migrated);
  }
});

it("ends starter rewards after the thousandth lifetime kill", () => {
  progress.kills = 999;
  award(0, true);
  expect(readProgress().coins).toBe(50);
  for (let i = 0; i < 50; i++) award(0, true);
  expect(progress.coins).toBe(50);
});
