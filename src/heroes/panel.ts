import { heroPrices } from "../config/balance.json";
import { roster, heroes, weapons, bonuses, rateFor } from "./registry";
import { account, selectedHero, progress } from "../save/profile";
import { $ } from "../ui/dom";
import { model } from "./art";
import { resetWorld } from "../game/lifecycle";
import { S } from "../game/state";
import { held } from "../game/config";
import { clock } from "../game/math";
export function heroCards() {
  return roster
    .map((id, i) => {
      const def = heroes[id],
        w = weapons[def.weapon],
        mine = account().heroes.includes(id),
        active = id === selectedHero(),
        price = heroPrices[id];
      const state = active ? "SELECTED" : mine ? "OWNED" : "LOCKED";
      return (
        '<article class="heroCard ' +
        (active ? "active" : "") +
        '" id="tile-' +
        id +
        '" style="--accent:' +
        def.accent +
        '">' +
        '<div class="portrait"><span>0' +
        (i + 1) +
        "</span><b>" +
        state +
        '</b><canvas width="520" height="300" aria-label="' +
        def.name +
        '"></canvas></div>' +
        "<section><small>" +
        def.title +
        "</small><h2>" +
        def.name +
        '</h2><div class="heroRole">' +
        def.role +
        " · " +
        def.difficulty +
        "</div>" +
        "<h3>◆ " +
        w.name +
        "</h3><ul>" +
        bonuses(id)
          .map(
            (text) =>
              '<li class="' +
              (text.startsWith("-") ? "cost" : "") +
              '">' +
              text +
              "</li>",
          )
          .join("") +
        "</ul>" +
        '<footer><button data-hero="' +
        id +
        '" ' +
        (S.mode === "home" ? "" : "disabled") +
        ">PREVIEW</button>" +
        (mine
          ? '<button data-select="' +
            id +
            '" ' +
            (active || S.mode !== "home" ? "disabled" : "") +
            ">" +
            (active ? "SELECTED" : "SELECT") +
            "</button>"
          : '<button data-buy="' +
            id +
            '" ' +
            (account().coins < price ? "disabled" : "") +
            ">BUY ✦ " +
            price.toLocaleString("it-IT") +
            "</button>") +
        '</footer><div class="heroMeta">' +
        (price
          ? "✦ " + price.toLocaleString("it-IT") + " Cosmic Coins"
          : "Gratuito") +
        " · " +
        (S.dev ? "DEV" : "Best " + clock(progress.heroBest[id] || 0)) +
        "</div></section></article>"
      );
    })
    .join("");
}
export function portraits() {
  roster.forEach((id) => {
    const g = (
      $("tile-" + id).querySelector("canvas") as HTMLCanvasElement
    ).getContext("2d")!;
    g.save();
    g.translate(242, 160);
    g.scale(heroes[id].portrait * 1.86, heroes[id].portrait * 1.86);
    model(g, id, 0.35);
    g.restore();
  });
}
export function comparison(id: HeroId, enabled = true) {
  return (
    "<table><thead><tr><th>Eroe</th><th>HP</th><th>px/s</th><th>Atk/s</th><th>Crit.</th><th>Area</th><th>XP</th></tr></thead><tbody>" +
    roster
      .map((key) => {
        const d = heroes[key],
          s = d.stats,
          apply = enabled || key !== id;
        return (
          '<tr class="' +
          (key === id ? "focus" : "") +
          '"><th>' +
          d.name +
          "</th>" +
          [
            Math.round(100 * (apply ? s.hp : 1)),
            +(217 * (apply ? s.move : 1)).toFixed(2),
            rateFor(key, 0, apply).toFixed(2),
            Math.round(9 + (apply ? s.crit * 100 : 0)) + "%",
            Math.round(apply ? s.area * 100 : 100) + "%",
            Math.round(apply ? s.xp * 100 : 100) + "%",
          ]
            .map((v) => "<td>" + v + "</td>")
            .join("") +
          "</tr>"
        );
      })
      .join("") +
    "</tbody></table>"
  );
}
export function heroPreview(id: HeroId, moving = false) {
  if (S.mode !== "home") return;
  held.clear();
  S.demo = { hero: id, k: "hero", n: 1, acc: 0, moving };
  resetWorld(id);
  S.spawnIn = Infinity;
  S.last = 0;
  const def = heroes[id],
    w = weapons[def.weapon];
  $("preview").classList.add("heroDemo");
  $("preview").style.setProperty("--accent", def.accent);
  $("heroPractice").hidden = false;
  $("dummy").setAttribute("aria-pressed", String(!moving));
  $("movingDummy").setAttribute("aria-pressed", String(moving));
  $("demoLevels").hidden = $("demoFinal").hidden = true;
  $("demoName").textContent = def.name + " · " + w.name;
  $("demoDesc").textContent = def.description;
  $("demoEvo").textContent = S.p.passives
    ? bonuses(id).join(" · ")
    : "DEV · Passivi disattivati";
  $("heroCompare").innerHTML = comparison(id, S.p.passives);
  if (!$("preview").open) $("preview").showModal();
}
