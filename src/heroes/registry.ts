import { run } from "../ascension/run";
import { maxFactor } from "../equipment/modifiers";
import { heroPrices, weapons } from "../config/balance.json";
import { S } from "../game/state";
export { weapons };
export type HeroId = keyof typeof heroPrices;
export type WeaponId = keyof typeof weapons;
export const base = {
  hp: 1,
  move: 1,
  attack: 1,
  projectile: 1,
  xp: 1,
  area: 1,
  resist: 0,
  crit: 0,
};
interface Hero {
  name: string;
  title: string;
  role: string;
  description: string;
  difficulty: string;
  weapon: WeaponId;
  stats: typeof base;
  portrait: number;
  stride: number;
  accent: string;
  cloth: string;
}
export const heroes: Record<HeroId, Hero> = {
  vanguard: {
    name: "Vanguard",
    title: "The Original Survivor",
    role: "Distanza",
    difficulty: "Facile",
    description:
      "Raffiche al plasma e crescita rapida. Mantieni il nemico a distanza.",
    weapon: "pulse",
    stats: { ...base, attack: 1.15, projectile: 1.1, xp: 1.15 },
    portrait: 2.55,
    stride: 15,
    accent: "#54f8ff",
    cloth: "#15324b",
  },
  aegis: {
    name: "Aegis",
    title: "The Iron Knight",
    role: "Tank · Mischia",
    difficulty: "Media",
    description: "Entra nel gruppo e travolgi più nemici con un solo fendente.",
    weapon: "silver",
    stats: { ...base, hp: 1.4, resist: 0.15, area: 1.2, move: 0.9 },
    portrait: 2.25,
    stride: 10,
    accent: "#91bcff",
    cloth: "#264887",
  },
  kage: {
    name: "Kage",
    title: "The Shadow Ninja",
    role: "Velocità · Critici",
    difficulty: "Alta",
    description:
      "Schiva in movimento e colpisci con lanci rapidi ad alta probabilità critica.",
    weapon: "shadow",
    stats: { ...base, hp: 0.75, move: 1.25, attack: 1.25, crit: 0.2 },
    portrait: 2.65,
    stride: 21,
    accent: "#d59aff",
    cloth: "#992058",
  },
};
export const roster = Object.keys(heroes) as HeroId[];
export const isHero = (key: unknown): key is HeroId =>
  typeof key === "string" && Object.hasOwn(heroes, key);
export const hero = () => heroes[S.p?.hero ?? "vanguard"];
export const weapon = () => weapons[hero().weapon];
export const mods = () => (S.p?.passives ? hero().stats : base);
export const size = (n: number) => n * mods().area;
export const maximum = (n = S.p.mods.vitality, evolved = !!S.p.asc.vitality) =>
  Math.round(
    (100 + n * 10 + (evolved ? 60 : 0)) * mods().hp * maxFactor() * run.glass,
  );
export const critical = (primary: boolean, n = S.p.mods.power) =>
  Math.min(1, 0.09 + (primary ? n * 0.02 : 0) + mods().crit);
export const resistance = () =>
  Math.min(0.9, 1 - (1 - mods().resist) * (S.p.asc.vitality ? 0.82 : 1));
const rateBonuses = {
  aegis: { level: 6, burst: 20 },
  vanguard: { level: 10, burst: 35 },
  kage: { level: 8, burst: 35 },
};
export const rateBonus = (id: HeroId = S.p?.hero ?? "vanguard") =>
  rateBonuses[id];
export const rateFor = (id: HeroId, n: number, enabled = true) =>
  weapons[heroes[id].weapon].rate *
  (1 + (rateBonus(id).level * n) / 100) *
  (enabled ? heroes[id].stats.attack : 1);
export function bonuses(id: HeroId) {
  const labels = {
    hp: "HP massimi",
    move: "movimento",
    attack: "velocità di attacco",
    projectile: "velocità proiettili",
    xp: "esperienza",
    area: "area abilità",
    resist: "resistenza ai danni",
    crit: "probabilità critica",
  };
  return (Object.keys(base) as (keyof typeof base)[]).flatMap((k) => {
    const delta = Math.round(100 * (heroes[id].stats[k] - base[k]));
    return delta
      ? [
          (delta > 0 ? "+" : "") +
            delta +
            (k === "crit" ? " pp " : "% ") +
            labels[k],
        ]
      : [];
  });
}
export function normalizedHeroes(ids: unknown) {
  return roster.filter(
    (id) => !heroPrices[id] || (Array.isArray(ids) && ids.includes(id)),
  );
}
export function validSelection(ids: unknown, id: unknown): HeroId {
  return isHero(id) &&
    (!heroPrices[id] || (Array.isArray(ids) && ids.includes(id)))
    ? id
    : "vanguard";
}
