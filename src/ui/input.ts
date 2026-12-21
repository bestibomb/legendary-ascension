import { held } from "./../game/config";
import { S } from "./../game/state";
import { pause } from "./../game/lifecycle";
export function loseFocus() {
  held.clear();
  S.last = 0;
  if (S.mode === "play") pause();
}
