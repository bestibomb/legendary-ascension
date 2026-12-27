import { run } from "../ascension/run";
import {
  areaBonus,
  enemySpeed,
  multiplier,
  healing,
} from "../equipment/modifiers";
import { onHit, killBonus } from "../equipment/runtime";
import { critical, mods } from "../heroes/registry";
import { hazard } from "../worlds/environment";
import { S } from "./../game/state";
import { dist2, dir } from "./../game/math";

import { tone } from "./../audio/synth";
import { gate, defeatedBoss } from "./../bosses/campaign";
import { floatText, burst } from "./../render/effects";
import { colors } from "./../render/sprites";
import { award } from "./../save/profile";
import { split, lateScale } from "./../enemies/roster";
import { dt } from "./../game/config";
export function drop(x: number, y: number, value: number, active = false) {
  if (S.gems.length >= 460) {
    let near = S.gems[0];
    for (let g of S.gems)
      if (dist2(g, { x, y }) < dist2(near, { x, y })) near = g;
    near.value += value;
    near.active ||= active;
    return;
  }
  S.gems.push({ x, y, value, active, v: 60 });
}
export function hit(
  e: Enemy,
  n: number,
  col: string = "#fff",
  source: Point | null = null,
  bolt = false,
  generated = false,
  aoe = false,
) {
  if (e.hp <= 0) return;
  const base = n;
  if (!generated) n = (n + (aoe ? areaBonus() : 0)) * multiplier(e, bolt);
  if (e.unit?.skill === "knight" && e.block) n *= 0.57;
  if (e.unit?.skill === "slam") n *= 0.84;
  if (e.type === 4 && e.action === "recover") n *= 1.8;
  if (
    source &&
    e.type === 5 &&
    e.block &&
    Math.cos(dir(e, source) - e.angle) > Math.cos(1.23)
  )
    n *= 0.25;
  let crit = !generated && Math.random() < critical(bolt);
  n = Math.round(
    n *
      (crit ? (bolt && S.p.asc.power ? 3 : 1.85) : 1) *
      (!generated && S.boostUntil > S.time ? 2 : 1),
  );
  if (crit && S.critAt < S.time) {
    if (S.p.hero === "kage") tone(1990, 830, 0.1, 0.13, "sine");
    else tone(1430, 410, 0.13, 0.12, "square");
    S.critAt = S.time + 0.14;
  }
  if (!generated && S.p.mods.atom)
    S.charge = Math.min(100, S.charge + 0.48 + 0.12 * S.p.mods.atom);
  if ((e.id ?? -1) >= 5) {
    if (e.ward > S.time) n = Math.round(n * 0.2);
    if (S.time >= e.weakStart && S.time < e.weakEnd) n = Math.round(n * 1.65);
    n = Math.min(n, e.hp - gate(e));
  }
  if (generated) S.p.gear.damage += Math.min(n, e.hp);
  S.p.dealt += Math.min(n, e.hp);
  e.hp -= n;
  e.flash = 0.065;
  floatText(
    e.x,
    e.y - e.r,
    crit ? n + "!" : n,
    crit ? (S.p.hero === "kage" ? "#edbaff" : "#ffde42") : col,
  );
  if (S.time >= S.nextHit) {
    tone(150, 45, 0.095, 0.25, "triangle");
    S.nextHit = S.time + 0.04;
  }
  if (e.hp <= 0) {
    S.kills++;
    killBonus();
  }
  if (!generated && n > 0) onHit(e, crit, bolt, base);
  if (e.hp > 0) {
    burst(e.x, e.y, e.unit ? e.c : colors[e.type], 3);
    return;
  }
  if (e.unit?.skill === "spore") hazard(1, e, e);

  if (e.id == null && S.rings.length < 72)
    S.rings.push({
      x: e.x,
      y: e.y,
      r: e.r * 2,
      col: e.unit ? e.c : colors[e.type],
      d: 0.24,
      life: 0.24,
      death: e.type,
    });
  const hpAtKill = S.p.hp;
  award(S.kills % 100 === 0 ? 10 : 0, true);
  if (S.kills % 9 === 0 && S.p.hp > 0 && S.p.hp < S.p.max) {
    S.p.healAt = S.time;
    S.p.hp = Math.min(S.p.max, S.p.hp + healing());
  }
  burst(e.x, e.y, e.unit ? e.c : colors[e.type], e.id != null ? 80 : 9);
  if (e.type === 6 && !e.child) split(e);
  if (e.id != null) defeatedBoss(e, hpAtKill);
  else
    drop(e.x, e.y, e.child ? 1 : (e.unit?.xp ?? [2, 6, 5, 0, 5, 8, 6][e.type]));
}
export function projectile(e: Enemy, a: number, v: number, r = 6) {
  if (S.orbs.length < 320)
    S.orbs.push({
      owner: e,
      x: e.x,
      y: e.y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      r,
      life: 5,
      col: e.c || "#cf61ff",
      n: e.type === 3 ? 15 : 11 + Math.round(7 * lateScale()),
    });
}
export function move(e: Mover, a: number, v: number) {
  v *= (e.mult ?? 1) * enemySpeed() * (e === S.p ? 1 : run.frenzy);
  e.x += Math.cos(a) * v * dt;
  e.y += Math.sin(a) * v * dt;
}
export function area(
  o: Point,
  r: number,
  n: number,
  c: string,
  fn?: HitCallback,
) {
  for (let e of S.enemies)
    if (e.hp > 0 && dist2(e, o) < (r + e.r) ** 2) {
      if (fn) fn(e);
      hit(e, n, c, null, false, false, true);
    }
}
export function cluster() {
  let best: Enemy | null = null,
    score = -1;
  for (
    let i = 0;
    i < S.enemies.length;
    i += Math.max(1, Math.floor(S.enemies.length / 14))
  ) {
    let e = S.enemies[i];
    if (e.hp <= 0 || dist2(e, S.p) > 430 ** 2) continue;
    let count = e.id != null ? 6 : Math.random();
    for (let x of S.enemies) if (dist2(x, e) < 105 ** 2) count++;
    if (count > score) {
      best = e;
      score = count;
    }
  }
  return best || nearest(S.p, 500);
}
export function ray(o: Point, e: Point, a: number, r: number, w: number) {
  let x = e.x - o.x,
    y = e.y - o.y,
    cs = Math.cos(a),
    sn = Math.sin(a),
    l = x * cs + y * sn;
  return l >= 0 && l < r && Math.abs(x * sn - y * cs) < w + (e.r || 11);
}
export function due(k: string, sec: number) {
  if ((S.ready[k] || 0) > S.time) return false;
  S.ready[k] = S.time + sec;
  return true;
}
export function shoot(o: Point, n: number, c: string, home = false, bend = 0) {
  let e = nearest(o, home ? 420 + 26 * S.p.mods.star : 550);
  if (!e || S.shots.length >= 150) return;
  let a = dir(o, e) + bend;
  S.shots.push({
    ...o,
    vx: 580 * mods().projectile * Math.cos(a),
    vy: 580 * mods().projectile * Math.sin(a),
    life: 1.2,
    c,
    n,
    home,
    target: e,
  });
}
export function nearest(from: Point, range: number, skip?: Set<Enemy>) {
  let best = null,
    dd = range * range;
  for (const e of S.enemies)
    if (e.hp > 0 && !skip?.has(e)) {
      let ds = dist2(e, from);
      if (ds < dd) {
        best = e;
        dd = ds;
      }
    }
  return best;
}
