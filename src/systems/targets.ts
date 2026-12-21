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
