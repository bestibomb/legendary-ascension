import { S } from "../game/state";
import { heroes, roster } from "../heroes/registry";
import { account, persist, selectedHero, progress } from "../save/profile";
import { items, colors, tiers, categories, byId, type Id } from "./catalog";
import { equip, fits, normalize } from "./loadouts";
import { grant, hint, reveals, vault } from "./rewards";
import { status, trigger } from "./runtime";
import { risk, healing, moveFactor, attackFactor } from "./modifiers";
import { hurt } from "../systems/health";
import { pickup } from "../audio/synth";
import { $ } from "../ui/dom";
const glyph = (id: Id, known = true) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${known ? byId[id].path : "M12 2l9 10-9 10-9-10ZM10 10q2-4 4 0l-2 3m0 3h.1"}"/></svg>`;
const skin = (id: Id) =>
  `class="sigil ${byId[id].type === 1 ? "corrupt" : ""} ${byId[id].tier === 3 ? "silver" : ""}" style="--ink:${colors[byId[id].tier]}"`;
const slots = ["Relic I", "Relic II", "Artifact"];
const opts = (a: string[]) =>
  a.map((x, j) => `<option value="${j - 1}">${x}</option>`).join("");
export function initVault() {
  const d = document.createElement("dialog");
  d.id = "vault";
  d.setAttribute("aria-label", "Relics & Artifacts");
  d.innerHTML = `<header><div><small>V5.0.1 / COLLECTION</small><h2>Relics & Artifacts</h2></div><b></b><button aria-label="Close">✕</button></header>
<section><div class="rack"><nav><select aria-label="Hero loadout"></select><select aria-label="Category">${opts(["All types", ...categories])}</select><select aria-label="Rarity">${opts(["All rarities", ...tiers])}</select></nav><div class="slots"></div><div class="inventory"></div></div><article></article></section>`;
  document.body.append(d);
  const [hero, type, rarity] = d.querySelectorAll("select"),
    grid = d.querySelector<HTMLElement>(".inventory")!,
    slot = d.querySelector(".slots")!,
    detail = d.querySelector("article")!;
  let current: Id = "seed",
    compare = 0;
  function render() {
    const v = vault(),
      h = hero.value as HeroId,
      set = v.sets[h],
      found = (id: Id) => v.found.includes(id);
    const list = items
      .filter(
        (i) =>
          (+type.value < 0 || i.type === +type.value) &&
          (+rarity.value < 0 || i.tier === +rarity.value),
      )
      .sort((a, b) => Number(found(b.id)) - Number(found(a.id)));
    d.querySelector("header b")!.textContent =
      (S.dev ? "DEV · " : "") + v.found.length + " / 30";
    slot.innerHTML = set
      .map(
        (id, j) =>
          `<button data-slot="${j}" aria-pressed="${compare === j}">${id ? glyph(id) : "＋"}<span>${slots[j]}<br>${id ? byId[id].name : "Empty"}</span></button>`,
      )
      .join("");
    grid.innerHTML =
      list
        .map(
          (i) =>
            `<button ${skin(i.id)} data-id="${i.id}" aria-pressed="${i.id === current}" aria-label="${found(i.id) ? i.name : hint(i.id)}">${glyph(i.id, found(i.id))}<span>${found(i.id) ? i.name : categories[i.type]}</span>${set.includes(i.id) ? "<b>✓</b>" : ""}</button>`,
        )
        .join("") || "<p>No matches</p>";
    if (!list.length) {
      detail.textContent = "No matching equipment";
      return;
    }
    const i = byId[current],
      known = found(current),
      worn = set.indexOf(current),
      other = set[compare];
    detail.scrollTop = 0;
    detail.innerHTML = `<div ${skin(current)}>${glyph(current, known)}</div><small style="color:${colors[i.tier]}">${tiers[i.tier]} / ${categories[i.type]}</small><h2>${known ? i.name : "Undiscovered"}</h2>
${known ? "<p>" + i.effect + "</p>" : ""}<p class="hint">${hint(current)}</p>
${other && current !== other ? "<small>Compare · " + slots[compare] + "</small><p><strong>" + byId[other].name + "</strong> · " + byId[other].effect + "</p>" : ""}
${known ? (worn >= 0 ? '<button data-put="-1">Unequip</button>' : slots.map((s, j) => (fits(current, j) ? `<button data-put="${j}">${set[j] ? "Replace" : "Equip"} · ${s}</button>` : "")).join("")) : ""}
<footer>${heroes[h].name} · ${S.dev ? "Temporary DEV set" : "Auto-saved for next run"}<br>${v.drops} finds · ${v.duplicates} converted · ${v.activations} activations · ${v.damage} direct damage</footer>`;
  }
  function inspect(id: Id) {
    current = id;
    if (!fits(id, compare)) compare = byId[id].type === 2 ? 2 : 0;
    render();
  }
  function open() {
    hero.innerHTML = roster
      .filter((id) => account().heroes.includes(id))
      .map((id) => `<option value="${id}">${heroes[id].name}</option>`)
      .join("");
    hero.value = selectedHero();
    type.value = rarity.value = "-1";
    inspect(vault().found.at(-1) ?? "seed");
    d.showModal();
    grid.scrollTop = 0;
    grid
      .querySelector("[aria-pressed=true]")
      ?.scrollIntoView({ block: "nearest" });
  }
  $("relics").onclick = open;
  d.querySelector("header button")!.addEventListener("click", () => d.close());
  hero.onchange = render;
  type.onchange = rarity.onchange = () => {
    render();
    const first = grid.querySelector("button");
    if (first) inspect(first.dataset.id as Id);
    grid.scrollTop = 0;
  };
  d.onclick = (e) => {
    const b = (e.target as HTMLElement).closest("button");
    if (!b) return;
    const { id, slot, put } = b.dataset,
      h = hero.value as HeroId,
      v = vault(),
      set = v.sets[h];
    if (id) inspect(id as Id);
    if (slot != null) {
      compare = +slot;
      const item = set[compare];
      if (
        item &&
        (!fits(current, compare) ||
          !v.found.includes(current) ||
          set.includes(current))
      )
        current = item;
      render();
    }
    if (put != null) {
      const j = +put < 0 ? set.indexOf(current) : +put;
      if (equip(v, h, j, +put < 0 ? null : current)) {
        compare = j;
        if (!S.dev) persist();
        render();
      }
    }
    if (!b.isConnected) {
      const target = id
        ? grid.querySelector<HTMLButtonElement>("[aria-pressed=true]")
        : d.querySelector<HTMLButtonElement>(".slots [aria-pressed=true]");
      target?.focus({ preventScroll: true });
    }
  };
  return open;
}
export function equipmentLab(
  run: (fn: () => void, fresh?: boolean) => void,
  open: () => void,
) {
  const lab = document.createElement("details");
  lab.innerHTML = `<summary>Relics & Artifacts · DEV</summary><div><button>Unlock 30</button><button>Loadouts</button><button>Reset gear</button></div><div><select aria-label="Simulated discovery">${items.map((i) => "<option>" + i.name + "</option>").join("")}</select><button>Discover</button><button>Trigger equipped</button><button>Test hit 20</button></div><output></output>`;
  $("devReset").before(lab);
  const [unlock, manage, reset, discover, force, test] =
    lab.querySelectorAll("button");
  const refresh = () => {
    if (!S.dev) return;
    const g = S.p?.gear;
    lab.querySelector("output")!.textContent =
      vault().found.length +
      "/30 · Next run: " +
      vault()
        .sets[selectedHero()].map((i) => (i ? byId[i].name : "—"))
        .join(" / ") +
      (g && S.mode !== "home"
        ? " · Active: " +
          g.ids.map((id) => byId[id].name + " " + status(id)).join(" / ") +
          " · Incoming ×" +
          risk().toFixed(2) +
          " · Heal ×" +
          healing() +
          " · Move ×" +
          moveFactor() +
          " · Rate ×" +
          attackFactor() +
          " · HP " +
          S.p.max
        : "");
  };
  $("devReset").addEventListener("click", () => {
    reveals.length = 0;
    $("gearReveal").innerHTML = "";
  });
  $("devOpen").addEventListener("click", refresh);
  unlock.onclick = () => {
    vault().found = items.map((i) => i.id);
    refresh();
  };
  manage.onclick = () => {
    open();
    document
      .querySelector("#vault")!
      .addEventListener("close", refresh, { once: true });
  };
  reset.onclick = () => {
    S.dev!.vault = normalize(progress.vault);
    reveals.length = 0;
    refresh();
  };
  discover.onclick = () => {
    grant(items[lab.querySelector("select")!.selectedIndex].id);
    refresh();
    lab.querySelector("output")!.textContent +=
      " · Simulated " + items[lab.querySelector("select")!.selectedIndex].name;
  };
  force.onclick = () =>
    run(() => {
      for (const id of S.p.gear.ids)
        trigger(id, S.enemies.find((e) => e.hp > 0) ?? S.p, 60);
    });
  test.onclick = () =>
    run(() => {
      const god = S.dev!.god;
      S.dev!.god = false;
      S.p.inv = 0;
      hurt(20);
      S.dev!.god = god;
    });
}
let last = "",
  until = 0,
  lastTick = -1,
  lastGear: Player["gear"] | undefined;
export function gearHUD() {
  const g = S.p.gear;
  if (!g || (lastTick === S.tick && lastGear === g)) return;
  lastTick = S.tick;
  lastGear = g;
  const label = g.ids.map((id) => id + status(id)).join();
  if (label !== last) {
    last = label;
    $("gearStrip").innerHTML = g.ids
      .map(
        (id) =>
          `<span title="${byId[id].name}" style="color:${colors[byId[id].tier]}">${glyph(id)}${status(id)}</span>`,
      )
      .join("");
  }
}
export function reveal(now: number) {
  if (now < until || !reveals.length) return;
  const { id, coins } = reveals.shift()!,
    el = $("gearReveal");
  el.innerHTML = `<div ${skin(id)}>${glyph(id)}<div><small>${coins ? "DUPLICATE +" + coins + " CC" : "DISCOVERED · " + tiers[byId[id].tier]}</small><br>${byId[id].name}</div></div>`;
  pickup();
  until = now + 2700;
  el.animate(
    [
      { opacity: 0, transform: "translateY(12px)" },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.84 },
      { opacity: 0 },
    ],
    2600,
  );
}
