import { S } from "./../game/state";
import { offset, dist2, dir } from "./../game/math";
import { dragonScale } from "./balance";
export function dragonHead(n: number, j: number) {
  let a = S.time * 1.52 * (j ? -1 : 1) + j * Math.PI;
  return offset(S.p, a, 54 * dragonScale(n));
}
export function inFlame(f: Field, e: Enemy) {
  let d = Math.sqrt(dist2(e, f));
  if (d > f.r + e.r) return false;
  return (
    d <= e.r ||
    Math.cos(dir(f, e) - f.a) >= Math.cos(f.width + Math.asin(e.r / d))
  );
}
