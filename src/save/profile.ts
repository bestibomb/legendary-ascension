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
import { legends, forms } from "../config/balance.json";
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
  return {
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
let remainder = 0;
export function resetCurrency() {
  remainder = 0;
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
    k === "hole" ||
    k === "power" ||
    k === "magnet" ||
    account()[Object.hasOwn(legends, k) ? "abilities" : "evolutions"].includes(
      k,
    )
  );
}
export function balance() {
  $("heroes").textContent = "HEROES · " + heroes[selectedHero()].name;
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
) {
  if (S.demo) return;
  const cents = coins * Math.round(active.mult * 100) + remainder;
  coins = Math.floor(cents / 100);
  remainder = cents % 100;
  if (bossKill && !S.testRun && !S.dev)
    coins += recordBoss(progress.worlds, active, bossId);
  S.earned += coins;
  if (S.testRun || S.dev) return;
  progress.coins += coins;
  progress.kills += +kill;
  progress.bosses += +bossKill;
  progress.wins += +win;
  if (coins) persist();
}
export function flushRun() {
  if (!S.demo && !S.testRun && !S.dev && S.mode !== "home" && S.p) {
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
