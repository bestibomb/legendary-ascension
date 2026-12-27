import { run, skipFraction, type Action } from "../ascension/run";
import { rollCards, validLock, upgradePool } from "../ascension/pool";
export { rollCards } from "../ascension/pool";
import { recordEvolution } from "../save/profile";
import { instant } from "../abilities/catalog";
import { renderTactics } from "../ascension/tactics";
import { reward } from "../equipment/rewards";
import { has } from "../equipment/modifiers";
import { trigger } from "../equipment/runtime";
import { maximum } from "../heroes/registry";
import {
  upgrades,
  legends,
  eligible,
  rank,
  colorOf,
  evolved,
  forms,
  nameOf,
} from "./../abilities/catalog";

import { S } from "./../game/state";
import { platinum } from "./../game/config";
import { need, healAmount } from "./../abilities/balance";
import { $, icon } from "./../ui/dom";
import { kit, track } from "./../ui/cards";
import { state, gameOver, selecting } from "./../game/lifecycle";
import { tune, tone } from "./../audio/synth";
import { hud, announce } from "./../ui/hud";
import { restore } from "./health";
import { ring, burst } from "./../render/effects";
import { area } from "./combat";

function draw(message = "") {
  renderTactics(action, targetCard, message);
}
function acceptInput() {
  const now = performance.now();
  if (!selecting() || now - run.lastInput < 300) return false;
  run.lastInput = now;
  return true;
}
export function cancelTarget() {
  run.target = "";
  run.warning = "";
  draw();
}
export function action(a: Action) {
  if (!acceptInput()) return;
  if (run.target) {
    cancelTarget();
    return;
  }
  if (!run.uses[a]) return;
  if (a === "lock" || a === "banish") {
    if (a === "lock" && run.locked) return;
    run.target = a;
    draw();
    return;
  }
  if (a === "skip") {
    run.uses.skip--;
    restore(S.p.max * skipFraction);
    advance();
    return;
  }
  const lock = validLock();
  const picks = rollCards(lock ? [lock] : []);
  if (picks.every((k) => S.choices.includes(k))) {
    draw("Same cards drawn · charge kept");
    return;
  }
  S.choices = picks;
  run.uses.reroll--;
  draw();
}
export function targetCard(i: number) {
  const k = S.choices[i];
  if (!k || !acceptInput()) return;
  const a = run.target;
  if (!a) {
    choose(i);
    return;
  }
  if (
    !run.uses[a] ||
    instant(k) ||
    k === run.locked ||
    !upgradePool().includes(k)
  )
    return;
  if (a === "lock") {
    if (run.locked) return;
    run.locked = k;
  } else {
    if (S.p.mods[k] && run.warning !== k) {
      run.warning = k;
      draw(
        "Banish " +
          nameOf(k) +
          "? Current levels stay. No more upgrades or evolution. Select again to confirm.",
      );
      return;
    }
    run.banished.add(k);
    const others = S.choices.filter((x) => x !== k);
    S.choices[i] = rollCards(others).at(-1)!;
  }
  run.uses[a]--;
  cancelTarget();
}
export function levelUp() {
  S.bonusPick = S.rewards > 0;
  if (S.bonusPick) S.rewards--;
  else {
    S.p.xp -= need();
    S.p.level++;
    if (S.p.level === 5) reward("level");
    if (has("seed")) trigger("seed");
  }
  run.target = run.warning = "";
  const carry = validLock();
  S.choices = rollCards(carry ? [carry] : []);
  if (carry) run.locked = "";
  $("label").textContent = S.bonusPick
    ? "Legendary reward"
    : "Level " + S.p.level + " reached";
  $("heading").textContent = S.bonusPick ? "BOSS CACHE" : "CHOOSE UPGRADE";
  draw();
  state(S.bonusPick ? "reward" : "upgrade");
  tune([523, 659, 784, 1047], 0.08);
}
export function advance() {
  if (S.rewards || S.p.xp >= need()) levelUp();
  else if (S.won && !S.forever) gameOver(true);
  else state("play");
  hud();
}
const violetChrome = [
  "#faf2ff",
  "#bb86ff",
  "#9950ef",
  "#e2c2ff",
  "#f7eaff",
  "#ad65ff",
  "#ce99ff",
  "#f1dcff",
];
export function empower(k: string) {
  if (eligible(k)) {
    S.p.asc[k] = true;
    if (k === "vitality") {
      const prev = S.p.max;
      S.p.max = maximum();
      restore(S.p.max - prev);
    }
  } else {
    if (S.p.mods[k] >= 10) return;
    S.p.mods[k]++;
    if (k === "vitality") {
      const prev = S.p.max;
      S.p.max = maximum();
      restore(S.p.max - prev);
    }
    if (eligible(k)) S.p.waiting[k] = S.p.level;
  }
  let n = S.p.mods[k];
  if (!["ghost", "laser", "chrono"].includes(k)) S.ready[k] = 0;
  if ([3, 5, 7, 10].includes(n)) {
    const hue = evolved(k) ? violetChrome[1] : colorOf(k);
    ring(S.p.x, S.p.y, 170, hue);
    burst(S.p.x, S.p.y, hue, 24);
  }
  if (k === "bolt") S.p.zap = 0;
  if (k === "nova") S.p.pulse = 0;
  if (evolved(k) || (legends[k] && n === 1)) {
    let full = evolved(k),
      detail = full ? forms[k]?.[1] || legends[k][4] : "";
    announce(
      "<small>" +
        (full ? "LEGENDARY · " + upgrades[k][0] + " → EVOLVED" : "LEGENDARY") +
        '</small><span class="chrome' +
        (full ? " evoTint" : "") +
        '">' +
        icon(k, full) +
        nameOf(k) +
        "</span>" +
        (full ? '<div class="legend">' + track(k) + "</div>" : "") +
        "<small>" +
        detail +
        "</small>",
    );
    if (full)
      violetChrome
        .slice(0, 3)
        .forEach((c, i) =>
          ring(S.p.x, S.p.y, 115 + i * 75, c, 0.36 + i * 0.16),
        );
    for (let c of full ? violetChrome : platinum) burst(S.p.x, S.p.y, c, 8);
    tune(full ? [330, 494, 660, 830, 988, 1320, 1660] : [660, 880, 1320], 0.09);
  }
}
export function choose(i: number) {
  if (!selecting()) return;
  let k = S.choices[i];
  if (!k || run.target) return;
  if (k === run.locked) run.locked = "";
  const wasEvolved = evolved(k);
  if (k === "heal") restore(healAmount());
  else if (k === "shield") S.p.inv = Math.max(S.p.inv, 5);
  else if (k === "boost") S.boostUntil = Math.max(S.boostUntil, S.time) + 20;
  else if (k === "sweep") {
    area(S.p, 3000, 500, "#ffee80");
    S.gems.forEach((g) => (g.active = true));
  } else {
    empower(k);
    if (!wasEvolved && evolved(k)) recordEvolution();
  }
  $("kit").innerHTML = kit(k);
  tone(740, 1320, 0.16);
  advance();
  if (
    !document.body.classList.contains("dim") &&
    !S.low &&
    !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches &&
    rank(k) === 3 &&
    !evolved(k) &&
    S.p.mods[k] > 1
  ) {
    let flash = document.createElement("div");
    flash.className = "legendFlash chrome" + (evolved(k) ? " evoTint" : "");
    flash.textContent = nameOf(k) + " · Lv " + S.p.mods[k];
    document.body.append(flash);
    flash.animate(
      [
        { opacity: 1, transform: "translate(-50%,0)" },
        { opacity: 0, transform: "translate(-50%,-16px)" },
      ],
      650,
    ).onfinish = () => flash.remove();
  }
}
