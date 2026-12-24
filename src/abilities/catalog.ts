import { maximum, critical, size, rateBonus } from "../heroes/registry";
import { paths } from "../ui/dom";
import { slow, power, dragonScale, tier } from "./balance";
import { fireRate, speed, healAmount, damage } from "./balance";
import { S } from "./../game/state";
import { owned } from "./../save/profile";
import settings from "../config/balance.json";
export const upgrades: Record<string, Upgrade> = {
  blade: [
    "Orbiting Blades",
    "#5bffeb",
    10,
    "Spinning blades cut through nearby enemies.",
    (n) =>
      n === 1
        ? "1 blade · 24 damage"
        : n + " blades · " + (20 + 4 * n) + " damage each",
  ],
  bolt: [
    "Chain Lightning",
    "#74baff",
    10,
    "Lightning jumps between enemies with increasing reach and frequency.",
    (n) => n + 2 + " targets · " + (20 + 8 * n) + " damage",
  ],
  rate: [
    "Fire Rate+",
    "#ffbc66",
    10,
    "Attack faster with your signature weapon.",
    (n) =>
      "+" +
      rateBonus().level * n +
      "% total | " +
      fireRate().toFixed(2) +
      " → " +
      fireRate(n).toFixed(2) +
      " attacks/s",
  ],
  speed: [
    "Move Speed+",
    "#be92ff",
    10,
    "Move faster to dodge incoming attacks.",
    (n) => +speed().toFixed(2) + " → " + +speed(n).toFixed(2) + " px/s",
  ],
  nova: [
    "Area Nova",
    "#fa70ca",
    10,
    "Blast everything around you with faster pulses at higher levels.",
    (n) => 24 + n * 14 + " damage · " + Math.round(size(126 + 19 * n)) + " px",
  ],
  heal: [
    "Heal",
    "#6bff98",
    Infinity,
    "Recover 60% of your missing health now.",
    () => Math.ceil(S.p.hp) + " → " + Math.ceil(S.p.hp + healAmount()) + " HP",
  ],
  regen: [
    "Health Regeneration",
    "#5dfdab",
    10,
    "Recover a percentage of maximum HP each second.",
    (n) => ((n + 1) * 0.15).toFixed(2) + "% max HP / s",
  ],
  magnet: [
    "Magnet",
    "#48afff",
    10,
    "Pull gems from farther away and gain extra XP.",
    (n) => 118 + 28 * n + " px reach · +" + 10 * n + "% XP",
  ],
  power: [
    "Bolt Damage+",
    "#e5e9ff",
    10,
    "Each level grants +7 weapon damage and +2 percentage points of critical chance.",
    (n) =>
      damage() +
      7 +
      " damage · " +
      Math.round(critical(true, n) * 100) +
      "% crit",
  ],
  vitality: [
    "HP Boost",
    "#ff7569",
    10,
    "Increase maximum health and heal by the increase.",
    (n) => S.p.max + " → " + maximum(n) + " max HP",
  ],
};
export const legends: Record<string, Legend> =
  settings.legends as unknown as Record<string, Legend>;
export const rank = (k: string) => (S.p?.asc?.[k] ? 3 : rankBase(k));
export const rankBase = (k: string) =>
  legends[k]
    ? 3
    : ["nova", "bolt"].includes(k)
      ? 2
      : ["blade", "vitality", "regen", "magnet"].includes(k)
        ? 1
        : 0;
export const bonuses: Record<string, Upgrade> = {
  shield: [
    "Barrier",
    "#7efcff",
    0,
    "Block incoming damage for five seconds.",
    () => "+5s protection",
  ],
  sweep: [
    "Vacuum",
    "#ffee80",
    0,
    "Pull in all gems and blast the arena.",
    () => "500 area damage",
  ],
  boost: [
    "Overcharge",
    "#ff96d2",
    0,
    "Double weapon damage for 20 seconds.",
    () => "+20s duration",
  ],
};
export const instant = (k: string) => k === "heal" || !!bonuses[k];
export const forms: Record<string, [string, string]> =
  settings.forms as unknown as Record<string, [string, string]>;
export const evolved = (k: string) =>
  !!S.p.asc[k] || (!!legends[k] && S.p.mods[k] === 10 && !S.p.suppressed[k]);
export const eligible = (k: string) =>
  owned(k) && !!forms[k] && S.p.mods[k] === 10 && !S.p.asc[k];
export const palette = ["#e5e9ff", "#48afff", "#dc79ff", "#d9dde2"];
export const colorOf = (k: string) => palette[rank(k)];
export const nameOf = (k: string) =>
  evolved(k) ? forms[k]?.[0] || legends[k][2] : upgrades[k][0];
paths.regen = paths.heal;
paths.vitality = paths.heart;
for (let [k, [name, c, evo, desc, final, path]] of Object.entries(legends)) {
  paths[k] = path;
  upgrades[k] = [
    name,
    c,
    10,
    desc,
    (n) =>
      n === 10
        ? evo + " · " + final
        : k === "chrono"
          ? Math.round(slow(n) * 100) +
            "% slow · " +
            Math.round(size(150 + n * 24)) +
            " px"
          : power(n) +
            " power · " +
            {
              hole: Math.round(size(126 + 16 * n)) + " px pull",
              dragon: Math.round(size(100 * dragonScale(n))) + "% reach",
              thunder: tier(n) + 1 + (n < 3 ? " strike" : " strikes"),
              meteor: tier(n) + 2 + " meteors",
              ghost: tier(n) + 1 + (n < 3 ? " ally" : " allies"),
              laser: tier(n) + 1 + (n < 3 ? " beam" : " beams"),
              frost: Math.round(size(108 + n * 18)) + " px aura",
              atom: Math.round(size(170 + n * 21)) + " px blast",
              star: tier(n) + 2 + " stars",
            }[k],
  ];
}
Object.assign(upgrades, bonuses);
Object.assign(paths, {
  shield: paths.heart,
  sweep: paths.magnet,
  boost: paths.rate,
});
