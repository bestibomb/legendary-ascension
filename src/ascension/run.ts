export const modifiers = {
  blood: ["Blood Moon", "◐", "Enemy HP +30% (except bosses)", 15, 1.3],
  frenzy: ["Frenzy", "»", "Enemy movement +25%, including bosses", 15, 1.25],
  glass: ["Glass Cannon", "◇", "Maximum HP −50%", 25, 0.5],
  crowd: ["Overpopulation", "⁙", "Wave size +40% up to 260 enemies", 20, 1.4],
  fury: ["Boss Fury", "♛", "Boss HP +50%", 25, 1.5],
  curse: ["Mortal Curse", "✚", "No passive regeneration or regen cards", 20, 1],
  elite: [
    "Elite Invasion",
    "✦",
    "Elite chance +20 percentage points after 65s",
    25,
    0.2,
  ],
  drought: ["Legendary Drought", "▽", "Random Legendary odds halved", 30, 0.5],
} as const;
export type Mod = keyof typeof modifiers;
export const modKeys = Object.keys(modifiers) as Mod[];
export const limit = 3;
export function normalizeMods(list: unknown): Mod[] {
  return Array.isArray(list)
    ? modKeys.filter((k) => list.includes(k)).slice(0, limit)
    : [];
}
export function effects(ids: Mod[]) {
  const active = normalizeMods(ids);
  const value = (k: Mod, base = 1) =>
    active.includes(k) ? modifiers[k][4] : base;
  return {
    active,
    bonus: active.reduce((a, k) => a + modifiers[k][3], 0),
    blood: value("blood"),
    glass: value("glass"),
    crowd: value("crowd"),
    fury: value("fury"),
    frenzy: value("frenzy"),
    curse: value("curse", 0),
    elite: value("elite", 0),
    drought: value("drought"),
  };
}
export const charges = { reroll: 3, banish: 2, lock: 2, skip: 3 };
export const skipFraction = 0.1;
export type Action = keyof typeof charges;
export function freshRun(ids: Mod[] = []) {
  return {
    ...effects(ids),
    recorded: false,
    extra: 0,
    waveFraction: 0,
    damaged: false,
    evolutions: 0,
    uses: { ...charges },
    locked: "",
    banished: new Set<string>(),
    target: "" as "" | "lock" | "banish",
    warning: "",
    lastInput: -Infinity,
  };
}
export let run = freshRun();
export function resetRun(ids: Mod[] = []) {
  run = freshRun(ids);
}
export function waveSize(count: number) {
  const scaled = count * run.crowd + run.waveFraction;
  const whole = Math.floor(scaled + 1e-8);
  run.waveFraction = scaled - whole;
  return whole;
}
// Carry fractions across events. Compare with the identical unmodified stream.
export function payout(
  base: number,
  mult: number,
  bonus: number,
  remainder: number,
) {
  const units = base * Math.round(mult * 100);
  const total = units * (100 + bonus) + remainder;
  return { coins: Math.floor(total / 10000), remainder: total % 10000 };
}
