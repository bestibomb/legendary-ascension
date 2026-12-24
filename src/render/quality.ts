import { S } from "../game/state";
import { saveKey } from "../game/config";
export const presets = ["Low", "Medium", "High", "Ultra"];
export const fx = {
  quality: 2,
  fps: "Auto",
  layout: "Auto",
  resolution: 100,
  adaptive: true,
  optimize: true,
  battery: false,
  showFPS: false,
  showTime: false,
  interpolation: true,
  stick: "Mobile",
  side: "Sinistra",
  size: 116,
  opacity: 65,
  dead: 12,
  simulation: "Reale",
  shake: 0.65,
  dim: false,
  shaderQuality: "Preset",
  trailQuality: "Preset",
  particleQuality: "Preset",
  shaders: true,
  trails: true,
  particles: true,
  boxes: false,
  rate: 1,
  monitor: false,
};
const key = saveKey + "_graphics";

const factory = { ...fx };
let defaults = { ...factory };
export let penalty = 0;
export const levels = ["Preset", ...presets];
export let detail = 2,
  particleDetail = 2,
  trailDetail = 2,
  shaderDetail = 2;
export const resolutionScale = () =>
  (fx.resolution / 100) *
  (fx.battery ? 0.75 : fx.adaptive ? 1 - 0.1 * penalty : 1);
export function syncQuality() {
  const effective = (choice = "Preset") =>
    fx.battery
      ? 0
      : Math.max(
          0,
          (choice === "Preset" ? fx.quality : presets.indexOf(choice)) -
            (fx.optimize ? penalty : 0),
        );
  detail = effective();
  particleDetail = effective(fx.particleQuality);
  trailDetail = effective(fx.trailQuality);
  shaderDetail = effective(fx.shaderQuality);
  S.low = detail === 0;
  document.body.classList.toggle("low", S.low);
  document.body.classList.toggle("dim", fx.dim);
  document.getElementById("effects")!.textContent =
    "FX " + presets[detail].toUpperCase();
  window.dispatchEvent(new Event("preferences"));
  S.dirty = true;
}
export function adapt(value: number) {
  const next = Math.max(0, Math.min(3, value));
  if (next !== penalty) {
    penalty = next;
    syncQuality();
  }
}
export function loadQuality() {
  try {
    const x = JSON.parse(localStorage.getItem(key) || "{}");
    for (const k of Object.keys(factory) as (keyof typeof fx)[]) {
      if (["simulation", "rate", "monitor", "boxes"].includes(k)) continue;
      const v = x[k];
      if (typeof v !== typeof factory[k]) continue;
      if (typeof v === "number") {
        const ranges: Record<string, number[]> = {
          quality: [0, 3],
          shake: [0, 1],
          resolution: [50, 150],
          size: [76, 180],
          opacity: [15, 100],
          dead: [0, 45],
        };
        if (
          !ranges[k] ||
          v < ranges[k][0] ||
          v > ranges[k][1] ||
          (k === "quality" && !Number.isInteger(v))
        )
          continue;
      }
      if (
        typeof v === "string" &&
        !(
          {
            particleQuality: levels,
            shaderQuality: levels,
            trailQuality: levels,
            fps: ["Auto", "30", "60", "120", "240", "Unlimited"],
            layout: ["Auto", "Desktop", "Mobile"],
            stick: ["Mobile", "Fisso"],
            side: ["Sinistra", "Destra"],
          } as Record<string, string[]>
        )[k]?.includes(v)
      )
        continue;
      Object.assign(defaults, { [k]: v });
    }
  } catch {}
  resetQuality();
}
export function resetQuality() {
  Object.assign(fx, defaults);
  penalty = 0;
  syncQuality();
}
export function saveQuality() {
  syncQuality();
  if (S.dev) return;
  defaults = { ...fx };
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
export const density = (count: number) =>
  fx.particles ? Math.ceil(count * [0.21, 0.55, 0.8, 1.25][particleDetail]) : 0;
export const particleStride = () => [5, 2, 1, 1][particleDetail];
export const crowd = () => S.fields.length > 22 || S.arcs.length > 7;
export const flash = () => (fx.dim ? 0.34 : 1);
