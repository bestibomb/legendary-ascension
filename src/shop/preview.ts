import { maximum, size } from "../heroes/registry";
import { paint } from "../render/interpolate";
import { S } from "./../game/state";
import {
  upgrades,
  evolved,
  forms,
  legends,
  eligible,
  nameOf,
} from "./../abilities/catalog";
import { clamp, rand, dir } from "./../game/math";
import { power, damage } from "./../abilities/balance";
import { dt, held } from "./../game/config";
import { resetWorld } from "./../game/lifecycle";
import { entries } from "./../ui/library";
import { $ } from "./../ui/dom";
import { spawn } from "./../enemies/roster";
import { hurt } from "./../systems/health";
import { projectile } from "./../systems/combat";
import { step } from "./../game/simulation";
import { arena } from "./../render/arena";
export function assignAbility(k: string, n: number, asc: boolean) {
  if (S.p.mods[k] === n && evolved(k) === !!asc) return;
  let prev = S.p.max;
  S.p.mods[k] = n;
  S.p.asc[k] = !!(forms[k] && asc && n === 10);
  S.p.suppressed[k] = !!legends[k] && n === 10 && !asc;
  if (eligible(k)) S.p.waiting[k] = S.p.level;
  if (k === "vitality") {
    S.p.max = maximum();
    S.p.hp = clamp(S.p.hp + S.p.max - prev, 1, S.p.max);
    S.p.shield = 0;
  }
  S.ready[k] = 0;
}
export function demoDamage(k: string, n: number) {
  const q = power(n),
    round = Math.round;
  const extra: Record<string, string> = {
    hole:
      round(q * 0.32) +
      " danni per impulso · " +
      q * (evolved(k) ? 5 : 2) +
      " alla detonazione",
    dragon:
      round(q * 0.53) +
      " danni per fiammata · " +
      round(q * 0.28) +
      " per ustione · cono di " +
      round(((0.15 + 0.023 * n) * 360) / Math.PI) +
      "°",
    thunder:
      round(q * 1.6) + " danni diretti · " + round(q * 0.65) + " per salto",
    meteor:
      round(q * 1.6) +
      " danni per impatto · " +
      round(q * 0.26) +
      " per impulso a terra",
    ghost: round(q * 0.58) + " danni per colpo",
    laser:
      round(q * 0.52) +
      " danni per impulso · larghezza " +
      size(8 + n * 2).toFixed(1) +
      " px",
    star: round(q * 0.77) + " danni per colpo",
    blade: evolved(k)
      ? "17 lame · 88 danni · anelli a " +
        size(120) +
        " e " +
        size(182).toFixed(1) +
        " px"
      : "",
    rate: damage() + " danni base per attacco",
    nova: evolved(k) ? "Due onde extra da 80 danni e un’esplosione da 330" : "",
    regen: evolved(k) ? "3,3% HP/s · impulso del 12% ogni 11 s" : "",
    vitality: evolved(k)
      ? S.p.max + " HP · 18% resistenza aggiuntiva · 40 punti scudo"
      : "",
  };
  return extra[k] || "";
}
export function preview(k: string, n: number, asc: boolean) {
  if (S.mode !== "home" || !Object.hasOwn(entries, k)) return;
  $("preview").classList.remove("heroDemo");
  $("heroPractice").hidden = true;
  $("demoLevels").hidden = $("demoFinal").hidden = false;
  S.demo = { k, n, acc: 0 };
  resetWorld();
  assignAbility(k, n, asc);
  if (k === "regen" || k === "vitality") S.p.hp = Math.ceil(S.p.max * 0.55);
  S.charge = 100;
  S.spawnIn = 1e6;
  S.p.fire = ["rate", "power", "speed", "vitality", "regen"].includes(k)
    ? 0
    : 1e6;
  for (let j = 0; j < 20; j++) practiceEnemy(j);
  let [desc, head, row, final] = entries[k];
  $("demoName").classList.toggle("evoTint", evolved(k));
  $("demoName").textContent = nameOf(k);
  $("demoDesc").textContent = [desc, demoDamage(k, n)]
    .filter(Boolean)
    .join(" · ");
  $("demoEvo").textContent =
    (evolved(k) ? "LEGENDARY · " + upgrades[k][0] + " → " : "") +
    (legends[k]?.[2] || forms[k][0]) +
    " · " +
    final;
  const values = row(n);
  if (n === 10 && !evolved(k)) {
    const base: Record<string, [number, number]> = {
      thunder: [3, 2.3],
      meteor: [1, 6],
      chrono: [0, 87],
      ghost: [1, 5],
      laser: [1, 5],
      frost: [3, 1.6],
      atom: [3, 2],
    };
    if (base[k]) {
      const [i, v] = base[k];
      values[i] = k === "chrono" ? v + "%" : v;
    }
  }
  $("demoStats").textContent =
    (evolved(k) ? "EVOLUTA · LV " : "LV ") +
    n +
    "  ·  " +
    head
      .split("|")
      .map(
        (h, i) =>
          h +
          " " +
          (typeof values[i] === "number"
            ? +Number(values[i]).toFixed(3)
            : values[i]),
      )
      .join("  ·  ");
  $("demoLevels").innerHTML = Array.from(
    { length: 10 },
    (_, i) =>
      '<button class="' +
      (i < n ? "filled " : "") +
      (i === n - 1 ? "current" : "") +
      '">' +
      (i + 1) +
      "</button>",
  ).join("");
  $("demoFinal").textContent = evolved(k)
    ? "Torna al livello 1"
    : "Mostra evoluzione finale";
  if (!$("preview").open) $("preview").showModal();
}
export function practiceEnemy(j: number) {
  let e = spawn(j % 5 === 0 ? 2 : 0, rand(135, 350), j * 2.39);
  e.hp = e.max = 90 + S.demo!.n * 13;
}
export function practiceFrame(elapsed: number) {
  let { k } = S.demo!;
  S.demo!.acc += elapsed;
  while (S.demo!.acc >= dt) {
    S.demo!.acc -= dt;
    if (S.demo!.hero) {
      const t = S.time;
      held.clear();
      const phase = S.tick % 360;
      if (phase >= 150 && phase < 270)
        held.add(phase < 180 || phase >= 240 ? "KeyD" : "KeyA");
      const count = 3;
      while (S.enemies.length < count) {
        const e = spawn(0, 130, 0);
        e.speed = 0;
        e.hp = e.max = 150;
      }
      S.enemies.forEach((e, i) => {
        const a =
          (i - 1) * 0.65 + (S.demo!.moving ? Math.sin(t * 1.65) * 1.6 : 0);
        const d = i === 1 ? 116 : 130;
        e.x = Math.cos(a) * d;
        e.y = Math.sin(a) * d;
      });
      step();
      S.gems.length = 0;
      continue;
    }
    if (k === "speed") {
      held.clear();
      held.add(["KeyD", "KeyS", "KeyA", "KeyW"][Math.floor(S.tick / 42) % 4]);
    }
    if (k === "atom" && S.tick % 300 === 0) S.charge = 100;
    if (S.enemies.length < 20 && S.tick % 5 === 0) practiceEnemy(S.tick);
    if (S.tick % 100 === 0 && (k === "regen" || k === "vitality")) hurt(10);
    if (S.tick % 75 === 0 && k === "chrono")
      projectile(S.enemies[0] || S.p, dir(S.enemies[0] || S.p, S.p), 165);
    step();
    S.p.hp = Math.max(1, S.p.hp);
    S.gems.length = 0;
  }
  let old: [Ctx, number, number, number] = [S.ctx, S.W, S.H, S.scale];
  S.ctx = $("demoCanvas").getContext("2d")!;
  S.W = 1000;
  S.H = 510;
  S.scale =
    (
      {
        dragon: 0.44,
        laser: 0.51,
        atom: 0.54,
        chrono: 0.54,
        star: 0.54,
        nova: 0.54,
        hole: 0.48,
        meteor: 0.5,
        frost: 0.72,
      } as Record<string, number>
    )[k] ?? 0.87;
  if (S.demo!.hero) {
    S.scale = 1.55;
    const stats =
      "Danni " +
      S.p.dealt +
      " · DPS " +
      (S.time >= 1 ? (S.p.dealt / S.time).toFixed(1) : "…") +
      " · " +
      S.time.toFixed(1) +
      " s";
    if ($("demoStats").textContent !== stats)
      $("demoStats").textContent = stats;
  }
  try {
    paint(S.demo!.acc, arena);
    S.ctx.fillStyle = "#78ffab";
    S.ctx.font = "bold 22px Consolas";
    S.ctx.fillText("HP " + Math.ceil(S.p.hp) + " / " + S.p.max, 20, 35);
  } finally {
    [S.ctx, S.W, S.H, S.scale] = old;
  }
}
