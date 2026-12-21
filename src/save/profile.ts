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
  if (data?.version !== 1) data = {};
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
    version: 1,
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
export function award(coins = 0, kill = false, bossKill = false, win = false) {
  if (S.demo) return;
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
    progress.best = Math.max(progress.best, Math.floor(S.time));
    persist();
  }
}
