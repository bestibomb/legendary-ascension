import { run, payout } from "../ascension/run";
import {
  historyLimit,
  normalizeMastery,
  syncHistory,
  update,
  notify,
} from "../ascension/mastery";
import { normalize } from "../equipment/loadouts";
import {
  normalizedHeroes,
  validSelection,
  roster,
  heroes,
} from "../heroes/registry";
import { active, worlds, selectWorld, loadout } from "../worlds/registry";
import { records, recordBoss } from "../worlds/progression";
import { S } from "./../game/state";
import { $ } from "./../ui/dom";
import { saveKey, prices, DEV_MODE_ENABLED } from "./../game/config";
import { legends, forms, starterBonus } from "../config/balance.json";
export function storageWarning() {
  S.sessionOnly = true;
  $("saveWarn").hidden = false;
}
export function readProgress() {
  let data: Partial<Profile> = {};
  try {
    data = JSON.parse(localStorage.getItem(saveKey) || "{}");
  } catch (e) {
    if (!(e instanceof SyntaxError)) storageWarning();
  }
  if (data?.version !== 1 && data?.version !== 2 && data?.version !== 3)
    data = {};
  const count = (n: unknown) =>
    typeof n === "number" && Number.isSafeInteger(n) && n >= 0 ? n : 0;
  const valid = (arr: unknown, group: object): string[] =>
    Array.isArray(arr)
      ? [
          ...new Set(
            arr.filter(
              (k) =>
                typeof k === "string" &&
                Object.hasOwn(prices, k) &&
                Object.hasOwn(group, k),
            ),
          ),
        ]
      : [];
  const ids = normalizedHeroes(
    data.version === 2 && !data.heroes ? roster : data.heroes,
  );
  const profile = {
    mastery: normalizeMastery(data.mastery),
    heroes: ids,
    selectedHero: validSelection(
      ids,
      data.selectedHero ?? roster[data.hero ?? 0],
    ),
    heroBest: Object.fromEntries(
      roster.map((id) => [id, count(data.heroBest?.[id])]),
    ) as Partial<Record<HeroId, number>>,
    version: 3,
    vault: normalize(data.vault),
    worlds: records(data),
    selected: data.selected,
    hero: [1, 2].includes(data.hero!) ? data.hero! : 0,
    coins: count(data.coins),
    abilities: valid(data.abilities, legends),
    evolutions: valid(data.evolutions, forms),
    kills: count(data.kills),
    bosses: count(data.bosses),
    wins: count(data.wins),
    best: count(data.best) || count(Math.floor(S.best)),
  };
  syncHistory(profile);
  return profile;
}
export const progress = readProgress();
export function restoreSelection() {
  selectWorld(
    worlds.find(
      (w) => w.id === progress.selected && progress.worlds[w.id].open,
    ) ?? worlds[0],
  );
  loadout.hero = roster.indexOf(progress.selectedHero);
}
restoreSelection();
export function mastery() {
  if (!S.dev) return progress.mastery;
  return (S.dev.mastery ??= normalizeMastery());
}
export function recordEvolution() {
  if (S.demo || S.testRun || S.dev) return;
  const m = progress.mastery;
  update(m, "evolutions", (m.values.evolutions || 0) + 1, notify);
  update(m, "peak", ++run.evolutions, notify);
  persist();
}
let remainder = 0,
  plain = 0;
export function resetCurrency() {
  remainder = plain = 0;
}
export function persist() {
  if (S.sessionOnly) return;
  try {
    localStorage.setItem(saveKey, JSON.stringify(progress));
  } catch {
    storageWarning();
  }
}
export function account() {
  return DEV_MODE_ENABLED && S.dev ? S.dev : progress;
}
export function selectedHero() {
  const a = account();
  return validSelection(a.heroes, a.selectedHero);
}
export function selectHero(id: HeroId) {
  if (
    S.demo ||
    S.mode !== "home" ||
    validSelection(account().heroes, id) !== id
  )
    return false;
  account().selectedHero = id;
  loadout.hero = roster.indexOf(id);
  $("route").textContent = heroes[id].name + " · " + active.name;
  if (!S.dev) persist();
  return true;
}
export function owned(k: string) {
  return (
    k === "power" ||
    k === "magnet" ||
    account()[Object.hasOwn(legends, k) ? "abilities" : "evolutions"].includes(
      k,
    )
  );
}
export function balance() {
  const m = mastery();
  $("modCount").textContent = m.selected.length
    ? String(m.selected.length)
    : "";
  $("claimReady").hidden = Object.keys(m.completed).length <= m.claimed.length;
  $("wallet").textContent = account().coins.toLocaleString("it-IT");
  $("devFlag").hidden = !S.dev;
  $("devOpen").hidden =
    !DEV_MODE_ENABLED ||
    !(S.mode === "home" || (S.dev && ["play", "pause"].includes(S.mode)));
}
export function award(
  coins = 0,
  kill = false,
  bossKill = false,
  win = false,
  bossId = -1,
  hpAtKill = S.p?.hp,
) {
  if (S.demo) return;
  // Lifetime milestones use the existing kill counter. No retroactive grants.
  const next = progress.kills + 1;
  if (
    kill &&
    !S.testRun &&
    !S.dev &&
    next <= starterBonus.limit &&
    next % starterBonus.interval === 0
  )
    coins += starterBonus.coins;
  if (coins) {
    const paid = payout(coins, active.mult, run.bonus, remainder);
    const baseline = payout(coins, active.mult, 0, plain);
    remainder = paid.remainder;
    plain = baseline.remainder;
    coins = paid.coins;
    run.extra += coins - baseline.coins;
  }
  if (bossKill && !S.testRun && !S.dev)
    coins += recordBoss(progress.worlds, active, bossId);
  S.earned += coins;
  if (S.testRun || S.dev) return;
  progress.coins += coins;
  progress.kills += +kill;
  progress.bosses += +bossKill;
  progress.wins += +win;
  const m = progress.mastery;
  let completed = false;
  if (kill) completed = update(m, "kills", progress.kills, notify);
  if (bossKill) {
    update(m, "bosses", progress.bosses, notify);
    if (hpAtKill > 0 && hpAtKill < S.p.max * 0.1)
      update(m, "clutch", 1, notify);
  }
  if (win) {
    update(m, "wins", progress.wins, notify);
    const hero = S.p.hero;
    update(m, hero, (m.values[hero] || 0) + 1, notify);
    m.lastWin = run.active.slice();
    if (run.active.length) m.modifiedWins++;
    update(m, "modified", run.active.length, notify);
    if (active.id !== "arena")
      update(m, active.id as import("../ascension/catalog").Metric, 1, notify);
    update(
      m,
      "worlds",
      Object.values(progress.worlds).filter((r) => r.clears).length,
      notify,
    );
  }
  if (coins || completed || bossKill || win) persist();
}
export function trackTime() {
  if (S.demo || S.testRun || S.dev) return;
  const m = progress.mastery,
    t = Math.floor(S.time);
  update(m, "survival", t, notify);
  if (!run.damaged) update(m, "clean", Math.min(t, 300), notify);
  if (S.forever) update(m, "endless", t, notify);
}
export function flushRun() {
  if (!S.demo && !S.testRun && !S.dev && S.mode !== "home" && S.p) {
    trackTime();
    // Update the same snapshot on visibility changes and after continuing into Endless.
    const recent = progress.mastery.recent;
    if (run.recorded) recent.shift();
    recent.unshift({
      mods: run.active.slice(),
      hero: S.p.hero,
      biome: active.id,
      seconds: Math.floor(S.time),
      cleared: S.won,
      endless: S.forever,
      bonusCoins: run.extra,
    });
    recent.splice(historyLimit);
    run.recorded = true;
    progress.heroBest[S.p.hero] = Math.max(
      progress.heroBest[S.p.hero] || 0,
      Math.floor(S.time),
    );
    const row = progress.worlds[active.id];
    row.best = Math.max(row.best, Math.floor(S.time));
    progress.best = Math.max(progress.best, Math.floor(S.time));
    persist();
  }
}
