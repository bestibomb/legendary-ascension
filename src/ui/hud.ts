import { gearHUD } from "../equipment/ui";
import { active } from "../worlds/registry";
import { $ } from "./dom";
import { S } from "./../game/state";
import { clock } from "./../game/math";
import { need } from "./../abilities/balance";
import { phaseNames } from "./../game/config";
export function hud() {
  gearHUD();
  const set = (id: string, v: number | string) => {
    v = String(v);
    if ($(id).textContent !== v) $(id).textContent = v;
  };
  const count = $("kit").childElementCount;
  $("bag").hidden = !count;
  if (count && $("bag").dataset.count !== String(count)) {
    $("bag").dataset.count = String(count);
    $("bag").innerHTML =
      Array.from($("kit").querySelectorAll(".icon"))
        .slice(0, 2)
        .map((el) => el.outerHTML)
        .join("") +
      " " +
      count +
      " ▾";
  }
  set("earned", "+" + S.earned);
  set("timer", clock(S.time));
  set("kills", S.kills);
  set("level", "LV " + S.p.level);
  set("xpText", Math.floor(S.p.xp) + " / " + need() + " XP");
  set("hpText", Math.ceil(S.p.hp) + " / " + S.p.max);
  set(
    "rescue",
    (S.p.asc.regen ? (S.p.rescued ? "♡ Rescue spent" : "♥ Rescue ready") : "") +
      (S.p.shield ? "  ◈ Shield " + S.p.shield : ""),
  );
  $("hp").style.transform = "scaleX(" + S.p.hp / S.p.max + ")";
  $("xp").style.transform = "scaleX(" + Math.min(1, S.p.xp / need()) + ")";
  $("bossUI").hidden = !S.boss;
  S.bosses.forEach(
    (e, i) =>
      ((
        $("bossUI").children[i].lastElementChild!
          .firstElementChild as HTMLElement
      ).style.transform = "scaleX(" + e.hp / e.max + ")"),
  );
  if (S.time >= S.noticeEnd) set("notice", "");
}
export function announce(msg: string) {
  $("notice").innerHTML = msg;
  if (!S.low)
    $("notice").animate(
      [
        { transform: "scale(1.42)", opacity: 0 },
        { transform: "scale(1)", opacity: 1 },
      ],
      330,
    );
  S.noticeEnd = S.time + 1.8;
}
export function bars() {
  $("bossUI").innerHTML = S.bosses
    .map(
      (e) =>
        '<div style="color:' +
        e.c +
        '">' +
        e.name +
        (e.id === 7
          ? " · " + (active.phases[e.stage - 1] ?? phaseNames[e.stage - 1])
          : (e.id ?? -1) >= 5
            ? " · " + e.stage
            : "") +
        '<div class="bar ' +
        (e.id === 7
          ? active.phases.length === 3
            ? "finalBar thirds"
            : "finalBar"
          : "") +
        '"><div style="' +
        (e.id === 7 ? "" : "background:" + e.c) +
        '"></div></div></div>',
    )
    .join("");
}
