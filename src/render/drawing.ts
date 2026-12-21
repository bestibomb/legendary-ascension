import { S } from "./../game/state";
import { tau, offset } from "./../game/math";
export function gradient(c: Ctx, y: number, h: number, colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
export function surface(w: number, h: number) {
  let s = document.createElement("canvas");
  s.width = w;
  s.height = h;
  return s;
}
export function haze(c: Ctx, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function box(c: Ctx, col: Paint, x: number, y: number, w = 1, h = 1) {
  c.fillStyle = col;
  c.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
}
export function pixelPoly(c: Ctx, col: Paint, ...v: number[]) {
  let lo = Infinity,
    hi = -Infinity;
  for (let i = 1; i < v.length; i += 2) {
    lo = Math.min(lo, v[i]);
    hi = Math.max(hi, v[i]);
  }
  c.fillStyle = col;
  for (let y = Math.floor(lo); y < hi; y++) {
    let xs = [];
    for (let i = 0, j = v.length - 2; i < v.length; j = i, i += 2) {
      if (v[i + 1] > y !== v[j + 1] > y)
        xs.push(
          Math.round(
            v[i] + ((y - v[i + 1]) * (v[j] - v[i])) / (v[j + 1] - v[i + 1]),
          ),
        );
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length; i += 2)
      c.fillRect(xs[i], y, xs[i + 1] - xs[i], 1);
  }
}
export function circle(x: number, y: number, r: number, col: string, lw = 0) {
  S.ctx.beginPath();
  S.ctx.arc(x, y, r, 0, tau);
  if (lw) {
    S.ctx.lineWidth = lw;
    S.ctx.strokeStyle = col;
    S.ctx.stroke();
  } else {
    S.ctx.fillStyle = col;
    S.ctx.fill();
  }
}
export function line(
  x: number,
  y: number,
  a: number,
  b: number,
  col: string,
  lw: number,
) {
  S.ctx.strokeStyle = col;
  S.ctx.lineWidth = lw;
  S.ctx.beginPath();
  S.ctx.moveTo(x, y);
  S.ctx.lineTo(a, b);
  S.ctx.stroke();
}
export function beam(o: Point, a: number, r: number, c: string, w: number) {
  let end = offset(o, a, r);
  line(o.x, o.y, end.x, end.y, c + "62", w * 2);
  line(o.x, o.y, end.x, end.y, c, w);
  line(o.x, o.y, end.x, end.y, "#fff", Math.max(1, w * 0.22));
}
export function arc(
  o: Point,
  r: number,
  a: number,
  b: number,
  c: string,
  w: number,
) {
  S.ctx.beginPath();
  S.ctx.arc(o.x, o.y, r, a, b);
  S.ctx.strokeStyle = c;
  S.ctx.lineWidth = w;
  S.ctx.stroke();
}
