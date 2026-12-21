export const tau = 2 * Math.PI,
  rand = (a: number, b: number) => a + Math.random() * (b - a),
  clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(x, b));
export function clock(s: number) {
  return [Math.floor(s / 60), Math.floor(s % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
export const dist2 = (a: Point, b: Point) =>
  (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
export const dir = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x);
export function offset(o: Point, a: number, r: number) {
  return { x: o.x + r * Math.cos(a), y: o.y + r * Math.sin(a) };
}
export function compact<T>(list: T[], keep: (item: T) => boolean) {
  let n = 0;
  for (let i = 0; i < list.length; i++) if (keep(list[i])) list[n++] = list[i];
  list.length = n;
}
