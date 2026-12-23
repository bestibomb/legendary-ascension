import {
  upgrades,
  bonuses,
  legends,
  eligible,
  rank,
  colorOf,
  evolved,
  forms,
  nameOf,
} from "./../abilities/catalog";
import { owned } from "./../save/profile";
import { S } from "./../game/state";
import { weights } from "./../game/config";
import { need, healAmount } from "./../abilities/balance";
import { $ } from "./../ui/dom";
import { card, kit } from "./../ui/cards";
import { state, gameOver, selecting } from "./../game/lifecycle";
import { tune, tone } from "./../audio/synth";
import { hud, announce } from "./../ui/hud";
import { restore } from "./health";
import { ring, burst } from "./../render/effects";
import { area } from "./combat";
export function rollCards() {
  let pool = Object.keys(upgrades).filter(
    (k) =>
      !bonuses[k] &&
      (!legends[k] || owned(k)) &&
      (S.p.mods[k] < 10 || eligible(k)) &&
      (k !== "heal" || S.p.hp < S.p.max),
  );
  const picks: string[] = [],
    pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];
  while (picks.length < 3) {
    let asc = pool
      .filter(eligible)
      .sort((a, b) => S.p.waiting[a] - S.p.waiting[b]);
    let k: string;
    if (
      asc.length &&
      !picks.length &&
      (S.bonusPick ||
        S.p.level - S.p.waiting[asc[0]] >= 3 ||
        Math.random() < 0.48)
    )
      k = asc[0];
    else if (pool.length) {
      let groups = weights.map((_, i) =>
        pool.filter((k) => (eligible(k) ? 3 : rank(k)) === i),
      );
      let w = weights.map((v, i) => (groups[i].length ? v : 0));
      let roll = Math.random() * w.reduce((a, b) => a + b, 0);
      let group = groups[w.findIndex((v) => (roll -= v) < 0)];
      if (S.bonusPick && groups[3].length) group = groups[3];
      else if (
        !picks.length &&
        groups[3].some((k) => S.p.mods[k]) &&
        Math.random() < 0.38
      )
        group = groups[3];
      let unlocked = group.filter((k) => S.p.mods[k]);
      k = pick(unlocked.length && Math.random() < 0.67 ? unlocked : group);
    } else k = pick(Object.keys(bonuses).filter((x) => !picks.includes(x)));
    picks.push(k);
    pool = pool.filter((x) => x !== k);
  }
  return picks;
}
export function levelUp() {
  S.bonusPick = S.rewards > 0;
  if (S.bonusPick) S.rewards--;
  else {
    S.p.xp -= need();
    S.p.level++;
  }
  S.choices = rollCards();
  $("label").textContent = S.bonusPick
    ? "Legendary reward"
    : "Level " + S.p.level + " reached";
  $("heading").textContent = S.bonusPick ? "BOSS CACHE" : "CHOOSE UPGRADE";
  $("cards").innerHTML = S.choices.map(card).join("");
  [...$("cards").children].forEach(
    (b, i) => ((b as HTMLButtonElement).onclick = () => choose(i)),
  );
  state(S.bonusPick ? "reward" : "upgrade");
  tune([523, 659, 784, 1047], 0.08);
}
export function advance() {
  if (S.rewards || S.p.xp >= need()) levelUp();
  else if (S.won && !S.forever) gameOver(true);
  else state("play");
  hud();
}
export function empower(k: string) {
  if (eligible(k)) {
    S.p.asc[k] = true;
    if (k === "vitality") {
      S.p.max += 60;
      restore(60);
    }
  } else {
    if (S.p.mods[k] >= 10) return;
    S.p.mods[k]++;
    if (k === "vitality") {
      S.p.max += 10;
      restore(10);
    }
    if (eligible(k)) S.p.waiting[k] = S.p.level;
  }
  let n = S.p.mods[k];
  if (!["ghost", "laser", "chrono"].includes(k)) S.ready[k] = 0;
  if ([3, 5, 7, 10].includes(n)) {
    ring(S.p.x, S.p.y, 170, colorOf(k));
    burst(S.p.x, S.p.y, colorOf(k), 24);
  }
  if (k === "bolt") S.p.zap = 0;
  if (k === "nova") S.p.pulse = 0;
  if (evolved(k) || (legends[k] && n === 1)) {
    let full = evolved(k),
      detail = full ? forms[k]?.[1] || legends[k][4] : "";
    announce(
      "<small>" +
        (full ? upgrades[k][0] + " → EVOLVED" : "LEGENDARY") +
        '</small><span class="rain">' +
        nameOf(k) +
        "</span><small>" +
        detail +
        "</small>",
    );
    for (let c of [
      "#fff",
      "#aab0bb",
      "#eceff4",
      "#858d99",
      "#d9dde1",
      "#ffffff",
      "#b8bfc7",
      "#dadde1",
    ])
      burst(S.p.x, S.p.y, c, 8);
    tune(full ? [330, 494, 660, 830, 988, 1320, 1660] : [660, 880, 1320], 0.09);
  }
}
export function choose(i: number) {
  if (!selecting()) return;
  let k = S.choices[i];
  if (k === "heal") restore(healAmount());
  else if (k === "shield") S.p.inv = Math.max(S.p.inv, 5);
  else if (k === "boost") S.boostUntil = Math.max(S.boostUntil, S.time) + 20;
  else if (k === "sweep") {
    area(S.p, 3000, 500, "#ffee80");
    S.gems.forEach((g) => (g.active = true));
  } else empower(k);
  $("kit").innerHTML = kit(k);
  tone(740, 1320, 0.16);
  advance();
  if (!document.body.classList.contains("dim") && !S.low && rank(k) === 3) {
    let flash = document.createElement("div");
    flash.className = "legendFlash rain";
    flash.textContent = "✦ " + nameOf(k) + " ✦";
    document.body.append(flash);
    flash.animate(
      [
        { opacity: 1, transform: "translate(-50%,0) scale(1.15)" },
        { opacity: 0, transform: "translate(-50%,-55px) scale(.95)" },
      ],
      650,
    ).onfinish = () => flash.remove();
  }
}
