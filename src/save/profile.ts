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
  if (data?.version !== 1 && data?.version !== 2) data = {};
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
  return {
    version: 2,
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
  loadout.hero = progress.hero;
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
    const row = progress.worlds[active.id];
    row.best = Math.max(row.best, Math.floor(S.time));
    progress.best = Math.max(progress.best, Math.floor(S.time));
    persist();
  }
}
