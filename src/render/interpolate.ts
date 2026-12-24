import { S } from "../game/state";
import { dt } from "../game/config";
import { fx } from "./quality";
type Visual = {
  x?: number;
  y?: number;
  a?: number;
  life?: number;
  radius?: number;
};
type Sample = { before: Visual; current: Visual; tick: number };
const samples = new WeakMap<Visual, Sample>();
let spin = 0;
function visit(fn: (o: Visual) => void) {
  fn(S.cam);
  fn(S.p);
  for (const group of [
    S.enemies,
    S.shots,
    S.orbs,
    S.fields,
    S.fx,
    S.rings,
    S.arcs,
    S.numbers,
    S.gems,
  ])
    for (const obj of group) fn(obj);
}
function copy(to: Visual, from: Visual) {
  if (from.x !== undefined) {
    to.x = from.x;
    to.y = from.y;
  }
  if (from.life !== undefined) to.life = from.life;
  if (from.radius !== undefined) to.radius = from.radius;
  if (from.a !== undefined) to.a = from.a;
}
function remember(o: Visual) {
  let sample = samples.get(o);
  if (!sample) {
    sample = { before: {}, current: {}, tick: 0 };
    samples.set(o, sample);
  }
  sample.tick = S.tick + 1;
  copy(sample.before, o);
}
export function snapshot() {
  spin = S.spin;
  visit(remember);
}
// Only the synchronous paint pass sees interpolated values. Pooled objects and
// newly spawned entities without a matching previous tick stay at current pose.
export function paint(acc: number, draw: () => void) {
  if (!fx.interpolation || samples.get(S.p)?.tick !== S.tick) return draw();
  const t = S.time,
    rotation = S.spin,
    back = 1 - Math.max(0, Math.min(1, acc / dt));
  S.time -= back * dt;
  S.spin += (spin - rotation) * back;
  try {
    visit((o) => {
      const sample = samples.get(o);
      if (sample?.tick !== S.tick) return;
      const b = sample.before;
      copy(sample.current, o);
      if (o.life !== undefined && b.life !== undefined) {
        if (o.life > b.life) return;
        o.life += (b.life - o.life) * back;
      }
      if (
        o.x !== undefined &&
        b.x !== undefined &&
        Math.abs(b.x - o.x) + Math.abs(b.y! - o.y!) < 80
      ) {
        o.x += (b.x - o.x) * back;
        o.y! += (b.y! - o.y!) * back;
      }
      if (o.radius !== undefined && b.radius !== undefined)
        o.radius += (b.radius - o.radius) * back;
      if (o.a !== undefined && b.a !== undefined && Math.abs(b.a - o.a) < 1)
        o.a += (b.a - o.a) * back;
    });
    draw();
  } finally {
    S.time = t;
    S.spin = rotation;
    visit((o) => {
      const sample = samples.get(o);
      if (sample?.tick === S.tick) copy(o, sample.current);
    });
  }
}
