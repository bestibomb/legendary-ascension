import { initVault } from "../equipment/ui";
import "../styles/vault.css";
import { heroPreview } from "../heroes/panel";
import { isHero } from "../heroes/registry";
import { selectHero } from "../save/profile";
import { initAtlas } from "../worlds/menu";
import { initGraphics } from "../ui/graphics";
import { initMenu, confirmPurchase } from "../ui/menu";
import { icon, $ } from "./../ui/dom";
import { drawLogo } from "./../render/title";
import { resize } from "./viewport";
import { S } from "./state";
import { clock } from "./math";
import { soundUI, mute } from "./../audio/synth";
import { evolved } from "./../abilities/catalog";

import { initMastery } from "../ascension/ui";
import "../styles/mastery.css";
import { run } from "../ascension/run";
import { advance, targetCard, cancelTarget } from "./../systems/progression";
import { progress, flushRun, persist, balance } from "./../save/profile";
import { renderShop, inspect, purchase } from "./../shop/store";
import { preview } from "./../shop/preview";
import { held, platinum } from "./config";
import { initDev } from "./../dev/panel";
import { readEntry, openMenu } from "./../ui/library";
import { resetWorld, start, pause, state, selecting } from "./lifecycle";
import { loseFocus, initInput } from "./../ui/input";
export function setup() {
  document.querySelectorAll<HTMLElement>("[data-icon]").forEach((n) => {
    n.innerHTML = icon(n.dataset.icon!);
    if (n.tagName === "SPAN") n.style.display = "contents";
  });
  document.documentElement.style.setProperty(
    "--metal",
    "linear-gradient(112deg," + [...platinum, platinum[0]].join(",") + ")",
  );
  drawLogo();
  addEventListener("resize", resize);
  screen.orientation?.addEventListener?.("change", loseFocus);
  resize();
  try {
    S.muted = localStorage.legendary_ascension_phaser_mute_v1 === "1";
  } catch {}
  $("best").textContent = clock(S.best);
  soundUI();
  initInput();
  initGraphics();
  $("endless").onclick = () => {
    S.forever = true;
    advance();
  };
  initMenu();
  S.best = progress.best;
  $("best").textContent = clock(S.best);
  addEventListener("pagehide", flushRun);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flushRun();
  });
  persist();
  balance();
  let boughtAt = -Infinity;
  $("soon").onclick = (e) => {
    const button = (e.target as HTMLElement).closest("button");
    if (!button) return;
    const d = button.dataset;
    if (d.inspect) inspect(d.inspect);
    if (d.tab != null) {
      S.category = +d.tab;
      renderShop();
      $("shelf").scrollTop = 0;
      document
        .querySelector<HTMLElement>("#tabs .selected")
        ?.focus({ preventScroll: true });
    }
    if ((d.buy || d.select) && performance.now() - boughtAt < 300) return;
    if (isHero(d.select) && selectHero(d.select)) {
      balance();
      renderShop();
      $("tile-" + d.select)
        .querySelector<HTMLElement>("[data-hero]")
        ?.focus({ preventScroll: true });
    }
    if (isHero(d.hero)) heroPreview(d.hero);
    if (d.buy) {
      const key = d.buy;
      confirmPurchase(key, () => {
        boughtAt = performance.now();
        purchase(key);
      });
    }
    if (d.demo && S.mode === "home") preview(d.demo, 1, false);
  };
  $("demoLevels").onclick = (e) => {
    if ((e.target as HTMLElement).tagName === "BUTTON")
      preview(S.demo!.k, +(e.target as HTMLElement).textContent!, false);
  };
  $("demoFinal").onclick = () =>
    preview(S.demo!.k, evolved(S.demo!.k) ? 1 : 10, true);
  $("demoClose").onclick = () => {
    $("preview").close();
    finishPreview();
  };
  $("preview").onclose = finishPreview;
  function finishPreview() {
    if (!S.demo || $("preview").open) return;
    S.demo = null;
    held.clear();
    S.dirty = true;
    S.last = 0;
  }
  initVault();
  initAtlas();
  initMastery();
  initDev();
  $("library").onclick = (e) => {
    let b = (e.target as HTMLElement).closest("button");
    if (b) readEntry(b.value);
  };
  $("heroes").onclick = () => {
    S.category = 2;
    openMenu(true);
  };
  $("dummy").onclick = () => {
    if (S.demo?.hero) heroPreview(S.demo.hero, false);
  };
  $("movingDummy").onclick = () => {
    if (S.demo?.hero) heroPreview(S.demo.hero, true);
  };
  $("catalog").onclick = () => openMenu(false);
  $("shop").onclick = () => {
    if (S.category === 2) S.category = 0;
    openMenu(true);
  };
  $("closeMenu").onclick = () => $("overlay").close();
  $("play").onclick = start;
  $("audio").onclick = mute;
  $("pause").onclick = pause;
  $("resume").onclick = () =>
    S.mode === "over" || S.mode === "victory" ? start() : pause();
  $("menu").onclick = () => {
    flushRun();
    S.best = progress.best;
    $("best").textContent = clock(S.best);
    state("home");
  };
  addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]") || S.demo) return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    let k = e.code;
    if (k.startsWith("Arrow")) e.preventDefault();
    held.add(k);
    if (e.repeat) return;
    if (selecting() && run.target && k === "Escape") {
      cancelTarget();
      return;
    }
    if (k === "KeyM") mute();
    if (k === "Escape" || k === "KeyP") pause();
    if (k === "Enter" && document.activeElement?.tagName !== "BUTTON") {
      if (S.mode === "home" || S.mode === "over" || S.mode === "victory")
        start();
      else if (S.mode === "pause") pause();
    }
    if (selecting() && /^(Digit|Numpad)[123]$/.test(k))
      targetCard(+k.slice(-1) - 1);
  });
  addEventListener("keyup", (e) => held.delete(e.code));
  addEventListener("blur", loseFocus);
  document.addEventListener("visibilitychange", () => {
    S.last = 0;
    if (document.hidden) loseFocus();
  });
}
