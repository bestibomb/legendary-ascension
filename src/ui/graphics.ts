import { maximum } from "../heroes/registry";
import { capabilities } from "../game/viewport";
import { display, target } from "../game/display";

import { preview } from "../shop/preview";
import { renderShop } from "../shop/store";
import { S } from "../game/state";
import {
  fx,
  detail,
  levels,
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

const targets = ["Auto", "30", "60", "120", "240", "Unlimited"];
const layouts = ["Auto", "Desktop", "Mobile"];
type Key = keyof typeof fx;
function field(key: Key, title: string, values?: string[] | number[]) {
  const attr = ' data-pref="' + key + '"';
  let control = '<input type="checkbox"' + attr + ">";
  if (values && typeof values[0] === "string")
    control =
      "<select" +
      attr +
      ">" +
      values
        .map(
          (v, i) =>
            '<option value="' +
            (key === "quality" ? i : v) +
            '">' +
            v +
            "</option>",
        )
        .join("") +
      "</select>";
  else if (values)
    control =
      '<output></output><input type="range" min="' +
      values[0] +
      '" max="' +
      values[1] +
      '" step="' +
      values[2] +
      '"' +
      attr +
      ">";
  return "<label>" + title + control + "</label>";
}
function bind(panel: HTMLElement) {
  function sync() {
    for (const control of panel.querySelectorAll<
      HTMLInputElement | HTMLSelectElement
    >("[data-pref]")) {
      const key = control.dataset.pref as Key;
      if (control instanceof HTMLInputElement && control.type === "checkbox")
        control.checked = !!fx[key];
      else control.value = String(fx[key]);
      if (control.type === "range")
        (control.previousElementSibling as HTMLOutputElement).value =
          String(key === "shake" ? Math.round(fx.shake * 100) : fx[key]) +
          (key === "size" ? "px" : "%");
    }
  }
  panel.addEventListener("input", (e) => {
    const el = e.target as HTMLInputElement,
      key = el.dataset.pref as Key;
    if (!key) return;
    Object.assign(fx, {
      [key]:
        el.type === "checkbox"
          ? el.checked
          : typeof fx[key] === "number"
            ? +el.value
            : el.value,
    });
    sync();
    saveQuality();
  });
  return sync;
}
export function initGraphics() {
  const panel = document.createElement("dialog");
  panel.id = "graphics";
  panel.innerHTML =
    '<header><h2>Display e prestazioni</h2><button aria-label="Chiudi">✕</button></header><main><small id="live"></small>' +
    field("fps", "Target FPS", targets) +
    "<small>30 · Risparmio / 60 · Standard / 120 · High / 240 · Ultra</small>" +
    field("showFPS", "Mostra FPS reali") +
    field("showTime", "Tempo per frame") +
    field("quality", "Qualità", presets) +
    field("optimize", "Ottimizzazione automatica") +
    field("resolution", "Risoluzione", [50, 150, 5]) +
    field("adaptive", "Risoluzione dinamica") +
    field("particles", "Particelle") +
    field("particleQuality", "Densità particelle", levels) +
    field("shaders", "Shader") +
    field("shaderQuality", "Qualità shader", levels) +
    field("trails", "Scie") +
    field("trailQuality", "Qualità scie", levels) +
    field("shake", "Vibrazione", [0, 1, 0.05]) +
    field("dim", "Riduci lampi") +
    field("battery", "Risparmio energetico · FX minimi") +
    '<button id="full">Schermo intero</button><h3>Layout e comandi touch</h3>' +
    field("layout", "Layout", layouts) +
    field("stick", "Joystick", ["Mobile", "Fisso"]) +
    field("side", "Mano", ["Sinistra", "Destra"]) +
    field("size", "Diametro", [76, 180, 4]) +
    field("opacity", "Opacità", [15, 100, 5]) +
    field("dead", "Zona morta", [0, 45, 1]) +
    "</main>";
  document.body.append(panel);
  loadQuality();
  const sync = bind(panel);
  let resume = false;
  panel.setAttribute("aria-label", "Display e prestazioni");
  $("effects").onclick = () => {
    resume = S.mode === "play";
    if (resume) pause();
    sync();
    panel.showModal();
    panel.scrollTop = 0;
    report();
  };
  $("full").hidden = !document.fullscreenEnabled;
  $("full").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      $("full").textContent = "Schermo intero non disponibile";
    }
  };
  document.addEventListener("fullscreenchange", () => {
    $("full").textContent = document.fullscreenElement
      ? "Esci da schermo intero"
      : "Schermo intero";
  });
  panel.querySelector("button")!.onclick = () => panel.close();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) resume = false;
  });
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
 <div><button id="still">Fermo</button><button id="moving">Mobile</button><button id="group">Gruppo ×12</button><button id="clean">Pulisci effetti</button><button id="ignite">Stress continuo</button></div>`;

  const perf = document.createElement("details");
  perf.id = "performance";
  perf.innerHTML =
    '<summary>Prestazioni e compatibilità</summary><p id="telemetry"></p><p>Simulazione del layout · nessuna emulazione hardware</p>' +
    field("layout", "Layout", layouts) +
    field("simulation", "Vista", ["Reale", "Verticale", "Orizzontale"]) +
    field("fps", "Target FPS", targets) +
    field("interpolation", "Interpolazione") +
    field("adaptive", "Risoluzione dinamica") +
    '<div><button id="sampleCards">Carte Chrome</button><button id="sampleEvo">Chrome Ascension</button></div>';
  $("devReset").before(perf, lab);
  const sync = bind(perf);
  $("devOpen").addEventListener("click", () => {
    sync();
    report();
  });
  $("sampleCards").onclick = () => {
    $("book").hidden = true;
    $("soon").hidden = false;
    renderShop();
    $("overlay").showModal();
  };
  $("sampleEvo").onclick = () => {
    if (S.mode === "home") preview($("devKey").value, 10, true);
    else {
      $("devLevel").value = "10";
      $("devEvo").checked = true;
      $("devApply").click();
    }
  };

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
    ($("geometry") as HTMLInputElement).checked = fx.boxes;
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
      if (S.dev) S.dev.stress = false;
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
      S.p.max = maximum();
      S.p.hp = Math.min(S.p.max, S.p.hp);
    });
  $("ignite").onclick = () => {
    $("devMax").click();
    if (S.dev) S.dev.stress = true;
    clear();
    S.charge = 100;
  };
}

let elapsed = 0;
function report() {
  const d = display,
    c = capabilities;
  const limit = target() || "∞";
  const rate = Math.round(d.fps) + " FPS reali";
  const time = d.avg.toFixed(2) + " ms";
  const info =
    "Target " +
    (fx.fps === "Auto" ? "Auto → " : "") +
    limit +
    " · " +
    rate +
    " · " +
    time +
    " · " +
    (d.hz || "…") +
    " Hz stimati";
  const size = Math.round(S.W * S.dpr) + "×" + Math.round(S.H * S.dpr);
  $("live").textContent =
    info +
    " · " +
    size +
    (S.dev ? " · DEV temporaneo" : " · Salvataggio automatico");
  if (S.mode === "play" && S.time > 4) $("touchHint").hidden = true;
  const verbose = !!(S.dev && fx.monitor && S.testRun && S.mode === "play");
  const node = $("metrics");
  node.hidden = !(verbose || fx.showFPS || fx.showTime);
  const counts =
    (S.enemies?.length || 0) +
    " nemici · " +
    ((S.shots?.length || 0) + (S.orbs?.length || 0)) +
    " proiettili · " +
    (S.fx?.length || 0) +
    " particelle (" +
    (fx.particles ? Math.ceil((S.fx?.length || 0) / particleStride()) : 0) +
    " campionate) · " +
    ((S.rings?.length || 0) + (S.fields?.length || 0) + (S.arcs?.length || 0)) +
    " effetti";
  const stats =
    "Attuale " +
    d.ms.toFixed(2) +
    " ms · media " +
    time +
    " · P95 " +
    d.p95.toFixed(2) +
    " · P99 " +
    d.p99.toFixed(2) +
    " ms";
  const summary =
    (S.dev?.stress ? "STRESS · " : "") +
    info +
    " · " +
    stats +
    " · " +
    counts +
    " · " +
    size +
    " · " +
    presets[fx.quality] +
    " → " +
    presets[detail] +
    " · Auto FX " +
    (fx.optimize ? "ON" : "OFF");
  if (!node.hidden)
    node.textContent = verbose
      ? summary
      : [
          fx.showFPS ? "Target " + limit + " · " + rate : "",
          fx.showTime ? time : "",
        ]
          .filter(Boolean)
          .join(" · ");
  if (S.dev)
    $("telemetry").textContent =
      summary +
      " · " +
      (c.mobile ? "Mobile" : "Desktop") +
      " · " +
      c.input +
      " · touch " +
      c.touch +
      " · fine " +
      c.fine +
      " · hover " +
      c.hover +
      " · " +
      c.screen +
      " · DPR " +
      devicePixelRatio +
      " · CPU " +
      c.cores +
      " · " +
      (d.gpu ? "WebGL max " + d.gpu : "Canvas");
}
export function meter(delta: number) {
  elapsed += delta;
  if (elapsed >= 350) {
    report();
    elapsed = 0;
  }
}
