import { S } from "./state";
export function resize() {
  S.W = innerWidth;
  S.H = innerHeight;
  S.dpr = Math.min(devicePixelRatio || 1, 2);

  S.scale = Math.min(1.35, Math.max(0.5, Math.min(S.W / 1000, S.H / 640)));
  S.dirty = true;
  S.sky = null;
}
