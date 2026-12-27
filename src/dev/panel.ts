import { run as currentRun, charges, effects } from "../ascension/run";
import { upgradePool } from "../ascension/pool";
import { levelUp } from "../systems/progression";
import { need } from "../abilities/balance";
import { equipmentLab } from "../equipment/ui";
import {
  roster,
  heroes,
  weapons,
  rateFor,
  mods,
  critical,
  resistance,
  weapon,
} from "../heroes/registry";
import { heroPreview, comparison } from "../heroes/panel";
import { speed, fireRate, damage, xpFactor } from "../abilities/balance";
import { spawn } from "../enemies/roster";
import { fx } from "../render/quality";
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
  const lab = document.createElement("details");
  lab.id = "heroLab";
  lab.innerHTML =
    '<summary>Heroes · Armi e DPS</summary><div><select aria-label="Eroe" id="testHero">' +
    options(
      roster,
      roster.map((k) => heroes[k].name),
    ) +
    '</select><label><input id="passives" type="checkbox" checked> Passivi</label><label><input type="checkbox" id="geometry"> Aree e traiettorie</label></div><div><button id="allHeroes">Sblocca eroi</button><button id="testStart">Seleziona e avvia</button><button id="testWeapon">Anteprima arma</button></div><p id="effective"></p><section id="compare"></section><p id="damageTable"></p><p>Le scelte si applicano alla nuova prova. La prova in arena riparte da zero con un bersaglio fermo a 120 px.</p>';
  $("devInfo").after(lab);
  const pick = $("testHero") as HTMLSelectElement,
    passives = $("passives") as HTMLInputElement,
    geometry = $("geometry") as HTMLInputElement;
  const samples = new Map<string, string>();
  function refresh() {
    const id = pick.value as HeroId,
      w = weapons[heroes[id].weapon];
    $("compare").innerHTML = comparison(id, passives.checked);
    $("effective").textContent =
      w.name +
      " · " +
      w.damage +
      " danni · " +
      rateFor(id, 0, passives.checked).toFixed(2) +
      " attacchi/s";
    if (S.mode === "pause") {
      const p = S.p;
      $("effective").textContent +=
        " | Run " +
        heroes[p.hero].name +
        " · " +
        p.max +
        " HP · " +
        speed().toFixed(1) +
        " px/s · " +
        damage() +
        " danni · " +
        fireRate().toFixed(2) +
        "/s · crit " +
        Math.round(critical(true) * 100) +
        "% · res " +
        Math.round(resistance() * 100) +
        "% · area ×" +
        mods().area +
        " · XP ×" +
        xpFactor().toFixed(2) +
        " · proiettile " +
        Math.round(weapon().speed * mods().projectile) +
        " px/s · DPS " +
        (p.dealt / Math.max(1, S.time)).toFixed(1);
    }
    $("damageTable").textContent =
      "DPS prova 10 s · " +
      ([...samples.values()].join(" / ") || "Nessuna misura");
  }
  pick.onchange = refresh;
  passives.onchange = () => {
    S.dev!.disablePassives = !passives.checked;
    refresh();
  };
  geometry.onchange = () => {
    fx.boxes = geometry.checked;
    ($("toggle4") as HTMLInputElement).checked = fx.boxes;
    S.dirty = true;
  };
  $("allHeroes").onclick = () => {
    S.dev!.heroes = roster.slice();
    info();
    $("devInfo").textContent += " Eroi sbloccati.";
  };
  function useHero() {
    const id = pick.value as HeroId;
    if (!S.dev!.heroes.includes(id)) S.dev!.heroes.push(id);
    S.dev!.selectedHero = id;
  }
  $("testStart").onclick = () => {
    useHero();
    run(() => {}, true);
  };
  $("testWeapon").onclick = () => {
    if (S.mode === "home") {
      heroPreview(pick.value as HeroId);
      return;
    }
    useHero();
    run(() => {
      S.enemies = [];
      S.spawnIn = Infinity;
      const dummy = spawn(1, 120, 0);
      dummy.hp = dummy.max = 1e7;
      dummy.fixed = { x: 120, y: 0 };
      S.dev!.benchmark = true;
    }, true);
  };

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
        heroes: progress.heroes.slice(),
        selectedHero: progress.selectedHero,
        abilities: progress.abilities.slice(),
        evolutions: progress.evolutions.slice(),
        coins: 0,
        god: false,
      };
    pick.value = S.dev.selectedHero;
    passives.checked = !S.dev.disablePassives;
    geometry.checked = fx.boxes;
    $("testWeapon").textContent =
      S.mode === "home" ? "Anteprima arma" : "Prova DPS 10 s";
    if (S.dev.benchmark && S.time >= 10) {
      const label = heroes[S.p.hero].name + (S.p.passives ? "" : " (base)");
      samples.set(label, label + " " + (S.p.dealt / 10).toFixed(1));
      S.dev.benchmark = false;
      S.spawnIn = 0.8;
      S.enemies = [];
    }
    paused = S.mode === "play";
    if (paused) pause();
    refresh();
    $("sampleEvo").textContent =
      S.mode === "home" ? "Chrome Ascension" : "Evolvi in arena";
    info();
    $("devPool").textContent =
      S.mode === "home"
        ? "Start a test run to inspect the pool."
        : JSON.stringify(effects(currentRun.active)) +
          " · Eligible: " +
          upgradePool().join(", ") +
          " · " +
          JSON.stringify(currentRun.uses);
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
    samples.clear();
    resetQuality();
    S.testRun = false;
    $("devPanel").close();
    state("home");
    balance();
  };
  $("devAll").onclick = () => {
    S.dev!.heroes = roster.slice();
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
  $("devChallenges").onclick = () => $("challenges").click();
  $("devMods").onclick = () => $("modifiers").click();
  $("devRefill").onclick = () => {
    if (S.dev) {
      currentRun.uses = { ...charges };
      $("devPool").textContent =
        "Refilled · " + JSON.stringify(currentRun.uses);
    }
  };
  $("devDraw").onclick = () =>
    run(() => {
      S.p.xp = Math.max(need(), S.p.xp);
      levelUp();
    });
  $("devStart").onclick = () => run(() => {}, true);
  function clearPowers() {
    S.fields = S.fields.filter((f) => f.hostile);
    S.shots = [];
    S.arcs = [];
    S.rings = [];
    S.p.swing = undefined;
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
  equipmentLab(run, () => $("relics").click());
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
      S.p.swing = undefined;
      S.p.attacked = S.p.healAt = S.p.hurtAt = -10;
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
