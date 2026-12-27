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
import { glyph } from "./art";
const skin = (id: Id) =>
  `class="sigil tier${byId[id].tier} ${byId[id].type === 1 ? "corrupt" : ""}" style="--ink:${colors[byId[id].tier]}"`;
const slots = ["Relic I", "Relic II", "Artifact"];
const opts = (a: string[]) =>
  a.map((x, j) => `<option value="${j - 1}">${x}</option>`).join("");
export function initVault() {
  const d = document.createElement("dialog");
  d.id = "vault";
  d.setAttribute("aria-label", "Relics & Artifacts");
  d.innerHTML = `<header><h2>Relics &amp; Artifacts</h2><b></b><button aria-label="Close">✕</button></header>
 <section>
 <aside><label for="gearHero">Loadout</label><select id="gearHero" aria-label="Hero loadout"></select><div class="slots"></div><footer></footer></aside>
 <div class="rack"><nav><select aria-label="Category">${opts(["All types", ...categories])}</select><select aria-label="Rarity">${opts(["All rarities", ...tiers])}</select><select aria-label="Sort"><option>Owned first</option><option>Rarity</option><option>Name</option></select></nav><div class="inventory"></div></div>
 <article aria-label="Inspect item" tabindex="0"><div class="inspection" aria-live="polite"></div><footer></footer></article>
 </section>`;
  document.body.append(d);
  const [hero, type, rarity, sort] = d.querySelectorAll("select");
  const grid = d.querySelector<HTMLElement>(".inventory")!,
    slot = d.querySelector(".slots")!,
    detail = d.querySelector<HTMLElement>(".inspection")!;
  const h = () => hero.value as HeroId;
  const loadout = () => vault().sets[h()];
  const found = (id: Id) => vault().found.includes(id);
  let current: Id = "seed",
    compare = 0;
  function renderList(reset = false) {
    const list = items.filter(
      (i) =>
        (+type.value < 0 || i.type === +type.value) &&
        (+rarity.value < 0 || i.tier === +rarity.value),
    );
    list.sort((a, b) =>
      sort.selectedIndex === 1
        ? b.tier - a.tier
        : sort.selectedIndex === 2 && found(a.id) && found(b.id)
          ? a.name.localeCompare(b.name)
          : Number(found(b.id)) - Number(found(a.id)),
    );
    grid.innerHTML =
      list
        .map((i) => {
          const known = found(i.id);
          const title = [
            known ? i.name : "Undiscovered",
            tiers[i.tier],
            categories[i.type],
          ].join(" · ");
          return `<button ${skin(i.id)} data-id="${i.id}" title="${title}" aria-label="${title}" data-known="${known}">${glyph(i.id, known)}<span>${known ? i.name : categories[i.type]}</span>${i.type === 1 ? '<i aria-hidden="true">!</i>' : ""}<b hidden>✓</b></button>`;
        })
        .join("") || "<p>No matching equipment</p>";
    if (reset) grid.scrollTop = 0;
    if (list.length) inspect(reset ? list[0].id : current);
    else {
      renderSlots();
      detail.innerHTML = "<p>Change the filters to see more items.</p>";
    }
  }
  function renderSlots() {
    const set = loadout();
    slot.innerHTML = set
      .map(
        (id, j) =>
          `<button title="${slots[j]} · ${id ? byId[id].name : "Empty"}" data-slot="${j}" aria-pressed="${compare === j}" style="--ink:${id ? colors[byId[id].tier] : "var(--gunmetal)"}">${id ? glyph(id) : "<em>+</em>"}<span><small>${slots[j]}</small>${id ? byId[id].name : "Empty"}</span></button>`,
      )
      .join("");
    for (const b of grid.querySelectorAll<HTMLButtonElement>("button")) {
      const id = b.dataset.id as Id;
      const pressed = String(id === current);
      if (b.getAttribute("aria-pressed") !== pressed)
        b.setAttribute("aria-pressed", pressed);
      const check = b.querySelector("b")!;
      if (check.hidden === set.includes(id)) check.hidden = !set.includes(id);
    }
  }
  function inspect(id: Id) {
    current = id;
    const set = loadout(),
      worn = set.indexOf(id),
      i = byId[id],
      known = found(id);
    if (worn >= 0) compare = worn;
    else if (!fits(id, compare)) compare = i.type === 2 ? 2 : 0;
    const other = set[compare];
    renderSlots();
    const cut = i.type === 1 ? i.effect.lastIndexOf(". ") : -1;
    const benefit = cut < 0 ? i.effect : i.effect.slice(0, cut + 1);
    const drawback = cut < 0 ? "" : i.effect.slice(cut + 2);
    const actions = slots
      .map((label, j) =>
        fits(id, j)
          ? `<button data-put="${j}">${set[j] ? "Replace" : "Equip"} · ${label}</button>`
          : "",
      )
      .join("");
    detail.innerHTML = `<div class="exhibit"><div ${skin(id)}>${glyph(id, known)}</div>
 <div><small style="color:${colors[i.tier]}">${tiers[i.tier]} · ${categories[i.type]}</small><h2>${known ? i.name : "Undiscovered"}</h2><small>${worn >= 0 ? "Equipped · " + slots[worn] : known ? "Owned" : "Locked"}</small></div></div>
 ${known ? "<p>" + benefit + "</p>" : ""}
 ${known && drawback ? '<p class="risk"><b>Drawback</b> ' + drawback + "</p>" : ""}
 <div class="commands">${known ? (worn >= 0 ? '<button data-put="-1">Unequip</button>' : actions) : ""}</div>
 ${known && other && other !== current ? `<div class="comparison">${glyph(other)}<small>Compare · ${slots[compare]}</small><h3>${byId[other].name}</h3><p>${byId[other].effect}</p></div>` : ""}
 <div class="source"><small>Acquisition</small><p>${hint(id)}</p></div>`;
    detail.parentElement!.scrollTop = 0;
  }
  function open() {
    const v = vault();
    hero.innerHTML = roster
      .filter((id) => account().heroes.includes(id))
      .map((id) => `<option value="${id}">${heroes[id].name}</option>`)
      .join("");
    hero.value = selectedHero();
    type.value = rarity.value = "-1";
    sort.selectedIndex = 0;
    current = v.found.at(-1) ?? "seed";
    d.querySelector("header b")!.textContent =
      (S.dev ? "DEV · " : "") + v.found.length + " / " + items.length;
    for (const footer of d.querySelectorAll("footer"))
      footer.innerHTML = `<p>${S.dev ? "Temporary DEV set" : "Auto-saved for next run"}</p>${v.drops} finds · ${v.duplicates} converted<br>${v.activations} activations<br>${v.damage} direct damage`;
    renderList();
    d.showModal();
    grid.scrollTop = 0;
    grid
      .querySelector("[aria-pressed=true]")
      ?.scrollIntoView({ block: "nearest" });
  }
  $("relics").onclick = open;
  d.querySelector("header button")!.addEventListener("click", () => d.close());
  hero.onchange = () => inspect(current);
  type.onchange = rarity.onchange = sort.onchange = () => renderList(true);
  d.onclick = (e) => {
    const b = (e.target as HTMLElement).closest("button");
    if (!b) return;
    const { id, slot, put } = b.dataset;
    if (id) inspect(id as Id);
    if (slot != null) {
      const inspectWorn = compare === +slot;
      compare = +slot;
      const item = loadout()[compare];
      if (
        item &&
        (inspectWorn ||
          !fits(current, compare) ||
          !found(current) ||
          loadout().includes(current))
      )
        current = item;
      if (!item && compare !== 2 && loadout().includes(current)) {
        const candidate = items.find(
          (i) =>
            fits(i.id, compare) && found(i.id) && !loadout().includes(i.id),
        );
        if (candidate) {
          current = candidate.id;
          type.value = rarity.value = "-1";
          renderList();
          grid
            .querySelector("[aria-pressed=true]")
            ?.scrollIntoView({ block: "nearest" });
        } else {
          renderSlots();
          detail.innerHTML = "<p>Select an unequipped relic to inspect it.</p>";
        }
      } else if (!item && !fits(current, compare)) {
        type.value = compare === 2 ? "2" : "0";
        rarity.value = "-1";
        renderList(true);
      } else inspect(current);
    }
    if (put != null) {
      const j = +put < 0 ? loadout().indexOf(current) : +put;
      if (equip(vault(), h(), j, +put < 0 ? null : current)) {
        compare = j;
        if (!S.dev) persist();
        inspect(current);
      }
    }
    if (!b.isConnected)
      d.querySelector<HTMLButtonElement>(`[data-slot="${compare}"]`)?.focus({
        preventScroll: true,
      });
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
  const quiet =
    S.low ||
    document.body.classList.contains("dim") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.animate(
    [
      { opacity: 0, transform: quiet ? "none" : "translateY(12px)" },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.84 },
      { opacity: 0 },
    ],
    2600,
  );
}
