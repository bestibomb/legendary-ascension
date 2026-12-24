import { heroes, weapon } from "./registry";
import { reach, sweepProgress } from "./weapons";
import { S } from "../game/state";
import { fx, ease } from "../render/quality";
const paths = new Map<string, Path2D>();
function brush(g: Ctx) {
  return (fill: Paint, d: string, edge = "#080c1a", width = 1) => {
    let p = paths.get(d);
    if (!p) {
      p = new Path2D(d);
      paths.set(d, p);
    }
    g.fillStyle = fill;
    g.fill(p);
    if (width) {
      g.lineWidth = width;
      g.strokeStyle = edge;
      g.stroke(p);
    }
  };
}
export function kunai(g: Ctx) {
  const paint = brush(g);
  paint("#101226", "M-5 0L0 -4 13 0 0 4Z", "#d4d9fa", 0.85);
  paint("#66647e", "M-4 0L13 0 0 3Z", "", 0);
  paint("#c5a6ff", "M-4 0L1 -1 8 0 1 1Z", "", 0);
  g.fillStyle = "#211539";
  g.fillRect(-12, -1.2, 9, 2.4);
  g.strokeStyle = "#c9b8ef";
  g.lineWidth = 0.85;
  g.beginPath();
  g.arc(-13, 0, 2, 0, Math.PI * 2);
  g.stroke();
  for (let i = -11; i < -5; i += 2) {
    g.beginPath();
    g.moveTo(i, -1);
    g.lineTo(i + 1, 1);
    g.stroke();
  }
}
function metal(g: Ctx, t: number) {
  const pos = Math.sin(t * 2) * 4;
  const m = g.createLinearGradient(-18 + pos, -10, 17 + pos, 7);
  [
    "#343f59",
    "#ecf5ff",
    "#8d9eb7",
    "#344058",
    "#687992",
    "#fff",
    "#596883",
  ].forEach((c, i) => m.addColorStop(i / 6, c));
  return m;
}
function sword(g: Ctx, t: number) {
  const paint = brush(g);
  paint("#222b44", "M-7 -1.5H8V1.5H-7Z", "#94a7ba", 0.65);
  paint(metal(g, t), "M6 -4L30 -4 39 0 30 4 6 4Z", "#e7f6ff", 0.7);
  paint("#243453", "M6 -2L29 -2 36 0 29 2H6Z");
  paint(
    "#98efff",
    "M10 0L13 -1 16 0 13 1ZM18 0L21 -1 24 0 21 1ZM26 0L28 -1 30 0 28 1Z",
    "",
    0,
  );
  paint(metal(g, t), "M2 0L5 -8 10 -10 8 -5 7 0 8 5 10 10 5 8Z");
  paint("#98eaff", "M2 0L5 -3 8 0 5 3Z");
}
function rifle(g: Ctx, t: number, kick: number) {
  const paint = brush(g);
  g.translate(-4 * kick, 0);
  paint(
    "#182738",
    "M-13 -4H-4L0 -7H11L15 -4H24V3H15L12 5H5L3 10H-1L-2 4H-9L-13 6Z",
  );
  paint(metal(g, t), "M-8 -4H10L14 -2H22V-1H13L10 3H-4Z");
  paint("#071427", "M-3 -3H11V2H-3Z");
  paint("#85ffff", "M15 -1H26V1H15Z", "", 0);
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i / 5 < (t * 4) % 1 ? "#fff" : "#00e7f6";
    g.fillRect(-2 + i * 2.6, -2, 1.8, 3);
  }
  if (kick > 0.2 && !fx.dim) {
    g.globalAlpha *= kick;
    paint("#fff", "M24 0L29 -5 28 -1 38 0 28 2 29 5Z", "#67ffff");
  }
}
type Pose = {
  moving?: boolean;
  aim?: number;
  age?: number;
  hand?: number;
  hurt?: number;
  heal?: number;
  slash?: number;
  ending?: "over" | "victory";
  lean?: number;
};
// Portraits, training and the arena use the same articulated model.
export function model(g: Ctx, id: HeroId, t: number, pose: Pose = {}) {
  const def = heroes[id],
    heavy = id === "aegis",
    ninja = id === "kage",
    paint = brush(g),
    steel = metal(g, t),
    accent = def.accent;
  const step = pose.moving ? Math.sin(t * def.stride) : 0,
    breath = Math.sin(t * (heavy ? 2.6 : 4)),
    kick = 1 - ease((pose.age ?? 5) / 0.14);
  const down = pose.ending === "over" ? ease(t * 1.6) : 0,
    win = pose.ending === "victory" ? ease(t * 1.7) : 0;
  g.save();
  g.lineJoin = "round";
  g.translate(
    0,
    down * (heavy ? 9 : 11) - (pose.hurt || 0) * (ninja ? 4 : heavy ? 1 : 2),
  );
  g.rotate(
    (pose.lean || 0) +
      (pose.moving ? (ninja ? 0.23 : 0.07) : 0) +
      down * (heavy ? 0.26 : ninja ? 1 : 0.56) -
      (pose.hurt || 0) * 0.24,
  );
  const wave = 3 * Math.sin(t * 5);
  if (heavy) {
    g.save();
    g.rotate(0.15 + step * 0.1 + breath * 0.06);
    paint("#0a1634", "M-12 -7L9 -6 15 21 4 17 -8 24 -14 18 -26 22Z", "#5274a0");
    paint(def.cloth, "M-12 -6L-23 19 -12 12 -5 -5Z");
    g.restore();
  }
  if (!heavy && !ninja) {
    g.save();
    g.translate(-5, -4);
    g.rotate(0.26 + breath * 0.1);
    paint(
      "#c02958",
      "M0 -3Q-12 0 -18 -3L-25 -2 -19 0 -26 2Q-8 8 0 2Z",
      "#510f39",
    );
    g.restore();
  }
  if (ninja) {
    for (let j = 0; j < 2; j++) {
      g.save();
      g.translate(-6, -3);
      g.rotate(0.16 + j * 0.58 + wave * 0.045);
      paint(
        j ? def.cloth : "#e52a69",
        "M0 -3Q-9 -6 -16 0T-38 0L-30 6Q-25 11 -16 6T0 3Z",
        "#55112e",
      );
      g.restore();
    }
  }
  for (const sign of [-1, 1]) {
    g.save();
    g.translate(
      sign * (heavy ? 7 : 5) + sign * step * (ninja ? 6 : 4),
      10 - Math.max(0, step * sign) * 4,
    );
    g.rotate(-sign * 0.12 + sign * step * 0.32);
    paint("#171d31", "M-4 -1H4V8L7 12H-4Z");
    paint(heavy ? steel : "#38415c", "M-4 3L0 1 4 3 3 8 -4 9Z");
    paint("#090e1f", "M-5 8H3L7 11 6 13H-5Z");
    g.fillStyle = heavy ? "#c9d6f1" : accent;
    g.fillRect(-4, 9, 5, 1);
    g.restore();
  }
  g.translate(0, breath * 1.05 - Math.abs(step) * 2);
  paint("#0e1728", "M-11 -7H10L8 13 -8 13Z");
  paint(heavy ? steel : "#33405a", "M-11 -6L-1 -3 10 -6 8 4 0 8 -9 4Z");
  paint("#182236", "M-10 -2L0 3 9 -2 6 5 0 8 -7 5Z");
  paint(heavy ? steel : "#596782", "M-9 7L0 10 8 7 8 10 0 13 -9 10Z");
  if (ninja) paint("#32334e", "M-9 -5L-5 -7 9 6 7 10Z");
  else {
    g.shadowBlur = 5;
    g.shadowColor = accent;
    paint(accent, "M-4 0L0 -2 4 0 0 6Z");
    paint("white", "M-2 0H2L0 3Z", "", 0);
    g.shadowBlur = 0;
  }
  for (const side of [-1, 1]) {
    g.save();
    g.scale(side, 1);
    g.translate(10, 0);
    g.rotate(
      side * step * 0.15 -
        (ninja && pose.hand === side ? kick * 0.95 : 0) -
        win * 0.47,
    );
    paint("#1d2439", "M-2 -3L4 -1 6 9 1 11 -2 6Z");
    if (heavy) {
      paint(steel, "M-5 -5L1 -10 9 -7 12 0 6 4 -4 1Z");
      paint("#2d4161", "M-3 0L6 2 11 -1 10 3 6 6 -2 3Z");
      paint("#92ddff", "M1 -4L5 -6 7 -2 4 0Z");
    } else paint(ninja ? "#282740" : steel, "M-3 -4L1 -7 6 -4 7 1 2 3 -2 1Z");
    paint(heavy ? steel : "#39435b", "M0 4L6 3 7 9 3 11 0 9Z");
    g.fillStyle = accent;
    g.fillRect(1, 5, 5, 1);
    g.restore();
  }
  g.save();
  g.translate(1, -12 + down * 4);
  g.rotate(-0.05 + breath * 0.03);
  if (heavy) {
    paint(steel, "M-12 6L-12 -6 -7 -12 2 -15 10 -10 13 -4 12 6 3 12 -6 9Z");
    paint("#17233c", "M-11 -4L3 -1 13 -4 12 2 2 6 -10 2Z");
    paint(accent, "M-9 -2L3 0 12 -2 10 0 3 3 -7 0Z", "", 0);
    paint(steel, "M-9 3L3 5 12 2 10 7 3 12 -6 8Z");
    paint("#1b2b47", "M0 -13L4 -15 5 5 3 9 1 4Z");
    for (let j = -1; j < 3; j++) {
      g.fillStyle = "#162441";
      g.fillRect(j * 3 - 2, 5, 1.25, 3);
    }
  } else if (ninja) {
    paint(
      "#151429",
      "M-12 4L-14 -4 -9 -12 0 -15 9 -12 13 -4 11 6 3 10 -6 9Z",
      "#73618b",
    );
    paint("#343048", "M-12 -6L-6 -12 4 -14 -3 -9 -5 -3Z", "", 0);
    paint("#070811", "M-9 -5L2 -3 12 -6 11 3 2 7 -8 4Z");
    paint(accent, "M-6 -3L1 -1 0 1 -5 0ZM5 -1L11 -4 10 -1 6 1Z", "", 0);
    paint("#303148", "M-8 3L3 1 11 3 8 8 1 10 -7 7Z");
    paint("#ba255e", "M-13 5L0 9 11 6 8 11 -3 13 -11 10Z");
  } else {
    paint(
      def.cloth,
      "M-13 4L-13 -5 -8 -12 2 -14 10 -10 14 -3 13 6 6 10 -6 9Z",
      "#a0eafa",
    );
    paint(steel, "M-12 -5L-7 -12 2 -13 10 -10 13 -5 4 -8 -5 -7Z");
    paint("#061425", "M-10 -5L5 -7 14 -4 12 3 6 6 -6 4Z", "#3cdef6");
    g.shadowBlur = 5;
    g.shadowColor = accent;
    paint(accent, "M-7 -3L6 -5 12 -3 9 0 -4 1Z", "", 0);
    g.shadowBlur = 0;
    paint("#e1ffff", "M-3 -3L6 -5 9 -4 0 -2Z", "", 0);
    paint(steel, "M-7 4L-1 6 8 6 5 10 -4 9Z");
    paint("#233549", "M-14 -4H-9V5H-14Z");
    g.fillStyle = accent;
    g.fillRect(-13, -2, 2, 5);
  }
  g.restore();
  if (!heavy && !ninja)
    paint("#dd305d", "M-11 -6L-1 -3 9 -5 6 -2 -3 0 -11 -3Z", "#681839", 0.6);
  const aim = pose.aim ?? (heavy ? -0.94 : ninja ? -0.53 : 0.15);
  g.save();
  g.translate(
    ninja ? 10 + kick * 7 : heavy ? 8 : 1,
    heavy ? 10 : ninja ? 6 + (pose.hand || 1) * kick * 6 : 7,
  );
  g.rotate(
    aim -
      win * (heavy ? 0.58 : ninja ? 1.12 : 1.55) +
      (heavy ? 0 : -kick * 0.13),
  );
  if (heavy) {
    if (!pose.slash) sword(g, t);
  } else if (ninja) {
    if (kick < 0.65) {
      g.translate(7, 0);
      kunai(g);
    }
  } else rifle(g, t, kick);
  paint("#2d374e", "M-5 -3H0L2 1 0 4H-5L-7 1Z", "#8a9eb3", 0.65);
  g.restore();
  if (heavy) {
    g.save();
    g.translate(8, 10);
    g.rotate(aim - win * 0.58);
    paint(steel, "M-10 -2H-6L-4 0 -6 3H-10Z");
    g.restore();
  }
  if (pose.heal) {
    g.globalAlpha *= pose.heal;
    g.fillStyle = "#7dffbe";
    g.fillRect(-19, -24, 10, 3);
    g.fillRect(-15.5, -27, 3, 10);
  }
  g.restore();
}
export function drawHero(lean: number) {
  const g = S.ctx,
    p = S.p,
    w = weapon(),
    t = S.time,
    s = p.swing,
    r = reach(),
    id = p.hero;
  let angle = p.aim,
    slash = 0;
  g.save();
  g.translate(p.x, p.y);
  if (w.arc) {
    angle = p.face > 0 ? -0.95 : Math.PI + 0.95;
    if (s) {
      const phase = (t - s.start) / s.duration,
        u = sweepProgress(phase);
      const start = s.aim - w.arc / 2;
      angle = start + w.arc * u;
      if (phase < 0.18) {
        const rest = p.face > 0 ? -0.95 : Math.PI + 0.95;
        angle +=
          Math.atan2(Math.sin(rest - angle), Math.cos(rest - angle)) *
            (1 - ease(phase / 0.18)) -
          0.19 * Math.sin((Math.PI * phase) / 0.18);
      }
      if (phase > 0.74) {
        const delta = (p.face > 0 ? -0.95 : Math.PI + 0.95) - angle;
        angle +=
          Math.atan2(Math.sin(delta), Math.cos(delta)) *
          ease((phase - 0.74) / 0.26);
      }
      if (phase > 0) {
        g.save();
        g.globalAlpha *= 1 - ease((phase - 0.74) / 0.26);
        const edge = start + u * w.arc;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, r, start, edge);
        g.closePath();
        g.fillStyle = "#c3dfff1b";
        g.fill();
        for (let i = 0; i < (fx.trails ? 4 : 1); i++) {
          g.beginPath();
          g.arc(0, 0, r - i * 5, Math.max(start, edge - 1.6 + i * 0.24), edge);
          g.strokeStyle = i ? "#b8daff72" : "#fff";
          g.lineWidth = i ? 2 : 4;
          g.stroke();
        }
        g.restore();
        slash = ease(phase / 0.18) * (1 - ease((phase - 0.74) / 0.26));
        g.save();
        g.rotate(angle);
        g.scale(1 + (r / 39 - 1) * slash, 1.4);
        sword(g, t);
        g.restore();
      }
    }
  }
  if (fx.boxes) {
    g.strokeStyle = "#91ff44";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, 0);
    if (w.arc) {
      const a = s?.aim ?? p.aim;
      g.arc(0, 0, r, a - w.arc / 2, a + w.arc / 2);
      g.closePath();
    } else g.lineTo(r * Math.cos(angle), r * Math.sin(angle));
    g.stroke();
  }
  g.scale(p.face, 1);
  const age = t - p.attacked;
  const aim = p.face === 1 ? angle : Math.PI - angle;
  const hurt = 1 - ease((t - p.hurtAt) / 0.26);
  if (hurt && !fx.dim) {
    g.shadowColor = "#ff315c";
    g.shadowBlur = 9;
  }
  model(g, id, t, {
    aim: !w.arc && age > 0.65 ? undefined : aim,
    moving: p.moving,
    slash,
    age,
    hand: p.hand,
    hurt,
    heal: 1 - ease((t - p.healAt) / 0.53),
    lean,
  });
  g.restore();
}
