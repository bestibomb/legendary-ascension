import {
  ink,
  iron,
  steel,
  silver,
  white,
  gold,
  brass,
  light,
  red,
  wine,
  violet,
  deep,
  ice,
  blue,
  sea,
  p,
  edge,
  line,
  ring,
  turn,
  repeat,
  gem,
  star,
  band,
} from "../ui/illustration";
const scale = (x: number, y: number, n: number, s: string) =>
  `<g transform="translate(${x} ${y}) scale(${n}) translate(-32 -32)">${s}</g>`;
const hood =
  edge(deep, "M11 53 15 24Q17 11 32 6Q49 12 50 26L56 54 42 46 32 58 23 46Z") +
  p(violet, "M14 39 19 23 32 9 44 20 32 16Z") +
  edge(ink, "M19 30 32 21 45 30 38 43H26Z") +
  p(sea, "M21 30 30 33V37L24 35ZM43 30 34 33V37L40 35Z");
const wyrm =
  edge(
    wine,
    "M6 57 17 38 4 41 16 24 6 6 27 16 45 4 40 19 53 28 59 43 47 49 32 41 27 57Z",
  ) +
  p(
    red,
    "M7 39 21 26 13 13 29 22 40 10 36 23 50 29 56 41 41 36 27 38 16 52 21 36Z",
  ) +
  p(light, "M18 16 9 4 28 18ZM32 25 43 29 37 32ZM42 42 46 51 49 44Z") +
  line(ink, "M49 35l4 4");
const bolt =
  edge(gold, "M30 5H53L36 26H50L13 60 25 36H11Z") +
  p(white, "M32 8H43L21 30H30L21 48 36 30H27Z");
const rock =
  edge(red, "M59 4 49 38 35 54 21 59 7 47 6 33 29 12 24 23Z") +
  p(gold, "M15 35 49 13 38 35 26 49Z") +
  edge(brass, "M8 35 20 28 33 33 37 46 20 56 9 49Z") +
  p(iron, "M12 37 20 32 26 36 19 43 29 48 20 53 12 47Z") +
  line(light, "M10 34 21 28 32 32", 3);
const blade =
  edge(silver, "M4 35Q3 11 36 5L22 19 29 21 12 29 7 42Z") +
  p(steel, "M6 31 16 20 29 11 20 20 25 21Z") +
  gem(12, 26, 4, sea);
const shot = turn(
  45,
  edge(gold, "M25 42V19L32 7 39 19V42Z") +
    p(white, "M28 34V19L32 12V34Z") +
    edge(steel, "M23 37H41V45H23Z") +
    p(red, "M26 46 32 60 38 46Z"),
);
const heart =
  edge(red, "M32 57Q-5 30 12 16Q22 8 32 20Q44 7 54 17Q67 32 32 57Z") +
  p(wine, "M15 37 32 44 55 25Q53 39 32 54Z") +
  line(white, "M14 26Q15 16 23 20", 3);
const cross =
  edge(sea, "M26 13H38V26H51V38H38V51H26V38H13V26H26Z") +
  p(white, "M28 15H36L28 22ZM15 28H33L15 34Z");
const lens =
  ring(32, 32, 20, ink, violet, 4) +
  p(white, "M12 34Q14 5 41 15Q20 11 12 34") +
  turn(
    -18,
    p(violet, "M1 34Q32 37 63 29Q44 45 1 34") +
      line(silver, "M3 34Q28 29 61 29"),
  );
const boot =
  edge(deep, "M25 8H49L39 35 57 47V55H16L11 46 22 31Z") +
  p(violet, "M28 11H44L35 35 49 46H23L18 41Z") +
  line(silver, "M21 22H40M20 30H36M16 50H55", 4);
const beam =
  edge(ice, "M23 5H41L35 44 53 52H11L29 44Z") +
  line(white, "M32 6V48", 5) +
  star(32, 46, 12);
const chain =
  line(blue, "M8 46 27 22 34 42 54 15", 9) +
  line(ice, "M8 46 27 22 34 42 54 15", 5) +
  line(white, "M8 46 27 22 34 42 54 15");
const base: Record<string, string> = {
  ghost: hood,
  dragon: wyrm,
  meteor: rock,
  thunder: bolt,
  hole: lens,
  laser: beam,
  frost:
    repeat(
      6,
      edge(blue, "M32 3 39 19 32 34 25 19Z") + p(ice, "M32 5V31L26 19Z"),
    ) + gem(32, 32, 9, silver),
  chrono:
    ring(32, 32, 23, iron, steel, 4) +
    repeat(4, line(light, "M32 10v5", 4)) +
    line(white, "M32 18V32L44 39", 4) +
    p(ice, "M3 9H21L12 24Z"),
  atom:
    repeat(3, turn(30, band(sea) + ring(4, 32, 4, white))) +
    ring(32, 32, 8, gold),
  star:
    turn(30, band(steel)) +
    turn(-30, band(steel)) +
    turn(45, star(32, 32, 18, gold)) +
    star(32, 32, 21, light) +
    gem(32, 32, 6, ice),
  blade: repeat(2, blade) + ring(32, 32, 5, sea),
  bolt: chain + star(9, 46, 10) + star(54, 16, 10),
  speed: boot,
  rate: scale(20, 21, 0.66, shot) + scale(42, 43, 0.66, shot),
  power: shot,
  nova:
    repeat(
      8,
      edge(wine, "M32 3 38 24 32 35 26 24Z") + p(red, "M32 6V30L28 23Z"),
    ) +
    ring(32, 32, 12, gold) +
    star(32, 32, 9, white),
  vitality: heart + scale(32, 32, 0.57, cross),
  regen:
    scale(32, 31, 0.74, heart) +
    line(sea, "M54 19A25 25 0 1 0 56 42", 5) +
    p(sea, "M40 23 60 27 58 7Z"),
  magnet:
    edge(red, "M8 10H23V36A9 9 0 0 0 41 36V10H56V36A24 24 0 0 1 8 36Z") +
    p(silver, "M10 12H21V24H10ZM43 12H54V24H43Z") +
    line(light, "M13 31Q12 51 29 54", 3),
  heal: cross,
  shield:
    edge(blue, "M32 5 55 14Q56 43 32 59Q8 43 9 14Z") +
    p(ice, "M32 10V53Q16 40 14 17Z") +
    star(32, 28, 12, white),
  boost: repeat(2, edge(red, "M4 39 17 8 30 4 16 22Z")) + bolt,
  sweep:
    repeat(
      4,
      edge(blue, "M23 6H41V15H47L32 28 17 15H23Z") +
        p(ice, "M25 8H32V25L22 17H25Z"),
    ) + gem(32, 32, 6, light),
};
const asc: Record<string, string> = {
  ghost:
    scale(15, 27, 0.56, hood) +
    scale(49, 27, 0.56, hood) +
    scale(32, 39, 0.85, hood) +
    edge(gold, "M20 16 27 20 32 9 37 20 44 16 41 26H23Z"),
  dragon: turn(180, scale(24, 22, 0.72, wyrm)) + scale(24, 22, 0.72, wyrm),
  meteor:
    scale(17, 15, 0.5, rock) +
    scale(50, 45, 0.48, rock) +
    scale(30, 35, 0.93, rock),
  thunder:
    scale(13, 28, 0.53, bolt) +
    scale(51, 28, 0.53, bolt) +
    bolt +
    line(white, "M9 10H55M14 16H45", 3),
  hole:
    repeat(3, p(deep, "M2 32Q8 5 41 3L34 11 20 15Z")) +
    lens +
    turn(-18, line(ice, "M3 39Q38 50 61 33", 3)),
  laser:
    turn(-30, scale(20, 27, 0.8, beam)) +
    turn(30, scale(44, 27, 0.8, beam)) +
    beam +
    star(32, 47, 15, white),
  frost:
    repeat(3, edge(silver, "M6 39Q1 8 41 3L22 13 37 11 15 24Z")) +
    turn(18, scale(32, 32, 0.78, base.frost)),
  chrono:
    base.chrono +
    repeat(4, edge(ice, "M8 9 23 14 13 20Z")) +
    edge(blue, "M22 18H42V46H22Z") +
    line(white, "M28 23V41M36 23V41", 4),
  atom: repeat(3, turn(30, scale(32, 14, 0.62, base.atom))) + star(32, 32, 15),
  star:
    line(ice, "M6 26 19 8 56 20 43 56 14 50Z") +
    repeat(5, star(32, 8, 7)) +
    base.star,
  blade: repeat(4, blade) + repeat(3, scale(32, 32, 0.53, turn(90, blade))),
  bolt: turn(90, base.bolt) + base.bolt + star(32, 32, 10, white),
  speed:
    turn(-12, scale(23, 30, 0.85, boot)) +
    scale(39, 31, 0.91, boot) +
    p(white, "M2 25H36L19 30ZM5 36H29L15 41Z"),
  rate:
    scale(15, 15, 0.58, shot) +
    scale(32, 32, 0.85, shot) +
    scale(49, 49, 0.58, shot),
  power:
    scale(44, 19, 0.68, base.nova) +
    shot +
    line(light, "M5 42 16 31M23 59 34 48", 3),
  nova:
    repeat(3, line(red, "M4 30Q4 7 28 4", 4)) +
    scale(32, 32, 0.78, base.nova) +
    ring(32, 32, 17, "none", white),
  vitality:
    base.shield +
    scale(32, 29, 0.68, base.vitality) +
    repeat(2, edge(steel, "M3 18 13 25 19 49 6 39Z")),
  regen:
    repeat(2, edge(gold, "M3 13 25 25 23 43 10 35 15 32 6 28Z")) +
    base.regen +
    star(32, 31, 11, white),
  magnet:
    base.magnet +
    turn(-15, band(ice)) +
    gem(32, 13, 9, sea) +
    gem(32, 29, 5, light),
};
export function illustration(k: string, up: boolean) {
  const art = (up ? asc[k] : undefined) ?? base[k];
  return art
    ? `<svg class="icon engraving" aria-hidden="true" viewBox="0 0 64 64" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`
    : "";
}
