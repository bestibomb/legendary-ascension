import { drawHero } from "../heroes/art";
import { size, hero } from "../heroes/registry";
import { active as world, loadout } from "../worlds/registry";
import { landscape, portrait } from "../worlds/art";
import { climate, storm } from "../worlds/environment";
import { fx, particleStride, crowd } from "./quality";
import { stream, network, discharge } from "./energy";
import { weather, element, shock, meteor, orbital } from "./elements";
import {
  residue,
  playerArt,
  entityArt,
  pose,
  tilt,
  projectileArt,
  hitboxes,
} from "./actors";
import { S } from "./../game/state";
import { glow, colors, stamp } from "./sprites";
import { platinum, bound } from "./../game/config";
import { offset, tau, dir } from "./../game/math";
import { pixelPoly, line, arc, circle, box, beam } from "./drawing";
import { bladeCount } from "./../abilities/balance";

import { bladePos } from "./../abilities/weapons";
export function celestial(e: Enemy, c: string) {
  let t = S.time,
    final = e.id === 7;
  if (final) {
    let z = e.stage === 4 ? 1.32 : 1;
    glow(0, 0, 110 * z, platinum[1] + "66");
    for (let side of [-1, 1]) {
      S.ctx.save();
      S.ctx.scale(side * z, z);
      for (let i = 0; i < 7; i++) {
        let angle = -0.95 + i * 0.245 + 0.1 * Math.sin(t * 2 + i * 0.4);
        let end = offset({ x: 12, y: -6 }, angle, 95 - i * 5);
        const shift = 20 * Math.sin(t * 2 + i * 0.45);
        const shade = S.ctx.createLinearGradient(10 + shift, 0, 85 + shift, 15);
        platinum.forEach((v, j) => shade.addColorStop(j / 7, v));
        pixelPoly(
          S.ctx,
          shade,
          16,
          -14,
          48,
          end.y * 0.6 - 9,
          end.x,
          end.y,
          45,
          end.y * 0.6 + 3,
          17,
          13,
        );
        line(23, 0, end.x, end.y, "#ffffffaa", 1);
      }
      S.ctx.restore();
    }
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 8; i++) {
        let a = (i * tau) / 8 + (j ? 1 : -1) * t * 0.88;
        arc({ x: 0, y: 0 }, (45 + j * 10) * z, a, a + 0.69, platinum[i], 2.7);
      }
    pixelPoly(S.ctx, "#111317", 0, -43, 32, 0, 0, 43, -32, 0);
    pixelPoly(S.ctx, c, 0, -36, 22, 0, 0, 36, -22, 0);
    pixelPoly(S.ctx, "#292d33", 0, -28, 17, 0, 0, 28, -17, 0);
    circle(0, 0, 11, "#ffffff");
    circle(0, 0, 6, platinum[3]);
  } else {
    for (let j = 0; j < 6; j++) {
      let a = t * 0.56 + (j * tau) / 6,
        elbow = offset({ x: 0, y: 0 }, a, 40),
        hand = offset(elbow, a + 0.62 * Math.sin(t * 3 + j), 31);
      for (let [color, width] of [
        ["#491957", 15],
        ["#c45aff", 8],
        ["#ffe2ff", 2],
      ] as const) {
        line(0, 0, elbow.x, elbow.y, color, width);
        line(elbow.x, elbow.y, hand.x, hand.y, color, width);
      }
      circle(hand.x, hand.y, 9, "#ff497d");
      circle(hand.x, hand.y, 5, "#fff");
    }
    circle(0, 0, 36, "#531f65");
    circle(0, 0, 33, "#f162ad", 4);
    for (let j = 0; j < 6; j++) {
      S.ctx.rotate(tau / 6);
      box(S.ctx, "#ac68eb", -9, -31, 18, 11);
      box(S.ctx, "#ffb4f8", -7, -31, 14, 3);
    }
    circle(0, 0, 19, "#230d41");
    circle(0, 0, 13 + Math.sin(S.time * 5) * 2, "#ff184f");
    circle(0, 0, 7, "#ffd7fa");
  }
  if (e.ward > S.time) {
    circle(0, 0, 77, "#44ceff35");
    circle(0, 0, 77, "#78faff", 3);
  }
  if (S.time >= e.weakStart && S.time < e.weakEnd)
    circle(0, 0, 39, "#ffe877", 4);
  if (e.flash > 0 && !fx.dim) circle(0, 0, 27, "#ffffff88");
}
export function drawSpecial(e: Enemy, x: number, y: number) {
  let c = e.flash > 0 && !fx.dim ? "#ffffff" : colors[e.type];
  S.ctx.save();
  S.ctx.translate(x, y);
  if (e.type !== 4) pose(e);
  if (e.type === 4) {
    S.ctx.rotate(
      e.action === "aim" || e.action === "rush" ? e.angle : dir(e, S.p),
    );
    if (e.action === "aim") {
      box(S.ctx, "#ff4a302e", 0, -14, 322, 28);
      line(0, 0, 322, 0, "#ff7848", 2);
    }
    if (e.action === "rush") box(S.ctx, "#ff603c9a", -70, -6, 70, 12);
    if (e.action === "recover") circle(0, 0, 20, "#fff387", 2);
    pixelPoly(S.ctx, c, -16, -15, 21, 0, -16, 15, -8, 0);
    pixelPoly(S.ctx, "#681436", -9, -10, 11, 0, -9, 10, 0, 0);
    box(S.ctx, "white", 4, -2, 7, 4);
  } else if (e.type === 5) {
    S.ctx.rotate(e.angle);
    pixelPoly(
      S.ctx,
      c,
      -24,
      -14,
      -9,
      -24,
      14,
      -24,
      24,
      -12,
      24,
      12,
      14,
      24,
      -9,
      24,
      -24,
      14,
    );
    box(S.ctx, "#101d56", -18, -16, 32, 32);
    box(S.ctx, c, -8, -14, 6, 28);
    box(S.ctx, "white", 6, -10, 8, 20);
    if (e.block) {
      arc({ x: 0, y: 0 }, 32, -1.23, 1.23, "#34caff", 7);
      arc({ x: 0, y: 0 }, 34, -1.23, 1.23, "#d7ffff", 2);
    }
  } else {
    if (e.child) S.ctx.scale(0.56, 0.56);
    S.ctx.rotate(S.time * 0.85 + e.phase);
    pixelPoly(S.ctx, c, -18, -4, 0, -24, 18, -4, 11, 15, 0, 21, -14, 12);
    pixelPoly(S.ctx, "#260f4b", -15, -4, 0, -19, 14, -4, 8, 12, 0, 17, -11, 10);
    pixelPoly(S.ctx, "#ef99ff", 0, -18, 6, -3, 0, 1, 5, 12, -7, 0, 0, -5);
  }
  S.ctx.restore();
}
export function grid(hw: number, hh: number) {
  let l = Math.floor((S.cam.x - hw - 24) / 64),
    r = Math.ceil((S.cam.x + hw + 24) / 64);
  let top = Math.floor((S.cam.y - hh - 24) / 64),
    bottom = Math.ceil((S.cam.y + hh + 24) / 64);
  box(S.ctx, "#100d26", -bound, -bound, bound * 2, bound * 2);
  S.ctx.save();
  S.ctx.beginPath();
  S.ctx.rect(-bound, -bound, bound * 2, bound * 2);
  S.ctx.clip();
  for (let i = l; i <= r; i++) {
    let x = i * 64;
    line(x, top * 64, x, bottom * 64, "#211b41", 1);
    for (let j = top; j <= bottom; j++) {
      let y = j * 64,
        q = Math.abs(((i * 8383) ^ (j * 937) ^ (i * j * 423)) % 127);
      if (j % 2 === 0 && i % 2 === 0) {
        box(S.ctx, "#3b3068", x - 3, y, 7, 1);
        box(S.ctx, "#3b3068", x, y - 3, 1, 7);
      }
      if (q < 62) box(S.ctx, "#53458a", x + q, y + ((q * 7) % 60), 2, 2);
      if (q > 119) {
        box(S.ctx, "#1c1738", x + 7, y + 6, 10, 5);
        box(S.ctx, "#211c40", x + 20, y + 8, 5, 5);
      }
    }
  }
  for (let j = top; j <= bottom; j++)
    line(l * 64, j * 64, r * 64, j * 64, "#211b41", 1);
  for (let i = 0; i < 4; i++) {
    S.ctx.rotate(Math.PI / 2);
    box(S.ctx, "#ff3081", -bound, -bound, bound * 2, 4);
    for (let x = -bound; x < bound; x += 24)
      box(S.ctx, "#822455", x, -bound + 8, 14, 4);
  }
  S.ctx.restore();
}
export function warning(e: Enemy) {
  if (!["burst", "charge", "volley"].includes(e.action)) return;
  S.ctx.save();
  S.ctx.translate(e.x, e.y);
  S.ctx.rotate(e.angle);
  S.ctx.globalAlpha = 0.74 + 0.22 * Math.cos(S.time * 18);
  if (e.action === "charge") {
    box(S.ctx, "#ff2b603d", 0, -43, 445, 86);
    line(0, -43, 445, -43, "#ff3465", 2);
    line(0, 43, 445, 43, "#ff3465", 2);
    for (let i = 60; i < 425; i += 50) {
      line(i, -12, i + 15, 0, "#ff8b91", 4);
      line(i, 12, i + 15, 0, "#ff8b91", 4);
    }
  } else if (e.action === "burst") {
    circle(0, 0, 45 + e.wait * 55, "#ff5b83", 3);
    for (let j = 0; j < 20; j++) {
      S.ctx.rotate(tau / 20);
      line(45, 0, 105, 0, "#ff5494", 2);
    }
  } else {
    for (let j = -1; j <= 1; j++) line(0, 0, 510, 510 * j * 0.19, "#ff5588", 2);
  }
  S.ctx.restore();
}
export function drawChief(e: Enemy) {
  let { x, y, c, r, id } = e;
  S.ctx.save();
  S.ctx.translate(x, y);
  pose(e);
  S.ctx.scale(r / 42, r / 42);
  glow(0, 0, 85, c + "88");
  if (e.flash > 0 && !fx.dim) c = "#ffffff";
  if (id == null) return;
  if (id >= 6) {
    celestial(e, c);
    S.ctx.restore();
    let label =
      e.ward > S.time
        ? "SHIELD"
        : S.time >= e.weakStart && S.time < e.weakEnd
          ? "EXPOSED"
          : "";
    if (label) {
      S.ctx.save();
      S.ctx.textAlign = "center";
      S.ctx.font = "bold 14px Consolas";
      box(S.ctx, "#11082def", x - 45, y - 97, 90, 22);
      S.ctx.fillStyle = e.ward > S.time ? "#59eeff" : "#ffdf55";
      S.ctx.fillText(label, x, y - 81);
      S.ctx.restore();
    }
    return;
  }
  const rect = (x: number, y: number, w: number, h: number, t = c) =>
    box(S.ctx, t, x, y, w, h);
  for (let side of [-1, 1]) {
    S.ctx.save();
    S.ctx.scale(side, 1);
    if (id === 0) {
      rect(20, -25, 26, 51);
      rect(23, -14, 20, 28, "#46213b");
      rect(16, 23, 17, 17);
      rect(26, -32, 10, 9);
    }
    if (id === 1)
      for (let i = 0; i < 3; i++) {
        line(15, 0, 42, i * 22 - 29, c, 6);
        line(42, i * 22 - 29, 53, i * 23 - 12, c, 4);
        circle(36, -21, 18, c + "66");
      }
    if (id === 2)
      for (let i = 0; i < 3; i++) {
        let o = offset({ x: 0, y: 0 }, S.time + (i * tau) / 3, 48);
        beam({ x: 0, y: 0 }, S.time + (i * tau) / 3, 48, c, 4);
        circle(o.x, o.y, 8, c);
      }
    if (id === 3)
      pixelPoly(
        S.ctx,
        c,
        13,
        16,
        28,
        -32,
        68,
        -54 + Math.sin(S.time * 5) * 13,
        55,
        17,
        44,
        4,
        36,
        22,
      );
    if (id === 4) {
      pixelPoly(S.ctx, c, 0, -49, 36, -8, 47, 45, 19, 30, 3, 54);
      arc({ x: 0, y: 0 }, 51, S.time, S.time + 2, c, 6);
    }
    if (id === 5) {
      arc({ x: 0, y: 0 }, 56, -1.45, 1.45, c, 4);
      for (let i = -2; i <= 2; i++) {
        let o = offset({ x: 0, y: 0 }, i * 0.54, 57);
        circle(o.x, o.y, 6 + e.stage, c);
      }
    }
    S.ctx.restore();
  }
  S.ctx.fillStyle = "#100c29";
  S.ctx.beginPath();
  let sides = [8, 6, 4, 5, 3, 10][id];
  for (let i = 0; i < sides; i++) {
    let a = (tau * i) / sides - Math.PI / 2;
    S.ctx.lineTo(35 * Math.cos(a), 36 * Math.sin(a));
  }
  S.ctx.closePath();
  S.ctx.fill();
  S.ctx.strokeStyle = c;
  S.ctx.lineWidth = 4;
  S.ctx.stroke();
  if (id === 0) {
    rect(-25, -8, 50, 12);
    rect(-12, 10, 24, 7);
  } else if (id === 5 || id === 2) {
    circle(0, 0, 17, c);
    circle(0, 0, 9, "white");
    circle(0, 0, 5, "#12052c");
  } else
    for (let j of [-1, 1]) {
      rect(j * 10 - 5, -8, 10, 9);
      rect(j * 6 - 2, 6, 4, 10, "white");
    }
  S.ctx.restore();
}
export function drawMagic(hostile: boolean) {
  if (!hostile && (!world.event || S.demo)) weather();
  for (let f of S.fields) {
    if (!!f.hostile !== hostile) continue;
    let { x, y, c, r, a, kind: k } = f,
      t = f.d - f.life;
    if (hostile) {
      let active = t >= f.delay;
      if (f.owner.id === 7) c = platinum[5];
      if (k === "clone" && active) {
        glow(x, y, 48 + 6 * Math.sin(S.time * 6), c + "bc");
        circle(x, y, 25, c, 2);
        S.ctx.save();
        S.ctx.translate(x, y);
        S.ctx.scale(0.47, 0.47);
        S.ctx.globalAlpha = 0.72;
        if (f.owner.id === 7) celestial(f.owner, c);
        else stamp(S.ctx, 3);
        S.ctx.restore();
        continue;
      }
      if (k === "rain" && active) {
        for (let j = 0; j < 4; j++) {
          const v = offset(f, S.time + j * 2.39, r * 0.52);
          glow(v.x, v.y, 25, c + "a4");
        }
      }
      if (k === "slow") {
        circle(x, y, r, "#659cff20");
        circle(x, y, r, "#89eaff", 2);
        arc(f, r * 0.84, S.time, S.time + 2, "#83deff", 4);
        continue;
      }
      if (f.count) {
        for (let i = 0; i < f.count; i++)
          stream(
            f,
            a + (tau * i) / f.count,
            f.owner.id === 7 ? platinum[(i * 2) % 8] : c,
            k === "beam" ? 16 : 56,
          );
      } else if (k === "wave") {
        if (fx.boxes && active)
          for (const d of [-15, 15])
            arc(
              f,
              Math.max(0, (t - f.delay) * 207 + d),
              a + f.gap,
              a + tau - f.gap,
              "#bfff43",
              1,
            );
        arc(
          f,
          active ? (t - f.delay) * 207 : 45,
          a + f.gap,
          a + tau - f.gap,
          c,
          active ? (f.environment ? 23 : 9) : 4,
        );
      } else {
        circle(x, y, r, active ? c + "54" : "#ff29442e");
        circle(x, y, r, active ? c : "#ff506c", 3);
        if (!active) {
          circle(x, y, r * (1 - t / f.delay), "#ffc984", 2);
          if (k === "rain") meteor(f, f.delay - t);
        }
        if (active && k === "strike")
          discharge(x - 55, y - 710, x, y, t - f.delay, f.life, true, 10, true);
        if (f.environment) {
          if (f.kind === "strike") {
            if (active) line(x, y - 570, x, y, "#ffffffaa", 12);
            else circle(x, y, r * 0.54, c, 2);
          }
          if (fx.boxes) circle(x, y, r, "#bfff43", 1);
          const z = Math.min(1, t / f.delay);
          for (let j = 0; j < 7; j++) {
            const b = (j * tau) / 7,
              o = offset(f, b + S.time * 0.32, r * 0.72 * z);
            if (k === "crystal" || k === "ice")
              pixelPoly(
                S.ctx,
                c + "99",
                o.x - 6,
                o.y,
                o.x,
                o.y - z * 27,
                o.x + 6,
                o.y,
              );
            else if (k === "strike" || k === "rift") {
              const q = offset(f, b + S.time * 0.32 + tau / 7, r * 0.72 * z);
              line(o.x, o.y, q.x, q.y, c, 2);
            } else if (k === "emp") arc(f, r * z * 0.65, b, b + 0.6, c, 3);
            else if (k === "gravity")
              arc(
                f,
                r * (1 - ((S.time * 0.5 + j / 7) % 1)),
                b + S.time,
                b + S.time + 2,
                c,
                2,
              );
            else if (k === "lava" || k === "eruption")
              line(x, y, o.x, o.y, c + "a0", 2 + z * 2);
            else
              circle(o.x, o.y, 6 + 4 * Math.sin(j + S.time * 4), c + "88", 2);
          }
        }
        if (k === "trap") {
          for (let j = 0; j < 4; j++) {
            const phase = (S.time * 0.8 + j * 0.25) % 1;
            arc(
              f,
              28 + (r - 28) * (1 - phase),
              phase * tau + j,
              phase * tau + j + 1.3,
              c + "a3",
              2,
            );
          }
          circle(x, y, 28, "#120722");
          arc(f, 105, S.time * 4, S.time * 4 + 4, c, 4);
        }
      }
      continue;
    }
    S.ctx.save();

    S.ctx.globalAlpha =
      (S.low ? 0.63 : 0.87) * (crowd() ? 0.64 : 1) * (fx.dim ? 0.76 : 1);
    if (k === "laser" || k === "blast") {
      for (let i = 0; i < (f.count || 1); i++)
        stream(
          f,
          a + (i * tau) / (f.count || 1),
          c,
          size(k === "blast" ? 136 : 2 * (f.n + 4)),
        );
    } else element(f);
    S.ctx.restore();
  }
}
export function arena() {
  let hw = S.W / (S.scale * 2),
    hh = S.H / (S.scale * 2);
  const visible = (o: Point, d = 48) =>
    Math.abs(o.x - S.cam.x) < hw + d && Math.abs(o.y - S.cam.y) < hh + d;
  S.ctx.fillStyle = "#060518";
  S.ctx.fillRect(0, 0, S.W, S.H);
  S.ctx.save();
  S.ctx.translate(
    S.W / 2 + Math.min(5, fx.shake * S.shake * 0.68) * Math.sin(S.time * 127),
    S.H / 2 + Math.min(5, fx.shake * S.shake * 0.68) * Math.cos(S.time * 91),
  );
  S.ctx.scale(S.scale, S.scale);
  S.ctx.translate(-S.cam.x, -S.cam.y);
  S.ctx.imageSmoothingEnabled = false;
  if (!world.event || S.demo) grid(hw, hh);
  else
    landscape(
      S.ctx,
      world,
      S.cam,
      hw,
      hh,
      S.time,
      climate.seed,
      storm()
        ? Math.min(
            1,
            climate.until - S.time,
            S.time - climate.until + world.duration,
          )
        : 0,
      loadout.stress,
    );
  if (loadout.regions) {
    for (const r of [395, 550]) circle(S.p.x, S.p.y, r, "#bfff43", 2);
    S.ctx.strokeStyle = "#bfff43";
    S.ctx.strokeRect(-bound, -bound, 2 * bound, 2 * bound);
  }
  drawMagic(false);
  residue();
  for (const f of S.rings) if (f.death == null) shock(f);
  if (fx.particles && (S.demo || !S.nativeParticles))
    for (let i = 0; i < S.fx.length; i += particleStride()) {
      const f = S.fx[i];
      S.ctx.globalAlpha = Math.min(fx.dim ? 0.26 : 0.65, f.life * 5);
      box(S.ctx, f.col, f.x, f.y, f.size, f.size);
    }
  S.ctx.globalAlpha = 1;

  for (let g of S.gems)
    if (visible(g)) {
      if (g.active && fx.trails)
        line(
          g.x,
          g.y,
          g.x + (g.x - S.p.x) * 0.18,
          g.y + (g.y - S.p.y) * 0.18,
          "#66ffcd85",
          2,
        );
      const x = g.x,
        y = g.y + Math.sin(g.x + S.time * 5) * 1.8;
      if (!S.low) glow(x, y, 18, "#02ffc377");
      pixelPoly(S.ctx, "#21efba", x, y - 7, x + 5, y, x, y + 7, x - 5, y);
      box(S.ctx, "#ceffed", x - 2, y - 3, 2, 4);
    }
  for (let e of S.enemies)
    if (visible(e, 76)) {
      let i = e.type,
        x = e.x,
        y = e.y + Math.sin(S.time * 5 + e.phase) * 2;
      entityArt(e);
      if (e.unit || (e.id === 7 && world.event)) {
        if (e.action === "aim" || e.action === "forming") {
          const len =
            e.unit?.skill === "charge"
              ? 305
              : e.unit?.skill === "lunge"
                ? 152
                : 350;
          if (!e.destination && e.action === "aim")
            line(
              x,
              y,
              x + Math.cos(e.angle) * len,
              y + Math.sin(e.angle) * len,
              "#ff738abb",
              2,
            );
          circle(x, y, e.r + 6 + e.wait * 15, "#ff796f", 2);
        }
        if (e.destination) circle(e.destination.x, e.destination.y, 33, e.c, 3);
        if (e.elite) circle(x, y, e.r + 6, "#ffd678", 2);
        portrait(
          S.ctx,
          world,
          e.slot ?? 3,
          x,
          y,
          e.r,
          S.time + e.phase,
          e.stage,
          e.flash > 0 && !fx.dim,
        );
        if (e.ward > S.time || e.block) circle(x, y, e.r + 8, e.c, 5);
        if (e.weakEnd > S.time && e.weakStart <= S.time)
          circle(x, y, e.r + 10, "#ff5666", 4);
        continue;
      }
      if (i === 3) {
        drawChief(e);
        continue;
      }
      if (e.elite) {
        if (S.time >= 600 && !S.low) glow(x, y, e.r * 2.6, "#ffb73168");
        circle(x, y, e.r + 6, "#ffdd61", 2);
        box(S.ctx, "#ffdd61", x - 4, y - e.r - 10, 8, 4);
      }
      if (e.burn > S.time) circle(x, y, e.r + 3, "#ff6735", 3);
      if (e.stun > S.time) circle(x, y, e.r + 4, "#8beeffaa");

      if (!S.low) glow(x, y, e.r * 2.35, colors[i] + "46");
      if (i === 2 && e.wait < 0.5) circle(x, y, 21 + e.wait * 20, "#dd8cff", 2);
      if (i > 3) {
        drawSpecial(e, x, y);
        continue;
      }
      S.ctx.save();
      S.ctx.translate(x, y);
      pose(e);
      let z = [2, 3, 2.5, 4][i] * (e.elite ? 1.13 : 1);
      S.ctx.scale(z, z);
      stamp(S.ctx, i);
      if (e.flash > 0 && !fx.dim) {
        S.ctx.globalAlpha = (0.49 * e.flash) / 0.065;
        stamp(S.ctx, i, true);
      }
      S.ctx.restore();
      if ((i === 1 || i === 2) && e.hp < e.max) {
        box(S.ctx, "#050413", x - 15, y - e.r - 10, 30, 4);
        box(S.ctx, colors[i], x - 15, y - e.r - 10, (30 * e.hp) / e.max, 3);
      }
    }
  for (let boss of S.bosses)
    if (!visible(boss, 0)) {
      let a = dir(S.cam, boss),
        x = Math.cos(a),
        y = Math.sin(a),
        s = Math.min((hw - 32) / Math.abs(x), (hh - 36) / Math.abs(y));
      S.ctx.save();
      S.ctx.translate(S.cam.x + x * s, S.cam.y + y * s);
      S.ctx.rotate(a);
      pixelPoly(S.ctx, "#ff407a", 14, 0, -8, -11, -4, 0, -8, 11);
      S.ctx.restore();
    }

  for (const s of S.shots) if (visible(s, 80)) projectileArt(s);
  network();
  drawMagic(true);
  S.bosses.forEach(warning);
  let { x, y } = S.p;
  playerArt();
  glow(x, y, 58, hero().accent + "38");
  circle(x, y + 3, 23, hero().accent + "47", 1.5);
  S.ctx.save();
  if (S.p.inv > 0) {
    circle(x, y, 27, "#ff92ba", 2);
    S.ctx.globalAlpha = 0.83 + 0.17 * Math.cos(S.time * 29);
  }
  drawHero(tilt());
  S.ctx.restore();
  for (let i = 0; i < bladeCount(); i++) {
    let b = bladePos(i);
    S.ctx.save();
    S.ctx.translate(x, y);
    S.ctx.rotate(b.a);
    orbital(
      { x: 0, y: 0 },
      0,
      b.r,
      i >= 10 ? "#aaaaff" : "#3dfff4",
      i >= 10 ? -1 : 1,
    );
    if (fx.boxes) circle(b.r, 0, size(15), "#bfff43", 1);
    S.ctx.translate(b.r, 0);
    S.ctx.scale(size(1), size(1));
    S.ctx.translate(-78, 0);
    if (i >= 10) S.ctx.scale(1, -1);
    pixelPoly(S.ctx, "#111823", 72, -19, 88, -8, 86, 8, 66, 23, 73, 4);
    pixelPoly(
      S.ctx,
      i >= 10 ? "#bfadff" : "#56fff2",
      74,
      -15,
      85,
      -7,
      84,
      6,
      69,
      21,
      76,
      6,
    );
    pixelPoly(S.ctx, "#fff", 81, -9, 84, 5, 71, 18, 79, 5);
    S.ctx.restore();
  }
  for (let o of S.orbs)
    if (visible(o)) {
      if (fx.trails)
        line(
          o.x,
          o.y,
          o.x - o.vx * 0.065,
          o.y - o.vy * 0.065,
          o.col + "80",
          o.r,
        );
      glow(o.x, o.y, 23, o.col + "b0");
      circle(o.x, o.y, o.r + 3, o.owner.id === 7 ? "#111317" : "#310522");
      circle(o.x, o.y, o.r + 1, o.col);
      circle(o.x, o.y, o.r * 0.58, o.owner.id === 7 ? "#ffffff" : "#fff1c8");
    }
  if (fx.boxes) hitboxes();
  S.ctx.font = "bold 16px Consolas, monospace";
  S.ctx.textAlign = "center";
  S.ctx.lineWidth = 3;
  for (
    let i = Math.max(0, S.numbers.length - (S.low ? 10 : crowd() ? 14 : 32));
    i < S.numbers.length;
    i++
  ) {
    const f = S.numbers[i];
    if (Math.abs(f.x - x) < 25 && Math.abs(f.y - y) < 28) continue;
    S.ctx.globalAlpha = Math.min(1, f.life * 4);
    S.ctx.strokeStyle = "#0c0827";
    S.ctx.strokeText(String(f.n), f.x, f.y);
    S.ctx.fillStyle = f.col;
    S.ctx.fillText(String(f.n), f.x, f.y);
  }
  S.ctx.restore();
  if (!fx.dim && S.p.inv > 0.5 && S.p.inv < 1) {
    S.ctx.strokeStyle = "rgba(255,32,90," + (S.p.inv - 0.5) * 2 + ")";
    S.ctx.lineWidth = 8;
    S.ctx.strokeRect(0, 0, S.W, S.H);
  }
}
