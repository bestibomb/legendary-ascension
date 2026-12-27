import { detail, trailDetail } from "./quality";
import { S } from "../game/state";
import { tier } from "../abilities/balance";
import { evolved } from "../abilities/catalog";
import { line, gradient, surface } from "./drawing";
import { glow } from "./sprites";
import { fx, crowd, flash, density, ease, envelope } from "./quality";
import { tau } from "../game/math";
const strips = new Map<string, HTMLCanvasElement>();
function strip(c: string) {
  if (!strips.has(c)) {
    const tile = surface(2, 128),
      g = tile.getContext("2d")!;
    g.fillStyle = gradient(g, 0, 128, [
      c + "00",
      c + "0a",
      c + "34",
      c + "b0",
      "#ffffff",
      c + "b0",
      c + "34",
      c + "0a",
      c + "00",
    ]);
    g.fillRect(0, 0, 2, 128);
    strips.set(c, tile);
  }
  return strips.get(c)!;
}
export function sparkle(x: number, y: number, r: number, c: string) {
  const g = S.ctx;
  g.save();
  g.translate(x, y);
  g.rotate(S.time * 2 + x * 0.001);
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      d = i % 2 ? r * 0.17 : r;
    g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
  }
  g.fillStyle = c;
  g.fill();
  g.restore();
}
export function impact(
  x: number,
  y: number,
  a: number,
  c: string,
  size: number,
) {
  const g = S.ctx;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.globalAlpha *= flash();
  glow(0, 0, size * 2, c + "b0");
  sparkle(0, 0, size * 0.8, "#fff");
  for (let i = 0; i < density(5); i++) {
    const u = (S.time * 5 + i * 0.37) % 1,
      b = Math.sin(i * 17) * 1.3,
      d = size * (0.35 + u * 1.6);
    line(
      Math.cos(b) * d,
      Math.sin(b) * d,
      Math.cos(b) * (d + size * (1 - u)),
      Math.sin(b) * (d + size * (1 - u)),
      c,
      1.7,
    );
  }
  g.restore();
}
export function stream(f: Field, a: number, c: string, w: number) {
  const g = S.ctx,
    t = S.time,
    r = f.r,
    host = f.hostile,
    age = f.d - f.life - (f.delay || 0),
    blast = f.kind === "blast",
    stage = host ? 2 : tier(f.n || 10),
    divine = host ? f.owner.id === 7 : evolved("laser");
  if (divine) c = "#d9dde2";
  g.save();
  g.translate(f.x, f.y);
  g.rotate(a);
  if (age < 0) {
    g.fillStyle = "#ff345629";
    g.fillRect(0, -w / 2, r, w);
    line(0, 0, r, 0, "#ff5472", 2);
    for (let x = (t * 140) % 45; x < r; x += 45) {
      line(x, -5, x + 6, 0, "#fff2a1", 2);
      line(x, 5, x + 6, 0, "#fff2a1", 2);
    }
    glow(0, 0, 40 + 35 * ease(1 + age), "#ff394fbe");
    g.restore();
    return;
  }
  const power = envelope(age, f.life, blast ? 0.05 : 0.14, blast ? 0.21 : 0.16),
    width = w * (0.12 + 0.88 * power),
    phase = t * 13;
  if (host || fx.boxes) {
    for (const sign of [-1, 1])
      line(
        0,
        (sign * w) / 2,
        r,
        (sign * w) / 2,
        fx.boxes ? "#8bff33" : divine ? "#ffffff" : "#ff385c",
        host ? 2 : 1,
      );
  }
  g.globalAlpha *= 0.55 + 0.45 * power;
  if (fx.trails && !blast && trailDetail && f.turn !== 0) {
    g.save();
    g.rotate(-0.045 * Math.sign(f.turn ?? 1));
    line(0, 0, r, 0, c + "2a", width * 0.66);
    g.restore();
  }
  g.imageSmoothingEnabled = true;
  const h = width * (detail ? 3.5 : 1.6);
  g.drawImage(strip(c), 0, -h / 2, r, h);
  if (!host && detail > 1 && !fx.dim) g.globalCompositeOperation = "lighter";
  line(
    0,
    0,
    r,
    0,
    divine ? "#50565e" : host ? "#ff6934" : c + "53",
    Math.max(1, width * 0.58),
  );
  line(0, 0, r, 0, fx.dim ? "#ffdfce" : "#ffffff", Math.max(1.3, width * 0.23));
  if (detail > 0) {
    for (let j = 0; j <= detail; j++) {
      const u = (t * 1.1 + j / (detail + 1)) % 1;
      g.save();
      g.translate(r * u, 0);
      g.scale(2, 0.65);
      g.globalAlpha *= Math.sin(u * Math.PI) * 0.68;
      glow(0, 0, Math.min(32, 1.14 * width), divine ? "#ffffff9f" : c + "99");
      g.restore();
    }
  }
  const bands = 1 + Math.min(stage, detail) + (blast ? 2 : 0);
  for (let i = 0; i < bands; i++) {
    g.beginPath();
    for (let j = 0; j <= 24; j++) {
      const u = j / 24;
      g.lineTo(
        r * u,
        width *
          (0.31 + 0.055 * i) *
          Math.sin(
            phase - u * 16 + i * 2 + 0.6 * Math.sin(u * 19 - phase * 0.43),
          ) *
          Math.sin(u * Math.PI),
      );
    }
    g.lineWidth = blast ? 3 : 1.25;
    g.strokeStyle = divine ? "#f1f3f5bb" : "#fff7ddaa";
    g.stroke();
  }
  for (let i = 0; i < density(6 + stage * 2); i++) {
    const u = (i * 0.618 + t * 1.56) % 1,
      x = r * u,
      y = width * Math.sin(i * 43 + t * 4) * 0.69;
    line(
      x,
      y,
      Math.min(r, x + 5 + 26 * Math.sin(Math.PI * u)),
      y,
      i % 2 || divine ? "#ffffff" : "#ffdea1",
      i % 3 ? 1 : 2,
    );
  }
  impact(r, 0, 0, c, Math.min(width + 3, 23));
  glow(0, 0, 34 + width, c + "bb");
  if (!host) {
    let budget = 5;
    const cs = Math.cos(a),
      sn = Math.sin(a);
    for (const e of S.enemies) {
      if (e.flash <= 0) continue;
      const dx = e.x - f.x,
        dy = e.y - f.y,
        x = dx * cs + dy * sn,
        y = dy * cs - dx * sn;
      if (x >= 0 && x < r && Math.abs(y) < e.r + w / 2) {
        impact(x, y * 0.5, 0, c, 11);
        if (!--budget) break;
      }
    }
  }
  g.restore();
}
// A stable local coordinate frame fixes each endpoint. Each fork inherits its parent's path.
export function discharge(
  x: number,
  y: number,
  X: number,
  Y: number,
  age: number,
  life: number,
  strong = false,
  level = 1,
  host = false,
) {
  if (age < 0 || life <= 0) return;
  const g = S.ctx,
    len = Math.hypot(X - x, Y - y),
    seed = x * 0.19 + Y * 0.037,
    stage = tier(level);
  if (len < 1) return;
  g.save();
  g.translate(x, y);
  g.rotate(Math.atan2(Y - y, X - x));
  const build = ease(age / 0.029),
    bright = 1 - ease(age / 0.085);
  g.globalAlpha *=
    (crowd() && !host ? 0.52 : 1) *
    ease(life / 0.115) *
    (0.72 + 0.28 * bright) *
    flash();
  g.lineJoin = "round";
  const steps = Math.max(6, Math.min(54, Math.ceil(len / (detail ? 13 : 24)))),
    amp = Math.min(len * 0.13, strong ? 37 : 16);
  function ordinate(u: number) {
    const p = u * steps;
    return (
      Math.sin(Math.PI * u) *
      amp *
      (0.58 *
        Math.sin(p * 1.91 + seed + age * 7 + Math.sin(4.4 * p + seed) * 1.58) +
        0.62 * Math.sin(p * 0.51 - seed - age * 5) +
        0.46 * Math.cos(p * 3.51 + seed + age * 11))
    );
  }
  const color = host ? "#ff548e" : strong ? "#ffc756" : "#5daaff";
  g.beginPath();
  g.moveTo(0, 0);
  for (let i = 1; i <= steps; i++) {
    const u = Math.min(i / steps, build);
    g.lineTo(len * u, ordinate(u));
    if (u === build) break;
  }
  const stroke = (c: string, w: number) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  };
  if (detail && (host || !crowd()))
    stroke(host ? "#ff3e583b" : color + "36", strong ? 18 : 8);
  stroke(color + "95", strong ? 9 : 5);
  stroke("#edffff", (strong ? 3.8 : 1.75) + bright * 1.4);
  g.beginPath();
  for (let j = 0; j < Math.min(2 + stage + detail, Math.ceil(len / 36)); j++) {
    const u =
      Math.max(1, Math.floor(((0.15 + j * 0.237) % 0.88) * steps)) / steps;
    if (u > build) continue;
    let bx = u * len,
      by = ordinate(u);
    g.moveTo(bx, by);
    for (let k = 0; k < 6; k++) {
      bx += Math.min(13, len * 0.055) * (1 + 0.63 * Math.cos(k + seed));
      by +=
        (j % 2 ? 1 : -1) *
        (3 + Math.min(len * 0.04, 10) * Math.sin(k * 14 + seed + age * 5));
      g.lineTo(bx, by);
      if (k === 2 && detail > 1) {
        g.lineTo(bx + 4, by - 9);
        g.lineTo(bx + 17, by - 14);
        g.moveTo(bx, by);
      }
    }
  }
  stroke(color, 2);
  stroke("#e7ffff", 0.72);
  if (build > 0.8) impact(len, 0, 0, color, strong ? 27 : 13);
  g.restore();
}
export function network() {
  const g = S.ctx;
  if (evolved("thunder") && detail) {
    g.save();
    g.globalAlpha *= 0.18 * flash();
    glow(S.p.x, S.p.y, 510, "#3958ff91");
    for (let i = 0; i < density(26); i++) {
      const u = (S.time * 0.75 + i * 0.43) % 1;
      sparkle(
        S.p.x + 470 * Math.sin(i * 23),
        S.p.y + 650 * (u - 0.5),
        4 * Math.sin(u * Math.PI),
        "#c9ffff",
      );
    }
    g.restore();
  }
  let order = 0;
  for (const a of S.arcs) {
    const p = a.line,
      sky = a.sky;
    if (sky) {
      const age = 0.2 - a.life;
      glow(p[3][0], p[3][1], 75, "#458cff66");
      discharge(
        p[0][0],
        p[0][1],
        p[3][0],
        p[3][1],
        age,
        a.life,
        true,
        S.p.mods.thunder,
      );
      for (let i = 4; i < p.length; i++)
        discharge(
          p[i - 1][0],
          p[i - 1][1],
          p[i][0],
          p[i][1],
          age - 0.012 * (i - 3),
          a.life,
          false,
          S.p.mods.thunder,
        );
    } else {
      discharge(
        p[0][0],
        p[0][1],
        p[8][0],
        p[8][1],
        0.22 - a.life - order++ * 0.005,
        a.life,
        false,
        S.p.mods.bolt,
      );
    }
  }
}
