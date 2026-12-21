import { S } from "./../game/state";
import { dist2 } from "./../game/math";
export const cells: Map<number, Enemy[]> = new Map();
export function separate() {
  cells.clear();
  for (const e of S.enemies) {
    if (e.id != null || e.hp <= 0) continue;
    const key = Math.floor(e.y / 48) * 128 + Math.floor(e.x / 48);
    for (let row = -128; row <= 128; row += 128)
      for (let k = key + row - 1; k <= key + row + 1; k++) {
        let list = cells.get(k);
        if (!list) continue;
        for (const other of list) {
          let d2 = dist2(e, other),
            limit = (e.r + other.r) * 0.92;
          if (d2 >= limit * limit || d2 === 0) continue;
          let d = Math.sqrt(d2),
            factor = Math.min(1.6, (limit - d) * 0.19) / d;
          let x = (e.x - other.x) * factor,
            y = (e.y - other.y) * factor;
          e.x += x;
          e.y += y;
          other.x -= x;
          other.y -= y;
        }
      }
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key)!.push(e);
  }
}
