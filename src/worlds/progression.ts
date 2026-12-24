import { worlds, type World } from "./registry";
export function records(data: Partial<Profile>) {
  const count = (n?: number) => (n && Number.isSafeInteger(n) && n > 0 ? n : 0);
  const stats = Object.fromEntries(
    worlds.map((w, i) => {
      const old = data.worlds?.[w.id];
      const legacy = !i && !data.worlds;
      const clears = count(legacy ? data.wins : old?.clears);
      return [
        w.id,
        {
          clears,
          best: count(legacy ? data.best : old?.best),
          bosses: count(legacy ? data.bosses : old?.bosses),
          claimed: !!clears || old?.claimed === true,
          open: !i || !!clears || old?.open === true,
          juggernaut: old?.juggernaut === true,
        },
      ];
    }),
  );
  unlock(stats);
  return stats;
}
export function unlock(stats: ReturnType<typeof records>) {
  for (const w of worlds)
    stats[w.id].open ||= w.requires.every((id) =>
      id === "juggernaut" ? stats.arena.juggernaut : stats[id].clears > 0,
    );
}
export function recordBoss(
  stats: ReturnType<typeof records>,
  w: World,
  id: number,
) {
  const row = stats[w.id];
  row.bosses++;
  if (id === 0) row.juggernaut = true;
  let bonus = 0;
  if (id === 7) {
    row.clears++;
    if (!row.claimed) bonus = w.first;
    row.claimed = true;
  }
  unlock(stats);
  return bonus;
}
