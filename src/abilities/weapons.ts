import { loadout } from "../worlds/registry";
import { field } from "./fields";
import { S } from "./../game/state";
import { tau, offset, dir, rand, dist2 } from "./../game/math";
import { dt } from "./../game/config";
import { nearest, hit, area } from "./../systems/combat";
import { damage, fireRate, novaRadius, bladeCount } from "./balance";
import { tone } from "./../audio/synth";
import { ring } from "./../render/effects";
export function novaWave(o: Point, r: number, c: string, n: number, delay = 0) {
  field("pulse", o, r, c, 0.42 + delay, {
    n,
    delay,
    seen: new Set(),
    radius: 0,
  });
}
export function bladePos(i: number) {
  let outer = i >= 10,
    a = outer
      ? -S.spin * 0.74 + ((i - 10) * tau) / 7
      : S.spin + (i * tau) / S.p.mods.blade;
  let r = outer ? 182 : 60 + 6 * S.p.mods.blade;
  return { ...offset(S.p, a, r), a, r };
}
export function weapons() {
  let M = S.p.mods,
    A = S.p.asc;
  S.p.fire -= dt;
  S.p.zap -= dt;
  S.p.pulse -= dt;
  S.spin += dt * (4.4 + 0.22 * M.blade);
  if (S.p.fire <= 0 && S.shots.length < 145) {
    const hero = S.demo ? 0 : loadout.hero;
    let e = nearest(S.p, hero === 1 ? 305 : 485);
    if (e) {
      if (hero === 1) {
        area(S.p, 310, damage() * 1.25, "#a4dfff");
        ring(S.p.x, S.p.y, 310, "#a4dfff", 0.31);
        const rapid = A.rate && S.time % 4.5 < 1.2;
        for (let j = rapid ? -1 : 0; j <= (rapid ? 1 : 0); j++) {
          const a = dir(S.p, e) + 0.2 * j;
          S.shots.push({
            x: S.p.x,
            y: S.p.y,
            vx: 540 * Math.cos(a),
            vy: 540 * Math.sin(a),
            life: 0.63,
            n: damage(),
            bolt: true,
            pierce: A.rate ? 3 : 0,
            seen: new Set(),
            c: "#b7eaff",
          });
        }
        S.p.fire = (2.2 / fireRate()) * (rapid ? 0.55 : 1);
        tone(170, 70, 0.15, 0.13);
      } else {
        let a = dir(S.p, e),
          rapid = A.rate && S.time % 4.5 < 1.2;
        for (let j = rapid ? -1 : 0; j <= (rapid ? 1 : 0); j++) {
          let b = a + j * 0.17;
          S.shots.push({
            x: S.p.x,
            y: S.p.y,
            vx: Math.cos(b) * 690,
            vy: Math.sin(b) * 690,
            life: 0.87,
            n: damage(),
            bolt: true,
            pierce:
              hero === 2 ? 2 + (A.rate ? 2 : 0) : A.rate ? (rapid ? 3 : 1) : 0,
            seen: hero === 2 || A.rate ? new Set() : null,
            c: hero === 2 ? "#dfabff" : rapid ? "#fff387" : undefined,
          });
        }
        S.p.face = Math.cos(a) < 0 ? -1 : 1;
        S.p.fire =
          Math.max(-dt, S.p.fire) + (1 / fireRate()) * (rapid ? 0.55 : 1);
        tone(850, 165, 0.095, 0.095, "triangle");
      }
    }
  }
  if (M.bolt && S.p.zap <= 0) {
    let seen = new Set<Enemy>(),
      queue: Point[] = [S.p],
      limit = 2 + M.bolt + (A.bolt ? 9 : 0);
    while (queue.length && seen.size < limit) {
      let from = queue.shift()!;
      for (
        let branch = 0;
        branch < (A.bolt ? 2 : 1) && seen.size < limit;
        branch++
      ) {
        let e = nearest(from, from === S.p ? 370 : 155 + M.bolt * 16, seen);
        if (!e) break;
        let line = [[from.x, from.y]];
        for (let j = 1; j < 8; j++)
          line.push([
            from.x + ((e.x - from.x) * j) / 8 + rand(-11, 11),
            from.y + ((e.y - from.y) * j) / 8 + rand(-11, 11),
          ]);
        line.push([e.x, e.y]);
        S.arcs.push({ line, life: 0.22 });
        seen.add(e);
        hit(e, 20 + M.bolt * 8, "#89cdff");
        queue.push(e);
        if (A.bolt) {
          area(e, 68, 34, "#7cebff");
          ring(e.x, e.y, 68, "#86cdff", 0.26);
        }
      }
    }
    if (seen.size) {
      S.p.zap = 1.75 - M.bolt * 0.088;
      tone(1320, 68, 0.22, 0.11, "sawtooth");
    }
  }
  if (M.nova && S.p.pulse <= 0) {
    let r = novaRadius();
    novaWave(S.p, r, "#fc5edd", 24 + M.nova * 14);
    if (A.nova) {
      novaWave(S.p, r, "#8e77ff", 80, 0.23);
      novaWave(S.p, r, "#64ffff", 80, 0.46);
      field("core", S.p, 165, "#ffd7fa", 0.95);
    }
    S.p.pulse = 3.12 - 0.13 * M.nova;
    tone(360, 48, 0.43, 0.32, "triangle");
  }
  for (let i = 0; i < bladeCount(); i++) {
    let b = bladePos(i);
    for (let e of S.enemies)
      if (e.bladeCd <= 0 && dist2(e, b) < (e.r + 15) ** 2) {
        e.bladeCd = 0.18;
        hit(e, 20 + 4 * bladeCount(), "#50ffee");
      }
  }
}
