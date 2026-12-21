import {
  fireRate,
  power,
  dragonScale,
  tier,
  slow,
} from "./../abilities/balance";
import {
  rankBase,
  palette,
  upgrades,
  legends,
  forms,
} from "./../abilities/catalog";
import { $, icon } from "./dom";
import { renderShop } from "./../shop/store";
export const entries: Record<string, Entry> = {
  rate: [
    "Cadenza dei proiettili automatici.",
    "Colpi/s",
    (n) => [fireRate(n)],
    "Raffiche triple rapide con perforazione fino a quattro bersagli.",
  ],
  speed: [
    "Velocità di movimento del personaggio.",
    "Pixel/s",
    (n) => [217 + 15 * n],
    "Scatti periodici lasciano una scia che danneggia i nemici.",
  ],
  power: [
    "Bonus ai proiettili automatici. La probabilità include il 9% di base.",
    "Danno extra|Critico",
    (n) => ["+" + 7 * n, 9 + 2 * n + "%"],
    "Esplosioni di 90 px e danni critici tripli.",
  ],
  magnet: [
    "Attira gemme lontane e aumenta gli XP raccolti.",
    "Raggio (px)|XP extra",
    (n) => [118 + 28 * n, "+" + 10 * n + "%"],
    "Ogni 12 s richiama tutte le gemme. Gli XP totali salgono al 250%.",
  ],
  blade: [
    "Lame rotanti che colpiscono al contatto.",
    "Lame|Danno|Orbita (px)|Rad/s",
    (n) => [n, 20 + 4 * n, 60 + 6 * n, 4.4 + 0.22 * n],
    "Aggiunge sette lame su un secondo anello controrotante.",
  ],
  regen: [
    "Recupero al secondo in percentuale degli HP massimi.",
    "HP/s",
    (n) => [((n + 1) * 0.15).toFixed(2) + "%"],
    "Rigenerazione doppia, impulsi curativi e un salvataggio dalla morte per partita.",
  ],
  vitality: [
    "Ogni livello ripristina anche 10 HP.",
    "HP massimi",
    (n) => [100 + 10 * n],
    "Altri 60 HP, resistenza del 18% e scudo temporaneo periodico.",
  ],
  bolt: [
    "Scariche elettriche che saltano da un bersaglio al successivo.",
    "Bersagli|Danno|Salto (px)|Pausa (s)",
    (n) => [n + 2, 20 + 8 * n, 155 + n * 16, 1.75 - n * 0.088],
    "Fulmini ramificati con esplosioni secondarie.",
  ],
  nova: [
    "Onda di energia a espansione radiale.",
    "Danno|Raggio (px)|Pausa (s)",
    (n) => [24 + n * 14, 126 + 19 * n, 3.12 - 0.13 * n],
    "Tre onde successive e una detonazione centrale.",
  ],
  hole: [
    "Una singolarità attira e danneggia i nemici prima di esplodere.",
    "Potenza|Raggio (px)|Durata (s)|Pausa (s)",
    (n) => [power(n), 126 + 16 * n, 1.6 + 0.12 * n, 6 - 0.18 * n],
    "L’onda finale raggiunge il 170% del raggio e infligge danni devastanti.",
  ],
  dragon: [
    "Draghi spettrali in orbita sputano fiamme e incendiano i nemici.",
    "Potenza|Portata (px)|Orbita (px)|Pausa (s)",
    (n) => [
      power(n),
      170 * dragonScale(n),
      54 * dragonScale(n),
      1.55 - 0.08 * n,
    ],
    "Due draghi controrotanti e tempeste di fuoco circolari.",
  ],
  thunder: [
    "Scariche concatenate stordiscono gruppi di nemici.",
    "Potenza|Fulmini|Salto (px)|Pausa (s)",
    (n) => [
      power(n),
      tier(n) + 1,
      150 + 12 * n,
      n === 10 ? 0.52 : 4 - 0.17 * n,
    ],
    "Tempesta persistente con scariche ogni 0,52 s.",
  ],
  meteor: [
    "Impatti esplosivi lasciano zone incendiate.",
    "Potenza|Meteore|Raggio (px)|Pausa (s)",
    (n) => [
      power(n),
      tier(n) + 2 + (n === 10 ? 5 : 0),
      55 + n * 6,
      6 - 0.25 * n,
    ],
    "Pioggia di meteore con impatto finale di 260 px.",
  ],
  chrono: [
    "Rallenta nemici e proiettili ostili. I boss resistono parzialmente.",
    "Riduzione|Raggio (px)|Durata (s)|Pausa (s)",
    (n) => [
      +(slow(n) * 100).toFixed(1) + "%",
      150 + n * 24,
      1.4 + n * 0.23,
      9 - 0.28 * n,
    ],
    "Blocca temporaneamente i nemici comuni e i colpi ostili.",
  ],
  ghost: [
    "Alleati spettrali sparano in autonomia.",
    "Potenza|Cloni|Durata (s)|Intervallo (s)",
    (n) => [power(n), n === 10 ? 6 : tier(n) + 1, 3 + 0.3 * n, 0.7 - 0.041 * n],
    "Una squadra permanente di sei combattenti.",
  ],
  laser: [
    "Raggi rotanti danneggiano tutti i nemici attraversati.",
    "Potenza|Raggi|Portata (px)|Durata (s)",
    (n) => [
      power(n),
      n === 10 ? 6 : tier(n) + 1,
      200 + 22 * n,
      1.75 + 0.21 * n,
    ],
    "Sei raggi e una scarica direzionale finale.",
  ],
  frost: [
    "Un’aura rallenta i nemici e libera cristalli esplosivi.",
    "Danno|Raggio (px)|Congelamento|Pausa (s)",
    (n) => [
      power(n),
      108 + 18 * n,
      14 + n * 6 + "%",
      n === 10 ? 0.55 : 3 - 0.14 * n,
    ],
    "Una bufera mobile scatena cristalli ogni 0,55 s.",
  ],
  atom: [
    "I colpi caricano un’esplosione radiale al raggiungimento di 100.",
    "Danno|Raggio (px)|Carica/colpo|Onde",
    (n) => [
      3 * power(n),
      170 + n * 21,
      0.48 + 0.12 * n,
      n === 10 ? 3 : n >= 5 ? 2 : 1,
    ],
    "Tre esplosioni consecutive e campi radioattivi persistenti.",
  ],
  star: [
    "Armi orbitanti a ricerca automatica. Intervallo base prima di Fire Rate+.",
    "Potenza|Armi|Orbita (px)|Pausa (s)",
    (n) => [power(n), tier(n) + 2, 76 + 10 * n, 1.6 - 0.08 * n],
    "Una costellazione coordinata spara tre colpi per arma.",
  ],
};
export function readEntry(k: string) {
  let [desc, head, row, evo] = entries[k],
    r = rankBase(k);
  let fmt = (v: number | string) =>
    typeof v === "number"
      ? v.toLocaleString("it-IT", { maximumFractionDigits: 3 })
      : v;
  $("library")
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.value === k)));
  $("page").innerHTML =
    '<h2 style="color:' +
    palette[r] +
    '">' +
    icon(k) +
    '<span class="' +
    (r === 3 ? "rain" : "") +
    '">' +
    upgrades[k][0] +
    '</span></h2><p><b style="color:' +
    palette[r] +
    '">' +
    ["Comune", "Rara", "Epica", "Leggendaria"][r] +
    "</b> · " +
    desc +
    "</p><table><thead><tr><th>Liv.</th>" +
    head
      .split("|")
      .map((h) => "<th>" + h + "</th>")
      .join("") +
    "</tr></thead><tbody>" +
    Array.from(
      { length: 10 },
      (_, i) =>
        "<tr><td>" +
        (i + 1) +
        "</td>" +
        row(i + 1)
          .map((v) => "<td>" + fmt(v) + "</td>")
          .join("") +
        "</tr>",
    ).join("") +
    "</tbody></table><section><small>" +
    (r === 3
      ? "EVOLUZIONE AUTOMATICA · LIV. 10"
      : "CARTA ASCENSION · DOPO IL LIV. 10") +
    '</small><strong class="rain">' +
    (legends[k]?.[2] || forms[k][0]) +
    "</strong><p>" +
    evo +
    "</p></section>";
  $("page").scrollTop = 0;
}
export function openMenu(shop: boolean) {
  $("shopBalance").hidden = !shop;
  $("book").hidden = shop;
  $("soon").hidden = !shop;
  $("sectionTitle").innerHTML = shop
    ? "SHOP"
    : "ABILITÀ <small>19 / 19</small>";
  if (shop) renderShop();
  else {
    let html = "";
    for (let k in entries) {
      if (["rate", "magnet", "bolt", "hole"].includes(k))
        html +=
          '<h3 style="color:' +
          palette[rankBase(k)] +
          '">' +
          ["COMUNI", "RARE", "EPICHE", "LEGGENDARIE"][rankBase(k)] +
          "</h3>";
      html +=
        '<button value="' +
        k +
        '" style="--hue:' +
        palette[rankBase(k)] +
        '">' +
        icon(k) +
        upgrades[k][0] +
        "</button>";
    }
    $("library").innerHTML = html;
    readEntry("rate");
  }
  $("overlay").showModal();
  $("library").scrollTop = 0;
}
