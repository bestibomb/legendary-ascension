import { loadout, active } from "../worlds/registry";
import { S } from "./../game/state";
export const need = () =>
  9 + Math.round((S.p.level - 1) * Math.min(12, 5 + S.p.level * 0.32));
export const bladeCount = () => S.p.mods.blade + (S.p.asc.blade ? 7 : 0);
export const damage = () =>
  18 + 7 * S.p.mods.power + Math.floor(S.p.level / 3) * 3;
export const fireRate = (n = S.p.mods.rate) => 3.6 + (32 * n) / (n + 27);
export const speed = () =>
  (loadout.hero === 2 && !S.demo ? 247 : 217) + 15 * S.p.mods.speed;
export const novaRadius = () => 126 + 19 * S.p.mods.nova;
export const pull = () => 118 + 28 * S.p.mods.magnet;
export const xpFactor = () =>
  (loadout.hero === 0 && active.event && !S.demo ? 1.08 : 1) +
  S.p.mods.magnet * 0.1 +
  (S.p.asc.magnet ? 0.5 : 0);
export const boltCrit = () => 0.09 + S.p.mods.power * 0.02;
export const healAmount = () =>
  Math.min(S.p.max - S.p.hp, Math.ceil((S.p.max - S.p.hp) * 0.6));
export const tier = (n: number) =>
  +(n >= 3) + Number(n >= 5) + Number(n >= 7) + Number(n === 10);
export const power = (n: number) => 20 + 8 * n + 6 * tier(n);
export const slow = (n: number) => (n === 10 ? 1 : 0.32 + 0.055 * n);
export const dragonScale = (n: number) =>
  [0, 1, 1.125, 1.25, 1.425, 1.6, 1.8, 2, 2.16, 2.33, 2.5][n];
