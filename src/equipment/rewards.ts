import { items, type Id } from "./catalog";
import { normalize } from "./loadouts";
import { S } from "../game/state";
import { active, worlds } from "../worlds/registry";
import { persist, progress } from "../save/profile";
export const vault = () =>
  S.dev ? (S.dev.vault ??= normalize(progress.vault)) : progress.vault;
export const exclusive: Record<string, Id> = {
  arena: "phoenix",
  fire: "fire",
  ice: "ice",
  cyber: "engine",
  toxic: "unstable",
  void: "abyss",
  sky: "cosmos",
};
export const goals: Partial<Record<Id, string>> = {
  seed: "Reach level 5",
  mark: "Defeat 100 foes in one run",
  shell: "Defeat a boss at full HP",
  time: "Survive 60 s in Endless",
};
export function hint(id: Id) {
  const w = worlds.find((x) => exclusive[x.id] === id);
  return w
    ? "Clear " +
        w.name +
        (w.event
          ? " · also available from its events and bosses"
          : " · also available from its bosses")
    : (goals[id] ??
        "Boss and event drops · guaranteed roll after a final boss or every 3 min in Endless");
}
export const reveals: { id: Id; coins: number }[] = [];
// Shared discovery path. Developer rolls use an isolated copy and never save.
export function grant(id: Id) {
  if (S.demo || (S.testRun && !S.dev)) return;
  const v = vault(),
    coins = v.found.includes(id)
      ? [25, 50, 90, 150][items.find((i) => i.id === id)!.tier]
      : 0;
  v.drops++;
  if (coins) {
    v.duplicates++;
    (S.dev ?? progress).coins += coins;
    S.earned += coins;
  } else v.found.push(id);
  if (!S.dev) persist();
  if (reveals.length < 8) reveals.push({ id, coins });
}
function once(id: Id, key: string = id) {
  const v = vault();
  if (!v.milestones.includes(key)) {
    v.milestones.push(key);
    grant(id);
  }
}
export function roll() {
  const v = vault();
  const pool = items.filter(
    (i) =>
      !goals[i.id] &&
      (!Object.values(exclusive).includes(i.id) ||
        exclusive[active.id] === i.id),
  );
  const fresh = pool.filter((i) => !v.found.includes(i.id));
  const options = fresh.length ? fresh : pool;
  const weight = (i: (typeof items)[number]) => [8, 5, 3, 1][i.tier];
  let r = Math.random() * options.reduce((n, i) => n + weight(i), 0);
  grant((options.find((i) => (r -= weight(i)) < 0) ?? options[0]).id);
}
export function reward(
  event: "boss" | "final" | "event" | "level" | "kills" | "endless",
  seconds = 0,
) {
  if (S.demo || S.dev || S.testRun) return;
  if (event === "kills") {
    once("mark");
    return;
  }
  if (event === "level") {
    once("seed");
    return;
  }
  if (event === "endless") {
    if (seconds === 60) once("time");
    else if (seconds % 180 === 0) roll();
    return;
  }
  if (event === "event") {
    if (Math.random() < 0.3) roll();
    return;
  }
  if (S.p.hp >= S.p.max) once("shell");
  if (event === "final") {
    once(exclusive[active.id], "clear." + active.id);
    roll();
  } else if (Math.random() < 0.35) roll();
}
