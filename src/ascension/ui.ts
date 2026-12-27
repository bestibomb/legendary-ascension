import { account, balance, mastery, persist } from "../save/profile";
import { S } from "../game/state";
import { $ } from "../ui/dom";
import { active } from "../worlds/registry";
import { categories, challenges } from "./catalog";
import { update, claim, notify } from "./mastery";
import {
  modKeys,
  modifiers,
  effects,
  limit,
  normalizeMods,
  type Mod,
} from "./run";
import { clock } from "../game/math";

export function initMastery() {
  const dialog = $("mastery") as HTMLDialogElement;
  let category = -1,
    status = "All",
    mods = false;
  function open(select: boolean) {
    if (S.mode !== "home" && !S.dev) return;
    dialog.replaceChildren();
    mods = select;
    draw();
    dialog.showModal();
  }
  $("challenges").onclick = () => open(false);
  $("modifiers").onclick = () => open(true);
  function draw() {
    const m = mastery(),
      done = (c: (typeof challenges)[number]) => !!m.completed[c.id];
    const total = challenges.filter(done).length;
    const available = challenges
      .filter((c) => done(c) && !m.claimed.includes(c.id))
      .reduce((a, c) => a + c.reward, 0);
    const fx = effects(m.selected);
    const previous = (document.activeElement as HTMLElement)?.id;
    const scroll = dialog.querySelector("section")?.scrollTop || 0;
    dialog.innerHTML =
      `<header><div><small>${S.dev ? "DEV · TEST ONLY" : "V5.0  /  ASCENSION"}</small><h2 id="masterTitle">${mods ? "Modifiers" : "Challenges"}</h2></div><button id="closeMaster" aria-label="Close">✕</button></header>` +
      (mods
        ? `<div class="masterTools"><b>${m.selected.length} / ${limit} active</b><strong>+${fx.bonus}% CC</strong><span>${active.name} · ×${(active.mult * (1 + fx.bonus / 100)).toFixed(2)} est.</span><button id="clearMods">Clear all</button></div>
 <p>Higher difficulty · Fixed until the run ends, including Endless. ${S.mode !== "home" ? "Changes apply next test run." : ""}</p>
 <section>${modKeys
   .map((k) => {
     const [name, icon, desc, bonus] = modifiers[k],
       on = m.selected.includes(k);
     return `<button class="modTile" id="mod-${k}" aria-pressed="${on}" ${!on && m.selected.length >= limit ? "disabled" : ""}><i>${icon}</i><span><b>${on ? "✓ " : ""}${name}</b><small>${desc}</small></span><strong>+${bonus}%</strong></button>`;
   })
   .join("")}</section>`
        : `<div class="masterTools"><b>${total} / ${challenges.length} · ${Math.round((total * 100) / challenges.length)}%</b>
 <select aria-label="Category" id="masterCategory"><option value="-1">All categories</option>${categories
   .map((name, i) => {
     const group = challenges.filter((c) => c.category === i);
     return `<option value="${i}" ${category === i ? "selected" : ""}>${name} · ${group.filter(done).length}/${group.length}</option>`;
   })
   .join("")}</select>
 <select aria-label="Completion" id="masterStatus">${["All", "Completed", "Uncompleted"].map((n) => `<option ${status === n ? "selected" : ""}>${n}</option>`).join("")}</select>
 <button id="claimAll" ${available ? "" : "disabled"}>Claim all · ${available} CC</button></div>
 <section>${
   challenges
     .filter(
       (c) =>
         (category < 0 || category === c.category) &&
         (status === "All" || done(c) === (status === "Completed")),
     )
     .map((c) => {
       const n = Math.min(c.target, m.values[c.metric] || 0),
         claimed = m.claimed.includes(c.id);
       const fmt = ["survival", "endless", "clean"].includes(c.metric)
         ? clock
         : (v: number) => v.toLocaleString();
       return `<article><b>${c.name}</b><strong>+${c.reward.toLocaleString()} CC</strong>
 <small>${c.objective}</small><progress aria-label="${c.name}" max="${c.target}" value="${n}"></progress>
 <footer><span>${fmt(n)} / ${fmt(c.target)}</span>${S.dev && !done(c) ? `<button id="sim-${c.id}">Simulate</button>` : ""}
 ${done(c) && !claimed ? `<button aria-label="Claim ${c.name}" id="claim-${c.id}">Claim</button>` : claimed ? "Claimed" : n ? "In progress" : "Locked"}</footer></article>`;
     })
     .join("") || "<p>No challenges match this filter.</p>"
 }</section>`);
    $("closeMaster").onclick = () => dialog.close();
    if (mods) {
      $("clearMods").onclick = () => change([]);
      for (const k of modKeys)
        $("mod-" + k).onclick = () =>
          change(
            m.selected.includes(k)
              ? m.selected.filter((x) => x !== k)
              : [...m.selected, k],
          );
    } else {
      $("masterCategory").onchange = (e) => {
        category = +(e.target as HTMLSelectElement).value;
        draw();
      };
      $("masterStatus").onchange = (e) => {
        status = (e.target as HTMLSelectElement).value;
        draw();
      };
      $("claimAll").onclick = () => collect();
      for (const c of challenges) {
        const b = $("claim-" + c.id),
          sim = $("sim-" + c.id);
        if (b) b.onclick = () => collect(c.id);
        if (sim && S.dev)
          sim.onclick = () => {
            update(m, c.metric, c.target);
            draw();
          };
      }
    }
    dialog.querySelector("section")!.scrollTop = scroll;
    if (previous && dialog.open && dialog.contains($(previous)))
      $(previous).focus({ preventScroll: true });
  }
  function save() {
    if (!S.dev) persist();
    balance();
    draw();
  }
  function change(ids: Mod[]) {
    mastery().selected = normalizeMods(ids);
    save();
  }
  function collect(id?: string) {
    if (claim(mastery(), account(), id)) save();
  }
  $("devNotify").onclick = () => {
    if (S.dev) {
      $("devPanel").close();
      notify("First Blood");
    }
  };
}
