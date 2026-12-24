import { S } from "../game/state";
// Register an enemy in every cell touched by its hit area, in spawn order.
const bins = new Map<number, Enemy[]>();
const key = (x: number, y: number) => x + 128 * y;
const cell = (x: number) => Math.floor(x / 96);
export function indexTargets() {
  for (const bin of bins.values()) bin.length = 0;
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    const pad = e.r + 5;
    for (let y = cell(e.y - pad); y <= cell(e.y + pad); y++)
      for (let x = cell(e.x - pad); x <= cell(e.x + pad); x++) {
        const i = key(x, y);
        let b = bins.get(i);
        if (!b) {
          b = [];
          bins.set(i, b);
        }
        b.push(e);
      }
  }
}
const empty: Enemy[] = [];
export const shotNeighbors = (p: Point) =>
  bins.get(key(cell(p.x), cell(p.y))) ?? empty;

export function swept(p: Point, dx: number, dy: number, e: Point, r: number) {
  const x = p.x - e.x,
    y = p.y - e.y;
  const u = Math.max(
    0,
    Math.min(1, (x * dx + y * dy) / (dx * dx + dy * dy || 1)),
  );
  return (x - u * dx) ** 2 + (y - u * dy) ** 2 < r * r;
}
// Include all crossed cells even on diagonal shots.
export function along(p: Point, dx: number, dy: number) {
  const a = cell(p.x),
    b = cell(p.y),
    c = cell(p.x - dx),
    d = cell(p.y - dy);
  if (a === c && b === d) return shotNeighbors(p);
  const result = new Set<Enemy>();
  for (let y = Math.min(b, d); y <= Math.max(b, d); y++)
    for (let x = Math.min(a, c); x <= Math.max(a, c); x++)
      for (const e of bins.get(key(x, y)) ?? empty) result.add(e);
  return result;
}
