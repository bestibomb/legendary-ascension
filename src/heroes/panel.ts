import { roster, heroes, weapons, bonuses, rateFor } from "./registry";
import { $ } from "../ui/dom";
import { resetWorld } from "../game/lifecycle";
import { S } from "../game/state";
import { held } from "../game/config";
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
