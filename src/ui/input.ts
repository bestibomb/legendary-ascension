import { held } from "../game/config";
import { S } from "../game/state";
import { pause } from "../game/lifecycle";
import { capabilities, resize } from "../game/viewport";
import { fx } from "../render/quality";
import { $ } from "./dom";
import { audioStart } from "../audio/synth";
let pointer: number | null = null,
  x = 0,
  y = 0,
  cx = 0,
  cy = 0,
  radius = 1;
function active(method: string) {
  if (capabilities.input === method) return;
  capabilities.input = method;
  document.body.dataset.input = method;
}
export function release() {
  pointer = null;
  x = y = 0;
  const stick = $("stick");
  if (stick?.style?.removeProperty) {
    stick.classList.remove("moving");
    stick.style.removeProperty("left");
    stick.style.removeProperty("top");
    stick.firstElementChild!.removeAttribute("style");
  }
}
export function loseFocus() {
  release();
  held.clear();
  S.last = 0;
  if (S.mode === "play") pause();
}
function axis(dx: number, dy: number, dead: number) {
  const d = Math.hypot(dx, dy);
  const factor = d <= dead ? 0 : Math.min(1, (d - dead) / (1 - dead)) / d;
  return [dx * factor, dy * factor];
}
let pads = false;
export function movement() {
  const a =
    Number(held.has("KeyD") || held.has("ArrowRight")) -
    Number(held.has("KeyA") || held.has("ArrowLeft"));
  const b =
    Number(held.has("KeyS") || held.has("ArrowDown")) -
    Number(held.has("KeyW") || held.has("ArrowUp"));
  if (S.demo) return [a, b];
  if (pointer !== null) return [x, y];
  if (a || b) return [a, b];
  if (pads)
    for (const p of navigator.getGamepads()) {
      if (!p || p.mapping !== "standard") continue;
      const v = axis(p.axes[0], p.axes[1], 0.17);
      if (v[0] || v[1]) {
        active("Gamepad");
        return v;
      }
    }
  return [0, 0];
}
export function initInput() {
  const zone = $("moveZone"),
    stick = $("stick"),
    knob = stick.firstElementChild as HTMLElement;
  addEventListener("preferences", resize);
  const hint = $("touchHint");
  zone.addEventListener("pointerdown", () => {
    hint.hidden = true;
  });
  addEventListener("resize", () => {
    release();
    held.clear();
  });
  window.visualViewport?.addEventListener("resize", resize);
  for (const q of ["(pointer:fine)", "(hover:hover)", "(pointer:coarse)"])
    matchMedia(q).addEventListener("change", resize);
  addEventListener("orientationchange", loseFocus);
  addEventListener("pagehide", loseFocus);
  try {
    pads = !!navigator.getGamepads?.().some(Boolean);
  } catch {}
  addEventListener("gamepadconnected", () => (pads = true));
  addEventListener("keydown", () => {
    active("Tastiera");
    release();
  });
  addEventListener(
    "pointerdown",
    (e) => {
      active(e.pointerType);
      if (S.ac?.state === "suspended") audioStart();
    },
    true,
  );
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" && pointer === null) active("mouse");
  });
  const move = (e: PointerEvent) => {
    if (pointer !== e.pointerId) return;
    const dx = (e.clientX - cx) / radius,
      dy = (e.clientY - cy) / radius;
    [x, y] = axis(dx, dy, fx.dead / 100);
    const m = radius / Math.max(1, Math.hypot(dx, dy));
    knob.style.transform = "translate(" + dx * m + "px," + dy * m + "px)";
  };
  zone.onpointerdown = (e) => {
    if (
      pointer !== null ||
      S.mode !== "play" ||
      e.button !== 0 ||
      (e.pointerType === "mouse" && !capabilities.mobile)
    )
      return;
    const rect = zone.getBoundingClientRect(),
      box = stick.getBoundingClientRect();
    const fixed = fx.stick === "Fisso";
    cx = fixed ? box.left + box.width / 2 : e.clientX;
    cy = fixed ? box.top + box.height / 2 : e.clientY;
    if (fixed && Math.hypot(e.clientX - cx, e.clientY - cy) > box.width * 0.72)
      return;
    radius = box.width * 0.35;
    pointer = e.pointerId;
    held.clear();
    zone.setPointerCapture(pointer);
    if (!fixed) {
      stick.style.left = cx - rect.left + "px";
      stick.style.top = cy - rect.top + "px";
    }
    stick.classList.add("moving");
    move(e);
  };
  zone.onpointermove = move;
  zone.onpointerup =
    zone.onpointercancel =
    zone.onlostpointercapture =
      (e) => {
        if (e.pointerId === pointer) release();
      };
  $("bag").onclick = () => {
    release();
    $("bag").setAttribute(
      "aria-expanded",
      String($("kit").classList.toggle("expanded")),
    );
  };
}
