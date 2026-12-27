import { S } from "../game/state";
import { clock } from "../game/math";
import { selectedHero, selectHero, account } from "../save/profile";
import { roster, heroes as cast } from "../heroes/registry";
import { progress, persist } from "../save/profile";
import { active, worlds, heroes, loadout, selectWorld } from "./registry";
import { landscape, portrait } from "./art";
import { stamp } from "../render/sprites";
import { $ } from "../ui/dom";

export function initAtlas() {
  const dialog = document.createElement("dialog");
  dialog.id = "atlas";
  dialog.setAttribute("aria-label", "Worlds");
  document.body.append(dialog);
  const update = () =>
    ($("route").textContent = heroes[loadout.hero] + " · " + active.name);
  update();
  let index = 0,
    hero = 0,
    frame = 0;
  function show(fromHero = false) {
    const offset = dialog.scrollTop;
    const w = worlds[index],
      stats = progress.worlds[w.id],
      open = stats.open || (!!S.dev && loadout.unlocked);
    const requirements = w.requires
      .map((id) =>
        id === "juggernaut"
          ? "Defeat The Juggernaut in Original Arena"
          : "Clear " + worlds.find((x) => x.id === id)!.name,
      )
      .join(" · ");
    dialog.style.setProperty("--accent", w.palette[2]);
    dialog.innerHTML = `<header><h2>WORLDS <small>0${index + 1} / 07</small></h2><button aria-label="Close">✕</button></header>
 <section><nav>${worlds.map((v, i) => `<button data-world="${i}" aria-pressed="${index === i}"><small>0${i + 1}</small> ${v.name} <i>${progress.worlds[v.id].clears ? "✓" : progress.worlds[v.id].open || (S.dev && loadout.unlocked) ? "›" : "◇"}</i></button>`).join("")}</nav>
 <article><canvas width="640" height="200"></canvas>
 <div class="worldDetails">
 <small>DIFFICULTY ${w.level}/5　 ·　 ${w.mult.toFixed(2)}× COSMIC COINS</small>
 <h2>${w.name}</h2><p>${w.description}</p>
 <b>${w.event || "Classic"}</b>　${w.hazards.map((h) => h.name).join(" / ") || "No environmental hazards"}
 <p>${w.units.map((u) => u.name).join("　·　") || "Original enemy roster"}<br>Final boss　<b>${w.boss}</b></p>
 <small>${stats.clears ? "CLEARED ×" + stats.clears : "UNCLEARED"}　·　BEST ${clock(stats.best)}　·　${stats.bosses} BOSSES</small>
 <p>${requirements || "Available by default"}${w.first && !stats.claimed ? "　·　First clear +" + w.first + " CC" : ""}</p>
 <footer>${heroes.map((name, i) => `<button data-hero="${i}" ${account().heroes.includes(roster[i]) ? "" : "disabled"} aria-pressed="${hero === i}">${name}${account().heroes.includes(roster[i]) ? "" : "<small>Shop</small>"}</button>`).join("")}</footer>
 <p>${cast[roster[hero]].description}</p>
 <button id="chooseWorld" ${open ? "" : "disabled"}>${open ? "SELECT" : "LOCKED"}</button></div></article></section>`;
    dialog
      .querySelector("header button")!
      .addEventListener("click", () => dialog.close());
    dialog.querySelectorAll<HTMLButtonElement>("[data-world]").forEach(
      (b, i) =>
        (b.onclick = () => {
          index = i;
          show();
        }),
    );
    dialog.querySelectorAll<HTMLButtonElement>("[data-hero]").forEach(
      (b, i) =>
        (b.onclick = () => {
          hero = i;
          show(true);
        }),
    );
    const selected = dialog.querySelector<HTMLElement>(
      "nav [aria-pressed=true]",
    )!;
    const nav = selected.parentElement!;
    nav.scrollLeft =
      selected.offsetLeft - (nav.clientWidth - selected.offsetWidth) / 2;
    dialog.scrollTop = fromHero ? offset : 0;
    (fromHero
      ? dialog.querySelector<HTMLElement>("footer [aria-pressed=true]")!
      : selected
    ).focus({ preventScroll: true });
    $("chooseWorld").onclick = () => {
      if (!open) return;
      selectWorld(w);
      selectHero(roster[hero]);
      if (!S.dev) {
        progress.hero = hero;
        progress.selected = w.id;
        persist();
      }
      update();
      dialog.close();
    };
    const g = dialog.querySelector("canvas")!.getContext("2d")!;
    cancelAnimationFrame(frame);
    let last = -100;
    function draw(ms: number) {
      if (!dialog.open) return;
      frame = requestAnimationFrame(draw);
      if (ms - last < 33) return;
      last = ms;
      const t = ms / 1000;
      g.save();
      g.translate(-40 + Math.sin(t * 0.3) * 28, -60);
      landscape(g, w, { x: 360, y: 160 }, 400, 170, t, 39);
      g.restore();
      for (let i = 0; i < 4; i++) {
        const x = i === 3 ? 495 : 75 + i * 107,
          r = i === 3 ? 52 : 24;
        if (index) portrait(g, w, i, x, 100, r, t, 2);
        else {
          g.save();
          g.translate(x, 100 + 4 * Math.sin(t + i));
          if (i === 3) {
            for (let j = 0; j < 8; j++) {
              g.rotate(Math.PI / 4);
              g.fillStyle = w.palette[2];
              g.fillRect(39, -2, 11, 4);
            }
            g.rotate(Math.PI / 4);
            g.fillRect(-23, -23, 46, 46);
            g.fillStyle = "#140c37";
            g.fillRect(-16, -16, 32, 32);
            g.fillStyle = "white";
            g.fillRect(-6, -6, 12, 12);
          } else {
            g.scale(r / 8, r / 8);
            stamp(g, i);
          }
          g.restore();
        }
      }
    }
    draw(performance.now());
  }
  dialog.onclose = () => cancelAnimationFrame(frame);
  $("worlds").onclick = () => {
    index = worlds.indexOf(active);
    hero = roster.indexOf(selectedHero());
    dialog.showModal();
    show();
  };
}
