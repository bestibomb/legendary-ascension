import { S } from "./state";
import { Pacer, estimate, automatic } from "./timing";
import { fx, penalty, adapt } from "../render/quality";
const gate = new Pacer();
let prev = 0,
  probe: number[] = [],
  sampling = true,
  slow = 0,
  fast = 0,
  ceiling = 240;
const windowMs: number[] = [];
let total = 0;
export const display = { hz: 0, fps: 0, ms: 0, avg: 0, p95: 0, p99: 0, gpu: 0 };
export function target() {
  return fx.fps === "Auto"
    ? Math.min(ceiling, automatic(display.hz || 60))
    : Number(fx.fps) || 0;
}
export function recheck() {
  sampling = true;
  probe = [];
  prev = 0;
  gate.last = undefined;
  S.last = 0;
  slow = fast = total = 0;
  windowMs.length = 0;
  ceiling = 240;
}
export function pace(now: number) {
  if (document.hidden) return;
  const interval = now - prev;
  if (
    sampling &&
    !S.demo &&
    prev &&
    interval > 1 &&
    interval < 55 &&
    (S.mode !== "play" || (S.enemies.length < 14 && S.fields.length < 5))
  ) {
    probe.push(interval);
    if (probe.length >= 60) {
      display.hz = estimate(probe);
      sampling = false;
    }
  }
  prev = now;
  const limit = target();
  if (limit !== gate.limit) {
    windowMs.length = 0;
    total = slow = fast = 0;
  }
  const elapsed = gate.accept(now, limit);
  if (elapsed === undefined) return;
  if (elapsed > 0 && elapsed < 500) {
    display.ms = elapsed;
    windowMs.push(elapsed);
    total += elapsed;
    if (total >= 1200) {
      const n = windowMs.length;
      windowMs.sort((a, b) => a - b);
      display.avg = total / n;
      display.fps = 1000 / display.avg;
      display.p95 = windowMs[Math.ceil(n * 0.95) - 1];
      display.p99 = windowMs[Math.ceil(n * 0.99) - 1];
      if (S.mode === "play") {
        const expected = Math.min(limit || Infinity, display.hz || 60);
        const ratio = display.fps / expected;
        // Three slow windows to reduce detail, twelve good windows to recover.
        const crowded =
          S.fx.length > 250 || S.enemies.length > 150 || S.fields.length > 20;
        slow = ratio < (crowded ? 0.91 : 0.86) ? slow + 1 : 0;
        fast = ratio > 0.97 ? fast + 1 : 0;
        if (slow >= 3) {
          if (!fx.battery && (fx.optimize || fx.adaptive) && penalty < 3)
            adapt(penalty + 1);
          else if (fx.fps === "Auto") ceiling = Math.max(30, limit / 2);
          sampling = true;
          probe = [];
          slow = fast = 0;
        } else if (fast >= 12) {
          if (ceiling < 240) ceiling *= 2;
          else adapt(penalty - 1);
          fast = slow = 0;
        }
      }
      windowMs.length = total = 0;
    }
  }
  return elapsed;
}
