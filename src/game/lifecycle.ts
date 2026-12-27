import { beginGear, createGear, report } from "../equipment/runtime";
import { maximum } from "../heroes/registry";
import { release } from "../ui/input";
import { quiet } from "../worlds/ambience";
import { resetClimate } from "../worlds/environment";
import { active, loadout, heroes } from "../worlds/registry";
import { run, resetRun, modifiers } from "../ascension/run";
import { resetCurrency, mastery } from "../save/profile";
import { S } from "./state";
import { balance, flushRun, progress, selectedHero } from "./../save/profile";
import { $, icon } from "./../ui/dom";
import { cells } from "./../systems/collisions";
import { upgrades, rank, evolved } from "./../abilities/catalog";
import { audioStart, tune } from "./../audio/synth";
import { spawn } from "./../enemies/roster";
import { rand, tau, clock } from "./math";
import { hud } from "./../ui/hud";
import { kit } from "./../ui/cards";
export const selecting = () => S.mode === "upgrade" || S.mode === "reward";
export function state(name: Mode) {
  release();
  document.body.dataset.mode = name;
  $("kit").classList.remove("expanded");
  $("bag").setAttribute("aria-expanded", "false");
  $("modal").scrollTop = 0;
  if (name !== "play") quiet();
  S.mode = name;
  if (name === "home") {
    resetRun();
    $("milestone").hidden = true;
  }
  $("tactical").hidden = !selecting();
  $("activeMods").hidden =
    !run.active.length || !["pause", "over", "victory"].includes(name);
  if (!$("activeMods").hidden)
    $("activeMods").textContent =
      run.active
        .map(
          (k) =>
            modifiers[k][0] + (name === "pause" ? " · " + modifiers[k][2] : ""),
        )
        .join("  /  ") +
      " · +" +
      run.bonus +
      "% CC";
  if (name === "home")
    $("route").textContent = heroes[loadout.hero] + " · " + active.name;
  balance();
  S.acc = 0;
  S.last = 0;
  S.dirty = true;
  $("record").hidden = $("home").hidden = name !== "home";
  $("pause").hidden = name !== "play";
  $("hud").hidden = name === "home" || name === "over" || name === "victory";
  $("modal").hidden = name === "home" || name === "play";
  $("resume").hidden = $("menu").hidden = selecting();
  $("cards").hidden = !selecting();
  $("results").hidden = name !== "over" && name !== "victory";
  $("endless").hidden = name !== "victory";
  (document.activeElement as HTMLElement)?.blur();
  if (!$("modal").hidden) {
    const target = selecting() ? $("cards").firstElementChild : $("resume");
    (target as HTMLElement | null)?.focus?.({ preventScroll: true });
  }
}
export function resetWorld(
  id: HeroId = selectedHero(),
  passives = !S.dev?.disablePassives,
) {
  document.querySelectorAll(".legendFlash").forEach((el) => el.remove());
  resetRun(S.demo ? [] : mastery().selected);
  S.seenBoss = new Set();
  S.earned = 0;
  S.bonusPick = false;
  cells.clear();
  S.p = {
    hero: id,
    gear: createGear([]),
    passives,
    aim: 0,
    attacked: -10,
    interval: 1,
    hand: 1,
    hurtAt: -10,
    healAt: -10,
    dealt: 0,
    x: 0,
    y: 0,
    hp: 100,
    max: 100,
    suppressed: {},
    asc: {},
    waiting: {},
    rescued: false,
    shield: 0,
    until: 0,
    sprint: 0,
    inv: 0,
    level: 1,
    xp: 0,
    fire: 0,
    zap: 0,
    pulse: 0,
    face: 1,
    mods: Object.fromEntries(Object.keys(upgrades).map((k) => [k, 0])),
  };
  beginGear();
  S.p.hp = S.p.max = maximum();
  S.cam = { x: 0, y: 0 };
  S.enemies = [];
  S.shots = [];
  S.orbs = [];
  S.gems = [];
  S.fx = [];
  S.numbers = [];
  S.rings = [];
  S.arcs = [];
  S.boss = null;
  S.bosses = [];
  S.fields = [];
  S.ready = {};
  S.defeated = S.rewards = S.charge = S.critAt = S.boostUntil = 0;
  S.won = S.forever = false;
  S.time =
    S.tick =
    S.kills =
    S.shake =
    S.spin =
    S.nextHit =
    S.nextPickup =
    S.noticeEnd =
      0;
  S.spawnIn = 0.8;
  resetClimate();
  resetCurrency();
}
export function start() {
  if (S.demo) return;
  audioStart();
  tune([330, 494, 660], 0.07);
  S.testRun = !!S.dev;
  if (S.dev) {
    S.dev.stress = false;
    S.dev.benchmark = false;
  }
  resetWorld();
  $("kit").innerHTML = "";
  delete $("bag").dataset.count;
  $("notice").textContent = "";
  for (let i = 0; i < 8; i++)
    spawn(0, rand(202, 393), (tau * i) / 8 + rand(-0.18, 0.18));
  state("play");
  $("touchHint").hidden = false;
  hud();
}
export function pause() {
  if (S.mode === "play") {
    $("label").textContent = "Run suspended";
    $("heading").textContent = "PAUSED";
    $("resume").innerHTML = icon("play") + " RESUME";
    state("pause");
  } else if (S.mode === "pause") state("play");
}
export function gameOver(win = false) {
  state(win ? "victory" : "over");
  tune(
    win ? [262, 330, 392, 523, 659, 784, 1047] : [392, 330, 294, 196, 98],
    0.16,
  );
  $("label").textContent = win
    ? active.boss + " defeated"
    : S.forever
      ? "Endless mode"
      : !S.testRun && S.time > S.best
        ? "New best time"
        : "Signal lost";
  if (!S.testRun) {
    report();
    flushRun();
    S.best = progress.best;
    $("best").textContent = clock(S.best);
  }
  $("label").innerHTML +=
    '<canvas id="heroEnd" width="220" height="128"></canvas>';
  $("heading").textContent = win ? "VICTORY" : "GAME OVER";
  $("resume").innerHTML = icon("play") + " RESTART";
  let lg = Object.keys(upgrades).filter((k) => rank(k) === 3 && S.p.mods[k]);
  $("results").innerHTML =
    '<div class="summary">' +
    [
      ["Time survived", clock(S.time)],
      ["Enemies defeated", S.kills],
      ["Final level", S.p.level],
      ["Bosses defeated", S.defeated + " / 8"],
      ["Legendary", lg.length],
      ...(S.p.gear.ids.length
        ? [
            ["Gear activations", S.p.gear.uses],
            ["Direct gear damage", S.p.gear.damage],
          ]
        : []),
      ["Evolved", lg.filter(evolved).length],
      ...(run.active.length
        ? [["Modifier bonus (included)", "+" + run.extra + " CC"]]
        : []),
      [S.testRun ? "Test coins" : "Cosmic Coins", "+" + S.earned],
    ]
      .map(([k, v]) => "<div>" + k + "<strong>" + v + "</strong></div>")
      .join("") +
    '<div class="items">' +
    (kit() || "No upgrades") +
    "</div></div>";
}
