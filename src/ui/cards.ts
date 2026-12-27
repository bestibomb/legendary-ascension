import { S } from "./../game/state";
import {
  upgrades,
  instant,
  rank,
  nameOf,
  evolved,
  colorOf,
  eligible,
  legends,
  forms,
  palette,
} from "./../abilities/catalog";
import { icon } from "./dom";
import { rarity } from "./../game/config";
export function track(k: string, offer = false, fresh = false) {
  const n = S.p.mods[k];
  return (
    '<div class="track">' +
    Array.from(
      { length: 10 },
      (_, i) =>
        '<i style="--delay:-' +
        i * 0.23 +
        's" class="' +
        (i < n
          ? "on" + (fresh && i === n - 1 ? " fresh" : "")
          : offer && i === n
            ? "next"
            : "") +
        '"></i>',
    ).join("") +
    "</div>"
  );
}
export function kit(fresh?: string) {
  return Object.keys(upgrades)
    .filter((k) => !instant(k) && S.p.mods[k])
    .sort((a, b) => rank(b) - rank(a))
    .map((k) => {
      let lg = rank(k) === 3;
      return (
        '<div title="' +
        nameOf(k) +
        " " +
        S.p.mods[k] +
        '/10" class="unit ' +
        (lg ? "legend " : "") +
        (evolved(k) ? "max" : "") +
        '" style="--c:' +
        colorOf(k) +
        '">' +
        icon(k, evolved(k)) +
        "<div>" +
        "<b>" +
        nameOf(k) +
        "</b>" +
        track(k, false, k === fresh) +
        (evolved(k)
          ? "<small>MAX LEVEL · EVOLVED</small>"
          : eligible(k)
            ? "<small>EVOLUTION READY</small>"
            : S.p.mods[k] === 10
              ? "<small>LOCKED EVOLUTION</small>"
              : "") +
        "</div></div>"
      );
    })
    .join("");
}
export function card(k: string, i: number) {
  let [name, , , desc, stat] = upgrades[k],
    n = S.p.mods[k],
    asc = eligible(k),
    lg = asc || legends[k],
    ultimate = legends[k] && n === 9;
  let label = asc
    ? rarity[rank(k)].toUpperCase() + " → LEGENDARY"
    : rarity[rank(k)].toUpperCase();
  let next = asc || ultimate;
  const preview =
    '<div class="etch">' +
    (next ? icon(k) + " → " : "") +
    icon(k, !!next) +
    "</div>";
  let heading = asc ? forms[k][0] : ultimate ? legends[k][2] : name;
  let level = instant(k)
    ? "<em>INSTANT</em>"
    : track(k, true) +
      "<em>" +
      (asc
        ? "LV 10 / 10 · EVOLUTION READY"
        : "LV " + n + " → " + (n + 1) + " / 10") +
      "</em>";
  return (
    '<button class="card ' +
    (lg ? "legend " : "") +
    (next ? "evolution" : "") +
    '" style="--c:' +
    (lg ? palette[3] : colorOf(k)) +
    '"><kbd>' +
    (i + 1) +
    "</kbd>" +
    preview +
    '<strong class="' +
    (lg ? "chrome" : "") +
    '">' +
    label +
    "</strong><h2>" +
    heading +
    "</h2>" +
    level +
    "<p>" +
    (asc ? forms[k][1] : ultimate ? legends[k][4] : desc) +
    "</p><footer>" +
    (next ? name + " → " + (asc ? "Ascension" : "Ultimate") : stat(n + 1)) +
    "</footer></button>"
  );
}
