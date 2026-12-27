import { reveal } from "../equipment/ui";
import { pickup } from "../audio/synth";
import { gearStep } from "../equipment/runtime";
import { model } from "../heroes/art";
import { splash } from "../heroes/weapons";
import { mods } from "../heroes/registry";
import { snapshot, paint } from "../render/interpolate";
import { movement } from "../ui/input";
import { fx } from "../render/quality";
import { S } from "./state";
import { dt, bound } from "./config";
import { climateStep, terrain } from "../worlds/environment";
import { act } from "../worlds/units";
import { active } from "../worlds/registry";
import { award, trackTime } from "./../save/profile";
import { speed, power, pull, xpFactor, need } from "./../abilities/balance";
import { clamp, rand, tau, dir, dist2, compact } from "./math";
import { sustain, hurt } from "./../systems/health";
import { arrival, hazards, chief } from "./../bosses/campaign";
import { spawn, wave, specialist, lateScale } from "./../enemies/roster";
import { hit, move, projectile, nearest } from "./../systems/combat";
import { factor, magic } from "./../abilities/fields";
import { tone } from "./../audio/synth";
import { separate } from "./../systems/collisions";
import { weapons } from "./../abilities/weapons";
import { ring, burst, recycle } from "./../render/effects";
import { gameOver, pause } from "./lifecycle";
import { advance } from "./../systems/progression";
import { indexTargets, along, swept } from "./../systems/targets";
import { practiceFrame } from "./../shop/preview";
import { hud } from "./../ui/hud";

import { titleFrame } from "./../render/title";
import { arena } from "./../render/arena";
export function step() {
  if (fx.interpolation) snapshot();
  S.time = ++S.tick * dt;
  if (S.tick % 3600 === 0) {
    trackTime();
    award(15);
  }
  let [dx, dy] = S.dev?.benchmark ? [0, 0] : movement();
  const stride =
    (speed() *
      (S.p.slowed ? 0.68 : 1) *
      (S.p.sprint > S.time ? 1.56 : 1) *
      dt) /
    Math.max(1, Math.hypot(dx, dy));
  [dx, dy] = terrain(dx * stride, dy * stride);
  S.p.x = clamp(S.p.x + dx, -bound + 18, bound - 18);
  S.p.y = clamp(S.p.y + dy, -bound + 18, bound - 18);
  if (dx && !S.p.swing && S.time - S.p.attacked > 0.25) {
    S.p.face = Math.sign(dx);
    S.p.aim = Math.atan2(dy, dx);
  }
  S.p.moving = !!(dx || dy);
  gearStep();
  sustain();
  S.p.inv = Math.max(0, S.p.inv - dt);
  S.cam.x += (S.p.x - S.cam.x) * 0.15;
  S.cam.y += (S.p.y - S.cam.y) * 0.15;
  S.shake = Math.max(0, S.shake - 23 * dt);
  if (!S.demo)
    active.timeline.forEach(([s], i) => {
      if (S.tick === s * 60) arrival(i);
    });
  if (!S.demo && (S.tick === 9000 || S.tick === 14400 || S.tick === 21600))
    spawn(S.tick === 9000 ? 4 : S.tick === 14400 ? 5 : 6, 355, rand(0, tau));
  climateStep();
  hazards();
  if (active.event) {
    S.p.x = clamp(S.p.x, 18 - bound, bound - 18);
    S.p.y = clamp(S.p.y, 18 - bound, bound - 18);
  }
  S.spawnIn -= dt;
  if (S.spawnIn <= 0) wave();
  for (let e of S.enemies) {
    e.flash -= dt;
    e.bladeCd -= dt;
    let a = dir(e, S.p),
      d = Math.sqrt(dist2(e, S.p));
    if (e.burn > S.time && S.tick % 18 === 0)
      hit(e, power(S.p.mods.dragon) * 0.28, "#ffb434");
    if (e.hp <= 0) continue;
    if (e.id != null) chief(e, a, d);
    else if ((e.mult = factor(e)) === 0) continue;
    else if (e.unit) act(e, a, d);
    else if (e.type > 3) specialist(e, a, d);
    else if (e.type === 2) {
      if (d > 285) move(e, a, e.speed * 1.35);
      else if (d < 192) move(e, a, -e.speed);
      else move(e, a + Math.PI / 2, e.speed * 0.63);
      if (d < 460 && (e.wait -= dt * e.mult) <= 0) {
        projectile(e, a, 213);
        if (e.elite) {
          projectile(e, a + 0.25, 213);
          projectile(e, a - 0.25, 213);
        }
        e.wait = rand(2.2, 3.2);
        tone(490, 180, 0.14, 0.08, "sine");
      }
    } else
      move(
        e,
        a + (e.type === 0 ? 0.23 * Math.sin(S.time * 4 + e.phase) : 0),
        e.speed,
      );
    e.x = clamp(e.x, -bound + e.r, bound - e.r);
    e.y = clamp(e.y, -bound + e.r, bound - e.r);
    if (e.id == null && d > 1060) e.hp = 0;
  }
  separate();
  weapons();
  magic();
  if (S.testRun)
    for (const e of S.enemies) if (e.fixed) Object.assign(e, e.fixed);
  indexTargets();
  compact(S.shots, (s) => {
    if (s.home) {
      if (!s.target?.hp || s.target.hp < 0) s.target = nearest(s, 440);
      if (s.target) {
        let a = dir(s, s.target);
        s.vx = 620 * mods().projectile * Math.cos(a);
        s.vy = 620 * mods().projectile * Math.sin(a);
      }
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    for (let e of along(s, s.vx * dt, s.vy * dt))
      if (
        e.hp > 0 &&
        !s.seen?.has(e) &&
        swept(s, s.vx * dt, s.vy * dt, e, e.r + 5)
      ) {
        hit(
          e,
          s.n,
          s.c,
          { x: s.x - s.vx * dt, y: s.y - s.vy * dt },
          s.bolt,
          s.relic,
        );
        if (s.bolt) splash(s, e, s.n);
        if (s.home) ring(s.x, s.y, 27, s.c!, 0.2);
        burst(
          s.x,
          s.y,
          s.kunai ? "#d9caff" : "#42fff4",
          4,
          s.bolt ? Math.atan2(s.vy, s.vx) : undefined,
        );
        if (s.pierce && s.seen) {
          s.seen.add(e);
          s.pierce--;
          continue;
        }
        return false;
      }
    return (s.life -= dt) > 0;
  });
  compact(S.enemies, (e) => {
    if (e.hp <= 0) return false;
    if (e.action !== "forming" && dist2(e, S.p) < (e.r + 11) ** 2)
      hurt(
        Math.round(
          (e.child
            ? 7
            : (e.unit?.damage ?? [10, 23, 11, 26, 17, 20, 14][e.type])) *
            (e.id != null ? 1 : 1 + 0.55 * lateScale()),
        ),
      );
    return true;
  });
  compact(S.orbs, (o) => {
    let v = factor(o, true);
    o.x += o.vx * dt * v;
    o.y += o.vy * dt * v;
    if (swept(o, o.vx * dt * v, o.vy * dt * v, S.p, o.r + 11)) {
      hurt(o.n);
      return false;
    }
    return (o.life -= dt) > 0;
  });
  compact(S.gems, (g) => {
    let d = Math.sqrt(dist2(S.p, g));
    if (d < pull()) g.active = true;
    if (!g.active) return true;
    if (d < 18) {
      S.p.xp = Math.round((S.p.xp + g.value * xpFactor()) * 1000) / 1000;
      if (S.time >= S.nextPickup) {
        pickup();
        S.nextPickup = S.time + 0.05;
      }
      return false;
    }
    g.v = Math.min(g.v + dt * 1780, 850);
    let k = (g.v * dt) / d;
    g.x += (S.p.x - g.x) * k;
    g.y += (S.p.y - g.y) * k;
    return true;
  });
  compact(S.fx, (f) => {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.vx *= 0.93;
    f.vy *= 0.93;
    if (f.life <= dt) recycle(f);
    return (f.life -= dt) > 0;
  });
  compact(S.numbers, (n) => {
    n.y -= dt * 48;
    return (n.life -= dt) > 0;
  });
  for (let arr of [S.rings, S.arcs])
    compact<Ring | Arc>(arr, (f) => (f.life -= dt) > 0);
  if (S.demo) return;
  if (S.dev?.benchmark && S.tick === 600) {
    pause();
    document.getElementById("devOpen")?.click();
    return;
  }
  if (S.p.hp <= 0) gameOver();
  else if (S.dev?.stress && S.testRun) {
    S.p.xp = 0;
    S.rewards = 0;
    if (S.won) S.forever = true;
  } else if (S.rewards || S.p.xp >= need() || (S.won && !S.forever)) advance();
}
export function simulate(elapsed: number) {
  S.acc += Math.min(0.1, elapsed) * (S.testRun ? fx.rate : 1);
  while (S.acc + 1e-10 >= dt && S.mode === "play") {
    S.acc -= dt;
    step();
  }
}
let ending = 0;
export function frame(now: number, delta: number, upload: () => void) {
  const elapsed = S.last ? Math.min(0.1, delta / 1000) : 0;
  S.last = now;
  if (!document.hidden) {
    reveal(now);
    if (S.mode === "over" || S.mode === "victory") {
      const g = (
        document.getElementById("heroEnd") as HTMLCanvasElement
      ).getContext("2d")!;
      if (!elapsed) ending = 0;
      ending += elapsed;
      g.clearRect(0, 0, 220, 128);
      g.save();
      g.translate(100, 64);
      g.scale(1.75, 1.75);
      model(g, S.p.hero, ending, { ending: S.mode });
      g.restore();
    }
    if (S.demo) practiceFrame(elapsed);
    if (S.mode === "play") {
      simulate(elapsed);
      if (S.mode === "play") hud();
      S.dirty = true;
    }
    if (S.mode === "home" || S.dirty) {
      S.ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      if (S.mode === "home") {
        if (S.dirty || !document.querySelector("dialog[open]")) {
          titleFrame(now / 1000);
          upload();
        }
      } else {
        paint(S.mode === "play" ? S.acc : dt, () => {
          arena();
          upload();
        });
      }
      S.dirty = false;
    }
  }
}
