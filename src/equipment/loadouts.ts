import { items, byId, type Id } from "./catalog";
export type Slots = (Id | null)[];
export interface Vault {
  found: Id[];
  sets: Record<HeroId, Slots>;
  milestones: string[];
  drops: number;
  duplicates: number;
  damage: number;
  activations: number;
}
export function fits(id: Id, slot: number) {
  return (byId[id].type === 2) === (slot === 2) && [0, 1, 2].includes(slot);
}
export function normalize(v?: Partial<Vault>): Vault {
  const found = items
    .filter((i) => Array.isArray(v?.found) && v.found.includes(i.id))
    .map((i) => i.id);
  const slots = (h: HeroId) => {
    const a: Slots = [null, null, null];
    for (let j = 0; j < 3; j++) {
      const id = v?.sets?.[h]?.[j];
      if (id && found.includes(id) && fits(id, j) && !a.includes(id)) a[j] = id;
    }
    return a;
  };
  const count = (n = 0) => (Number.isSafeInteger(n) && n > 0 ? n : 0);
  return {
    found,
    sets: {
      vanguard: slots("vanguard"),
      aegis: slots("aegis"),
      kage: slots("kage"),
    },
    milestones: Array.isArray(v?.milestones)
      ? [
          ...new Set(
            v.milestones.filter((x) => typeof x === "string" && x.length < 48),
          ),
        ]
      : [],
    drops: count(v?.drops),
    duplicates: count(v?.duplicates),
    damage: count(v?.damage),
    activations: count(v?.activations),
  };
}
export function equip(v: Vault, h: HeroId, j: number, id: Id | null) {
  const a = v.sets[h];
  if (
    ![0, 1, 2].includes(j) ||
    (id !== null && (!v.found.includes(id) || !fits(id, j) || a.includes(id)))
  )
    return false;
  a[j] = id;
  return true;
}
