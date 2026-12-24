import { it, expect, vi, beforeEach, afterEach } from "vitest";
import { S } from "../src/game/state";
import { resetWorld, state } from "../src/game/lifecycle";
import { held, schedule, saveKey } from "../src/game/config";
import { step } from "../src/game/simulation";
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
  expect([speed(), fireRate(), damage(), need()]).toEqual([217, 3.6, 18, 9]);
  S.p.mods.power = 10;
  S.p.mods.rate = 10;
  S.p.level = 100;
  expect(damage()).toBe(187);
  expect(fireRate()).toBeCloseTo(3.6 + 320 / 37);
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
  expect(owned("hole")).toBe(true);
  expect(owned("star")).toBe(false);
  award(600);
  expect(buy("star")).toBeFalsy();
  expect(buy("dragon")).toBe(true);
  expect(buy("dragon")).toBeFalsy();
  expect(readProgress().abilities).toEqual(["dragon"]);
  expect(progress.coins).toBe(0);
  S.dev = { coins: 1500, abilities: [], evolutions: [], god: true };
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
  expect(progress.coins).toBe(25);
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

it("keeps the V4 fixed-seed combat trace across graphics presets", () => {
  const initial = { ...fx };
  try {
    for (let q = 0; q < 4; q++) {
      let seed = 123;
      vi.mocked(Math.random).mockImplementation(
        () =>
          (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
      );
      resetWorld();
      S.testRun = true;
      S.dev = { coins: 0, abilities: [], evolutions: [], god: true };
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
      ]).toEqual([9, [66045, 189982], -999995, 43, 32, 2]);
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

function testPad() {
  let captured: number | null = null;
  const pad = Object.assign(new EventTarget(), {
    hidden: false,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    setPointerCapture: (id: number) => {
      captured = id;
    },
    hasPointerCapture: (id: number) => captured === id,
    releasePointerCapture: (id: number) => {
      if (captured === id) captured = null;
    },
  });
  const thumb = { style: { transform: "" } };
  bindTouchMovement(
    pad as unknown as HTMLElement,
    thumb as unknown as HTMLElement,
  );
  return {
    pad,
    get captured() {
      return captured;
    },
    send(
      type: string,
      clientX = 50,
      clientY = 50,
      pointerId = 1,
      pointerType = "touch",
    ) {
      pad.dispatchEvent(
        Object.assign(new Event(type), {
          clientX,
          clientY,
          pointerId,
          pointerType,
        }),
      );
    },
  };
}

it("moves at proportional touch speed and stops on release", () => {
  const pad = testPad();
  pad.send("pointerdown");
  pad.send("pointermove", 68.24);
  expect(touchMove.x).toBeCloseTo(0.5);
  for (let j = 0; j < 60; j++) step();
  expect(S.p.x).toBeCloseTo(217 / 2);
  expect(S.p.y).toBe(0);
  pad.send("pointerup");
  step();
  expect(S.p.x).toBeCloseTo(217 / 2);
  expect(pad.captured).toBeNull();
  held.add("ArrowLeft");
  step();
  expect(S.p.x).toBeCloseTo(217 / 2 - 217 / 60);
});

it.each(["pointercancel", "lostpointercapture", "pause", "upgrade", "resize"])(
  "clears touch movement on %s and accepts a fresh gesture",
  (action) => {
    const pad = testPad();
    pad.send("pointerdown", 95, 95);
    expect(Math.hypot(touchMove.x, touchMove.y)).toBeCloseTo(1);
    pad.send("pointermove", 0, 0, 2);
    expect(touchMove.x).toBeGreaterThan(0);
    if (action === "pause" || action === "upgrade") state(action);
    else if (action === "resize") resetTouchMovement();
    else pad.send(action);
    expect(touchMove).toEqual({ x: 0, y: 0 });
    expect(pad.captured).toBeNull();
    pad.send("pointermove", 0, 0);
    expect(touchMove.x).toBe(0);
    pad.send("pointerdown", 5, 50, 3);
    expect(touchMove.x).toBe(-1);
  },
);
