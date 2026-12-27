import { update } from "../ascension/mastery";
import { heroes, roster, weapons, bonuses, isHero } from "../heroes/registry";
import { model } from "../heroes/art";
import { clock } from "../game/math";
import { heroPrices, starterBonus } from "../config/balance.json";
import { prices } from "./../game/config";
import {
  owned,
  account,
  persist,
  balance,
  progress,
  selectedHero,
} from "./../save/profile";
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
  tune([523, 784], 0.075, "sine");
  balance();
  renderShop(k);
  const tile = $("tile-" + k);
  tile
    .querySelector<HTMLElement>("[data-select]:enabled,button:enabled")
    ?.focus({ preventScroll: true });
  tile.querySelector("[role=status]")!.textContent = "Acquisto completato";
}

const coins = (n: number) => n.toLocaleString("it-IT") + " CC";
function product(k: string) {
  if (isHero(k))
    return {
      name: heroes[k].name,
      price: heroPrices[k],
      mine: account().heroes.includes(k),
      active: selectedHero() === k,
    };
  return {
    name: legends[k] ? upgrades[k][0] : forms[k][0],
    price: prices[k] ?? 0,
    mine: owned(k),
    active: false,
  };
}
function figure(id: HeroId) {
  return `<canvas width="520" height="300" data-model="${id}" aria-label="${heroes[id].name}"></canvas>`;
}
function dossier(k: string) {
  const { name, price, mine, active } = product(k);
  const missing = price - account().coins;
  const blocked = S.mode !== "home" ? "disabled" : "";
  const action = mine
    ? isHero(k)
      ? `<button data-select="${k}" ${active ? "disabled" : blocked}>${active ? "In uso" : "Seleziona"}</button>`
      : ""
    : `<button data-buy="${k}" ${missing > 0 ? "disabled" : ""}>Acquista · ${coins(price)}</button>`;
  let content: string;
  if (isHero(k)) {
    const h = heroes[k];
    content = `<div class="stage ${k}">${figure(k)}</div>
 <div class="bio"><small>${h.title} &nbsp; / &nbsp; ${h.difficulty}</small>
 <h2>${name}</h2><b>${weapons[h.weapon].name}</b> · ${h.role}
 <p>${h.description}</p>
 <ul>${bonuses(k)
   .map((t) => `<li class="${t.startsWith("-") ? "loss" : ""}">${t}</li>`)
   .join("")}</ul>
 <small>${S.dev ? "DEV" : "Record · " + clock(progress.heroBest[k] || 0)}</small></div>`;
  } else {
    const native = legends[k],
      evo = native?.[2] ?? forms[k][0];
    const phase = (
      up: boolean,
      title: string,
      desc: string,
    ) => `<div class="phase ${!!native !== up ? "mainPhase" : ""}">${icon(k, up)}<div>
 <small>${up ? (native ? "Evoluzione automatica · Liv. 10" : "Carta Ascension · Dopo il liv. 10") : native ? "Legendary · Liv. 1–9" : "Abilità base · Liv. 1–10"}</small>
 ${!!native !== up ? `<h2>${title}</h2>` : `<h3>${title}</h3>`}<p>${desc}</p></div></div>`;
    content =
      phase(false, upgrades[k][0], entries[k][0]) +
      phase(true, evo, entries[k][3]);
  }
  return `<article id="tile-${k}" class="dossier" style="--accent:${isHero(k) ? heroes[k].accent : upgrades[k][1]}">
 <section>${content}</section>
 <footer><span role="status" class="badge ${mine ? "owned" : ""}">${mine ? (price ? "Acquistato" : "Incluso") : missing > 0 ? "Mancano " + coins(missing) : "Disponibile"}</span>
 <button data-${isHero(k) ? "hero" : "demo"}="${k}" ${blocked}>Preview</button>${action}</footer></article>`;
}
function paintModels() {
  $("soon")
    .querySelectorAll<HTMLCanvasElement>("canvas[data-model]")
    .forEach((canvas) => {
      if (canvas.dataset.drawn) return;
      canvas.dataset.drawn = "true";
      const id = canvas.dataset.model as HeroId,
        g = canvas.getContext("2d")!;
      g.translate(254, 154);
      const scale =
        heroes[id].portrait * (canvas.closest("button") ? 2.36 : 2.05);
      g.scale(scale, scale);
      model(g, id, 0.35);
    });
}
export function inspect(k: string) {
  const row = $("shelf").querySelector<HTMLElement>(`[data-inspect="${k}"]`)!;
  $("shelf")
    .querySelector("[aria-pressed=true]")
    ?.setAttribute("aria-pressed", "false");
  row.setAttribute("aria-pressed", "true");
  $("inspection").innerHTML = dossier(k);
  paintModels();
  row.scrollIntoView({ block: "nearest", inline: "nearest" });
}
export function renderShop(request?: string) {
  const hero = S.category === 2;
  const keys: string[] = hero
    ? [...roster]
    : S.category
      ? [...Object.keys(forms)].sort(
          (a, b) => (prices[a] ?? Infinity) - (prices[b] ?? Infinity),
        )
      : Object.keys(prices)
          .filter((k) => legends[k])
          .sort((a, b) => prices[a] - prices[b]);
  const key = request ?? (hero ? selectedHero() : keys[0]);
  $("sectionTitle").textContent = hero ? "Heroes" : "Legendary Shop";
  $("shopBalance").hidden = false;
  $("shopBalance").innerHTML =
    account().coins.toLocaleString("it-IT") +
    ` <small>${S.dev ? "DEV · TEST" : "Cosmic Coins"}</small>`;
  const note = S.sessionOnly
    ? "Salvataggio solo in questa sessione"
    : S.dev
      ? "DEV · Acquisti temporanei"
      : hero
        ? "Seleziona un eroe per la prossima partita."
        : S.category
          ? "Sblocca le carte Ascension per il livello 10."
          : progress.kills < starterBonus.limit
            ? `+${starterBonus.coins} CC base ogni ${starterBonus.interval} eliminazioni · ${progress.kills}/${starterBonus.limit}`
            : "Gli acquisti aggiungono carte alle ricompense.";
  $("soon").innerHTML =
    `<div id="tabs">${["Abilità", "Evoluzioni", "Heroes"].map((t, i) => `<button data-tab="${i}" aria-pressed="${i === S.category}" class="${i === S.category ? "selected" : ""}">${t}</button>`).join("")}<span>${note}</span></div>
 <div class="forge"><div id="shelf">${keys
   .map((k) => {
     const { name, mine, price, active } = product(k);
     return `<button data-inspect="${k}" aria-pressed="false">${isHero(k) ? figure(k) : icon(k, !!forms[k])}<b>${name}</b><span>${active ? "In uso" : mine ? "✓" : coins(price)}</span></button>`;
   })
   .join("")}</div><div id="inspection"></div></div>`;
  inspect(key);
}
