import { S } from "./../game/state";
import { rand, tau } from "./../game/math";
const pool: Particle[] = [];
export function recycle(p: Particle) {
  if (pool.length < 360) pool.push(p);
}
export function burst(
  x: number,
  y: number,
  col: string,
  n = 8,
  angle?: number,
) {
  for (let i = 0; i < n && S.fx.length < 360; i++) {
    const a = angle == null ? rand(0, tau) : angle + rand(-0.85, 0.85),
      v = rand(45, 235);
    const p = pool.pop() ?? ({} as Particle);
    p.x = x;
    p.y = y;
    p.vx = Math.cos(a) * v;
    p.vy = Math.sin(a) * v;
    p.col = col;
    p.life = rand(0.14, 0.46);
    p.size = rand(2, 6);
    S.fx.push(p);
  }
}
export function ring(x: number, y: number, r: number, col: string, d = 0.32) {
  S.rings.push({ x, y, r, col, d, life: d });
}
export function floatText(
  x: number,
  y: number,
  n: string | number,
  col: string,
) {
  if (S.numbers.length < 48)
    S.numbers.push({ x: x + rand(-9, 9), y, n, col, life: 0.58 });
}
