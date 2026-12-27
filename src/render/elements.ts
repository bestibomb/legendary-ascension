import { size as geo } from "../heroes/registry";
import { model } from "../heroes/art";
import { detail, trailDetail } from "./quality";
import { S } from "../game/state";
import { evolved } from "../abilities/catalog";
import { tier, dragonScale } from "../abilities/balance";
import { dragonHead } from "../abilities/dragon";
import { offset, tau } from "../game/math";
import { arc, circle, line, pixelPoly } from "./drawing";
import { glow, stamp } from "./sprites";
import { fx, crowd, density, ease, envelope, flash } from "./quality";
import { impact, sparkle } from "./energy";

export function orbital(
  o: Point,
  a: number,
  r: number,
  c: string,
  sign = 1,
  length = 0.65,
) {
  if (!fx.trails) return;
  const steps = 2 + trailDetail * 2,
    g = S.ctx;
  g.save();
  for (let j = 0; j < steps; j++) {
    const b = a - (sign * j * length) / steps,
      d = b - (sign * length) / steps;
    g.globalAlpha = (1 - j / steps) * 0.53;
    arc(o, r, Math.min(b, d), Math.max(b, d) + 0.003, c, 5 * (1 - j / steps));
  }
  g.restore();
}
const heads = [0, 0];
let lastPlayer: Player,
  lastTime = 0;
export function serpent(n: number, j: number) {
  const g = S.ctx,
    t = S.time,
    s = dragonScale(n),
    sign = j ? -1 : 1,
    a = t * 1.52 * sign + j * Math.PI,
    h = dragonHead(n, j),
    f = S.fields.find((v) => v.kind === "dragon" && v.side === j);
  const color = j ? "#ff3e83" : "#ff5b24",
    gold = j ? "#ffac72" : "#ffcc54";
  const target = f ? f.a : a + (sign * Math.PI) / 2;
  if (lastPlayer !== S.p || lastTime > t) {
    lastPlayer = S.p;
    heads[0] = target;
    heads[1] = -a + Math.PI / 2;
    lastTime = t;
  }
  const delta = target - heads[j];
  heads[j] +=
    Math.atan2(Math.sin(delta), Math.cos(delta)) *
    (1 - Math.exp(-Math.max(0, t - lastTime) * (f ? 36 : 14)));
  if (j || !evolved("dragon")) lastTime = t;
  const steps = 18 + 2 * tier(n);
  for (let i = steps; i > 0; i--) {
    const u = i / steps,
      b = a - sign * u * 1.98,
      d = (54 + Math.sin(11 * u - 6 * t) * u * 9) * s,
      x = S.p.x + Math.cos(b) * d,
      y = S.p.y + Math.sin(b) * d,
      r = (10 - 8.5 * u) * s;
    if (fx.trails && i % 3 === 0) glow(x, y, r * 2.7, color + "82");
    circle(x, y, r, color);
    circle(
      x + Math.cos(b) * r * 0.35,
      y + Math.sin(b) * r * 0.35,
      r * 0.55,
      evolved("dragon") && i % 4 === 0 ? "#f1f3f5" : gold,
    );
    if (n >= 3 && i % 3 === 0)
      line(
        x,
        y,
        x + Math.cos(b - 0.4 * sign) * r * 1.5,
        y + Math.sin(b - 0.4 * sign) * r * 1.5,
        "#fff2ad",
        r * 0.3,
      );
  }
  g.save();
  g.translate(h.x, h.y);
  g.rotate(heads[j]);
  g.scale(s, s);
  for (const side of [-1, 1]) {
    g.save();
    g.scale(1, side);
    const flap = 1 + 0.22 * Math.sin(t * 7 + j * 3);
    g.save();
    g.scale(1, flap);
    pixelPoly(g, color, -4, 3, -12, 17, -29, 26, -18, 13, -24, 14, -13, 4);
    pixelPoly(g, gold, -7, 4, -13, 15, -26, 23, -14, 10);
    if (n >= 5) line(-8, 6, -18, 14, "#fff2ab", 1.3);
    g.restore();
    pixelPoly(g, "#fff0aa", 4, 4, -16, 11, -4, 2);
    g.restore();
  }
  pixelPoly(g, color, -9, -7, 4, -9, 14, -4, 14, 4, 4, 9, -9, 7);
  pixelPoly(g, gold, -6, -2, 7, -4, 14, 0, 7, 4, -6, 2);
  for (const side of [-1, 1]) {
    glow(4, 5 * side, 7, "#fffe97ce");
    line(2, 6 * side, 7, 4 * side, "#fff", 2.5);
  }
  glow(13, 0, 9 + (f ? 7 : 2 * Math.sin(t * 9)), gold + "ce");
  g.restore();
}
function breath(f: Field) {
  const { r, a, width: w } = f,
    g = S.ctx,
    t = S.time;
  g.translate(f.x, f.y);
  g.rotate(a);
  g.globalAlpha *= 0.35 + 0.65 * envelope(f.d - f.life, f.life, 0.07, 0.17);
  const shade = g.createLinearGradient(0, 0, r, 0);
  shade.addColorStop(0, "#fff9af");
  shade.addColorStop(0.46, "#ff9722");
  shade.addColorStop(1, "#ff342025");
  g.beginPath();
  g.moveTo(0, 0);
  g.arc(0, 0, r, -w, w);
  g.closePath();
  g.fillStyle = shade;
  g.fill();
  if (fx.boxes) {
    g.strokeStyle = "#bfff43";
    g.lineWidth = 1;
    g.stroke();
  }
  g.clip();
  for (let j = 0; j < 4 + detail + tier(f.n); j++) {
    g.beginPath();
    const end = 0.79 + 0.2 * Math.sin(t * 9 + j * 11);
    for (let side of [-1, 1])
      for (let i = 0; i <= 22; i++) {
        const u = (end * (side < 0 ? i : 22 - i)) / 22;
        g.lineTo(
          u * r,
          u *
            r *
            w *
            (0.64 * Math.sin(j * 88) +
              0.19 * Math.sin(u * 19 - t * 16 + j) +
              side * 0.38 * Math.sin((u / end) * Math.PI)),
        );
      }
    g.fillStyle = ["#ff3321ae", "#ffad16de", "#fff4a8cc"][j % 3];
    g.fill();
  }
  for (let i = 0; i < density(25); i++) {
    const u = (i * 0.382 + t * 1.75) % 1,
      x = r * u,
      y = x * w * 0.9 * Math.sin(i * 17 + t * 3);
    line(x, y, x + 9, y - 2, "#fff3a1", 2 + 3 * u);
  }
}
export function meteor(f: Field, left: number) {
  const g = S.ctx,
    t = S.time,
    r = f.r,
    k = Math.min(1, left / 0.65),
    d = left * 480,
    size = r * 0.19;
  circle(f.x, f.y, size * (2 - k), "#10051da8");
  g.save();
  g.translate(f.x + Math.cos(-2) * d, f.y + Math.sin(-2) * d);
  g.rotate(-2);
  if (fx.trails)
    for (let i = 0; i <= 2 + trailDetail; i++) {
      const a = t * 14 + i * 78;
      g.beginPath();
      g.moveTo(0, -size);
      g.quadraticCurveTo(
        size * 2,
        size * Math.sin(a),
        size * (4 + Math.sin(a)),
        size * Math.cos(a),
      );
      g.lineTo(0, size);
      g.fillStyle = i % 2 ? "#ffbe423d" : "#ff562f73";
      g.fill();
    }
  g.scale(size, size);
  g.rotate(t * 3);
  pixelPoly(
    g,
    "#fdb855",
    -1,
    -0.35,
    -0.3,
    -1,
    0.74,
    -0.7,
    1,
    0.24,
    0.31,
    1,
    -0.77,
    0.67,
  );
  pixelPoly(
    g,
    "#6e2928",
    -0.85,
    -0.28,
    -0.24,
    -0.88,
    0.65,
    -0.57,
    0.82,
    0.22,
    0.28,
    0.84,
    -0.63,
    0.52,
  );
  pixelPoly(
    g,
    "#ff6c30",
    -0.67,
    0.51,
    -0.08,
    -0.13,
    -0.31,
    -0.93,
    0.19,
    -0.1,
    0.81,
    0.19,
    0.28,
    0.12,
  );
  pixelPoly(g, "#ffe5ab", -0.32, -0.98, 0.12, -0.16, -0.03, 0.03);
  g.restore();
}
export function singularity(f: Field) {
  const g = S.ctx,
    t = S.time,
    { x, y, r } = f,
    z = envelope(f.d - f.life, f.life, 0.23, 0.26),
    core = (24 + f.n * 2) * z;
  circle(x, y, r, "#974dff2d", 1.5);
  g.save();
  g.translate(x, y);
  glow(0, 0, core * 2.8, "#a12affb0");
  for (let i = 0; i < density(18 + 3 * f.n); i++) {
    const u = (i * 0.38197 + t * (0.42 + 0.06 * (i % 4))) % 1,
      b = i * 2.4 + u * u * 5,
      d = core + (r - core) * (1 - u * u);
    g.globalAlpha =
      z * flash() * (crowd() ? 0.4 : 0.85) * Math.sin(u * Math.PI);
    g.beginPath();
    g.arc(0, 0, d, b, b + 0.035 + 0.23 * u * u);
    g.strokeStyle = i % 3 ? "#c491ff" : "#fff2ff";
    g.lineWidth = 1 + u;
    g.stroke();
  }
  g.globalAlpha = crowd() ? 0.64 : 0.96;
  circle(0, 0, core, "#050313");
  circle(0, 0, core, "#f1cbff", 3);
  g.rotate(-0.43 + 0.15 * Math.sin(t * 2));
  g.scale(1, 0.31);
  for (let i = 0; i < 3 + tier(f.n); i++) {
    const a = t * (1.9 + i * 0.21) + i * 2.4;
    g.beginPath();
    g.arc(0, 0, core * (1.37 + 0.24 * i), a, a + 4);
    g.strokeStyle =
      evolved("hole") && i % 2
        ? "#d9dde2"
        : ["#9e42ff", "#ff8cd8", "#fff4ff"][i % 3];
    g.lineWidth = (8 - i * 0.8) * z + 0.1;
    g.stroke();
  }
  g.restore();
}
export function weather() {
  const p = S.p,
    m = p.mods,
    t = S.time,
    g = S.ctx;
  for (const [i, key] of Object.keys(m).entries()) {
    if (!m[key] || !evolved(key)) continue;
    const angle = t * 1.35 + i * 2.4;
    const point = offset(p, angle, 32 + (i % 4) * 3);
    arc(p, 32 + (i % 4) * 3, angle - 0.34, angle, "#b8bec6a0", 1.5);
    sparkle(point.x, point.y, 3 + Math.sin(angle * 3), "#ffffff");
  }
  if (m.frost) {
    const r = geo(108 + 18 * m.frost);
    circle(p.x, p.y, r, "#76daff70", 2);
    for (let i = 0; i < 2 + tier(m.frost); i++)
      arc(p, r - i * 3, t + i * 2, t + i * 2 + 1, "#76daff55", 1.5);
    for (let i = 0; i < density(evolved("frost") ? 85 : 32); i++) {
      const a = t * (0.35 + 0.11 * (i % 5)) + i * 2.39,
        d = r * (0.48 + 0.46 * Math.sin(i * 17 + t * 0.8)),
        x = p.x + d * Math.cos(a),
        y = p.y + d * Math.sin(a);
      if (i % 5)
        line(x, y, x - Math.sin(a) * 5, y + Math.cos(a) * 5, "#aaf4ff9d", 1.5);
      else sparkle(x, y, 5, evolved("frost") ? "#ffffff" : "#ddffff");
    }
  }
  if (m.atom) {
    const u = S.charge / 100;
    arc(p, 33, -tau / 4, -tau / 4 + u * tau, "#baff69", 3);
    glow(p.x, p.y, 25 + u * (37 + 8 * Math.sin(t * 13)), "#a2ff4270");
    for (let j = 0; j < 3; j++) {
      const a = (j * tau) / 3 + t * 2;
      arc(p, 39 + u * 5, a, a + u, "#caff75af", 2 + tier(m.atom));
    }
  }
  if (m.star) {
    const count = tier(m.star) + 2,
      r = 76 + 10 * m.star;
    for (let j = 0; j < count; j++) {
      const a = t * 2 + (j * tau) / count,
        o = offset(p, a, r),
        b = offset(p, a + tau / count, r);
      if (evolved("star")) line(o.x, o.y, b.x, b.y, "#d9dde284", 1.6);
      orbital(p, a, r, evolved("star") ? "#d9dde2" : "#ff8ade");
      glow(o.x, o.y, 24, evolved("star") ? "#f1f3f5ce" : "#ff73e5ce");
      sparkle(
        o.x,
        o.y,
        14 + 2 * Math.sin(t * 6 + j),
        evolved("star") ? "#ffffff" : "#fff9a6",
      );
      if (m.star >= 5) circle(o.x, o.y, 7, "#fff", 1);
    }
  }
  if (m.dragon)
    for (let i = 0; i < (evolved("dragon") ? 2 : 1); i++) serpent(m.dragon, i);
}
export function element(f: Field) {
  const { x, y, r, c, a, kind: k, life } = f,
    g = S.ctx,
    t = S.time,
    age = f.d - life,
    z = envelope(age, life);
  if (k === "dragon") breath(f);
  if (k === "hole") singularity(f);
  if (k === "pulse" && f.radius > 0) {
    const d = f.radius;
    g.globalAlpha *= 0.3 + 0.7 * ease(life / 0.14);
    circle(x, y, d, c, 5);
    circle(x, y, d * 0.97, "#fff", 1.5);
    for (let i = 0; i < 3 + tier(S.p.mods.nova); i++)
      arc(f, d * 0.9, t * 5 + i * 2, t * 5 + i * 2 + 0.8, c + "a3", 4);
    glow(x, y, Math.min(126, d), c + "95");
  }
  if (k === "trail" || k === "ghost") {
    g.save();
    const ghost = k === "ghost",
      q = f.a + t * 0.65;
    if (ghost) orbital(S.p, q, r, c, 1, 0.4);
    g.translate(x, y);
    if (ghost) {
      const recoil = ease((f.next - (0.59 - f.n * 0.041)) / 0.11);
      g.globalAlpha *= z * (0.84 + 0.15 * Math.sin(6 * t + a));
      g.rotate(0.15 * Math.sin(q) + 0.23 * recoil);
      if (recoil) glow(0, 0, 28, "#ba58ff88");
      arc({ x: 0, y: 0 }, 20, t * 4 + a, t * 4 + a + 4, c, 2);
      if (fx.particles && z < 1)
        for (let i = 0; i < 6; i++) {
          const d = 18 + 32 * (1 - z);
          sparkle(d * Math.cos(i + t), d * Math.sin(i + t), 5, c);
        }
      if (recoil) impact(12, 0, 0, c, 9 * recoil);
    } else {
      circle(0, 0, r, c + "25");
      g.globalAlpha *= fx.trails ? life * 0.46 : 0;
    }
    g.scale(0.65, 0.65);
    model(g, S.p.hero, t, { moving: true });
    g.restore();
  }
  if (k === "ice" && fx.particles && life < 0.18) {
    for (let j = -1; j <= 1; j++) {
      const v = offset(f, a + j * 0.66, 45 * (1 - life / 0.18));
      sparkle(v.x, v.y, (8 * life) / 0.18, "#d7ffff");
    }
  }
  if (k === "ice") {
    g.translate(x, y);
    g.rotate(a);
    g.scale(z + 0.04, z + 0.04);
    pixelPoly(g, "#234778", -15, 0, -6, -10, 32, 0, -6, 10);
    pixelPoly(g, c, -14, 0, -5, -8, 32, 0, -5, 7);
    if (evolved("frost"))
      pixelPoly(g, "#b8eaff", -9, -4, 8, -14, 2, -3, 8, 14, -9, 4);
    pixelPoly(g, "#fff", -9, 0, 32, 0, -9, 5);
  }
  if (k === "chrono") {
    g.globalAlpha *= 0.35 + 0.65 * z;
    circle(x, y, r, "#60fff614");
    circle(x, y, r, c, 2);
    const turns = evolved("chrono")
      ? (Math.floor(age * 2) * tau) / 60
      : age * 0.7;
    for (let i = 0; i < 60; i++) {
      if (i % 5 && (!detail || f.n < 3)) continue;
      const b = (i * tau) / 60 + turns * 0.12,
        o = offset(f, b, r),
        v = offset(f, b, r - (i % 5 ? 5 : 17));
      line(o.x, o.y, v.x, v.y, i % 5 ? "#a27aff" : c, i % 5 ? 1 : 3);
    }
    arc(f, r * (0.7 + 0.3 * z), turns, turns + 5, "#b19eff", 2);
    for (let j = 1; j <= 2; j++) {
      const o = offset(f, turns * j, r * (0.38 + j * 0.21));
      line(x, y, o.x, o.y, c + "99", 2);
    }
  }
  if (k === "zone" || k === "meteor" || k === "atom" || k === "core") {
    const zone = k === "zone";
    g.globalAlpha *= zone ? z : 0.85;
    circle(x, y, r, c + "10");
    circle(x, y, r, c + "9a", 2);
    if (!zone) {
      const u = life / f.d;
      if (k === "atom") {
        for (let i = 0; i < 3; i++) {
          const a = (i * tau) / 3 + u;
          arc(
            f,
            r * (0.28 + 0.58 * u),
            a,
            a + tau / 6,
            c,
            Math.max(1, r * 0.12 * u),
          );
        }
      } else circle(x, y, r * u, c, 2);
      glow(x, y, (1 - life / f.d) * r * 0.48, c + "48");
      if (k === "meteor") meteor(f, life);
    } else {
      for (let j = 0; j < density(11); j++) {
        const u = (t + j * 0.37) % 1,
          o = offset(f, j * 2.39, r * (0.35 + 0.48 * Math.sin(j * 45)));
        g.globalAlpha = z * (crowd() ? 0.22 : 0.62) * Math.sin(u * Math.PI);
        glow(o.x, o.y - u * 24, 23, c + "cc");
        line(o.x, o.y - u * 24, o.x + 2, o.y - u * 24 - 8, c, 2);
      }
    }
  }
}
export function shock(f: Ring) {
  const t = 1 - f.life / f.d,
    { x, y, col: c } = f,
    r = f.r * (1 - (1 - t) ** 3),
    g = S.ctx;
  g.save();
  g.globalAlpha = (1 - t) * (crowd() ? 0.28 : 0.75) * flash();
  circle(x, y, r, c, 4);
  circle(x, y, r * 0.94, "#fff", 1.4);
  if (c === "#53ff96" || c === "#4cff91") {
    g.translate(x, y);
    const scale = 0.45 + 1.6 * t;
    g.scale(scale, scale);
    g.beginPath();
    g.moveTo(0, 29);
    g.bezierCurveTo(-66, -20, -15, -40, 0, -18);
    g.bezierCurveTo(15, -40, 66, -20, 0, 29);
    g.strokeStyle = c;
    g.lineWidth = 3;
    g.stroke();
    g.restore();
    return;
  }
  if (c === "#ffb35a")
    for (let i = 0; i < 6; i++)
      arc(f, r * 0.77, (i * tau) / 6, (i * tau) / 6 + 0.81, "#ffe779", 4);
  if (f.r > 80) {
    glow(x, y, r * 0.85, c + "80");
    if (f.d === 0.52 || f.d === 0.6 || f.r >= 260) {
      glow(x, y, Math.min(130, r), "#fffbd897");
      for (let i = 0; i < density(f.r > 200 ? 13 : 7); i++) {
        const a = i * 2.39,
          d = r * (0.46 + 0.25 * Math.sin(i * 18)),
          X = x + Math.cos(a) * d,
          Y = y + Math.sin(a) * d;
        g.globalAlpha = (1 - t) * flash() * (crowd() ? 0.23 : 0.65);
        glow(
          X,
          Y - t * 24,
          Math.min(76, r * 0.42),
          t > 0.55 ? "#a294b473" : c + "97",
        );
        line(
          X,
          Y,
          X + Math.cos(a) * r * 0.17,
          Y + Math.sin(a) * r * 0.17,
          c,
          2,
        );
      }
    }
  }
  g.restore();
}
