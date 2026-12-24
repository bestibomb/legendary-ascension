import { tau } from "../game/math";
import { density, fx } from "../render/quality";
import { randomSeed, type World } from "./registry";
function poly(g: Ctx, fill: Paint, ...v: number[]) {
  g.beginPath();
  for (let i = 0; i < v.length; i += 2) g.lineTo(v[i], v[i + 1]);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}
function orbit(
  g: Ctx,
  x: number,
  y: number,
  r: number,
  c: string,
  width = 1,
  start = 0,
  len = tau,
) {
  g.strokeStyle = c;
  g.lineWidth = width;
  g.beginPath();
  g.arc(x, y, r, start, start + len);
  g.stroke();
}
function light(g: Ctx, x: number, y: number, r: number, c: string) {
  const l = g.createRadialGradient(x, y, 0, x, y, r);
  l.addColorStop(0, c);
  l.addColorStop(1, c.slice(0, 7) + "00");
  g.fillStyle = l;
  g.fillRect(x - r, y - r, 2 * r, 2 * r);
}
const cache = new Map<string, HTMLCanvasElement>();
function stone(w: World, variant: number) {
  const key = w.id + variant;
  if (cache.has(key)) return cache.get(key)!;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 320;
  const g = canvas.getContext("2d")!,
    [base, edge, c] = w.palette,
    id = w.id,
    r = randomSeed(61 + variant * 543);
  g.fillStyle = base;
  g.fillRect(0, 0, 320, 320);
  for (let i = 0; i < 16; i++) {
    const x = (i % 4) * 80,
      y = Math.floor(i / 4) * 80;
    g.save();
    g.translate(x, y);
    if (["sky", "cyber", "ice", "arena"].includes(id)) {
      g.strokeStyle = edge;
      g.lineWidth = 1;
      g.strokeRect(1, 1, 78, 78);
      if (id === "sky" || id === "ice") {
        const marble = g.createLinearGradient(0, 0, 80, 74);
        marble.addColorStop(0, c + "12");
        marble.addColorStop(
          0.4,
          c + (id === "sky" && (x + y) % 160 ? "43" : "21"),
        );
        marble.addColorStop(1, c + "03");
        g.fillStyle = marble;
        g.fillRect(2, 2, 76, 76);
        for (let j = 0; j < 4; j++) {
          const a = r() * 60;
          poly(
            g,
            c + "12",
            0,
            a,
            32,
            a - 9,
            43,
            a,
            80,
            a + 12,
            45,
            a + 2,
            32,
            a - 7,
          );
        }
      } else if (id === "cyber") {
        poly(g, edge + "77", 5, 5, 62, 5, 75, 18, 75, 75, 15, 75, 5, 65);
        g.fillStyle = base;
        g.fillRect(14, 18, 52, 5);
        for (let z = 0; z < 5; z++) g.fillRect(16 + z * 6, 56, 3, 10);
      }
    } else if (id === "toxic") {
      light(g, 35, 40, 67, edge + "bb");
      for (let j = 0; j < 6; j++) {
        g.strokeStyle = base + "97";
        g.lineWidth = 2 + r() * 4;
        g.beginPath();
        g.moveTo(0, 25 + j * 5);
        g.bezierCurveTo(51, r() * 79, 36, r() * 80, 80, 25 + j * 5);
        g.stroke();
      }
    } else {
      const a = r() * 24,
        b = r() * 31;
      poly(
        g,
        edge + (id === "fire" ? "62" : "42"),
        a,
        4,
        77,
        b,
        65,
        56,
        32,
        76,
        4,
        49,
      );
      poly(g, base + "dd", a, 6, 74, b + 1, 60, 52, 31, 71, 7, 48);
      poly(g, c + "24", a, 4, 77, b, 62, b, 28, 12);
    }
    g.restore();
  }
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = i % 3 ? "#00000022" : c + "10";
    g.fillRect(r() * 320, r() * 320, r() * 4, 1);
  }
  cache.set(key, canvas);
  return canvas;
}
export function landscape(
  g: Ctx,
  w: World,
  cam: Point,
  hw: number,
  hh: number,
  t: number,
  seed: number,
  event = 0,
  stress = false,
) {
  const id = w.id,
    [base, edge, c] = w.palette;
  g.save();
  g.beginPath();
  g.rect(-w.bound, -w.bound, 2 * w.bound, 2 * w.bound);
  g.clip();
  for (
    let i = Math.floor((cam.x - hw - 40) / 320);
    i <= (cam.x + hw + 40) / 320;
    i++
  )
    for (
      let j = Math.floor((cam.y - hh - 40) / 320);
      j <= (cam.y + hh + 40) / 320;
      j++
    ) {
      const r = randomSeed(
        Math.imul(i, 15485863) ^ Math.imul(j, 32452843) ^ seed,
      );
      g.save();
      g.translate(i * 320, j * 320);
      g.save();
      g.translate(160, 160);
      g.rotate((Math.floor(r() * 4) * tau) / 4);
      g.drawImage(stone(w, Math.floor(r() * 5)), -160, -160);
      g.restore();
      const phase = r() * tau + t,
        x = 58 + r() * 200,
        y = 72 + r() * 177;
      g.globalAlpha = 0.57 + Math.sin(phase) * 0.09;
      if (id === "fire" || id === "cyber") {
        g.save();
        if (id === "cyber" && i % 2) (g.scale(1, -1), g.translate(0, -320));
        g.beginPath();
        g.moveTo(0, 160);
        for (let k = 1; k <= 10; k++)
          g.lineTo(
            k * 32,
            k === 10
              ? 160
              : 160 +
                  (id === "fire" ? (r() - 0.5) * 95 : k > 3 && k < 8 ? 32 : 0),
          );
        g.strokeStyle = edge;
        g.lineWidth = id === "fire" ? 17 : 8;
        g.stroke();
        g.strokeStyle = id === "fire" ? "#d94416" : c + "55";
        g.lineWidth = id === "fire" ? 6 : 2;
        g.stroke();
        g.setLineDash([12, 36, 3, 14]);
        g.lineDashOffset = -t * 33;
        g.strokeStyle = c;
        g.lineWidth = 2;
        g.stroke();
        g.restore();
      }
      g.translate(x, y);
      if (id === "void" || id === "fire" || id === "toxic") g.rotate(r() * tau);
      if (id === "void" && r() < 0.5) {
        for (let j = 0; j < 9; j++) {
          const a = r() * 173 - 80,
            b = r() * 170 - 80;
          poly(g, edge, a, b, a + 12, b + 7, a + 4, b + 15);
        }
        g.restore();
        continue;
      }
      if ((id === "ice" && r() < 0.5) || (id === "fire" && r() < 0.35)) {
        g.fillStyle = edge;
        g.fillRect(-21, -47, 42, 60);
        for (let j = 0; j < 4; j++) {
          g.fillStyle = c + "44";
          g.fillRect(j * 10 - 18, -43, 3, 53);
        }
        g.fillStyle = base;
        g.fillRect(-25, -55, 50, 12);
        g.fillRect(-25, 7, 50, 12);
        poly(g, c + "88", -25, -55, 25, -55, 19, -51, -20, -47);
        g.restore();
        continue;
      }
      if (fx.quality || stress) light(g, 0, 0, 96, c + "32");
      if (id === "fire" || id === "ice") {
        for (let k = 0; k < 5; k++) {
          const a = k * 13 - 30,
            h = 14 + r() * (id === "ice" ? 60 : 29);
          poly(g, edge, a, 7, a + 6, -h, a + 19, -h * 0.68, a + 21, 4);
          poly(g, c + "73", a, 6, a + 6, -h, a + 10, -h * 0.48, a + 8, 4);
          poly(
            g,
            base + "cc",
            a + 8,
            4,
            a + 10,
            -h * 0.48,
            a + 19,
            -h * 0.68,
            a + 21,
            4,
          );
        }
      } else if (id === "toxic") {
        for (let k = 0; k < 7; k++) {
          const a = r() * 90 - 45,
            b = r() * 48 - 20,
            h = 5 + r() * 14;
          g.fillStyle = edge;
          g.fillRect(a - 2, b, 5, h);
          g.beginPath();
          g.ellipse(a, b, h, h * 0.54, 0, 0, tau);
          g.fillStyle = "#459b65";
          g.fill();
          orbit(g, a, b, h * 0.26, c, 2);
          orbit(g, a, b, 4 + 4 * Math.sin(phase + k), c + "88");
        }
      } else if (id === "sky" || id === "void" || id === "cyber") {
        if (id === "sky") {
          g.fillStyle = "#11131c";
          g.fillRect(-18, -87, 36, 87);
          g.fillStyle = "#afb9ce77";
          g.fillRect(-16, -87, 7, 87);
          g.fillRect(-24, -88, 48, 8);
        }
        g.rotate(phase * 0.23);
        orbit(g, 0, 0, 44, c + "99", 2);
        orbit(g, 0, 0, 49, c + "55");
        for (let k = 0; k < 12; k++) {
          g.rotate(tau / 12);
          poly(
            g,
            k % 2 ? edge : c + "88",
            -6,
            32,
            0,
            id === "void" ? 62 : 45,
            6,
            32,
          );
        }
        if (id === "void") light(g, 0, 0, 44, "#02010eff");
        if (id === "cyber") orbit(g, 0, 0, 20, "#fb50bd", 3, phase, 2);
      }
      g.restore();
    }
  const n = Math.min(
    300,
    density(w.particles * (1 + event * 1.6) * (stress ? 5 : 1)),
  );
  const wrap = (v: number, l: number) => (((v % l) + l) % l) - l / 2;
  g.fillStyle = c;
  for (let i = 0; i < n; i++) {
    const x =
      cam.x +
      wrap(
        i * 947.23 -
          cam.x * 0.51 +
          t * (id === "ice" ? 57 : 7) +
          7 * Math.cos(i + t),
        hw * 2,
      );
    const y =
      cam.y +
      wrap(
        i * 277.7 -
          cam.y * 0.51 +
          t * (id === "ice" ? 41 : id === "void" ? 2 : -23),
        hh * 2,
      );
    g.globalAlpha = 0.45 + 0.3 * Math.sin(i + t);
    g.fillRect(x, y, id === "ice" ? 5 : 2, 2);
    if (id === "fire" && i % 4 === 0) light(g, x, y, 23, "#b4847844");
  }
  g.globalAlpha = 1;
  g.strokeStyle = c;
  g.lineWidth = 7;
  g.strokeRect(-w.bound, -w.bound, 2 * w.bound, 2 * w.bound);
  g.restore();
}
// Normalised silhouettes shared by the atlas and the arena.
export function portrait(
  g: Ctx,
  w: World,
  slot: number,
  x: number,
  y: number,
  r: number,
  t: number,
  stage = 1,
  flash = false,
) {
  const boss = slot === 3,
    id = w.id,
    c = w.palette[2],
    edge = w.palette[1],
    dark = "#070813",
    beat = Math.sin(t * 3);
  g.save();
  g.translate(x, y + beat * r * 0.045);
  g.scale(r / 32, r / 32);
  const steel = g.createLinearGradient(-24, -16, 23, 23);
  for (const [i, col] of [dark, edge, c, edge, dark].entries())
    steel.addColorStop([0, 0.27, 0.39, 0.57, 1][i], col);
  if (slot === 0) {
    g.scale(1, 0.83);
  }
  if (boss || slot === 1) orbit(g, 0, 0, 34, c + "99", 1.5, t, 4.7);
  for (const sign of [-1, 1]) {
    g.save();
    g.scale(sign, 1);
    if (id === "sky" || id === "ice") {
      for (let j = 0; j < (boss ? 5 : slot + 1); j++) {
        const length = (boss ? 53 + stage * 5 : 31) + beat * 3 - j * 3;
        poly(g, steel, 10, -10, length, -42 + j * 12, 32, j * 10, 12, 11);
        poly(g, c, 13, -8, length, -42 + j * 12, 28, -10 + j * 5);
      }
      if (id === "ice") poly(g, c, 0, -15, 4, -42, 10, -24, 24, -37, 17, -12);
    } else if (id === "toxic" || id === "void") {
      for (let i = 0; i < (boss ? stage + 2 : slot + 1); i++) {
        g.beginPath();
        g.moveTo(10, 0);
        g.bezierCurveTo(
          48,
          -45 + i * 13,
          12,
          26,
          38 + 9 * Math.sin(t * 4 + i),
          i * 13 - 12,
        );
        g.strokeStyle = steel;
        g.lineWidth = 7;
        g.stroke();
        g.strokeStyle = c;
        g.lineWidth = 1;
        g.stroke();
      }
    } else if (id === "cyber") {
      g.translate(26, 3);
      g.rotate(0.26 * beat);
      g.fillStyle = steel;
      g.fillRect(-9, -16, 19, 32);
      g.fillStyle = c;
      g.fillRect(-6, 7, 13, 4);
      orbit(g, 0, -13, slot === 0 ? 13 : 8, c, 3, t * 6, 4);
    } else {
      poly(g, steel, 8, -20, 31, -34, 27, -11, 39, 9, 20, 20, 10, 5);
      poly(g, c, 14, -13, 28, -27, 19, -7, 31, 9);
    }
    g.restore();
  }
  const sides = boss
    ? ((
        { fire: 7, ice: 6, cyber: 8, toxic: 12, void: 5, sky: 4 } as Record<
          string,
          number
        >
      )[id] ?? 8)
    : [3, 6, 4][slot];
  g.save();
  g.rotate(slot === 2 ? t * 0.6 : 0);
  g.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = (tau * i) / sides - Math.PI / 2;
    g.lineTo(26 * Math.cos(a), 26 * Math.sin(a));
  }
  g.closePath();
  g.fillStyle = steel;
  g.fill();
  g.strokeStyle = c;
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  if (boss)
    for (let j = 0; j < stage; j++)
      orbit(g, 0, 0, 38 + 4 * j, c, 1.4, j * 2 + t * (j % 2 ? -1 : 1), 3.7);
  if (boss) {
    for (const sign of [-1, 1]) {
      g.save();
      g.scale(sign, 1);
      if (id === "fire") {
        g.translate(0, beat * 2);
        poly(g, steel, 4, -18, 14, -34, 33, -29, 42, -7, 34, 11, 19, 4);
        poly(g, dark, 23, 4, 36, -4, 45, 19, 28, 25, 20, 16);
        poly(g, c, 24, 7, 32, 12, 43, 9, 32, 16);
      } else if (id === "ice") {
        poly(g, steel, 6, 9, 22, 6, 27, 42, 11, 31, 0, 45);
        poly(g, c, 3, -23, 12, -46, 16, -24, 31, -40, 21, -14);
        for (let j = 0; j < 3; j++) {
          const z = t * 1.35 + j * 2.09,
            dx = 33 + Math.sin(z) * 8,
            dy = Math.cos(z) * 25;
          poly(g, c, dx, dy - 8, dx + 4, dy, dx, dy + 7, dx - 3, dy);
        }
      } else if (id === "cyber") {
        g.translate(24, 0);
        g.rotate(sign * Math.sin(t * 2) * 0.34);
        g.fillStyle = steel;
        g.fillRect(1, -6, 19, 12);
        g.fillRect(12, -17, 13, 39);
        orbit(g, 18, -5, 9, c, 2, t * 3, 4);
        for (let i = 0; i < stage; i++) {
          g.fillStyle = c;
          g.fillRect(13, i * 4 + 8, 9, 2);
        }
      } else if (id === "sky") {
        g.rotate(beat * 0.07);
        poly(g, steel, 4, -11, 11, -29, 22, -36, 11, -12, 30, 7, 15, 32, 3, 14);
        poly(g, c, 13, 3, 24, 9, 14, 25, 17, 10);
        if (stage === 4) orbit(g, 24, 0, 24, c, 2, t, 4);
      } else if (id === "toxic") {
        for (let j = 0; j < 4; j++) {
          const h = j * 12 - 18;
          poly(g, steel, 8, h, 26, h - 8, 32, h + 8, 14, h + 9);
          orbit(g, 23, h, 3, c, 1);
        }
      }
      g.restore();
    }
  } else if (slot === 0 && (id === "fire" || id === "ice" || id === "toxic")) {
    for (const sign of [-1, 1]) {
      g.save();
      g.scale(sign, 1);
      poly(g, edge, 2, -14, 23, -34, 19, 2, 9, 24, 4, 12);
      poly(g, c, 3, -6, 18, -14, 10, -3);
      poly(g, "#fff", 8, 8, 15, 7, 9, 21);
      g.restore();
    }
  } else if (slot === 2 && id === "cyber") {
    g.fillStyle = steel;
    g.fillRect(-6, -38, 12, 32);
    g.fillStyle = c;
    g.fillRect(-4, -38, 8, 4);
  }
  if (flash) orbit(g, 0, 0, 26, "#ffffffaa", 3);
  if (boss && id === "fire") {
    for (let i = 0; i < stage * 3; i++) {
      g.rotate(tau / (stage * 3));
      poly(g, c, 2, 0, 15, 4, 26, -2, 15, 7);
    }
  }
  if (boss && id === "void")
    for (let i = 0; i < 6; i++) {
      g.save();
      g.rotate((i * tau) / 6 + t * 0.47);
      poly(g, steel, 28, 2, 39, 7, 34, 14, 26, 8);
      g.restore();
    }
  if (boss && id === "toxic")
    for (let i = 0; i <= stage; i++)
      light(g, 17 * Math.cos(t + i * 2), 17 * Math.sin(t + i * 2), 8, c);
  const core = 6 + (boss ? stage * 2 : 0) + beat;
  light(g, 0, 0, 24, c + "dc");
  orbit(g, 0, 0, core, dark, 5);
  orbit(g, 0, 0, core, c, 2);
  g.fillStyle = id === "void" ? dark : "#fff";
  g.beginPath();
  g.arc(0, 0, core * 0.74, 0, tau);
  g.fill();
  g.restore();
}
