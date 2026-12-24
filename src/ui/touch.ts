export const touchMove = { x: 0, y: 0 };
let releaseGesture: (() => void) | undefined;

export function resetTouchMovement() {
  releaseGesture?.();
}

export function bindTouchMovement(pad: HTMLElement, thumb: HTMLElement) {
  let pointer: number | null = null;
  let centerX = 0,
    centerY = 0,
    radius = 1;

  function reset() {
    const id = pointer;
    pointer = null;
    touchMove.x = touchMove.y = 0;
    thumb.style.transform = "";
    if (id !== null && pad.hasPointerCapture(id)) pad.releasePointerCapture(id);
  }
  releaseGesture = reset;

  function move(e: PointerEvent) {
    if (e.pointerId !== pointer) return;
    const dx = (e.clientX - centerX) / radius;
    const dy = (e.clientY - centerY) / radius;
    const length = Math.hypot(dx, dy);
    const deadZone = 0.14;
    const strength = Math.max(
      0,
      (Math.min(length, 1) - deadZone) / (1 - deadZone),
    );
    touchMove.x = length ? (dx / length) * strength : 0;
    touchMove.y = length ? (dy / length) * strength : 0;
    const limit = Math.max(1, length);
    thumb.style.transform = `translate(${(dx / limit) * radius}px, ${(dy / limit) * radius}px)`;
  }

  pad.addEventListener("pointerdown", (e) => {
    if (pad.hidden || e.pointerType !== "touch" || pointer !== null) return;
    const rect = pad.getBoundingClientRect();
    centerX = rect.left + rect.width / 2;
    centerY = rect.top + rect.height / 2;
    radius = Math.max(1, Math.min(rect.width, rect.height) * 0.32);
    pad.setPointerCapture(e.pointerId);
    pointer = e.pointerId;
    move(e);
  });
  pad.addEventListener("pointermove", move);
  for (const type of [
    "pointerup",
    "pointercancel",
    "lostpointercapture",
  ] as const) {
    pad.addEventListener(type, (e) => {
      if (e.pointerId === pointer) reset();
    });
  }
}
