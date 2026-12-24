import { activation } from "../equipment/runtime";
import { size } from "../heroes/registry";
import { legends, evolved } from "./catalog";
import { S } from "./../game/state";
import { power, tier, dragonScale } from "./balance";
import { due, cluster, nearest, hit, area, shoot } from "./../systems/combat";
import { field } from "./fields";
import { dragonHead } from "./dragon";
import { dir, offset, rand, tau } from "./../game/math";
import { novaWave } from "./weapons";
import { ring, burst } from "./../render/effects";
import { tone } from "./../audio/synth";

interface Cast {
  k: string;
  n: number;
  c: string;
  q: number;
  m: number;
  max: boolean;
  target: Enemy | Player;
}
const effects: Record<string, (args: Cast) => void> = {
  hole({ k, n, c, q, target }) {
    field(k, target, size(126 + 16 * n), c, 1.6 + 0.12 * n, { q, n });
  },
  dragon({ k, n, c, q, max }) {
    for (let i = 0; i < (max ? 2 : 1); i++) {
      let o = dragonHead(n, i),
        e = nearest(o, 460);
      field(k, o, size(170 * dragonScale(n)), c, 0.67, {
        a: (e ? dir(o, e) : S.time) - 0.54,
        q,
        n,
        side: i,
        width: 0.15 + 0.023 * n,
      });
    }
    if (max && due("storm", 4.5)) novaWave(S.p, size(390), c, 260);
  },
  thunder({ n, c, q, m, target }) {
    {
      let seen = new Set<Enemy>();
      for (let i = 0; i <= m; i++) {
        let e = i ? nearest(S.p, 520, seen) : target;
        if (!e || !("type" in e)) break;
        let line = [
          [e.x - 60, e.y - 700],
          [e.x + 35, e.y - 145],
          [e.x - 24, e.y - 167],
        ];
        ring(e.x, e.y, 75, c);
        for (let j = 0; e && j < 2 + m; j++) {
          line.push([e.x, e.y]);
          seen.add(e);
          hit(e, j ? q * 0.65 : q * 1.6, c);
          e.stun = S.time + 0.15 + n * 0.042;
          e = nearest(e, 150 + 12 * n, seen);
        }
        S.arcs.push({ line, life: 0.2, sky: true });
      }
      tone(115, 32, 0.32, 0.23, "triangle");
    }
  },
  meteor({ k, n, c, q, m, max, target }) {
    for (let i = 0; i < 2 + m + (max ? 5 : 0); i++) {
      let big = max && i === 10,
        o = i && !big ? offset(target, rand(0, tau), rand(35, 180)) : target;
      field(k, o, size(big ? 260 : 55 + n * 6), c, 0.52 + i * 0.12, {
        q: big ? q * 4 : q,
        n,
      });
    }
  },
  chrono({ k, n, c }) {
    field(k, S.p, size(150 + n * 24), c, 1.4 + n * 0.23, { n });
  },
  ghost({ k, n, c, q, m, max }) {
    for (let i = 0; i < (max ? 6 : m + 1); i++) {
      let a = (tau * i) / (max ? 6 : m + 1);
      field(k, offset(S.p, a, 94), 94, c, max ? 6 : 3 + 0.3 * n, { a, q, n });
      burst(S.p.x, S.p.y, c);
    }
  },
  laser({ k, n, c, q, m, max }) {
    field(k, S.p, size(200 + 22 * n), c, 1.75 + 0.21 * n, {
      q,
      n,
      count: max ? 6 : m + 1,
      a: 0,
    });
  },
  frost({ n, c, q }) {
    {
      let r = size(108 + 18 * n);
      ring(S.p.x, S.p.y, r, c);
      area(S.p, r, q, c, (e) => {
        if (Math.random() < 0.14 + n * 0.06) e.stun = S.time + 0.52;
        burst(e.x, e.y, c, 3);
      });
      for (let i = 0; i < 10; i++)
        field("ice", offset(S.p, (i * tau) / 10, r * 0.78), 20, c, 0.42, {
          a: (i * tau) / 10,
        });
    }
  },
  atom({ k, n, c, q, max }) {
    {
      S.charge = 0;
      for (let i = 0; i < (max ? 3 : n >= 5 ? 2 : 1); i++)
        field(k, S.p, size(170 + n * 21), c, 0.45 + 0.37 * i, { q, n });
    }
  },
  star({ n, c, q, m, max }) {
    if (max) c = "#d9dde2";
    for (let i = 0; i < m + 2; i++) {
      let o = offset(S.p, S.time * 2 + (i * tau) / (m + 2), 76 + 10 * n);
      for (let j = 0; j < (max ? 3 : 1); j++)
        shoot(o, q * 0.77, c, true, j * 0.6);
    }
  },
};
export function cast() {
  for (const k in legends) {
    const n = S.p.mods[k];
    if (!n) continue;
    const max = evolved(k),
      delay = cooldowns[k](n, max);
    if ((k === "atom" && S.charge < 100) || !due(k, delay)) continue;
    activation();
    effects[k]({
      k,
      n,
      c: legends[k][1],
      q: power(n),
      m: tier(n),
      max,
      target: cluster() || S.p,
    });
  }
}
const cooldowns: Record<string, (level: number, max: boolean) => number> = {
  hole: (n) => 6 - 0.18 * n,
  dragon: (n) => 1.55 - 0.08 * n,
  thunder: (n, max) => (max ? 0.52 : 4 - 0.17 * n),
  meteor: (n) => 6 - 0.25 * n,
  chrono: (n) => 9 - 0.28 * n,
  ghost: (_, max) => (max ? 6 : 8),
  laser: (n) => 6.5 - 0.22 * n,
  frost: (n, max) => (max ? 0.55 : 3 - 0.14 * n),
  atom: () => 1,
  star: (n) => (1.6 - 0.08 * n) / (1 + S.p.mods.rate * 0.06),
};
