import { clock } from "../game/math";
import { progress, account } from "../save/profile";
import { worlds } from "../worlds/registry";
import { prices } from "../game/config";
import { heroPrices } from "../config/balance.json";
import { isHero } from "../heroes/registry";
import { $ } from "./dom";

const symbols = {
  heroes: "M3 9 6 4h12l3 5-2 9-7 3-7-3Z M4 10l8 3 8-3 M12 13v8",
  worlds:
    "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M3 12h18 M12 3q-8 9 0 18 8-9 0-18",
  relics: "M2 9l5-5h10l5 5-10 12Z M2 9h20 M12 21 8 9l4-5 4 5-4 12",
  catalog: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  shop: "M3 10l2-6h14l2 6q-3 5-6 0-3 5-6 0-3 5-6 0 M5 12v8h14v-8 M10 20v-5h4v5",
  challenges:
    "M6 4h12v5a6 6 0 0 1-12 0Z M6 6H2q0 7 6 7 M18 6h4q0 7-6 7 M12 15v5 M7 20h10",
  modifiers:
    "M3 7h3m5 0h10M3 17h10m5 0h3 M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  records: "M3 3v18h18 M8 16v-4 M13 16V5 M18 16V9",
};
function panel(title: string) {
  const dialog = document.createElement("dialog");
  dialog.className = "sheet";
  dialog.setAttribute("aria-label", title);
  dialog.innerHTML =
    "<header><h2>" +
    title +
    '</h2><button aria-label="Chiudi">✕</button></header><section></section>';
  dialog.querySelector("button")!.onclick = () => dialog.close();
  document.body.append(dialog);
  dialog.onclose = () => dialog.remove();
  return dialog;
}
export function initMenu() {
  for (const [id, path] of Object.entries(symbols)) {
    $(id).insertAdjacentHTML(
      "afterbegin",
      `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`,
    );
  }
  $("records").onclick = () => {
    const dialog = panel("Statistiche");
    dialog.querySelector("section")!.innerHTML =
      `<p>${progress.kills} eliminazioni · ${progress.bosses} boss · ${progress.wins} vittorie</p>
  <table><thead><tr><th>Mondo</th><th>Best</th><th>Boss</th><th>Vittorie</th></tr></thead>
  <tbody>${worlds
    .map((w) => {
      const row = progress.worlds[w.id];
      return `<tr><th>${w.name}</th><td>${clock(row.best)}</td><td>${row.bosses}</td><td>${row.clears}</td></tr>`;
    })
    .join("")}</tbody></table>`;
    dialog.showModal();
  };
}
export function confirmPurchase(key: string, accept: () => void) {
  const wallet = account();
  const dialog = panel("Conferma acquisto");
  const name = $("tile-" + key).querySelector("h2")!.textContent;
  const price = isHero(key) ? heroPrices[key] : prices[key];
  dialog.querySelector("section")!.innerHTML =
    `<p></p><form method="dialog"><button autofocus>Annulla</button><button value="buy">Acquista</button></form>`;
  dialog.querySelector("p")!.textContent =
    name +
    " · " +
    price.toLocaleString("it-IT") +
    " Cosmic Coins · Saldo dopo l’acquisto " +
    (wallet.coins - price).toLocaleString("it-IT") +
    " CC";
  dialog.addEventListener("close", () => {
    if (
      dialog.returnValue === "buy" &&
      wallet === account() &&
      price === (isHero(key) ? heroPrices[key] : prices[key])
    )
      accept();
  });
  dialog.showModal();
}
