import { reward } from "../equipment/rewards";
import { ambience } from "./ambience";
import { active as w, loadout, randomSeed } from "./registry";
import { S } from "../game/state";
import { dt } from "../game/config";
import { clamp, dir, offset, tau } from "../game/math";
import { field } from "../abilities/fields";
import { tone } from "../audio/synth";
import { hurt } from "../systems/health";
import { burst, ring } from "../render/effects";
import { award } from "../save/profile";
import { announce } from "../ui/hud";
import { need } from "../abilities/balance";
import { native } from "./units";
export const climate = {
  until: 0,
  next: 0,
  seed: 1,
  ice: false,
  slow: 0,
  poison: 0,
  venom: 0,
  pulse: 0,
  vx: 0,
  vy: 0,
  force: 0,
  spawn: 0,
  alert: false,
};
let random = randomSeed(1),
  due: number[] = [];
export function resetClimate() {
  Object.assign(climate, {
    until: 0,
    next: S.time + 68,
    seed: loadout.seed || (w.event ? 1 + Math.floor(Math.random() * 1e8) : 1),
    ice: false,
    slow: 0,
    poison: 0,
    venom: 0,
    pulse: 0,
    vx: 0,
    vy: 0,
    force: 0,
    spawn: 0,
    alert: false,
  });
  random = randomSeed(climate.seed);
  due = [S.time + 5, S.time + 9];
}
export const storm = () => climate.until > S.time;
export function trigger() {
  if (!w.event || S.boss || storm()) return;
  climate.until = S.time + w.duration;
  climate.next = S.time + w.interval;
  climate.spawn = S.time;
  due = [S.time + 0.4, S.time + 2.2];
  announce(w.event);
  tone(w.frequency, w.frequency * 3, 1, 0.22);
}
export function place(p: Point, r: number) {
  const limit = w.bound - r;
  return { x: clamp(p.x, -limit, limit), y: clamp(p.y, -limit, limit) };
}
export function hazard(
  i: number,
  p: Point = S.p,
  owner?: Enemy,
  r?: number,
  extra = 0,
) {
  const h = w.hazards[i];
  if (!h || loadout.disabled || S.demo) return;
  const existing = S.fields.filter((f) => f.environment);
  if (
    existing.length >= 8 ||
    existing.filter((f) => f.kind === h.kind).length >= h.limit
  )
    return;
  const a = random() * tau,
    size = r ?? h.r;
  const o = place(
    h.kind === "beam" ? offset(p, a, -size / 2) : p,
    h.kind === "beam" ? 12 : size,
  );
  // Keep hostile patches local and reserve space for larger scheduled attacks.
  if (
    owner?.unit &&
    existing.filter((f) => f.owner?.unit && f.kind === h.kind).length >=
      Math.max(1, h.limit - 1)
  )
    return;
  const delay = h.delay + extra;
  field(h.kind, o, size, w.palette[2], delay + h.life, {
    environment: true,
    owner,
    hostile: true,
    damage: h.damage,
    delay,
    a: h.kind === "wave" ? dir(o, S.p) + 0.6 : a,
    count: h.kind === "beam" ? 1 : 0,
    turn: 0,
    gap: 0.86,
  });
}
export function climateStep() {
  if (!w.event || S.demo) return;
  const t = S.time;
  climate.ice = false;
  climate.force = 0;
  if (S.tick % 144 === 1) ambience(storm());
  if (S.boss) {
    climate.until = 0;
    climate.next = Math.max(climate.next, t + 12);
    climate.alert = false;
  } else if (climate.until && t >= climate.until) {
    climate.until = 0;
    const before = S.earned;
    award(w.bonus);
    S.p.xp += Math.ceil(need() * (w.id === "sky" ? 0.85 : 0.5));
    reward("event");
    announce(w.event + " · +XP · +" + (S.earned - before) + " CC");
  }
  const safe = !w.timeline.some(([s]) => s >= t && s < t + w.duration + 9);
  if (safe && !S.boss && t >= climate.next - 4) {
    if (!climate.alert) {
      announce(w.event + " · INCOMING");
      climate.alert = true;
    }
    if (t >= climate.next) {
      trigger();
      climate.alert = false;
    }
  }
  if (storm() && t >= climate.spawn) {
    climate.spawn = t + 4;
    const a = random() * tau;
    for (let j = 0; j < 3; j++)
      native(
        w.id === "cyber" ? 0 : j,
        350,
        a + j * (w.id === "sky" ? tau / 3 : 0.31),
      );
  }
  if (!S.boss || S.boss.id === 7)
    due.forEach((v, i) => {
      if (t < v) return;
      const h = w.hazards[i];
      due[i] = t + h.cooldown * (storm() ? 0.52 : S.boss ? 1.65 : 1);
      hazard(
        i,
        offset(S.p, random() * tau, h.kind === "wave" ? 210 : random() * 155),
      );
    });
  if (!loadout.disabled && t < climate.poison && t >= climate.pulse) {
    hurt(climate.venom);
    climate.pulse = t + 1.05;
  }
}
export function status(f: Field, d: number, age: number) {
  if (age < dt) {
    tone(w.frequency * 2, w.frequency * (1 + f.r / 100), 0.26, 0.1, "triangle");
    if (f.kind !== "beam") ring(f.x, f.y, Math.min(f.r, 95), f.c, 0.34);
  }
  if (f.life <= dt) burst(f.x, f.y, f.c, f.kind === "crystal" ? 22 : 7);
  if (d >= f.r) return;
  switch (f.kind) {
    case "gravity":
      if (!climate.force) {
        climate.force = 1;
        const a = dir(S.p, f);
        S.p.x += Math.cos(a) * dt * 52;
        S.p.y += Math.sin(a) * dt * 52;
      }
      break;
    case "ice":
      climate.ice = true;
      break;
    case "toxin":
    case "cloud":
      climate.venom = f.damage!;
      climate.poison = S.time + 1.35;
      break;
    case "emp":
      climate.slow = S.time + 0.42;
      hurt(f.damage!);
      break;
    default:
      hurt(f.damage!);
  }
}
export function terrain(dx: number, dy: number) {
  if (!w.event || S.demo) return [dx, dy];
  const k = climate.ice ? 0.19 : 1,
    s = climate.slow > S.time ? 0.78 : 1;
  climate.vx += (dx * s - climate.vx) * k;
  climate.vy += (dy * s - climate.vy) * k;
  return [climate.vx, climate.vy];
}
