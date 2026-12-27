import { update } from "../ascension/mastery";
import { heroCards, portraits } from "../heroes/panel";
import { isHero } from "../heroes/registry";
import { heroPrices, starterBonus } from "../config/balance.json";
import { prices } from "./../game/config";
import { owned, account, persist, balance, progress } from "./../save/profile";
import { S } from "./../game/state";
import { legends, forms, upgrades } from "./../abilities/catalog";
import { audioStart, tune } from "./../audio/synth";
import { $, icon } from "./../ui/dom";
import { entries } from "./../ui/library";
export function buy(k: string) {
  const a = account();
  const price = isHero(k)
    ? heroPrices[k]
    : Object.hasOwn(prices, k)
      ? prices[k]
      : undefined;
  if (
    price == null ||
    !Number.isSafeInteger(price) ||
    price <= 0 ||
    !Number.isSafeInteger(a.coins) ||
    a.coins < price ||
    S.demo
  )
    return;
  if (isHero(k)) {
    if (!price || a.heroes.includes(k)) return;
    a.heroes.push(k);
  } else {
    if (owned(k)) return;
    a[legends[k] ? "abilities" : "evolutions"].push(k);
  }
  a.coins -= price;
  if (!S.dev) {
    update(progress.mastery, "collection", a.abilities.length);
    persist();
  }
  return true;
}
export function purchase(k: string) {
  if (!buy(k)) return;
  audioStart();
  tune([392, 523, 659, 784, 1047, 1319], 0.075, "sine");
  renderShop();
  balance();
  const tile = $("tile-" + k);
  tile
    ?.querySelector<HTMLButtonElement>("button:enabled")
    ?.focus({ preventScroll: true });
  if (
    tile &&
    !S.low &&
    !document.body.classList.contains("dim") &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    tile.classList.add("purchased");
    for (let i = 0; i < 14; i++) {
      const spark = document.createElement("i");
      spark.className = "shard";
      tile.append(spark);
      const a = i * 2.4,
        r = 52 + i * 5;
      spark.animate(
        [
          { opacity: 0, transform: "scale(.1)" },
          { opacity: 1, offset: 0.24 },
          {
            opacity: 0,
            transform:
              "translate(" +
              Math.cos(a) * r +
              "px," +
              Math.sin(a) * r +
              "px) rotate(100deg)",
          },
        ],
        { duration: 570, delay: 350 + i * 12 },
      ).onfinish = () => spark.remove();
    }
  }
}

export function renderShop() {
  let scroll = $("shelf")?.scrollTop || 0;
  $("sectionTitle").innerHTML = '<span class="chrome">LEGENDARY SHOP</span>';
  $("shopBalance").hidden = false;
  $("shopBalance").innerHTML =
    account().coins.toLocaleString("it-IT") +
    " <small>" +
    (S.dev ? "DEV · TEST" : "Cosmic Coins") +
    "</small>";
  const roster = S.category === 2;
  if (roster) $("sectionTitle").textContent = "HEROES";
  let tiles = roster
    ? heroCards()
    : Object.keys(prices)
        .filter((k) => !!forms[k] === !!S.category)
        .sort((a, b) => prices[a] - prices[b])
        .map((k) => {
          let missing = prices[k] - account().coins,
            mine = owned(k),
            native = legends[k],
            name = native ? upgrades[k][0] : forms[k][0];
          let desc = native ? entries[k][0] : entries[k][3];
          return (
            '<article id="tile-' +
            k +
            '" class="legend card' +
            (native ? "" : " evoTint") +
            '" style="--c:' +
            upgrades[k][1] +
            '">' +
            icon(k) +
            '<span class="badge ' +
            (mine ? "owned" : "") +
            '">' +
            (mine ? "OWNED" : "LOCKED") +
            '</span><strong class="chrome">LEGENDARY</strong><h2>' +
            name +
            '</h2><div class="track">' +
            squares(10) +
            "</div><p>" +
            desc +
            "</p><small>" +
            (native
              ? "LV 10 → " + native[2]
              : "ASCENSION · " + upgrades[k][0]) +
            '</small><footer><button class="pill" data-demo="' +
            k +
            '"' +
            (S.mode === "home" ? "" : " disabled") +
            ">Preview</button>" +
            (mine
              ? '<span class="owned">' + "OWNED" + "</span>"
              : '<button title="Acquista" class="pill cash" data-buy="' +
                k +
                '" ' +
                (account().coins < prices[k] ? "disabled" : "") +
                ">" +
                prices[k].toLocaleString("it-IT") +
                "</button>") +
            "</footer>" +
            (!mine && missing > 0
              ? `<small class="shortfall">Mancano ${missing.toLocaleString("it-IT")} CC</small>`
              : "") +
            "</article>"
          );
        })
        .join("");
  $("soon").innerHTML =
    '<div id="tabs"><button class="pill ' +
    (!S.category ? "selected" : "") +
    '" data-tab="0">Abilità</button><button class="pill ' +
    (S.category === 1 ? "selected" : "") +
    '" data-tab="1">Evoluzioni</button><button class="pill ' +
    (roster ? "selected" : "") +
    '" data-tab="2">Heroes</button><span>' +
    (S.sessionOnly
      ? "Salvataggio solo in questa sessione"
      : S.dev
        ? "DEV MODE ACTIVE · Acquisti temporanei"
        : roster
          ? "Seleziona un eroe per la prossima partita."
          : S.category
            ? "Sblocca le carte Ascension per il livello 10."
            : progress.kills < starterBonus.limit
              ? `+${starterBonus.coins} CC base ogni ${starterBonus.interval} eliminazioni · ${progress.kills}/${starterBonus.limit}`
              : "Gli acquisti aggiungono carte alle ricompense.") +
    '</span></div><div id="shelf">' +
    tiles +
    "</div>";
  $("tabs")
    .querySelectorAll("button")
    .forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.classList.contains("selected")),
      ),
    );
  $("shelf").classList.toggle("roster", roster);
  if (roster) portraits();
  $("shelf").scrollTop = scroll;
}
export function squares(n: number) {
  return Array.from(
    { length: 10 },
    (_, i) =>
      '<i class="' +
      (i < n ? "on" : "") +
      '" style="--delay:-' +
      i * 0.23 +
      's"></i>',
  ).join("");
}
