import { active as w } from "./registry";
import { S } from "../game/state";
import { dt } from "../game/config";
import { rand, tau, offset } from "../game/math";
import { spawn } from "../enemies/roster";
import { danger } from "../bosses/campaign";
import { projectile, move } from "../systems/combat";
import { ring } from "../render/effects";
import { tone } from "../audio/synth";
import { hazard, place, storm } from "./environment";
export function native(i: number, d = 300, a = rand(0, tau)) {
  const unit = w.units[i];
  if (!unit || S.enemies.length >= 260) return;
  const e = spawn(i, d, a);
  const hp = Math.ceil((e.hp * unit.hp) / [16, 105, 46][i]);
  Object.assign(e, {
    unit,
    slot: i,
    name: unit.name,
    c: w.palette[2],
    hp,
    max: hp,
    speed: (e.speed * unit.speed) / [92, 49, 71][i],
    r: unit.hp >= 100 ? 23 : unit.hp >= 50 ? 17 : 13,
  });
  if (unit.skill === "portal") {
    e.action = "forming";
    e.wait = 0.94;
    ring(e.x, e.y, 56, e.c, 1);
  }
  return e;
}
export function mix(a: number) {
  if (!w.event || S.demo || Math.random() > w.share) return false;
  const pool = w.units.filter((_, i) => w.spawn[i] <= S.time);
  let roll = Math.random() * pool.reduce((n, u) => n + u.weight, 0);
  native(
    pool.findIndex((u) => (roll -= u.weight) <= 0),
    rand(395, 520),
    a,
  );
  return true;
}
export function act(e: Enemy, a: number, d: number) {
  const k = e.unit!.skill;
  e.wait -= dt * (e.mult ?? 1) * (storm() ? 1.24 : 1);
  if (e.action === "forming") {
    if (e.wait <= 0) e.action = "follow";
    return;
  }
  if (e.action === "rush") {
    move(e, e.angle, k === "lunge" ? 635 : 770);
    if (e.wait <= 0) {
      e.action = "follow";
      e.wait = 3;
    }
    return;
  }
  if (e.action === "aim") {
    if (e.wait > 0) return;
    e.action = "follow";
    e.wait = 3.4;
    if (e.destination) {
      Object.assign(e, e.destination);
      delete e.destination;
      return;
    }
    if (k === "charge" || k === "lunge") {
      e.action = "rush";
      e.wait = k === "charge" ? 0.39 : 0.24;
      return;
    }
    const count = k === "drone" ? 3 : k === "acid" ? 5 : 1;
    for (let i = 0; i < count; i++)
      projectile(
        e,
        e.angle + (i - (count - 1) / 2) * 0.17,
        k === "precision" ? 390 : k === "ember" ? 150 : 235,
      );
    if (k === "ember" || k === "weave")
      hazard(
        k === "ember" ? 1 : 0,
        offset(e, e.angle, Math.min(d, 310)),
        e,
        56,
      );
    if (k === "weave") danger("slow", e, S.p, 70, 0.85, 2);
    if (k === "acid") danger("slam", e, e, 125, 0.86, 0.27);
    tone(w.frequency * 2, 95, 0.21, 0.08);
    return;
  }
  const ranged = ["drone", "ember", "precision", "weave", "turret"].includes(k);
  if (k === "knight") e.block = (S.time + e.phase) % 4 < 2;
  move(
    e,
    ranged && d < 265
      ? a + Math.PI / 2
      : a + (k === "crawler" ? 0.63 * Math.sin(S.time * 6) : 0),
    e.speed * (storm() ? 1.1 : 1),
  );
  if (e.wait > 0 || d > 500) return;
  if (k === "hound" || k === "crawler") {
    hazard(k === "hound" ? 1 : 0, e, e, 29);
    e.wait = 1.35;
    return;
  }
  if (k === "spore") {
    if (d < 115) {
      e.speed = Math.min(231, e.speed * 1.35);
      e.wait = 1.5;
      ring(e.x, e.y, 88, e.c, 0.65);
    }
    return;
  }
  if (k === "slam" || k === "knight" || k === "blade") {
    if (d > 135) return;
    if (k === "slam") danger("slam", e, e, 155, 0.9, 0.22);
    else
      danger("flame", e, e, 192, 0.8, 0.65, {
        count: 1,
        a: a - 0.78,
        turn: 2.4,
      });
  } else if (k === "gravity") hazard(0, S.p, e);
  else if (k === "execution" || k === "turret") {
    if (k === "execution" && e.pattern++ % 2)
      danger("wave", e, e, 415, 1, 2, { gap: 0.94, a: a + 0.8 });
    else danger("beam", e, e, 535, 1.15, 0.42, { a, turn: 0, count: 1 });
  } else {
    if ((k === "lunge" && d > 185) || (k === "charge" && d > 340)) return;
    e.action = "aim";
    e.wait = k === "charge" ? 0.95 : 0.64;
    e.angle = a;
    if (k === "blink") {
      e.destination = place(offset(S.p, a + 0.6, 110), 32);
      ring(e.destination.x, e.destination.y, 46, e.c, 0.7);
    }
    return;
  }
  e.wait = 3.8;
}
