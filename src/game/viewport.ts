import { S } from "./state";
import { fx, resolutionScale } from "../render/quality";
import { display } from "./display";
export const capabilities = {
  touch: 0,
  fine: false,
  hover: false,
  cores: 0,
  screen: "",
  input: "",
  mobile: false,
};
export function resize() {
  const visual = window.visualViewport;
  const w = document.documentElement.clientWidth;
  const h =
    visual && visual.scale === 1
      ? Math.min(document.documentElement.clientHeight, visual.height)
      : document.documentElement.clientHeight;
  if (w < 1 || h < 1) return;
  const portrait = fx.simulation === "Verticale",
    land = fx.simulation === "Orizzontale";
  S.W = Math.round(
    portrait ? Math.min(w, h * 0.5) : land ? Math.min(w, h * 2) : w,
  );
  S.H = Math.round(
    portrait ? Math.min(h, w * 2) : land ? Math.min(h, w * 0.5) : h,
  );
  const fine = matchMedia("(pointer:fine)").matches,
    hover = matchMedia("(hover:hover)").matches;
  const touch = navigator.maxTouchPoints;
  const mobile =
    fx.layout === "Mobile" ||
    (fx.layout === "Auto" &&
      ((!fine &&
        !hover &&
        (!!touch || matchMedia("(pointer:coarse)").matches)) ||
        (Math.min(S.W, screen.width) < 580 && !hover)));
  Object.assign(capabilities, {
    fine,
    hover,
    touch,
    mobile,
    cores: navigator.hardwareConcurrency,
    screen: screen.width + "×" + screen.height,
  });
  const root = document.body;
  root.classList.toggle("mobile", mobile);
  root.classList.toggle("verticalMenu", S.W <= S.H);
  root.classList.toggle("compact", mobile || S.W < 740 || S.H < 510);
  root.classList.toggle("narrow", S.W < 620);
  root.classList.toggle("short", S.H < 510);
  root.classList.toggle("fixed", fx.stick === "Fisso");
  root.classList.toggle("right", fx.side === "Destra");
  root.style.setProperty("--w", S.W + "px");
  root.style.setProperty("--height", S.H + "px");
  root.style.setProperty(
    "--size",
    Math.min(fx.size, S.H * 0.42, S.W * 0.4) + "px",
  );
  root.style.setProperty("--opacity", String(fx.opacity / 100));
  const gpu = display.gpu || 8192;
  S.dpr = Math.min(
    Math.min(devicePixelRatio || 1, 2) * resolutionScale(),
    gpu / Math.max(S.W, S.H),
    Math.sqrt(
      (fx.adaptive &&
      ((capabilities.cores && capabilities.cores <= 4) || gpu <= 4096)
        ? 4e6
        : 12e6) /
        (S.W * S.H),
    ),
  );
  S.scale = Math.min(1.35, Math.max(0.5, Math.min(S.W / 1000, S.H / 640)));
  S.dirty = true;
  S.sky = null;
}
