import { run } from "../ascension/run";
import { risk, healing, has } from "../equipment/modifiers";
import { onDamage, trigger } from "../equipment/runtime";
import { resistance, size } from "../heroes/registry";
import { S } from "./../game/state";
import { floatText, burst, ring } from "./../render/effects";
import { tone } from "./../audio/synth";
import { due } from "./combat";
import { pull } from "./../abilities/balance";
import { field } from "./../abilities/fields";
import { announce } from "./../ui/hud";
export function restore(amount: number, silent = false) {
  let before = S.p.hp;
  S.p.hp = Math.min(S.p.max, S.p.hp + amount * healing());
  if (S.p.hp > before) S.p.healAt = S.time;
  if (Math.floor(S.p.hp) > Math.floor(before)) {
    floatText(
      S.p.x,
      S.p.y - 32,
      "+" + (Math.floor(S.p.hp) - Math.floor(before)),
      "#74ffae",
    );
    burst(S.p.x, S.p.y, "#49ff91", 4);
    if (!silent) tone(540, 1150, 0.22, 0.14);
  }
}
export function sustain() {
  if (S.p.asc.magnet && due("dominion", 12)) {
    for (let g of S.gems) g.active = true;
    ring(S.p.x, S.p.y, pull(), "#5cefff", 0.75);
    tone(290, 940, 0.36, 0.15);
  }
  let M = S.p.mods;
  if (!run.curse && M.regen && S.tick % 60 === 0)
    restore(
      S.p.max * (0.0015 + 0.0015 * M.regen) * (S.p.asc.regen ? 2 : 1),
      true,
    );
  if (!run.curse && S.p.asc.regen && due("heart", 11)) {
    restore(S.p.max * 0.12);
    ring(S.p.x, S.p.y, 148, "#4cff91", 0.7);
  }
  if (S.p.asc.vitality && due("armor", 13)) {
    S.p.shield = 40;
    S.p.until = S.time + 5;
  }
  if (S.time >= S.p.until) S.p.shield = 0;
  if (S.p.asc.speed && S.p.moving) {
    if (due("sprint", 4.4)) S.p.sprint = S.time + 0.54;
    if (S.tick % 4 === 0) field("trail", S.p, size(27), "#91aaff", 0.85);
  }
}
export function hurt(n: number) {
  if ((S.testRun && S.dev?.god) || S.p.inv > 0 || S.p.hp <= 0) return;
  n = Math.max(1, Math.round(n * risk() * (1 - resistance())));
  let absorbed = Math.min(S.p.shield, n);
  S.p.shield -= absorbed;
  n -= absorbed;
  if (!n) {
    ring(S.p.x, S.p.y, 60, "#ffb35a");
    return;
  }
  run.damaged = true;
  S.p.hurtAt = S.time;
  S.p.hp = Math.max(0, S.p.hp - n);
  if (!S.p.hp && S.p.asc.regen && !S.p.rescued) {
    S.p.rescued = true;
    restore(S.p.max * 0.45);
    announce("IMMORTAL HEART");
    ring(S.p.x, S.p.y, 180, "#53ff96");
  }
  S.p.inv = 0.93;
  if (!S.p.hp && has("phoenix")) trigger("phoenix");
  if (S.p.hp) onDamage();
  S.shake = 7;
  burst(S.p.x, S.p.y, "#ff3475", 16);
  floatText(S.p.x, S.p.y - 22, "−" + n, "#ff5079");
  tone(225, 40, 0.28, 0.45, "sawtooth");
}
