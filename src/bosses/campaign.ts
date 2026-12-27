import { run } from "../ascension/run";
import { reward } from "../equipment/rewards";
import { active as w } from "../worlds/registry";
import { encounter } from "../worlds/boss";
import { status } from "../worlds/environment";
import {
  gates,
  bound,
  schedule,
  platinum,
  phaseNames,
  dt,
} from "./../game/config";
import { S } from "./../game/state";
import { projectile, drop, move, ray } from "./../systems/combat";
import { tau, offset, dir, rand, dist2 } from "./../game/math";
import { spawn } from "./../enemies/roster";
import { burst, ring } from "./../render/effects";
import { announce, bars } from "./../ui/hud";
import { tone, tune } from "./../audio/synth";
import { award } from "./../save/profile";
import { need } from "./../abilities/balance";
import { $ } from "./../ui/dom";
import { field, factor } from "./../abilities/fields";
import { hurt } from "./../systems/health";
export function gate(e: Enemy) {
  if (e.id === 7 && w.event)
    return Math.floor(e.max * (1 - e.stage / w.phases.length));
  return Math.floor(e.max * (gates[e.id!]?.[e.stage - 1] || 0));
}
export function lateAttack(e: Enemy, a: number) {
  const final = e.id === 7,
    phase = e.stage;
  const cycles = final
    ? [
        ["aim", "radial", "wave"],
        ["holes", "rain", "clones"],
        ["slow", "warp", "lasers"],
        ["lasers", "holes", "rain", "clones", "cataclysm", "warp", "radial"],
      ]
    : [
        ["lasers", "volley", "wave"],
        ["ward", "gravity", "guard", "lasers"],
        ["double", "lasers", "volley", "double", "lasers"],
      ];
  let cycle = cycles[phase - 1],
    kind = cycle[e.pattern++ % cycle.length];
  e.wait = final ? (phase === 4 ? 1.7 : 2.55) : phase === 3 ? 1.62 : 2.55;
  const cast = (
    k: string,
    o: Point,
    r: number,
    delay: number,
    life: number,
    opt?: Partial<Field>,
  ) => danger(k, e, o, r, delay, life, opt);
  const wave = (delay: number, angle: number) =>
    cast("wave", e, 560, delay, 2.7, { gap: 0.84, a: angle });
  if (kind === "wave" || kind === "double") {
    wave(0.82, a + 0.96);
    if (kind === "double") {
      wave(1.53, a + 0.25);
      e.weakStart = S.time + 2.1;
      e.weakEnd = S.time + 3.45;
    }
  }
  if (kind === "aim" || kind === "lasers") {
    let fixed = kind === "aim";
    cast("beam", e, 610, 1.05, fixed ? 0.45 : 2.1, {
      a: fixed ? a : a - 0.78,
      count: fixed ? 1 : phase === 1 ? 3 : 4,
      turn: fixed ? 0 : e.pattern % 2 ? 0.63 : -0.63,
    });
    if (fixed)
      for (let sign of [-1, 1])
        cast("beam", e, 610, 1.05, 0.45, {
          a: a + sign * 0.38,
          count: 1,
          turn: 0,
        });
  }
  if (kind === "volley" || kind === "radial") {
    let radial = kind === "radial",
      count = radial ? 24 : 7;
    for (let j = 0; j < count; j++)
      projectile(
        e,
        a + (radial ? ((j + 0.5) * tau) / count : (j - 3) * 0.2),
        radial ? 195 : 245,
        radial ? 7 : 10,
      );
  }
  if (kind === "ward") e.ward = S.time + 3.8;
  if (kind === "guard")
    for (let j = 0; j < 6 && S.enemies.length < 260; j++)
      spawn(j % 2 ? 5 : 6, 320, (j * tau) / 6);
  if (kind === "holes" || kind === "gravity") {
    for (let j = 0; j < (final ? 3 : 1); j++) {
      let o = final ? offset(S.p, (j * tau) / 3 + S.time, 164) : S.p;
      cast("trap", o, final ? 139 : 184, 0.85, 2.35);
      cast("blastZone", o, final ? 78 : 115, 3.2, 0.19);
    }
  }
  if (kind === "rain")
    for (let j = 0; j < 7; j++)
      cast(
        "rain",
        j ? offset(S.p, (j * tau) / 6 + S.time, 204) : S.p,
        67,
        1 + j * 0.14,
        2,
      );
  if (kind === "clones")
    for (let j = 0; j < 3; j++)
      cast("clone", offset(S.p, (j * tau) / 3 + a, 240), 33, 0.75, 3.1, {
        nextShot: 0,
      });
  if (kind === "slow") cast("slow", S.p, 220, 0.72, 3.3);
  if (kind === "warp") {
    let to = offset(S.p, a + 1.1, 215);
    if (Math.max(Math.abs(to.x), Math.abs(to.y)) > bound - 90)
      to = offset(S.p, dir(S.p, { x: 0, y: 0 }), 235);
    burst(e.x, e.y, e.c, 25);
    Object.assign(e, to);
    ring(e.x, e.y, 88, e.c);
    cast("blastZone", S.p, 119, 1.45, 0.2);
    cast("blastZone", e, 110, 1.85, 0.2);
  }
  if (kind === "cataclysm") {
    cast("blastZone", S.p, 245, 2.15, 0.24);
    e.weakStart = S.time + 2.4;
    e.weakEnd = S.time + 4.4;
    e.wait = 4.4;
    announce("COSMIC DETONATION");
  }
  tone(175, 585, 0.28, 0.14);
}
export function arrival(id: number) {
  if (S.seenBoss.has(id)) return;
  S.seenBoss.add(id);
  let [, name, c, hp] = w.timeline[id],
    e = spawn(3, 315, rand(0, tau));
  hp = Math.round(hp * run.fury);
  Object.assign(e, {
    id,
    name,
    c,
    hp,
    max: hp,
    r: id === 7 ? 66 : 38 + id * 3,
    wait: 1.55,
    stage: 1,
  });
  S.bosses.push(e);
  S.boss = e;
  bars();
  S.shake = 9;
  ring(e.x, e.y, 275, c, 0.8);
  burst(e.x, e.y, c, 44);
  tone(70, 32, 1.3, 0.33, "sawtooth");
  tune([196, 147, 98], 0.23, "square");
  announce(
    id === 7
      ? '<span class="chrome">' + name.toUpperCase() + "</span>"
      : name.toUpperCase(),
  );
}
export function defeatedBoss(e: Enemy, hpAtKill = S.p.hp) {
  if (!S.bosses.includes(e)) return;
  award(
    e.id === 7 ? 750 : e.id === 6 ? 250 : 100,
    false,
    true,
    e.id === 7,
    e.id,
    hpAtKill,
  );
  reward(e.id === 7 ? "final" : "boss");
  S.bosses = S.bosses.filter((b) => b !== e);
  S.boss = S.bosses.at(-1) ?? null;
  bars();
  S.defeated++;
  S.rewards += e.id === 6 ? 2 : 1;
  S.fields = S.fields.filter((f) => f.owner !== e);
  S.orbs = S.orbs.filter((o) => o.owner !== e);
  S.shake = 10;
  for (let i = 1; i <= 4; i++) ring(e.x, e.y, 100 * i, e.c, 0.22 * i);
  if (S.p.hp < S.p.max) S.p.healAt = S.time;
  S.p.hp = Math.min(S.p.max, S.p.hp + 35);
  S.p.xp += need() * (e.id === 6 ? 2 : 1);
  S.p.inv = Math.max(S.p.inv, 2);
  for (let i = 0; i < 12; i++)
    drop(e.x + rand(-55, 55), e.y + rand(-55, 55), 5, true);
  announce(e.name + " defeated");
  tune([392, 494, 587, 784, 988, 1175]);
  if (e.id === 7) {
    S.won = true;
    platinum.forEach((c, i) => {
      ring(e.x, e.y, 130 + i * 55, c, 0.3 + i * 0.14);
      burst(e.x, e.y, c, 26);
    });
    announce('<span class="chrome">ABSOLUTE VICTORY</span>');
    if (!S.low && !document.body.classList.contains("dim"))
      $("ui").animate(
        [
          { boxShadow: "inset 0 0 150px #ffffff" },
          { boxShadow: "inset 0 0 90px #b8bec6" },
          { boxShadow: "none" },
        ],
        1250,
      );
  }
}
export function danger(
  k: string,
  e: Enemy,
  o: Point,
  r: number,
  delay: number,
  life: number,
  extra = {},
) {
  field(k, o, r, e.c, delay + life, {
    hostile: true,
    owner: e,
    delay,
    a: dir(e, S.p),
    ...extra,
  });
}
export function chief(e: Enemy, a: number, d: number) {
  let { id, c } = e;
  if (id == null) return;
  if (id >= 5 && gate(e) > 0 && e.hp <= gate(e)) {
    e.stage++;
    e.wait = 1;
    e.pattern = 0;
    bars();
    announce(
      id === 7
        ? '<span class="chrome">' +
            (w.phases[e.stage - 1] ?? phaseNames[e.stage - 1]) +
            "</span>"
        : e.name + " · " + e.stage,
    );
    if (id >= 6) {
      S.fields = S.fields.filter((f) => f.owner !== e);
      S.orbs = S.orbs.filter((o) => o.owner !== e);
      e.ward = e.weakEnd = 0;
      if (id === 7)
        platinum
          .slice(0, e.stage)
          .forEach((col, i) =>
            ring(e.x, e.y, 160 + i * 95, col, 0.42 + i * 0.17),
          );
      for (let col of platinum) burst(e.x, e.y, col, 10);
    }
    tune([110, 220, 440, 880], 0.14, "sawtooth");
    ring(e.x, e.y, 410, c, 0.84);
    S.shake = 7;
  }
  e.wait -= dt * factor(e);
  if (e.action === "warp") {
    if (e.wait <= 0) {
      Object.assign(e, e.destination);
      delete e.destination;
      e.action = "follow";
      e.wait = 0.75;
    }
    return;
  }
  if (e.action === "dash") {
    move(e, e.angle, 705);
    if (e.wait <= 0) {
      e.action = "follow";
      e.wait = 1;
      S.shake = 4;
    }
    return;
  }
  if (e.action === "charge") {
    if (e.wait <= 0) {
      e.action = "dash";
      e.wait = 0.62;
      tone(250, 40, 0.35);
    }
    return;
  }
  if (d > 440) move(e, a, Math.max(260, d * 0.72));
  else if (d > [95, 245, 210, 165, 245, 225, 230, 260][id])
    move(e, a, [98, 123, 86, 149, 152, 129, 150, 184][id] * factor(e));
  else if (id) move(e, a + Math.PI / 2, 55 + id * 10);
  if (e.wait > 0) return;
  if (id >= 6) {
    if (id === 7 && w.event) encounter(e, a);
    else lateAttack(e, a);
    return;
  }
  let list =
    e.stage === 1
      ? schedule[id][4]!
      : e.stage === 2
        ? ["summon", "beam", "rain"]
        : ["beam", "radial", "rain", "spectral", "summon", "strike"];
  let k = list[e.pattern++ % list.length];
  e.wait = e.stage === 3 ? 1.52 : 2.55;
  if (k === "charge") {
    e.action = k;
    e.angle = a;
    e.wait = 0.95;
  }
  if (k === "slam") danger(k, e, e, 170, 0.95, 0.18);
  if (k === "wave" || k === "gap")
    danger("wave", e, e, 560, 0.83, 2.7, { gap: k === "gap" ? 1.1 : 0.62 });
  if (k === "poison" || k === "radial" || k === "spectral") {
    let count = k === "poison" ? 9 : k === "radial" ? 22 : 13;
    for (let j = 0; j < count; j++)
      projectile(
        e,
        a + (j - (count - 1) / 2) * (k === "radial" ? tau / count : 0.21),
        k === "spectral" ? 255 : 182,
        7,
      );
  }
  if (k === "pool" || k === "rain" || k === "strike") {
    for (let j = 0; j < 5; j++)
      danger(
        k,
        e,
        j ? offset(S.p, j * 2.4, 140 + j * 16) : S.p,
        k === "strike" ? 60 : 82,
        0.95 + 0.14 * j,
        k === "pool" ? 5 : k === "rain" ? 2.4 : 0.22,
      );
  }
  if (k === "summon")
    for (let j = 0; j < 9 && S.enemies.length < 260; j++)
      spawn(id === 5 ? j % 3 : 0, 265, (j * tau) / 9);
  if (k === "beam" || k === "flame")
    danger(k, e, e, 425, 1, 2.6, { a: a - 0.9, count: k === "beam" ? 3 : 1 });
  if (k === "warp") {
    let to = offset(S.p, rand(0, tau), 235);
    if (Math.abs(to.x) > bound - 65 || Math.abs(to.y) > bound - 65)
      to = offset(S.p, dir(S.p, { x: 0, y: 0 }), 235);
    burst(e.x, e.y, c, 22);
    Object.assign(e, to);
    ring(e.x, e.y, 120, c);
  }
  if (k === "trap") danger(k, e, S.p, 184, 0.85, 3);
  tone(130, 380, 0.24, 0.14);
}
export function hazards() {
  S.p.slowed = false;
  for (let f of S.fields)
    if (f.hostile) {
      f.life -= dt;
      let age = f.d - f.life - f.delay;
      if (age < 0) continue;
      let d = Math.sqrt(dist2(S.p, f)),
        k = f.kind;
      if (f.slide) f.y += f.slide * dt;
      if (f.environment) status(f, d, age);
      if (f.environment && !f.count && k !== "wave") continue;
      if (f.count) {
        f.a += dt * (f.turn ?? (k === "beam" ? 0.65 : 0.92));
        for (let i = 0; i < f.count; i++)
          if (
            ray(f, S.p, f.a + (i * tau) / f.count, f.r, k === "beam" ? 8 : 28)
          )
            hurt(f.damage ?? 16);
      } else if (k === "clone") {
        if (age >= f.nextShot) {
          let a = dir(f, S.p);
          for (let j = -1; j <= 1 && S.orbs.length < 320; j++)
            S.orbs.push({
              x: f.x,
              y: f.y,
              owner: f.owner,
              vx: 205 * Math.cos(a + j * 0.32),
              vy: 205 * Math.sin(a + j * 0.32),
              life: 3,
              r: 6,
              col: f.owner.id === 7 ? platinum[5] : "#d279ff",
              n: 16,
            });
          f.nextShot = age + 1.3;
        }
      } else if (k === "slow") {
        if (d < f.r) S.p.slowed = true;
      } else if (k === "wave") {
        if (
          Math.abs(d - age * 207) < 15 &&
          Math.cos(dir(f, S.p) - f.a) < Math.cos(f.gap)
        )
          hurt(f.damage ?? 18);
      } else if (k === "trap") {
        if (d < f.r) move(S.p, dir(S.p, f), 99);
        if (d < 28) hurt(f.damage ?? 16);
      } else if (d < f.r + 6) hurt(k === "pool" ? 9 : 18);
      if (age < dt && !f.count) {
        ring(f.x, f.y, f.r, f.c);
        if (k === "slam" || k === "rain") S.shake = 5;
      }
    }
}
