import { active as w, loadout } from "./registry";
import { S } from "../game/state";
import { offset, tau } from "../game/math";
import { danger } from "../bosses/campaign";
import { projectile } from "../systems/combat";
import { tone } from "../audio/synth";
import { native } from "./units";
import { hazard, place } from "./environment";
import { ring } from "../render/effects";
export function encounter(e: Enemy, a: number) {
  const cycle = w.patterns[e.stage - 1],
    k = cycle[e.pattern++ % cycle.length];
  e.wait = 2.95 - e.stage * 0.33;
  tone(w.frequency, 0.55 * w.frequency, 0.47, 0.21, "triangle");
  const wave = (delay: number, angle: number) =>
    danger("wave", e, e, 580, delay, 2.8, { gap: 0.85, a: angle });
  const beam = (count: number, turn: number, angle = a, delay = 1) =>
    danger("beam", e, e, 575, delay, turn ? 2 : 0.52, {
      a: angle,
      count,
      turn,
    });
  const weak = () => {
    e.weakStart = S.time + 0.8;
    e.weakEnd = S.time + 3.1;
    e.wait = 3.2;
  };
  switch (k) {
    case "warp":
      e.destination = place(offset(S.p, a + 1, 225), 90);
      ring(e.destination.x, e.destination.y, 115, e.c, 1);
      e.action = "warp";
      e.wait = 1;
      break;
    case "summon":
      for (let i = 0; i < 5; i++) native(i < 3 ? 0 : i % 3, 310, (i * tau) / 5);
      break;
    case "shield":
      e.ward = S.time + 4;
      for (let i = 0; i < 3; i++)
        danger("crystal", e, offset(e, (i * tau) / 3, 120), 45, 0.9, 3.1);
      break;
    case "sweep":
    case "arms":
    case "tendrils":
      danger("flame", e, e, 345, 0.94, 1.42, {
        a: a - 1,
        count: k === "tendrils" ? 3 : k === "arms" ? 2 : 1,
        turn: 1.25,
      });
      break;
    case "slam":
      danger("slam", e, S.p, 135, 1.15, 0.3);
      wave(1.48, a + 0.55);
      break;
    case "wave":
      wave(0.95, a + 0.85);
      break;
    case "double":
      wave(0.9, a + 0.85);
      wave(1.85, a - 0.12);
      break;
    case "spin":
      beam(3, 0.58, a - 0.8);
      break;
    case "cross":
      beam(4, 0.25);
      wave(1.56, a + 0.7);
      break;
    case "lance":
      for (let i = -1; i <= 1; i++) beam(1, 0, a + i * 0.34);
      break;
    case "barrier":
      danger("beam", e, offset(S.p, Math.PI, 210), 420, 1.3, 1.8, {
        a: 0,
        turn: 0,
        count: 1,
        slide: 71,
      });
      break;
    case "overload":
      danger("blastZone", e, S.p, 185, 1.6, 0.27);
      weak();
      break;
    case "gravity":
    case "singularity":
    case "gravityShot":
      if (!loadout.disabled)
        danger("gravity", e, S.p, k === "singularity" ? 220 : 132, 1, 2.1, {
          environment: true,
          damage: 0,
        });
      if (k === "gravityShot") projectile(e, a, 173, 15);
      break;
    case "snow":
      danger("slow", e, S.p, 114, 1, 2.4);
      hazard(1, S.p, e);
      break;
    case "storm":
    case "prism":
    case "sequence":
      for (let i = 0; i < 6; i++)
        danger(
          k === "storm" ? "rain" : "strike",
          e,
          i ? offset(S.p, (i * tau) / 5 + a, 185) : S.p,
          67,
          1.13 + i * 0.23,
          k === "storm" ? 1.5 : 0.32,
        );
      break;
    case "expose":
      weak();
      break;
    case "radial":
    case "volley":
    case "spears":
    case "acid": {
      const n = k === "radial" ? 18 : k === "spears" ? 9 : 5;
      for (let i = 0; i < n; i++)
        projectile(
          e,
          a + (i - (n - 1) / 2) * (k === "radial" ? tau / n : 0.19),
          k === "spears" ? 305 : 188,
          9,
        );
      if (k === "acid") hazard(0, S.p, e);
      break;
    }
    default: {
      const i = w.hazards.findIndex((h) => h.kind === k);
      if (i < 0) throw Error("Unknown attack " + k);
      for (let j = 0; j < (k === "beam" ? 2 : 3); j++)
        hazard(
          i,
          j ? offset(S.p, a + j * Math.PI, 164) : S.p,
          e,
          undefined,
          j * 0.24,
        );
    }
  }
}
