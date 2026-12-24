import { S } from "../game/state";
import { $ } from "../ui/dom";
import { progress, restoreSelection } from "../save/profile";
import { worlds, active, loadout, selectWorld, heroes } from "./registry";
import { recordBoss } from "./progression";
import { native } from "./units";
import { climate, trigger, hazard } from "./environment";
import { arrival, defeatedBoss } from "../bosses/campaign";
import { fx } from "../render/quality";

export function worldLab(run: (fn: () => void, fresh?: boolean) => void) {
  const lab = document.createElement("details");
  lab.innerHTML = `<summary>Worlds · Seed & encounters</summary>
 <div><select aria-label="World">${worlds.map((w) => "<option>" + w.name + "</option>").join("")}</select>
 <input aria-label="Seed" type="number" placeholder="Seed" style="width:7em">
 <button id="generate">Regenerate</button><button id="allMaps">Unlock all worlds</button></div>
 <div><select aria-label="Enemy"></select><button id="native">Spawn</button><button id="finalBoss"></button></div>
 <div><button id="event"></button><button id="haz0"></button><button id="haz1"></button></div>
 <div>${["Disable hazards", "Hitboxes", "Spawn bands & walls", "Stress"].map((x) => '<label><input type="checkbox">' + x + "</label>").join("")}</div>
 <div><button id="testWin">Test completion</button><button id="testGates">Test unlocks</button></div><output></output>`;
  $("devReset").before(lab);
  const [map, unit] = lab.querySelectorAll("select"),
    [seed, off, boxes, regions, stress] = lab.querySelectorAll("input"),
    out = lab.querySelector("output")!;
  const selected = () => worlds[map.selectedIndex];
  function refresh() {
    const w = selected();
    unit.innerHTML = w.units
      .map((u) => "<option>" + u.name + "</option>")
      .join("");
    $("finalBoss").textContent = w.boss;
    $("event").textContent = w.event;
    for (const id of ["native", "event", "haz0", "haz1"])
      $(id).hidden = !w.event;
    w.hazards.forEach((h, i) => ($("haz" + i).textContent = h.name));
  }
  map.onchange = refresh;
  $("devOpen").addEventListener("click", () => {
    map.selectedIndex = worlds.indexOf(active);
    refresh();
    seed.value = String(loadout.seed || climate.seed);
    boxes.checked = fx.boxes;
    $("devBoss").options[7].text = active.boss;
  });
  $("devReset").addEventListener("click", () => {
    Object.assign(loadout, {
      unlocked: false,
      seed: 0,
      disabled: false,
      stress: false,
      regions: false,
    });
    off.checked = regions.checked = stress.checked = false;
    restoreSelection();
    $("route").textContent = heroes[loadout.hero] + " · " + active.name;
  });
  const test = (fn: () => void, fresh = false) => {
    const change = selected() !== active;
    selectWorld(selected());
    loadout.seed = Number(seed.value) | 0;
    run(fn, fresh || change);
  };
  $("generate").onclick = () => test(() => {}, true);
  $("devAll").addEventListener("click", () => (loadout.unlocked = true));
  $("allMaps").onclick = () => {
    loadout.unlocked = true;
    out.textContent = "DEV · All worlds available in WORLDS";
  };
  $("native").onclick = () => test(() => native(unit.selectedIndex));
  $("finalBoss").onclick = () => test(() => arrival(7));
  $("testWin").onclick = () =>
    test(() => {
      arrival(7);
      const b = S.bosses.find((e) => e.id === 7);
      if (b) {
        b.hp = 0;
        defeatedBoss(b);
      }
    });
  $("event").onclick = () => test(trigger, !!S.boss);
  for (const i of [0, 1]) $("haz" + i).onclick = () => test(() => hazard(i));
  off.onchange = () => {
    loadout.disabled = off.checked;
    if (off.checked) {
      S.fields = S.fields?.filter((f) => !f.environment) ?? [];
      climate.poison = climate.slow = 0;
    }
  };
  regions.onchange = () => (loadout.regions = regions.checked);
  stress.onchange = () => (loadout.stress = stress.checked);
  boxes.onchange = () => (fx.boxes = boxes.checked);
  let stats = structuredClone(progress.worlds);
  $("testGates").onclick = () => {
    const w = selected();
    recordBoss(stats, w, w.id === "arena" && !stats.arena.juggernaut ? 0 : 7);
    out.textContent =
      "Simulation · " +
      worlds
        .filter((x) => stats[x.id].open)
        .map((x) => x.name)
        .join(" / ");
  };
  $("devReset").addEventListener("click", () => {
    stats = structuredClone(progress.worlds);
    out.textContent = "";
  });
}
