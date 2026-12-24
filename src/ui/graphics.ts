import { loadout } from "../worlds/registry";
import { S } from "../game/state";
import {
  fx,
  particleStride,
  presets,
  loadQuality,
  saveQuality,
  syncQuality,
} from "../render/quality";
import { pause } from "../game/lifecycle";
import { $ } from "./dom";
import { spawn } from "../enemies/roster";
import { tau } from "../game/math";
const options = presets
  .map((label, i) => '<option value="' + i + '">' + label + "</option>")
  .join("");
export function initGraphics() {
  const panel = document.createElement("dialog");
  panel.id = "graphics";
  panel.innerHTML = `<header><h2>Grafica</h2><button aria-label="Chiudi">✕</button></header>
 <main><label>Qualità effetti<select>${options}</select></label>
 <label>Limite FPS<select id="fpsLimit"><option>30</option><option>60</option><option>120</option><option>240</option></select></label>
 <label>Vibrazione <output></output><input type="range" min="0" max="100" step="5"></label>
 <label>Riduci lampi<input type="checkbox"></label>
 <small></small></main>`;
  document.body.append(panel);
  const select = panel.querySelector("select")!,
    [shake, dim] = panel.querySelectorAll("input"),
    output = panel.querySelector("output")!;
  const fps = panel.querySelectorAll("select")[1];
  let resume = false;
  loadQuality();
  $("effects").title = "Grafica ed effetti";
  $("effects").onclick = () => {
    fps.value = String(fx.fps);
    resume = S.mode === "play";
    if (resume) pause();
    select.value = String(fx.quality);
    shake.value = String(Math.round(fx.shake * 100));
    output.value = shake.value + "%";
    dim.checked = fx.dim;
    panel.querySelector("small")!.textContent = S.dev
      ? "DEV · Preferenze temporanee"
      : S.nativeParticles
        ? "WebGL · Salvataggio automatico"
        : "Canvas · Effetti procedurali";
    panel.showModal();
  };
  panel.oninput = () => {
    fx.fps = +fps.value;
    fx.quality = +select.value;
    fx.shake = +shake.value / 100;
    fx.dim = dim.checked;
    output.value = shake.value + "%";
    saveQuality();
  };
  panel.querySelector("button")!.onclick = () => panel.close();
  panel.onclose = () => {
    if (resume && S.mode === "pause") pause();
    resume = false;
  };
}
export function initLab(run: (action: () => void) => void, clear: () => void) {
  const lab = document.createElement("details");
  lab.id = "lab";
  lab.innerHTML = `<summary>VFX · Effetti e bersagli</summary>
 <p>Usa i selettori sopra per provare un’abilità o evocare un boss.</p>
 <div><select aria-label="Qualità" id="labQuality">${options}</select>
 <select aria-label="Velocità" id="labRate">${[0.1, 0.25, 0.5, 1, 1.5, 2].map((n) => '<option value="' + n + '">' + n + "×</option>").join("")}</select>
 ${["Shader", "Particelle", "Scie", "Vibrazione", "Hitbox", "FPS e contatori"].map((k, i) => '<label><input id="toggle' + i + '" type="checkbox"> ' + k + "</label>").join("")}</div>
 <div><button id="still">Fermo</button><button id="moving">Mobile</button><button id="group">Gruppo ×12</button><button id="clean">Pulisci effetti</button><button id="ignite">Attiva tutte</button></div>`;
  $("devReset").before(lab);
  const select = lab.querySelector("select")!,
    speed = lab.querySelectorAll("select")[1],
    boxes = lab.querySelectorAll("input");
  $("devOpen").addEventListener("click", () => {
    select.value = String(fx.quality);
    speed.value = String(fx.rate);
    [
      fx.shaders,
      fx.particles,
      fx.trails,
      !!fx.shake,
      fx.boxes,
      fx.monitor,
    ].forEach((v, i) => (boxes[i].checked = v));
  });
  lab.onchange = () => {
    fx.quality = +select.value;
    fx.rate = +speed.value;
    fx.shaders = boxes[0].checked;
    fx.particles = boxes[1].checked;
    fx.trails = boxes[2].checked;
    fx.shake = boxes[3].checked ? fx.shake || 0.65 : 0;
    fx.boxes = boxes[4].checked;
    fx.monitor = boxes[5].checked;
    syncQuality();
  };
  for (const id of ["still", "moving", "group"])
    $(id).onclick = () =>
      run(() => {
        for (
          let i = 0;
          i < (id === "group" ? 12 : 1) && S.enemies.length < 260;
          i++
        ) {
          const e = spawn(1, 182 + (i % 2) * 45, S.time + (i * tau) / 12);
          e.hp = e.max = 1e6;
          if (id === "still") e.fixed = { x: e.x, y: e.y };
        }
      });
  $("clean").onclick = () =>
    run(() => {
      clear();
      S.fields = [];
      S.numbers = [];
      S.fx = [];
      S.orbs = [];
      S.shake = S.charge = 0;
      for (const k in S.p.mods) {
        S.p.mods[k] = 0;
        S.p.asc[k] = false;
      }
      S.p.waiting = {};
      S.p.suppressed = {};
      S.p.until = S.p.shield = 0;
      S.p.max = loadout.hero === 1 ? 132 : 100;
      S.p.hp = Math.min(S.p.max, S.p.hp);
    });
  $("ignite").onclick = () => {
    $("devMax").click();
    clear();
    S.charge = 100;
  };
}
let elapsed = 0,
  frames = 0;
export function meter(delta: number) {
  const node = document.getElementById("metrics")!;
  node.hidden = !(S.testRun && S.dev && fx.monitor && S.mode === "play");
  if (node.hidden) return;
  frames++;
  elapsed += delta;
  if (elapsed < 260) return;
  node.textContent =
    Math.round((1000 * frames) / elapsed) +
    " FPS · " +
    (elapsed / frames).toFixed(1) +
    " ms · " +
    (fx.particles ? Math.ceil(S.fx.length / particleStride()) : 0) +
    " particelle · " +
    (S.rings.length +
      S.fields.length +
      S.arcs.length +
      S.shots.length +
      S.orbs.length) +
    " effetti";
  elapsed = frames = 0;
}
