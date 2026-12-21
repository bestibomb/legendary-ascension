import { prices } from "./../game/config";
import { owned, account, persist, balance } from "./../save/profile";
import { S } from "./../game/state";
import { legends, forms, upgrades } from "./../abilities/catalog";
import { audioStart, tune } from "./../audio/synth";
import { $, icon } from "./../ui/dom";
import { entries } from "./../ui/library";
export function buy(k: string) {
  if (
    !Object.hasOwn(prices, k) ||
    owned(k) ||
    account().coins < prices[k] ||
    S.demo
  )
    return;
  let a = account();
  a.coins -= prices[k];
  a[legends[k] ? "abilities" : "evolutions"].push(k);
  if (!S.dev) persist();
  return true;
}
export function purchase(k: string) {
  if (!buy(k)) return;
  audioStart();
  tune([392, 523, 659, 784, 1047, 1319], 0.075, "sine");
  renderShop();
  balance();
  const tile = $("tile-" + k);
  if (tile && !S.low && !document.body.classList.contains("dim"))
    tile.animate(
      [
        { transform: "scale(.89)", filter: "brightness(3)" },
        { transform: "scale(1.03)", filter: "brightness(1.6)" },
        { transform: "none", filter: "none" },
      ],
      600,
    );
}
export function renderShop() {
  let scroll = $("shelf")?.scrollTop || 0;
  $("sectionTitle").innerHTML = '<span class="rain">LEGENDARY SHOP</span>';
  $("shopBalance").hidden = false;
  $("shopBalance").innerHTML =
    account().coins.toLocaleString("it-IT") +
    " <small>" +
    (S.dev ? "DEV · TEST" : "Cosmic Coins") +
    "</small>";
  let tiles = Object.keys(prices)
    .filter((k) => !!forms[k] === !!S.category)
    .map((k) => {
      let mine = owned(k),
        native = legends[k],
        name = native ? upgrades[k][0] : forms[k][0];
      let desc = native ? entries[k][0] : entries[k][3];
      return (
        '<article id="tile-' +
        k +
        '" class="legend card" style="--c:' +
        upgrades[k][1] +
        '">' +
        icon(k) +
        '<span class="badge ' +
        (mine ? "owned" : "") +
        '">' +
        (mine ? "OWNED" : "LOCKED") +
        '</span><strong class="rain">LEGENDARY</strong><h2>' +
        name +
        '</h2><div class="track">' +
        squares(10) +
        "</div><p>" +
        desc +
        "</p><small>" +
        (native ? "LV 10 → " + native[2] : "ASCENSION · " + upgrades[k][0]) +
        '</small><footer><button class="pill" data-demo="' +
        k +
        '">Preview</button>' +
        (mine
          ? '<span class="owned">' +
            (k === "hole" ? "GRATIS" : "OWNED") +
            "</span>"
          : '<button title="Acquista" class="pill cash" data-buy="' +
            k +
            '" ' +
            (account().coins < prices[k] ? "disabled" : "") +
            ">" +
            prices[k] +
            "</button>") +
        "</footer></article>"
      );
    })
    .join("");
  $("soon").innerHTML =
    '<div id="tabs"><button class="pill ' +
    (!S.category ? "selected" : "") +
    '" data-tab="0">Abilità</button><button class="pill ' +
    (S.category ? "selected" : "") +
    '" data-tab="1">Evoluzioni</button><span>' +
    (S.sessionOnly
      ? "Salvataggio solo in questa sessione"
      : S.dev
        ? "DEV MODE ACTIVE · Acquisti temporanei"
        : S.category
          ? "Sblocca le carte Ascension per il livello 10."
          : "Gli acquisti aggiungono carte alle ricompense.") +
    '</span></div><div id="shelf">' +
    tiles +
    "</div>";
  $("shelf").scrollTop = scroll;
}
export function squares(n: number) {
  return Array.from(
    { length: 10 },
    (_, i) =>
      '<i class="' +
      (i < n ? "on" : "") +
      '" style="--h:' +
      i * 33 +
      ";--delay:-" +
      i * 0.23 +
      's"></i>',
  ).join("");
}
