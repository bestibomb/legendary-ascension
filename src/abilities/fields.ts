import { size } from "../heroes/registry";
import { S } from "./../game/state";
import { cast } from "./legendary";
import { dt } from "./../game/config";
import { area, move, hit, shoot, ray, nearest } from "./../systems/combat";
import { burst, ring } from "./../render/effects";
import { dist2, dir, offset, tau, compact } from "./../game/math";
import { evolved } from "./catalog";
import { dragonHead, inFlame } from "./dragon";
import { slow } from "./balance";
export function field(
  kind: string,
  o: Point,
  r: number,
  c: string,
  life: number,
  extra = {},
) {
  let f = { kind, x: o.x, y: o.y, r, c, life, d: life, next: 0, ...extra };
  S.fields.push(f as Field);
  return f as Field;
}
export function magic() {
  cast();
  for (let f of S.fields) {
    let { kind: k, c, q, n, r } = f;
    if (f.hostile) continue;
    f.life -= dt;
    f.next -= dt;
    let age = f.d - f.life;
    if (k === "pulse") pulseStep(f, age);
    if (k === "core" && f.life <= 0) {
      area(f, r, 330, c);
      burst(f.x, f.y, c, 40);
      ring(f.x, f.y, r, c);
    }
    if (k === "trail" && f.next <= 0) {
      area(f, r, 32, c);
      f.next = 0.26;
    }
    if (k === "chrono" || k === "laser") {
      f.x = S.p.x;
      f.y = S.p.y;
    }
    if (k === "hole") {
      for (let e of S.enemies)
        if (dist2(f, e) < r * r)
          move(
            e,
            dir(e, f),
            Math.min(Math.sqrt(dist2(e, f)) * 6, 145 + n * 27) *
              (e.id != null ? 0.07 : 1),
          );
      if (f.next <= 0) {
        area(f, r, q * 0.32, c);
        f.next = 0.24;
      }
      if (f.life <= 0) {
        area(f, evolved(k) ? r * 1.7 : r, q * (evolved(k) ? 5 : 2), c);
        ring(f.x, f.y, evolved(k) ? r * 1.7 : r, c, 0.6);
        burst(f.x, f.y, c, 30);
      }
    }
    if (k === "dragon") {
      Object.assign(f, dragonHead(n, f.side));
      f.a += dt * 1.6;
      if (f.next <= 0) {
        for (let e of S.enemies)
          if (inFlame(f, e)) {
            e.burn = S.time + 1 + n * 0.21;
            hit(e, q * 0.53, c, null, false, false, true);
          }
        f.next = 0.15;
      }
    }
    if (k === "meteor" || k === "atom") {
      if (f.life <= 0) {
        area(f, r, q * (k === "atom" ? 3 : 1.6), c);
        ring(f.x, f.y, r, c, 0.52);
        burst(f.x, f.y, c, 20);
        S.shake = Math.max(3, S.shake);
        if (k === "meteor" || evolved(k))
          field("zone", f, r * 0.76, c, k === "meteor" ? 1.25 + 0.14 * n : 3, {
            q,
          });
      }
    }
    if (k === "zone" && f.next <= 0) {
      area(f, r, q * 0.26, c);
      f.next = 0.36;
    }
    if (k === "ghost") {
      Object.assign(f, offset(S.p, f.a + S.time * 0.65, r));
      if (f.next <= 0) {
        shoot(f, q * 0.58, c);
        f.next = 0.7 - n * 0.041;
      }
    }
    if (k === "laser") {
      f.a = S.time * 1.65;
      if (f.next <= 0) {
        for (let e of S.enemies)
          for (let i = 0; i < f.count; i++)
            if (ray(f, e, f.a + (i * tau) / f.count, r, size(4 + n))) {
              hit(e, q * 0.52, c);
              break;
            }
        f.next = 0.115;
      }
      if (f.life <= 0 && evolved(k)) {
        let a = dir(S.p, nearest(S.p, 640) || S.p);
        field("blast", S.p, size(690), c, 0.38, { a });
        for (let e of S.enemies)
          if (ray(S.p, e, a, size(690), size(68))) hit(e, q * 5, c);
      }
    }
  }
  compact(S.fields, (f) => f.life > 0);
}
export function factor(o: Mover, bullet = false) {
  let v = 1;
  if (!bullet) {
    let n = S.p.mods.frost;
    if (n && dist2(S.p, o) < size(108 + 18 * n) ** 2) v = 0.78 - 0.04 * n;
    if ((o.stun ?? 0) > S.time) v = 0;
  }
  if (S.p.mods.chrono)
    for (let f of S.fields)
      if (f.kind === "chrono" && dist2(f, o) < f.r * f.r)
        v *= 1 - (S.p.suppressed.chrono ? 0.87 : slow(f.n));
  return o.id != null ? 0.78 + 0.22 * v : v;
}
export function pulseStep(f: Field, t: number) {
  if (t < f.delay) return;
  f.radius = f.r * Math.min(1, (t - f.delay) / 0.42);
  for (let e of S.enemies)
    if (e.hp > 0 && !f.seen.has(e) && dist2(f, e) < (f.radius + e.r) ** 2) {
      f.seen.add(e);
      hit(e, f.n, f.c, null, false, false, true);
    }
}
