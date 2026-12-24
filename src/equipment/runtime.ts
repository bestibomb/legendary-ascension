import { has } from "./modifiers";
import { S } from "../game/state";
import { dist2 } from "../game/math";
import { burst, ring, floatText } from "../render/effects";
import { hit, nearest } from "../systems/combat";
import { restore } from "../systems/health";
import { award } from "../save/profile";
import { evolved, legends } from "../abilities/catalog";
import { byId, colors, type Id } from "./catalog";
import { reward, vault, reveals } from "./rewards";
export function createGear(ids: Id[]) {
  return {
    ids,
    has: new Set(ids),
    next: {} as Partial<Record<Id, number>>,
    uses: 0,
    damage: 0,
    reported: 0,
    reportedUses: 0,
    mark: null as Enemy | null,
    chain: 0,
    critical: 0,
    storm: 0,
    mirror: 0,
    voidKills: 0,
    casts: 0,
    souls: 0,
    charge: 0,
    motion: 0,
    revived: false,
    weak: 0,
    fury: 0,
    haste: 0,
    endless: 0,
    zones: [] as (Point & { until: number })[],
    pending: [] as { id: Id; target: Enemy; n: number }[],
    last: -1,
  };
}

export function beginGear() {
  const p = S.p;
  p.gear = createGear(
    S.demo ? [] : vault().sets[p.hero].filter((i): i is Id => !!i),
  );
  if (!S.demo) reveals.length = 0;
}
export function report() {
  const g = S.p.gear;
  if (S.demo || S.testRun || S.dev) return;
  const v = vault();
  v.damage += g.damage - g.reported;
  v.activations += g.uses - g.reportedUses;
  g.reported = g.damage;
  g.reportedUses = g.uses;
}
function light(id: Id, o: Point = S.p) {
  const g = S.p.gear;
  g.uses++;
  const col = colors[byId[id].tier];
  burst(o.x, o.y, col, 6);
  if (g.last <= S.tick) {
    floatText(S.p.x, S.p.y - 48, byId[id].name, col);
    g.last = S.tick + 48;
  }
}
function ready(id: Id, delay: number) {
  const g = S.p.gear;
  if ((g.next[id] ?? 0) > S.tick) return false;
  g.next[id] = S.tick + delay;
  return true;
}
function trim(sec: number) {
  const p = S.p;
  for (const k in legends)
    if (k !== "atom" && S.ready[k] > S.time)
      S.ready[k] = Math.max(S.time, S.ready[k] - sec);
  p.zap = Math.max(0, p.zap - sec);
  p.pulse = Math.max(0, p.pulse - sec);
}
// Generated damage passes through enemy defenses and boss gates but cannot roll triggers.
function pulse(o: Point, r: number, n: number, pull = false) {
  const col = pull ? "#bd91ff" : "#91eaff";
  ring(o.x, o.y, r, col, 0.35);
  for (const e of S.enemies) {
    if (e.hp <= 0 || dist2(o, e) > r * r) continue;
    if (pull && e.id == null) {
      e.x += (o.x - e.x) * 0.34;
      e.y += (o.y - e.y) * 0.34;
    }
    hit(e, n, col, null, false, true);
  }
}
export function trigger(id: Id, o: Point = S.p, n = 0) {
  const p = S.p,
    g = p.gear;
  switch (id) {
    case "clock":
      trim(0.18);
      break;
    case "void":
      pulse(o, 145, 65, true);
      break;
    case "storm":
      pulse(o, 98, 54);
      break;
    case "fire":
      ring(o.x, o.y, 135, "#ff8648", 0.4);
      for (const e of S.enemies)
        if (e.hp > 0 && dist2(o, e) <= 135 ** 2)
          e.burn = Math.max(e.burn || 0, S.time + 2.4);
      break;
    case "eye": {
      const e = nearest(p, 600);
      if (!e || S.shots.length >= 140) return;
      S.shots.push({
        x: p.x,
        y: p.y,
        vx: 0,
        vy: 0,
        life: 1.3,
        home: true,
        target: e,
        c: "#cfadff",
        n: 60,
        relic: true,
      });
      break;
    }
    case "mirror":
      if (o !== p && (o as Enemy).hp > 0)
        hit(o as Enemy, n * 0.8, "#ff84ad", null, false, true);
      else return;
      break;
    case "seed":
      restore(p.max * 0.05);
      break;
    case "coin":
      award(8);
      break;
    case "soul":
      g.fury = S.tick + 300;
      break;
    case "shell":
      pulse(p, 150, 75);
      break;
    case "unstable":
      g.weak = S.tick + 180;
      pulse(p, 220, 260);
      break;
    case "phoenix":
      if (g.revived) return;
      g.revived = true;
      p.hp = Math.ceil(p.max * 0.45);
      p.inv = 3;
      pulse(p, 240, 300);
      break;
    case "engine":
      pulse(p, 180, 175);
      break;
    case "abyss":
      if (g.zones.length >= 2) g.zones.shift();
      g.zones.push({ x: o.x, y: o.y, until: S.tick + 180 });
      ring(o.x, o.y, 190, "#bc86ff", 0.45);
      break;
    case "time":
      g.haste = S.tick + 180;
      break;
    case "cosmos":
      pulse(p, 360, 420);
      break;
    default:
      return;
  }
  light(id, o);
}
function queue(target: Enemy, n: number, id: Id) {
  const pending = S.p.gear.pending;
  if (pending.length < 12) pending.push({ id, target, n });
}
export function onHit(e: Enemy, crit: boolean, primary: boolean, n: number) {
  const g = S.p.gear;
  if (!g.ids.length) return;

  if (crit && has("clock") && ready("clock", 48)) trigger("clock");
  if (crit && has("eye") && ++g.critical >= 3 && ready("eye", 60)) {
    g.critical = 0;
    queue(e, n, "eye");
  }
  if (has("storm") && ++g.storm >= 14 && ready("storm", 60)) {
    g.storm = 0;
    queue(e, n, "storm");
  }
  if (primary && has("mirror") && ++g.mirror % 4 === 0) queue(e, n, "mirror");
  if (e.hp > 0) return;
  if (has("void") && ++g.voidKills % 12 === 0) queue(e, n, "void");
  if (has("fire") && e.burn > S.time && ready("fire", 36)) queue(e, n, "fire");
  if (has("abyss") && (e.elite || e.id != null)) queue(e, n, "abyss");
}
export function killBonus() {
  if (S.kills === 100) reward("kills");
  if (has("soul") && ++S.p.gear.souls >= 30) {
    S.p.gear.souls = 0;
    trigger("soul");
  }
  if (has("coin") && S.kills % 75 === 0) trigger("coin");
}
export function onDamage() {
  if (has("shell") && ready("shell", 300)) trigger("shell");
}
export function activation() {
  if (has("engine") && ++S.p.gear.casts >= 6) {
    S.p.gear.casts = 0;
    trigger("engine");
  }
}
export function gearStep() {
  const p = S.p,
    g = p.gear,
    t = S.tick;
  if (S.forever && ++g.endless % 60 === 0) reward("endless", g.endless / 60);
  if (!g.ids.length) return;
  for (const q of g.pending) trigger(q.id, q.target, q.n);
  g.pending.length = 0;
  g.motion = p.moving ? g.motion + 1 : 0;
  if (has("unstable") && t % 540 === 0) trigger("unstable");
  if (has("time") && t % 720 === 0) trigger("time");
  if (g.haste > t) trim(1 / 60);
  if (t % 30 === 0)
    for (let i = g.zones.length - 1; i >= 0; i--) {
      const z = g.zones[i];
      if (z.until < t) g.zones.splice(i, 1);
      else pulse(z, 190, 55, true);
    }
  if (has("cosmos") && t % 60 === 0) {
    let count = 0;
    for (const k in p.mods) if (p.mods[k] && evolved(k)) count++;
    g.charge += Math.min(6, count);
    if (g.charge >= 30) {
      g.charge -= 30;
      trigger("cosmos");
    }
  }
}
export function status(id: Id) {
  const g = S.p.gear,
    t = S.tick,
    sec = (ticks: number) => Math.ceil(ticks / 60) + "s";
  switch (id) {
    case "phoenix":
      return g.revived ? "spent" : "×1";
    case "engine":
      return g.casts + "/6";
    case "cosmos":
      return g.charge + "/30";
    case "soul":
      return g.fury > t ? "↑ " + sec(g.fury - t) : g.souls + "/30";
    case "unstable":
      return g.weak > t ? "↓ " + sec(g.weak - t) : sec(540 - (t % 540));
    case "time":
      return g.haste > t ? "↑ " + sec(g.haste - t) : sec(720 - (t % 720));
    case "void":
      return (g.voidKills % 12) + "/12";
    case "coin":
      return (S.kills % 75) + "/75";
    case "abyss":
      return g.zones.length ? "×" + g.zones.length : "";
    case "guard":
      return S.p.hp < S.p.max * 0.35 ? "−24%" : "";
    case "mark":
      return "+" + g.chain * 5 + "%";
    case "wind":
      return g.motion >= 120 ? "↑16%" : "";
    case "storm":
      return Math.min(14, g.storm) + "/14";
    case "eye":
      return Math.min(3, g.critical) + "/3";
    case "mirror":
      return (g.mirror % 4) + "/4";
    default:
      return (g.next[id] ?? 0) > t ? sec(g.next[id]! - t) : "";
  }
}
