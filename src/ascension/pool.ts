import { S } from "../game/state";
import { owned } from "../save/profile";
import { rarityWeight } from "../equipment/modifiers";
import { weights } from "../game/config";
import {
  upgrades,
  bonuses,
  legends,
  eligible,
  rank,
} from "../abilities/catalog";
import { run } from "./run";
export function upgradePool() {
  return Object.keys(upgrades).filter(
    (k) =>
      !bonuses[k] &&
      !run.banished.has(k) &&
      !(run.curse && k === "regen") &&
      (!legends[k] || owned(k)) &&
      (S.p.mods[k] < 10 || eligible(k)) &&
      (k !== "heal" || S.p.hp < S.p.max),
  );
}
// A boss cache never loses a guaranteed Legendary slot to an ordinary lock.
export function validLock() {
  const pool = upgradePool();
  if (!pool.includes(run.locked)) run.locked = "";
  if (
    S.bonusPick &&
    pool.some((k) => eligible(k) || legends[k]) &&
    !(eligible(run.locked) || legends[run.locked])
  )
    return "";
  return run.locked;
}
export function rollCards(keep: string[] = [], limit = 3) {
  let pool = upgradePool().filter((k) => !keep.includes(k));
  const picks = keep.slice(),
    pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];
  while (picks.length < limit) {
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
      let w = weights.map((v, i) =>
        groups[i].length ? v * rarityWeight(i) : 0,
      );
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
    // Thin the final Legendary outcome, including priority rolls, then
    // redistribute by the equipment-adjusted lower rarity weights.
    if (
      !S.bonusPick &&
      run.drought < 1 &&
      (eligible(k) || legends[k]) &&
      Math.random() >= run.drought
    ) {
      const lower = pool.filter((x) => !eligible(x) && rank(x) < 3);
      if (lower.length) {
        const w = weights
          .slice(0, 3)
          .map((v, i) =>
            lower.some((x) => rank(x) === i) ? v * rarityWeight(i) : 0,
          );
        let r = Math.random() * w.reduce((a, b) => a + b, 0);
        const tier = w.findIndex((v) => (r -= v) < 0);
        const group = lower.filter((x) => rank(x) === tier);
        const owned = group.filter((x) => S.p.mods[x]);
        k = pick(
          owned.length && Math.random() < 0.67
            ? owned
            : group.length
              ? group
              : lower,
        );
      }
    }
    picks.push(k);
    pool = pool.filter((x) => x !== k);
  }
  return picks;
}
