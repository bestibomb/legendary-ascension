import { initVault } from "../equipment/ui";
import "../styles/vault.css";
import { heroPreview } from "../heroes/panel";
import { isHero } from "../heroes/registry";
import { selectHero } from "../save/profile";
import { initAtlas } from "../worlds/menu";
import { initGraphics } from "../ui/graphics";
import { icon, $, paths } from "./../ui/dom";
import { drawLogo } from "./../render/title";
import { resize } from "./viewport";
import { S } from "./state";
import { clock } from "./math";
import { soundUI, mute } from "./../audio/synth";
import { evolved } from "./../abilities/catalog";

import { advance, choose } from "./../systems/progression";
import { progress, flushRun, persist, balance } from "./../save/profile";
import { renderShop, purchase } from "./../shop/store";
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
  paths.shop =
    "M2 1h12l2 5-2 2-2-2-2 2-2-2-2 2-2-2-2 2-2-2zm0 8h2v4h3V9h7v6H2Z";
  paths.book = "M0 2h6l2 2 2-2h6v11h-6l-2 2-2-2H0zm2 2v7h4V4zm8 0v7h4V4Z";
  $("catalog").innerHTML = icon("book") + " ABILITÀ";
  $("shop").innerHTML = icon("shop") + " SHOP";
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
    let d = (e.target as HTMLElement).dataset;
    if (d.tab != null) {
      S.category = +d.tab;
      renderShop();
      $("shelf").scrollTop = 0;
    }
    if ((d.buy || d.select) && performance.now() - boughtAt < 300) return;
    if (isHero(d.select) && selectHero(d.select)) {
      balance();
      renderShop();
    }
    if (isHero(d.hero)) heroPreview(d.hero);
    if (d.buy) {
      boughtAt = performance.now();
      purchase(d.buy);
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
  $("audio").onclick = () => {
    mute();
    $("audio").blur();
  };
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
    if (
      document.querySelector("#graphics[open],#atlas[open],#vault[open]") ||
      $("overlay").open ||
      $("devPanel").open ||
      S.demo
    )
      return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    let k = e.code;
    if (k.startsWith("Arrow")) e.preventDefault();
    held.add(k);
    if (e.repeat) return;
    if (k === "KeyM") mute();
    if (k === "Escape" || k === "KeyP") pause();
    if (k === "Enter" && document.activeElement?.tagName !== "BUTTON") {
      if (S.mode === "home" || S.mode === "over" || S.mode === "victory")
        start();
      else if (S.mode === "pause") pause();
    }
    if (selecting() && /^(Digit|Numpad)[123]$/.test(k))
      choose(+k.slice(-1) - 1);
  });
  addEventListener("keyup", (e) => held.delete(e.code));
  addEventListener("blur", loseFocus);
  document.addEventListener("visibilitychange", () => {
    S.last = 0;
    if (document.hidden) loseFocus();
  });
}
