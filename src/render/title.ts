import { selectedHero } from "../save/profile";
import { heroes } from "../heroes/registry";
import { model } from "../heroes/art";
import { $ } from "./../ui/dom";
import { gradient, surface, box, haze } from "./drawing";
import { S } from "./../game/state";
import { tau } from "./../game/math";
import { stamp } from "./sprites";
export function drawLogo() {
  const c = $("logo").getContext("2d")!;
  const letters: Record<string, number[]> = {
    V: [195, 195, 195, 195, 195, 102, 102, 60, 24],
    O: [126, 255, 195, 195, 195, 195, 195, 255, 126],
    I: [15, 15, 6, 6, 6, 6, 6, 15, 15],
    D: [252, 254, 199, 195, 195, 195, 199, 254, 252],
    R: [126, 127, 99, 99, 126, 124, 110, 103, 99],
    U: [99, 99, 99, 99, 99, 99, 99, 127, 62],
    S: [63, 127, 96, 124, 62, 15, 3, 127, 126],
    H: [99, 99, 99, 99, 127, 127, 99, 99, 99],
  };
  c.translate(104, 12);
  c.transform(1, 0, -0.17, 1, 0, 0);
  for (const word of ["VOID", "RUSH"]) {
    const pink = word === "RUSH",
      unit = 24;
    let left = 0,
      p = new Path2D();
    for (const ch of word) {
      const w = ch === "I" ? 4 : pink ? 7 : 8;
      letters[ch].forEach((row, y) => {
        for (let x = 0; x < w; x++)
          if (row & (1 << (w - 1 - x)))
            p.rect(left + x * unit, y * unit, unit + 0.45, unit + 0.45);
      });
      left += (w + 1) * unit;
    }
    c.save();
    c.lineWidth = 13;
    c.strokeStyle = "#100b32";
    for (let i = 20; i >= 0; i -= 5) {
      c.save();
      c.translate(0, i);
      c.stroke(p);
      c.restore();
    }
    for (let i = 20; i > 0; i -= 2) {
      c.save();
      c.translate(0, i);
      c.fillStyle = i > 13 ? "#401586" : pink ? "#a50b65" : "#7156c5";
      c.fill(p);
      c.restore();
    }
    c.fillStyle = gradient(
      c,
      0,
      216,
      pink
        ? ["#ff99d9", "#ff48a5", "#ff2386", "#f41171"]
        : ["#fff", "#fff", "#eeeaff", "#c0aeff"],
    );
    c.fill(p);
    c.clip(p);
    c.fillStyle = pink ? "#ffd3ec" : "#fff";
    c.fillRect(0, 0, 750, 7);
    for (let i = 0; i < 216; i += 6) {
      c.fillStyle = "#2802430a";
      c.fillRect(0, i, 750, 2);
    }
    c.restore();
    c.translate(0, 247);
  }
}
export function makeSky() {
  const tall = S.W <= S.H,
    z = tall ? S.W / 330 : Math.min(S.W / 480, S.H / 270);
  const w = Math.ceil(S.W / z),
    h = Math.ceil(S.H / z);
  S.sky = surface(w, h);
  S.art = surface(w, h);
  let c = S.sky.getContext("2d")!,
    seed = 467;
  const r = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  S.ax = Math.round(w * (tall ? 0.505 : 0.728));
  S.ay = Math.round(h * (tall ? 0.81 : 0.687));
  S.az = tall ? 0.88 : 1;
  const x = S.ax,
    y = S.ay,
    sy = y - 64,
    rad = 64;
  box(
    c,
    gradient(c, 0, y, ["#07071d", "#160d39", "#38135b", "#ac286e", "#ff585f"]),
    0,
    0,
    w,
    h,
  );
  haze(c, x, sy, 145, "#ff196b88");
  haze(c, x, sy, 89, "#ff722f99");
  for (let i = 0; i < (w * y) / 157; i++) {
    let a = r() * w,
      b = r() * y;
    box(
      c,
      ["#7871d9", "#ff96e5", "#6057a2", "#ffffff", "#b0c1ff"][i % 5],
      a,
      b,
    );
    if (i % 29 === 0) {
      box(c, "#fdbafa", a - 1, b, 3);
      box(c, "#fff", a, b - 1, 1, 3);
    }
  }
  let sun = gradient(c, sy - rad, rad * 2, [
    "#fff38c",
    "#ffad54",
    "#ff565e",
    "#ff197a",
    "#ff008c",
  ]);
  for (let i = -rad; i <= rad; i++) {
    let a = Math.round(Math.sqrt(rad * rad - i * i));
    if (i < -22 || (i + 22) % 8 < Math.max(2, 7 - Math.floor((i + 22) / 14)))
      box(c, sun, x - a, sy + i, 2 * a);
  }
  for (let i = 0; i < 69; i++) {
    let a = r() * w,
      b = sy - 35 + r() * 90;
    if (Math.abs(x - a) < 54) continue;
    for (let j = 0; j < 5; j++)
      box(
        c,
        i % 3 ? "#ff648339" : "#71196066",
        a + r() * 24,
        b + r() * 5,
        r() * 28,
        1 + r() * 1.4,
      );
  }
  for (let layer = 0; layer < 3; layer++) {
    let pts = [],
      base = y - 15 + layer * 11;
    for (let i = 0; i < w + 50; i += 17 + r() * 27)
      pts.push([
        i,
        base - (0.26 + r()) * (16 + Math.min(1, Math.abs(i - x) / 100) * 42),
      ]);
    pts.push([w + 60, base]);
    for (let i = 0, j = 0; i < w; i++) {
      if (i >= pts[j + 1][0]) j++;
      let [a, b] = pts[j],
        [d, e] = pts[j + 1],
        top = Math.floor(
          b +
            ((e - b) * (i - a)) / (d - a) +
            Math.sin(i * 0.47) * 1.4 +
            r() * 2,
        );
      box(c, ["#913080", "#4b206e", "#22174f"][layer], i, top, 1, y - top + 1);
      if ((b - e) * (i - x) > 0)
        box(
          c,
          ["#ea508e", "#b63a91", "#6b2783"][layer],
          i,
          top,
          1,
          1 + r() * 4,
        );
    }
  }
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < w; ) {
      let bw = 3 + Math.floor(r() * 11),
        bh =
          4 +
          Math.floor(
            r() * 19 + Math.pow(r(), 4) * Math.min(70, Math.abs(x - i) * 0.54),
          );
      if (k === 1) bh = Math.floor(bh * 0.69);
      const color = k ? "#0c0b27" : "#211347";
      box(c, color, i, y - bh, bw, bh);
      box(c, color, i + 2, y - bh - 2, bw / 2, 3);
      if (bh > 21) {
        box(c, color, i + 2, y - bh - 9, 1, 8);
        box(c, "#ff459e", i + 2, y - bh - 10);
      }
      box(c, "#eb388c99", i + (x > i ? bw - 1 : 0), y - bh, 1, bh * 0.6);
      for (let j = 2; j < bh - 1; j += 3)
        for (let l = 1; l < bw - 2; l += 3)
          if (r() > 0.64)
            box(
              c,
              ["#db4297", "#643fc4", "#2e3174", "#3b44aa"][Math.floor(r() * 4)],
              i + l,
              y - bh + j,
              2,
            );
      i += bw;
    }
  }
  box(
    c,
    gradient(c, y, h - y, ["#301355", "#150e37", "#08091e"]),
    0,
    y,
    w,
    h - y,
  );
  haze(c, x, y, 97, "#de197774");
  c.lineWidth = 0.65;
  c.strokeStyle = "#8c49ed82";
  for (let i = -36; i <= 36; i++) {
    c.beginPath();
    c.moveTo(x + i * 7, y);
    c.lineTo(x + i * (7 + (h - y) * 0.93), h);
    c.stroke();
  }
  for (let i = 0; i < h - y; i = 1.28 * i + 2)
    box(c, "#9250fa85", 0, y + i, w, 1);
  for (let i = 0; i < 150; i++) {
    let a = r() * r() * (h - y) * 0.71;
    box(c, "#ff459b55", x + (r() - 0.5) * (100 - a), y + a, 1 + r() * 9);
  }
  box(c, "#fa50a0", 0, y, w, 1);
  let shade = c.createLinearGradient(0, 0, w, 0);
  shade.addColorStop(0, "#080721dc");
  shade.addColorStop(0.34, "#0e0828ae");
  shade.addColorStop(0.64, "#14063700");
  shade.addColorStop(1, "#0d092732");
  if (!tall) box(c, shade, 0, 0, w, h);
  else
    box(
      c,
      gradient(c, 0, y, ["#07071d44", "#10082abb", "#10082a00"]),
      0,
      0,
      w,
      y,
    );
  for (let i = 0; i < 75; i++)
    box(c, i % 2 ? "#ff61b8" : "#8678ff", r() * w, r() * y);
}
export function titleFrame(t: number) {
  if (!S.sky) makeSky();
  let c = S.art.getContext("2d")!,
    w = S.sky!.width,
    h = S.sky!.height;
  c.imageSmoothingEnabled = false;
  c.drawImage(S.sky!, 0, 0);
  c.save();
  c.translate(S.ax, S.ay + 21);
  c.scale(S.az, S.az);
  c.fillStyle = "#06051be6";
  c.beginPath();
  c.ellipse(0, 4, 52, 5, 0, 0, tau);
  c.fill();
  const id = selectedHero();
  haze(c, 0, -36, 65, heroes[id].accent + "52");
  c.save();
  c.translate(0, -38);
  c.scale(-1.75, 1.75);
  model(c, id, t);
  c.restore();
  const foes = [
    [-98, -86, 1.3],
    [88, -109, 1],
    [-122, -45, 0.8],
    [109, -16, 1.6],
    [64, -136, 0.68],
  ];
  for (let [x, y, z] of foes) {
    c.save();
    c.translate(x, Math.floor(y + Math.sin(t * 2 + x) * 3));
    c.scale(z, z);
    if (x > 0) c.scale(-1, 1);
    haze(c, 0, 0, 17, "#ff0a8555");
    stamp(c, 0);
    c.restore();
  }
  for (let i = 0; i < 43; i++) {
    let x = ((i * 57 + 12) % 251) - 125,
      y = 14 - ((i * 71 + t * (4 + (i % 7))) % 160);
    if (Math.abs(x) < 35 && y > -91) continue;
    box(c, i % 3 ? "#ff78ae" : "#6dffff", x, y, i % 3 ? 1 : 2, 2);
    if (i % 11 === 0) box(c, "#fff", x - 1, y + 1, 3);
  }
  c.restore();
  S.ctx.imageSmoothingEnabled = false;
  S.ctx.drawImage(S.art, 0, 0, S.W, S.H);
}
