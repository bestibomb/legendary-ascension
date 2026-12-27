import { run, waveSize } from "../ascension/run";
import { mix } from "../worlds/units";
import { clamp, rand, tau, dir, offset } from "./../game/math";
import { S } from "./../game/state";
import { bound, dt } from "./../game/config";
import { move } from "./../systems/combat";
export const lateScale = () => clamp((S.time - 600) / 600, 0, 1);
export function spawn(type: number, d: number, a: number) {
  let x = S.p.x + Math.cos(a) * d,
    y = S.p.y + Math.sin(a) * d;
  if (Math.abs(x) > bound - 48) x = S.p.x - Math.cos(a) * d;
  if (Math.abs(y) > bound - 48) y = S.p.y - Math.sin(a) * d;
  const elite =
    type !== 3 &&
    S.time > 65 &&
    Math.random() <
      Math.min(0.62, S.time / 680) + lateScale() * 0.24 + run.elite;
  const hp = Math.round(
    [16, 105, 46, 1300, 52, 136, 68][type] *
      (1 +
        Math.max(0, S.time - 12) * 0.009 +
        Math.min(S.time, 600) ** 2 * 0.000016 +
        Math.max(0, S.time - 600) * 0.026 +
        Math.max(0, S.time - 1200) * 0.05) *
      (elite ? 1.65 : 1) *
      (type === 3 ? 1 : run.blood),
  );
  const e: Enemy = {
    stage: 1,
    id: undefined,
    c: "",
    name: "",
    elite: false,
    stun: 0,
    burn: 0,
    weakStart: 0,
    weakEnd: 0,
    ward: 0,
    x,
    y,
    type,
    r: [12, 21, 16, 43, 14, 24, 17][type],
    hp,
    max: hp,
    speed:
      rand(0.9, 1.1) *
      [92, 49, 71, 68, 82, 42, 66][type] *
      Math.min(2.65, 1 + S.time * 0.003),
    flash: 0,
    bladeCd: 0,
    phase: rand(0, tau),
    wait: rand(1, 2),
    pattern: 0,
    action: "follow",
    angle: 0,
  };
  e.angle = dir(e, S.p);
  e.elite = elite;
  if (elite) {
    e.speed *= 1.24;
    if (type === 1) e.r = 24;
  }
  S.enemies.push(e);
  return e;
}
export function wave() {
  let a = rand(0, tau),
    roll = Math.random(),
    type = S.time > 16 && roll < 0.15 ? 2 : S.time > 8 && roll < 0.33 ? 1 : 0;
  if (S.time >= 360 && roll > 0.89) type = 6;
  else if (S.time >= 240 && roll > 0.79 && roll <= 0.89) type = 5;
  else if (S.time >= 150 && roll > 0.67 && roll <= 0.79) type = 4;
  let count =
    type === 0
      ? 2 + Math.floor(rand(0, 2)) + Math.min(4, Math.floor(S.time / 32))
      : 1;
  count = waveSize(count);
  for (let i = 0; i < count && S.enemies.length < 260; i++)
    if (!mix(a + i * 0.15)) spawn(type, rand(395, 550), a + i * 0.15);
  if (
    S.time > 600 &&
    Math.random() < lateScale() * 0.69 &&
    S.enemies.length < 260
  )
    spawn(4 + Math.floor(Math.random() * 3), 475, a + 1.7);
  S.spawnIn +=
    Math.max(0.21, 1.04 / (1 + S.time * 0.018)) * (S.boss ? 1.32 : 1);
}
export function specialist(e: Enemy, a: number, d: number) {
  let v = e.mult ?? 1;
  e.wait -= dt * v;
  if (e.type === 4) {
    if (e.action === "follow") {
      move(e, a, e.speed);
      if (d < 330 && e.wait <= 0) {
        e.action = "aim";
        e.angle = a;
        e.wait = 0.68;
      }
    } else if (e.action === "aim") {
      if (e.wait <= 0) {
        e.action = "rush";
        e.wait = 0.39;
      }
    } else if (e.action === "rush") {
      move(e, e.angle, 825);
      if (e.wait <= 0) {
        e.action = "recover";
        e.wait = 1.1;
      }
    } else if (e.wait <= 0) {
      e.action = "follow";
      e.wait = 1.65;
    }
  } else if (e.type === 5) {
    e.angle += clamp(
      Math.atan2(Math.sin(a - e.angle), Math.cos(a - e.angle)),
      -0.024 * v,
      0.024 * v,
    );
    e.block = (S.time + e.phase) % 5 < 3.45;
    move(e, a, e.speed);
  } else
    move(
      e,
      a +
        0.85 * Math.sin(S.time * 5 + e.phase) +
        0.43 * Math.sin(S.time * 9 + e.phase * 2),
      e.speed,
    );
}
export function split(e: Enemy) {
  let count = Math.random() < 0.5 ? 2 : 3;
  for (let i = 0; i < count && S.enemies.length < 260; i++) {
    let child = spawn(6, 0, 0),
      o = offset(e, (i * tau) / count, 21);
    Object.assign(child, o, {
      child: true,
      r: 9,
      elite: false,
      speed: e.speed * 1.6,
      hp: e.max * 0.26,
      max: e.max * 0.26,
    });
  }
}
