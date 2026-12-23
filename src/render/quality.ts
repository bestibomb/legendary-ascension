import { S } from "../game/state";
import { saveKey } from "../game/config";
export const presets = ["Low", "Medium", "High", "Ultra"];
export const fx = {
  quality: 2,
  fps: 120,
  shake: 0.65,
  dim: false,
  shaders: true,
  trails: true,
  particles: true,
  boxes: false,
  rate: 1,
  monitor: false,
};
const key = saveKey + "_graphics";
let defaults = { fps: 120, quality: 2, shake: 0.65, dim: false };
export function syncQuality() {
  S.low = fx.quality === 0;
  document.body.classList.toggle("low", S.low);
  document.body.classList.toggle("dim", fx.dim);
  document.getElementById("effects")!.textContent =
    "FX " + presets[fx.quality].toUpperCase();
  S.dirty = true;
}
export function loadQuality() {
  try {
    const x = JSON.parse(localStorage.getItem(key) || "null");
    if (
      x &&
      Number.isInteger(x.quality) &&
      presets[x.quality] &&
      typeof x.shake === "number" &&
      x.shake >= 0 &&
      x.shake <= 1 &&
      typeof x.dim === "boolean"
    )
      defaults = {
        fps: [30, 60, 120, 240].includes(x.fps) ? x.fps : 120,
        quality: x.quality,
        shake: x.shake,
        dim: x.dim,
      };
  } catch {}
  resetQuality();
}
export function resetQuality() {
  Object.assign(fx, defaults, {
    shaders: true,
    trails: true,
    particles: true,
    boxes: false,
    rate: 1,
    monitor: false,
  });
  syncQuality();
}
export function saveQuality() {
  syncQuality();
  if (S.dev) return;
  defaults = { fps: fx.fps, quality: fx.quality, shake: fx.shake, dim: fx.dim };
  try {
    localStorage.setItem(key, JSON.stringify(defaults));
  } catch {
    document.getElementById("saveWarn")!.hidden = false;
  }
}
export const ease = (x: number) => {
  const u = Math.max(0, Math.min(x, 1));
  return u * u * (3 - 2 * u);
};
export const envelope = (age: number, left: number, rise = 0.15, fall = 0.22) =>
  ease(age / rise) * ease(left / fall);
let budget = 1,
  frames = 0,
  total = 0;
export function adapt(delta: number) {
  if (S.mode !== "play" || delta <= 0) return;
  total += Math.min(delta, 100);
  if (++frames === 90) {
    budget = Math.max(
      0.35,
      Math.min(
        1,
        budget + (total / frames > Math.max(22, 1200 / fx.fps) ? -0.16 : 0.06),
      ),
    );
    frames = total = 0;
  }
}
export const density = (count: number) =>
  fx.particles
    ? Math.ceil(count * budget * [0.21, 0.55, 0.8, 1.25][fx.quality])
    : 0;
export const particleStride = () => [5, 2, 1, 1][fx.quality];
export const crowd = () => S.fields.length > 22 || S.arcs.length > 7;
export const flash = () => (fx.dim ? 0.34 : 1);
