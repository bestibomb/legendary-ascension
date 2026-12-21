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
        '<i style="--h:' +
        i * 33 +
        ";--delay:-" +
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
        icon(k) +
        "<div>" +
        (lg ? '<span class="rain stamp">LEGENDARY</span>' : "") +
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
export function miniature(k: string) {
  const path = {
    magnet:
      "M2 5h8v13a6 6 0 0 0 12 0V5h8v13a14 14 0 0 1-28 0ZM16 1v11m-4-4 4 4 4-4",
    power: "M16 1l4 10 11-2-8 8 7 11-14-6-12 6 6-11-9-8 11 2Z",
    blade:
      "M3 16a13 8 0 1 0 26 0a13 8 0 1 0-26 0M16 3a8 13 0 1 0 0 26a8 13 0 1 0 0-26",
    speed: "M1 8h13M3 16h11M1 24h13m2-18 12 10-12 10",
    rate: "M2 14 29 4M2 16h28M2 18l27 10",
    bolt: "M17 0 5 18h10l-2 14 14-20H17zM17 12l12-9M9 18l-7 9",
    regen: "M16 28C-10 10 8-2 16 9 24-2 42 10 16 28M6 16h6l3-4 3 8 3-4h5",
    vitality: "M16 2 3 7Q3 23 16 30Q29 23 29 7Z",
    nova: "M16 2a14 14 0 1 0 .1 0M16 7a9 9 0 1 0 .1 0M16 12a4 4 0 1 0 .1 0",
  }[k];
  return path
    ? '<svg class="mini" viewBox="0 0 32 32"><path d="' +
        path +
        '" stroke="#bafffa" stroke-width="2" fill="none"/></svg>'
    : "";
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
  let preview = next
    ? '<div class="preview">' +
      icon(k) +
      "<span>" +
      name +
      "</span>" +
      miniature(k) +
      "</div>"
    : icon(k);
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
    (lg ? "rain" : "") +
    '">' +
    label +
    "</strong><h2>" +
    heading +
    "</h2>" +
    level +
    "<p>" +
    (asc ? forms[k][1] : ultimate ? legends[k][4] : desc) +
    "</p><footer>" +
    (next ? "✦ EVOLUTION · " + (asc ? "ASCEND" : "ULTIMATE") : stat(n + 1)) +
    "</footer></button>"
  );
}
