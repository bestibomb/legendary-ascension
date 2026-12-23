import { worldLab } from "../worlds/lab";
import { resetClimate } from "../worlds/environment";
import { resetQuality } from "../render/quality";
import { initLab } from "../ui/graphics";
import { DEV_MODE_ENABLED, schedule } from "./../game/config";
import { entries } from "./../ui/library";
import { $ } from "./../ui/dom";
import { upgrades, legends, forms, evolved } from "./../abilities/catalog";
import { clock } from "./../game/math";
import { balance, progress } from "./../save/profile";
import { S } from "./../game/state";
import { pause, state, start } from "./../game/lifecycle";
import { kit } from "./../ui/cards";
import { hud } from "./../ui/hud";
import { assignAbility } from "./../shop/preview";
import { arrival } from "./../bosses/campaign";
export function initDev() {
  if (!DEV_MODE_ENABLED) return;
  let options = (values: (number | string)[], labels: (number | string)[]) =>
    values
      .map((k, i) => '<option value="' + k + '">' + labels[i] + "</option>")
      .join("");
  let keys = Object.keys(entries),
    times = [45, 120, 300, 600, 780, 1200];
  $("devKey").innerHTML = options(
    keys,
    keys.map((k) => upgrades[k][0]),
  );
  $("devLevel").innerHTML = options(
    keys.slice(0, 10).map((_, i) => i + 1),
    keys.slice(0, 10).map((_, i) => "LV " + (i + 1)),
  );
  $("devBoss").innerHTML = options(
    schedule.map((_, i) => i),
    schedule.map((b) => b[1]),
  );
  $("devTime").innerHTML = options(times, times.map(clock));
  let paused = false;
  function info() {
    balance();
    $("devInfo").textContent =
      "DEV MODE ACTIVE · " +
      S.dev!.coins.toLocaleString("it-IT") +
      " Coins test · Nessun progresso permanente.";
    $("god").checked = S.dev!.god;
  }
  $("devOpen").onclick = () => {
    if (!S.dev)
      S.dev = {
        abilities: progress.abilities.slice(),
        evolutions: progress.evolutions.slice(),
        coins: 0,
        god: false,
      };
    paused = S.mode === "play";
    if (paused) pause();
    info();
    $("devPanel").showModal();
  };
  $("devPanel").onclose = () => {
    if (paused && S.mode === "pause") pause();
    paused = false;
  };
  $("devClose").onclick = () => $("devPanel").close();
  $("devReset").onclick = () => {
    paused = false;
    S.dev = null;
    resetQuality();
    S.testRun = false;
    $("devPanel").close();
    state("home");
    balance();
  };
  $("devAll").onclick = () => {
    S.dev!.abilities = Object.keys(legends);
    S.dev!.evolutions = Object.keys(forms);
    info();
    $("devInfo").textContent += " Tutto sbloccato.";
  };
  $("devMoney").onclick = () => {
    S.dev!.coins += 100000;
    info();
  };
  $("god").onchange = () => (S.dev!.god = $("god").checked);
  $("devEvo").onchange = () => {
    if ($("devEvo").checked) $("devLevel").value = "10";
  };
  $("devLevel").onchange = () => {
    if (+$("devLevel").value < 10) $("devEvo").checked = false;
  };
  function run(action: () => void, fresh = false) {
    if (!S.dev) return;
    paused = false;
    $("devPanel").close();
    if (fresh || S.mode === "home") start();
    else state("play");
    action();
    $("kit").innerHTML = kit();
    hud();
  }
  $("devStart").onclick = () => run(() => {}, true);
  function clearPowers() {
    S.fields = S.fields.filter((f) => f.hostile);
    S.shots = [];
    S.arcs = [];
    S.rings = [];
    S.p.zap = S.p.fire = S.p.pulse = 0;
    S.ready = {};
    S.p.sprint = 0;
  }
  $("devMax").onclick = () =>
    run(() => {
      if (keys.every(evolved)) return;
      clearPowers();
      keys.forEach((k) => assignAbility(k, 10, true));
    });
  initLab(run, clearPowers);
  worldLab(run);
  function apply(only: boolean) {
    run(() => {
      clearPowers();
      S.charge = 100;
      if (only) keys.forEach((k) => assignAbility(k, 0, false));
      assignAbility(
        $("devKey").value,
        +$("devLevel").value,
        $("devEvo").checked,
      );
    });
  }
  $("devApply").onclick = () => apply(false);
  $("devOnly").onclick = () => apply(true);
  $("summon").onclick = () =>
    run(() => {
      const id = +$("devBoss").value;
      if (!S.bosses.some((e) => e.id === id)) S.seenBoss.delete(id);
      arrival(id);
    });
  $("jump").onclick = () =>
    run(() => {
      S.time = +$("devTime").value;
      S.tick = S.time * 60;
      resetClimate();
      S.bosses = [];
      S.boss = null;
      S.enemies = [];
      S.fields = [];
      S.orbs = [];
      S.shots = [];
      S.gems = [];
      S.numbers = [];
      S.fx = [];
      S.rings = [];
      S.arcs = [];
      S.ready = {};
      S.boostUntil =
        S.nextPickup =
        S.nextHit =
        S.critAt =
        S.p.until =
        S.p.sprint =
          0;
      S.p.slowed = false;
      S.p.shield = 0;
      S.spawnIn = 0.3;
      S.won = S.forever = false;
      S.seenBoss = new Set(
        schedule.flatMap(([t], i) => (t < S.time ? [i] : [])),
      );
      arrival(schedule.findIndex(([t]) => t === S.time));
    });
}
