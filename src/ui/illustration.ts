// 64-unit silhouettes. Dark keylines separate overlapping parts at HUD scale.
export const ink = "#0a101b",
  iron = "#37435a",
  steel = "#8296ad",
  silver = "#cbdfee",
  white = "#fff7db",
  gold = "#e9ac50",
  brass = "#925336",
  light = "#ffe8a0",
  red = "#e94251",
  wine = "#75243c",
  violet = "#a87bef",
  deep = "#473177",
  ice = "#70deff",
  blue = "#3266af",
  sea = "#51dbc0",
  pine = "#217775";
export const p = (fill: string, d: string, stroke = "none", width = 2) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
export const edge = (c: string, d: string) => p(c, d, ink, 2.4);
export const line = (c: string, d: string, w = 2) => p("none", d, c, w);
export const ring = (
  x: number,
  y: number,
  r: number,
  c: string,
  s = ink,
  w = 2,
) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
export const turn = (angle: number, shape: string) =>
  `<g transform="rotate(${angle} 32 32)">${shape}</g>`;
export const repeat = (n: number, s: string) =>
  Array.from({ length: n }, (_, i) => turn((i * 360) / n, s)).join("");
export const gem = (x: number, y: number, r: number, c: string) =>
  `<g transform="translate(${x} ${y}) scale(${r / 8})">` +
  edge(c, "M0 -10 8 0 0 10 -8 0Z") +
  p(white, "M0 -8 0 0 -6 0Z") +
  p("#080d224f", "M-6 0H6L0 8Z") +
  "</g>";
export const star = (x: number, y: number, r: number, c = light) =>
  `<g transform="translate(${x} ${y}) scale(${r / 10})">` +
  p(c, "M0 -12 3 -3 10 0 3 3 0 12 -3 3 -10 0 -3 -3Z") +
  "</g>";
export const band = (c: string) =>
  `<ellipse cx="32" cy="32" rx="29" ry="10" stroke="${c}" stroke-width="3" fill="none"/>`;
