import { S } from "../game/state";
import { dist2 } from "../game/math";
import type { Id } from "./catalog";
export const has = (id: Id) => !!S.p?.gear?.has.has(id);
export const maxFactor = () =>
  (has("glass") ? 0.65 : 1) * (has("heavy") ? 1.35 : 1);
export const attackFactor = () => (has("pact") ? 1.16 : 1);
export const moveFactor = () =>
  (has("heavy") ? 0.81 : 1) *
  (has("wind") && S.p.gear.motion >= 120 ? 1.16 : 1);
export const healing = () => (has("pact") ? 0.45 : 1);
export const risk = () =>
  (has("mirror") ? 1.22 : 1) *
  (has("heavy") ? 0.88 : 1) *
  (has("guard") && S.p.hp < S.p.max * 0.35 ? 0.76 : 1) *
  (S.p.gear.weak > S.tick ? 1.4 : 1);
export function multiplier(e: Enemy, primary: boolean) {
  const p = S.p,
    g = p.gear,
    m = p.mods;
  if (!g.ids.length) return 1;
  if (primary && has("mark")) {
    g.chain = g.mark === e ? Math.min(5, g.chain + 1) : 0;
    g.mark = e;
  }
  const schools = has("elements")
    ? Number(!!(m.dragon || m.meteor)) +
      Number(!!m.frost) +
      Number(!!(m.bolt || m.thunder))
    : 0;
  return Math.min(
    2,
    1 +
      (has("glass") ? 0.42 : 0) +
      (has("pact") ? 0.22 : 0) +
      (has("blood") ? 0.36 * (1 - p.hp / p.max) : 0) +
      (has("ice") && (e.mult ?? 1) < 1 ? 0.28 : 0) +
      (has("range") && dist2(e, p) > 260 ** 2 ? 0.18 : 0) +
      (g.fury > S.tick ? 0.28 : 0) +
      (primary ? g.chain * 0.05 : 0) +
      (schools === 3 ? 0.34 : schools === 2 ? 0.2 : 0),
  );
}

export const rarityWeight = (index: number) =>
  has("dice") ? [1, 1.2, 1.45, 1.7][index] : 1;
export const gemBonus = () =>
  (has("gravity") ? 1.08 : 1) * (has("book") ? 1.35 : 1);
export const pullBonus = () => (has("gravity") ? 1.4 : 1);
export const areaBonus = () => (has("titan") ? S.p.max * 0.06 : 0);
export const enemySpeed = () => (has("book") ? 1.2 : 1);
