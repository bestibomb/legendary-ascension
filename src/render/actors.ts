import { size } from "../heroes/registry";
import { kunai } from "../heroes/art";
import { S } from "../game/state";
import { arc, circle, line } from "./drawing";
import { colors, glow, stamp } from "./sprites";
import { fx, ease, flash } from "./quality";
import { tier, pull } from "../abilities/balance";
import { tau, offset } from "../game/math";
import { impact, sparkle } from "./energy";

interface Pose {
  born: number;
  stage: number;
  shift: number;
}
const poses = new WeakMap<Enemy, Pose>();
const previous = new WeakMap<Shot, Point & { time: number }>();
function animation(e: Enemy) {
  let p = poses.get(e);
  if (!p) {
    p = { born: S.time, stage: e.stage, shift: -10 };
    poses.set(e, p);
  }
  if (e.stage !== p.stage) {
    p.stage = e.stage;
    p.shift = S.time;
  }
  return p;
}
export function pose(e: Enemy) {
  const g = S.ctx,
    t = S.time,
    p = animation(e),
    beat = Math.sin(t * (e.id == null ? 7 : 3) + e.phase),
    cast = e.action !== "follow",
    size =
      0.84 +
      0.16 * ease((t - p.born) / 0.23) -
      0.07 * ease(e.flash / 0.065) +
      0.13 * ease(1 - (t - p.shift) / 0.7);
  g.rotate(0.052 * beat + (cast && e.id != null ? 0.07 * Math.sin(t * 9) : 0));
  g.scale(size * (1 + 0.035 * beat), size * (1 - 0.035 * beat));
}
export function entityArt(e: Enemy) {
  const { x, y, r } = e,
    p = animation(e),
    t = S.time,
    c = e.c || colors[e.type];
  const arrival = ease(1 - (t - p.born) / 0.3),
    phase = ease(1 - (t - p.shift) / 1.15);
  if (arrival || phase) {
    S.ctx.save();
    S.ctx.globalAlpha = (arrival || phase) * flash();
    circle(x, y, r * (1 + 2 * (1 - (arrival || phase))), c, 2);
    if (phase)
      for (let i = 0; i < e.stage * 4; i++) {
        const a = t + (i * tau) / (e.stage * 4),
          o = offset(e, a, r * (1 + 2 * phase));
        sparkle(o.x, o.y, 13, c);
      }
    S.ctx.restore();
  }
  if (e.id != null) {
    const energy = e.action === "follow" ? ease(1 - e.wait) : 1;
    for (let j = 0; j <= e.stage; j++) {
      const a = t * (1 + e.id * 0.15) + (j * tau) / (e.stage + 1);
      arc(
        e,
        r + 9 + 4 * Math.sin(t * 3),
        a,
        a + 0.55 + 0.92 * energy,
        c,
        1 + energy * 3,
      );
    }
    if (energy) glow(x, y, r * (1.4 + energy), c + "60");
  }
  if (e.stun > t) {
    S.ctx.save();
    S.ctx.globalAlpha = ease((e.stun - t) / 0.18);
    for (let i = 0; i < 4; i++) {
      const o = offset(e, (i * tau) / 4 + t, r);
      sparkle(o.x, o.y, 7, "#afffff");
    }
    S.ctx.restore();
  }
  if (e.bladeCd > 0.12) impact(e.x, e.y, t * 6, "#74fff4", 10);
}
export function residue() {
  for (const f of S.rings) {
    const u = f.life / f.d;
    if (f.death == null) continue;
    S.ctx.save();
    S.ctx.globalAlpha = u;
    for (let j = 0; j < 4 + f.death; j++) {
      const a = (tau * j) / (4 + f.death) + u,
        o = offset(f, a, (1 - u) * f.r);
      line(
        o.x,
        o.y,
        o.x + Math.cos(a + f.death) * u * 14,
        o.y + Math.sin(a + f.death) * u * 14,
        f.col,
        u * 5,
      );
    }
    S.ctx.restore();
  }
}
export function projectileArt(s: Shot) {
  const g = S.ctx,
    m = S.p.mods,
    c = s.c || (S.p.asc.power ? "#ff9854" : "#53faff"),
    w = s.kunai ? 1.4 : s.bolt ? 2.5 + tier(m.power) * 0.57 : 3;
  const last = previous.get(s);
  if (fx.trails) {
    const d = 0.034 + (s.bolt ? tier(m.rate) * 0.007 : 0.039),
      x = s.x - s.vx * d,
      y = s.y - s.vy * d;
    g.beginPath();
    g.moveTo(s.x, s.y);
    g.quadraticCurveTo(
      s.x - s.vx * 0.02,
      s.y - s.vy * 0.02,
      last?.x ?? x,
      last?.y ?? y,
    );
    g.strokeStyle = c + "68";
    g.lineWidth = w * 2.7;
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
    if (!last) previous.set(s, { x, y, time: S.time });
    else if (S.time > last.time) {
      const follow = 1 - Math.exp((last.time - S.time) * 14.4);
      last.x += (s.x - last.x) * follow;
      last.y += (s.y - last.y) * follow;
      last.time = S.time;
    }
  }
  if (s.kunai) {
    glow(s.x, s.y, 15, "#a13aff9e");
    g.save();
    g.translate(s.x, s.y);
    g.rotate(Math.atan2(s.vy, s.vx));
    kunai(g);
    g.restore();
    return;
  }
  if (s.bolt && s.life > 0.805)
    impact(
      S.p.x + s.vx * 0.028,
      S.p.y + s.vy * 0.028,
      Math.atan2(s.vy, s.vx),
      c,
      9,
    );
  if (s.seen?.size) sparkle(s.x, s.y, 12, c);
  if (s.bolt) {
    // Taper the nose along the velocity vector even with trails disabled.
    const scale = w / (Math.hypot(s.vx, s.vy) || 1);
    const dx = s.vx * scale,
      dy = s.vy * scale;
    line(s.x - dx * 2, s.y - dy * 2, s.x, s.y, c, w * 2);
    line(s.x - dx, s.y - dy, s.x + dx, s.y + dy, "#fffbe9", w);
  } else {
    glow(s.x, s.y, 12 + w, c + "86");
    circle(s.x, s.y, w, "#ffffff");
  }
  if (s.home) sparkle(s.x, s.y, 9, "#ffe7ff");
}
let actor: Player,
  previousX = 0,
  last = -1,
  lean = 0;
export function tilt() {
  return lean;
}
export function playerArt() {
  const p = S.p,
    { x, y, mods: m } = p,
    g = S.ctx,
    t = S.time;
  if (actor !== p || S.tick < last) {
    actor = p;
    previousX = x;
    last = -1;
    lean = 0;
  }
  if (last < 0 || S.tick - last >= 2) {
    lean += ((p.moving ? (x - previousX) * 0.025 : 0) - lean) * 0.32;
    lean = Math.max(-0.18, Math.min(0.18, lean));
    previousX = x;
    last = S.tick;
  }
  if (m.magnet) {
    const r = pull();
    for (let j = 0; j < 3 + tier(m.magnet); j++) {
      const a = (j * tau) / (3 + tier(m.magnet)) + t * 0.46;
      arc(p, r, a, a + 0.18, p.asc.magnet ? "#54facc61" : "#54facc32", 2);
    }
  }
  if (m.vitality) {
    const shield = p.shield
      ? ease((p.until - t) / 0.32) * ease((t - p.until + 5) / 0.18)
      : 0;
    const n = 4 + tier(m.vitality);
    for (let j = 0; j < n; j++) {
      const a = t * 0.56 + (j * tau) / n;
      arc(
        p,
        30 + shield * 8,
        a,
        a + (tau / n) * 0.78,
        shield ? "#ffce57" : "#ffa45078",
        1.5 + 3 * shield,
      );
    }
    if (shield) glow(x, y, 66, "#ffaf3c66");
  }
  if (m.regen) {
    const u = t % 1;
    g.save();
    g.globalAlpha = (1 - u) * 0.86;
    for (let i = 0; i <= tier(m.regen); i++) {
      g.save();
      g.translate(x + Math.sin(t * 3 + i * 8) * 26, y - 15 - u * 32 - i * 2);
      g.scale(0.22, 0.22);
      g.beginPath();
      g.moveTo(0, 29);
      g.bezierCurveTo(-66, -20, -15, -40, 0, -18);
      g.bezierCurveTo(15, -40, 66, -20, 0, 29);
      g.fillStyle = "#4eff8f";
      g.fill();
      g.restore();
    }
    g.restore();
  }
  circle(x, y, 22, "#080f2bcb");
}
export function hitboxes() {
  const b = "#bfff43";
  circle(S.p.x, S.p.y, 11, b, 1);
  for (const e of S.enemies) circle(e.x, e.y, e.r, b, 1);
  for (const o of S.orbs) circle(o.x, o.y, o.r, b, 1);
  for (const s of S.shots) {
    circle(s.x, s.y, 5, b, 1);
    line(s.x, s.y, s.x + s.vx * 0.12, s.y + s.vy * 0.12, b, 1);
  }
  for (const f of S.fields) {
    if (
      ["ghost", "dragon", "laser", "blast", "ice", "wave"].includes(f.kind) ||
      f.count
    )
      continue;
    circle(f.x, f.y, f.kind === "pulse" ? f.radius : f.r, b, 1);
    if (f.kind === "trap") circle(f.x, f.y, 28, b, 1);
  }
  if (S.p.mods.frost)
    circle(S.p.x, S.p.y, size(108 + 18 * S.p.mods.frost), b, 1);
}
