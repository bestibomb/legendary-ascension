import { S } from "../game/state";
import { dt } from "../game/config";
import { dir, dist2, clamp } from "../game/math";
import { damage, fireRate } from "../abilities/balance";
import { hit, nearest } from "../systems/combat";
import { tone } from "../audio/synth";
import { burst, ring } from "../render/effects";
import { weapon, mods, hero, size, rateBonus } from "./registry";

export function splash(o: Point, primary: Enemy, n: number) {
  if (!S.p.asc.power) return;
  const r = size(90);
  for (const e of S.enemies)
    if (e !== primary && e.hp > 0 && dist2(o, e) < (r + e.r) ** 2)
      hit(e, n * 0.65, "#ffb468");
  ring(o.x, o.y, r, "#ff9752", 0.22);
  burst(o.x, o.y, "#ffcf78", 6);
}
export function reach() {
  return weapon().arc ? size(weapon().range) : weapon().range;
}
export function sweepProgress(t: number) {
  const u = clamp((t - 0.18) / 0.56, 0, 1);
  return u * u * (3 - 2 * u);
}
// Distance to the closest point on the swept sector, including both end caps.
export function touchesArc(
  o: Point,
  e: Enemy,
  start: number,
  end: number,
  r: number,
) {
  const a = dir(o, e) - (start + end) / 2;
  const gap = Math.max(
    0,
    Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) - (end - start) / 2,
  );
  const d = Math.sqrt(dist2(o, e)),
    proj = d * Math.cos(gap),
    along = clamp(proj, 0, r);
  return d * d + along * along - 2 * along * proj <= e.r * e.r;
}
function swing() {
  const p = S.p,
    s = p.swing;
  if (!s) return;
  const u = (S.time - s.start) / s.duration;
  const arc = weapon().arc;
  const angle = (phase: number) => s.aim + (sweepProgress(phase) - 0.5) * arc;
  if (u >= 0.18 && u - dt / s.duration <= 0.74) {
    for (const e of S.enemies) {
      if (
        e.hp <= 0 ||
        s.seen.has(e) ||
        !touchesArc(p, e, angle(u - dt / s.duration), angle(u), reach())
      )
        continue;
      s.seen.add(e);
      const n = damage() * (s.rapid ? 1.35 : 1);
      hit(e, n, weapon().color, p, true, false, true);
      if (s.seen.size === 1) splash(e, e, n);
      burst(e.x, e.y, weapon().color, 5, dir(p, e));
    }
  }
  if (u >= 1) p.swing = undefined;
}
export function signature() {
  const p = S.p,
    w = weapon();
  if (p.swing) swing();
  if (p.fire > 0 || p.swing || (!w.arc && S.shots.length >= 145)) return;
  const target = w.arc
    ? S.enemies.reduce<Enemy | null>(
        (best, e) =>
          e.hp > 0 &&
          dist2(p, e) <= (reach() + e.r) ** 2 &&
          (!best || dist2(p, e) < dist2(p, best))
            ? e
            : best,
        null,
      )
    : nearest(p, w.range);
  if (!target) return;
  const a = dir(p, target),
    rapid = !!p.asc.rate && S.time % 4.5 < 1.2;
  p.aim = a;
  p.face = Math.cos(a) < 0 ? -1 : 1;
  p.attacked = S.time;
  p.hand *= -1;
  p.interval = 1 / (fireRate() * (rapid ? 1 + rateBonus().burst / 100 : 1));
  p.fire = Math.max(-dt, p.fire) + p.interval;
  if (w.arc) {
    p.swing = {
      start: S.time,
      aim: a,
      duration: Math.min(0.46, p.interval * 0.94),
      seen: new Set(),
      rapid,
    };
    tone(1230, 690, 0.19, 0.05, "sine", 0.09);
  } else {
    const kunai = hero().weapon === "shadow";
    for (let j = rapid ? -1 : 0; j <= (rapid ? 1 : 0); j++) {
      const b = a + j * 0.17,
        v = w.speed * mods().projectile;
      S.shots.push({
        x: p.x,
        y: p.y,
        vx: Math.cos(b) * v,
        vy: Math.sin(b) * v,
        life: 0.87,
        n: damage(),
        bolt: true,
        kunai,
        pierce: p.asc.rate ? (rapid ? 3 : 1) : 0,
        seen: p.asc.rate ? new Set() : null,
        c: w.color,
      });
    }
  }
  tone(
    w.sound[0],
    w.sound[1],
    w.sound[2],
    0.095,
    w.arc ? "sawtooth" : hero().weapon === "shadow" ? "sine" : "triangle",
  );
}
