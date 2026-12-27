import { challenges, type Metric } from "./catalog";
import { normalizeMods, type Mod } from "./run";
export const historyLimit = 10;
export interface RunRecord {
  mods: Mod[];
  hero: HeroId;
  biome: string;
  seconds: number;
  cleared: boolean;
  endless: boolean;
  bonusCoins: number;
}
export interface Mastery {
  recent: RunRecord[];
  values: Partial<Record<Metric, number>>;
  completed: Record<string, number>;
  claimed: string[];
  selected: Mod[];
  lastWin: Mod[];
  modifiedWins: number;
}
function count(n: unknown) {
  return typeof n === "number" && Number.isSafeInteger(n) && n >= 0 ? n : 0;
}
export function normalizeMastery(old?: Mastery): Mastery {
  const m: Mastery = {
    recent: Array.isArray(old?.recent)
      ? old.recent.slice(0, historyLimit).flatMap((r) =>
          r &&
          ["vanguard", "aegis", "kage"].includes(r.hero) &&
          typeof r.biome === "string"
            ? [
                {
                  hero: r.hero,
                  biome: r.biome.slice(0, 32),
                  mods: normalizeMods(r.mods),
                  seconds: count(r.seconds),
                  cleared: r.cleared === true,
                  endless: r.endless === true,
                  bonusCoins: count(r.bonusCoins),
                },
              ]
            : [],
        )
      : [],
    values: {},
    completed: {},
    claimed: [],
    selected: normalizeMods(old?.selected),
    lastWin: normalizeMods(old?.lastWin),
    modifiedWins: count(old?.modifiedWins),
  };
  for (const { metric, id } of challenges) {
    m.values[metric] = count(old?.values?.[metric]);
    const time = count(old?.completed?.[id]);
    if (time) m.completed[id] = time;
    if (Array.isArray(old?.claimed) && old.claimed.includes(id))
      m.claimed.push(id);
  }
  return m;
}
const milestones = new Map<Metric, (typeof challenges)[number][]>();
for (const c of challenges) {
  if (!milestones.has(c.metric)) milestones.set(c.metric, []);
  milestones.get(c.metric)!.push(c);
}
export function update(
  m: Mastery,
  metric: Metric,
  n: number,
  notify?: (name: string) => void,
) {
  if (n <= (m.values[metric] || 0)) return false;
  m.values[metric] = n;
  let changed = false;
  for (const c of milestones.get(metric) ?? []) {
    if (n < c.target || m.completed[c.id]) continue;
    m.completed[c.id] = Date.now();
    notify?.(c.name);
    changed = true;
  }
  return changed;
}
export function syncHistory(p: Profile & { mastery: Mastery }) {
  const m = p.mastery;
  update(m, "kills", p.kills);
  update(m, "bosses", p.bosses);
  update(m, "collection", p.abilities.length);
  const rows = Object.entries(p.worlds ?? {});
  update(
    m,
    "wins",
    Math.max(
      p.wins,
      rows.reduce((n, [, r]) => n + r.clears, 0),
    ),
  );
  update(
    m,
    "survival",
    Math.max(
      p.best,
      ...Object.values(p.heroBest),
      ...rows.map(([, r]) => r.best),
    ),
  );
  update(m, "worlds", rows.filter(([, r]) => r.clears).length);
  for (const [id, r] of rows)
    if (challenges.some((c) => c.category === 5 && c.metric === id))
      update(m, id as Metric, r.clears);
}
export function claim(m: Mastery, wallet: { coins: number }, id?: string) {
  let amount = 0;
  for (const c of challenges) {
    if ((id && c.id !== id) || !m.completed[c.id] || m.claimed.includes(c.id))
      continue;
    m.claimed.push(c.id);
    amount += c.reward;
  }
  wallet.coins += amount;
  return amount;
}
let timer: ReturnType<typeof setTimeout>;
export function notify(name: string) {
  const el = document.getElementById("milestone");
  if (!el) return;
  el.textContent =
    !el.hidden && el.textContent
      ? el.textContent + " · " + name
      : "✦ Challenge complete · " + name;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (el.hidden = true), 3200);
}
