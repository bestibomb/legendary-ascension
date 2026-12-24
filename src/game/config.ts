import settings from "../config/balance.json";
export const held: Set<string> = new Set(),
  dt = 1 / 60;
export let bound = 1900;
export function setArenaBound(radius: number) {
  bound = radius;
}
export const rarity = ["Common", "Rare", "Epic", "Legendary"],
  weights = settings.weights;
export const spectrum = settings.spectrum as string[];
export const schedule: Schedule[] = settings.schedule as Schedule[];
export const gates: Record<number, number[]> = settings.gates as Record<
  number,
  number[]
>;
export const phaseNames = settings.phaseNames as string[];
export const DEV_MODE_ENABLED = import.meta.env.DEV;
export const saveKey = "legendary_ascension_phaser_v1";
export const prices: Record<string, number> = settings.prices as Record<
  string,
  number
>;
