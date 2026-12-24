import { held } from "./../game/config";
import { S } from "./../game/state";
import { pause } from "./../game/lifecycle";
import { resetTouchMovement } from "./touch";
export function loseFocus() {
  resetTouchMovement();
  held.clear();
  S.last = 0;
  if (S.mode === "play") pause();
}
