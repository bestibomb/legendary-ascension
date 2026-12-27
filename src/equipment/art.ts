import { byId, type Id } from "./catalog";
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
  pine,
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
const art: Record<Id, string> = {
  clock: turn(
    18,
    ring(32, 9, 6, iron, gold, 3) +
      edge(brass, "M26 8H38V19H26Z") +
      ring(32, 35, 23, brass) +
      ring(32, 33, 21, gold) +
      ring(32, 33, 16, iron, light) +
      repeat(12, line(gold, "M32 19v3", 2.4)) +
      line(white, "M23 27 32 33 37 22", 3) +
      ring(32, 33, 3, sea) +
      line(light, "M14 25Q18 15 31 13"),
  ),
  blood:
    edge(iron, "M5 15 21 29 32 6 43 29 59 15 52 48Q32 58 12 48Z") +
    p(steel, "M7 18 18 39 13 44ZM32 9 32 34 21 32ZM58 18 50 38 44 31Z") +
    line(silver, "M8 19 21 31 32 10 43 31 56 19") +
    line(wine, "M13 42Q32 51 51 42", 6) +
    line(red, "M13 41Q32 49 51 41") +
    gem(32, 36, 10, red) +
    gem(15, 35, 4, red) +
    gem(49, 35, 4, red),
  void:
    edge(deep, "M37 4 51 17 46 32 35 33 42 39 20 60 14 29 24 11Z") +
    p(iron, "M37 5 34 25 15 29 24 12Z") +
    p(ink, "M34 25 49 18 45 30 33 33 40 39 21 57Z") +
    p(violet, "M37 5 26 23 16 28 24 12ZM16 30 25 36 21 54Z") +
    line("#e9baff", "M15 29 30 29 25 37 45 31") +
    edge(violet, "M51 34 57 39 45 47Z M9 22 13 13 16 19Z"),
  titan:
    edge(
      iron,
      "M7 14 21 7 26 17H38L43 7 57 14 61 29 50 31 47 51 32 58 17 51 14 31 3 29Z",
    ) +
    p(steel, "M7 15 21 9 14 27 4 28ZM43 9 56 15 60 28 50 27Z") +
    edge(steel, "M15 15 32 23 49 15 46 35 32 43 18 35Z") +
    p(silver, "M17 18 31 25 29 34 18 30Z") +
    p(iron, "M33 25 47 18 43 31 33 37Z") +
    line(gold, "M17 39 32 47 47 39M18 46 32 53 46 46") +
    line(white, "M6 22 10 16 20 12") +
    gem(32, 26, 5, gold),
  dice: turn(
    13,
    edge(deep, "M32 5 56 18V46L32 59 8 46V18Z") +
      p(violet, "M32 6 9 18 21 24 43 24 55 18Z") +
      p(blue, "M8 19 21 24 32 45 9 45Z") +
      p(iron, "M43 24 55 19 55 45 32 45Z") +
      line(
        light,
        "M32 6 21 24 32 45 43 24 32 6M9 18 21 24H43L55 18M9 45H55M32 45V58M21 24 9 45M43 24 55 45",
        1.6,
      ) +
      star(32, 31, 6) +
      ring(16, 39, 2, white, "none") +
      ring(48, 39, 2, white, "none") +
      ring(49, 33, 2, white, "none"),
  ),
  storm:
    edge(steel, "M43 3 57 14 38 30 48 32 13 60 23 38 7 40 18 19Z") +
    p(iron, "M42 6 29 27 53 14 37 30 45 33 16 56 29 34 11 38Z") +
    p(silver, "M10 37 19 20 41 6 23 26Z") +
    line(blue, "M45 9 24 32 37 31 17 54", 7) +
    line(ice, "M48 6 23 32 38 31 16 55", 3) +
    line(white, "M42 13 24 32 37 31", 1.4) +
    line(ice, "M9 15 15 12 12 23M51 38 47 48 55 45"),
  ice:
    edge(silver, "M32 3 55 17V45L32 60 9 45V17Z") +
    ring(32, 32, 21, blue, steel, 3) +
    ring(32, 32, 17, iron, ice) +
    repeat(6, line(ice, "M32 9V31M26 16 32 21 38 16", 2.6)) +
    gem(32, 32, 6, white),
  fire:
    edge(iron, "M14 7Q33 18 43 6Q60 39 15 59Q29 36 14 26Z") +
    p(brass, "M16 27Q32 32 48 20Q49 42 17 57Q31 39 16 27Z") +
    p(gold, "M21 29Q39 32 46 24Q40 40 18 56Q30 38 21 29Z") +
    p(white, "M23 31 30 32Q28 43 19 53Q28 38 23 31Z") +
    line(red, "M20 11 31 19 26 24 39 29 33 39", 3) +
    line(gold, "M14 19Q28 27 46 14", 3) +
    p(red, "M48 10 52 2 56 14 50 21Z"),
  eye:
    edge(gold, "M4 23 24 17 32 6 40 17 60 23 51 41 39 45 32 59 25 45 13 41Z") +
    edge(iron, "M6 24 23 24 32 14 41 24 58 24 45 40 32 48 19 40Z") +
    edge(silver, "M8 30Q31 9 56 30Q32 54 8 30Z") +
    ring(32, 30, 11, sea, pine) +
    p(ink, "M32 20Q40 30 32 41Q24 30 32 20") +
    ring(28, 26, 3, white, "none") +
    gem(32, 49, 4, sea),
  gravity: turn(
    -23,
    band(violet) +
      edge(iron, "M16 15 33 10 49 20 52 37 39 52 18 48 12 34Z") +
      p(steel, "M17 16 33 11 47 20 27 25 13 33Z") +
      p(ink, "M27 25 49 21 51 37 39 51 28 42Z") +
      line(violet, "M32 12 27 25 37 35 30 48M27 25 16 24") +
      line("#d7c1ff", "M3 32C3 47 61 47 61 32", 3) +
      star(54, 38, 5),
  ),
  mark:
    edge(brass, "M8 12 32 5 56 12 51 42 32 58 13 42Z") +
    edge(iron, "M13 15 32 10 51 15 46 40 32 52 18 40Z") +
    ring(32, 31, 13, ink, gold) +
    line(light, "M32 13V23M32 39V48M15 31H24M40 31H49") +
    line(red, "M20 44 52 12", 3) +
    p(silver, "M56 7 50 23 47 16 40 14Z") +
    ring(32, 31, 4, red),
  soul:
    edge(pine, "M23 8H41L39 20Q59 35 48 51L39 57H25L16 51Q5 35 25 20Z") +
    edge(brass, "M21 6H43V15H21Z") +
    line(light, "M23 8H40M22 18H42", 3) +
    line(gold, "M24 21Q8 38 23 52H41Q56 38 40 21M20 54H44", 3) +
    p(sea, "M30 49Q17 44 27 28L29 37Q37 30 34 22Q48 38 36 48L31 43Z") +
    p(white, "M30 43Q29 39 36 34L34 44Z") +
    line(silver, "M16 35Q16 30 21 27"),

  wind:
    edge(brass, "M9 10 34 15 31 34 55 42 57 51 9 51Z") +
    p(iron, "M12 14 29 18 27 37 52 44 14 44Z") +
    line(gold, "M10 46H55M14 25 31 29", 3) +
    edge(silver, "M43 32Q28 22 17 30L3 15 19 18 10 5 35 15Z") +
    p(steel, "M11 20 29 23 38 29 19 28Z") +
    line(white, "M16 10 32 17 40 29") +
    star(11, 44, 10, gold),
  shell:
    edge(brass, "M10 45Q-2 23 23 9Q48 0 57 26Q61 51 34 56L13 57Z") +
    p(light, "M12 44Q1 23 25 11Q46 4 54 28L46 39 22 42 15 54Z") +
    line(
      brass,
      "M14 46 8 29M21 39 13 21M28 34 23 12M36 31 38 10M44 32 52 21",
      3,
    ) +
    line(
      iron,
      "M15 54Q19 37 37 43Q54 44 50 30C43 15 21 24 29 35Q35 41 39 33",
      5,
    ) +
    line(sea, "M15 54Q19 37 37 43Q54 44 50 30C43 15 21 24 29 35Q35 41 39 33"),
  seed:
    edge(brass, "M31 59Q2 40 32 26Q61 40 31 59Z") +
    p(gold, "M31 55Q10 41 31 29L28 42Z") +
    line(light, "M31 53 36 39 32 30", 3) +
    edge(pine, "M30 33Q26 8 57 5Q54 29 30 33ZM30 30Q8 31 5 12Q30 11 30 30Z") +
    p(sea, "M31 30Q32 12 54 8ZM8 14Q23 13 28 27Z") +
    line(light, "M32 36 31 30 45 17M31 31 16 19") +
    star(19, 38, 5),
  range:
    edge(blue, "M8 46 21 20 42 6 57 40 36 54Z") +
    p(ice, "M11 44 21 22 35 52Z") +
    p(iron, "M23 21 42 9 55 39 37 51Z") +
    line(silver, "M10 45 22 21 36 51 55 40M22 21 42 8") +
    line(white, "M3 32 28 37 58 16", 3) +
    line(sea, "M28 37 60 28") +
    line(violet, "M28 37 60 39") +
    star(29, 36, 6, white),
  guard:
    edge(steel, "M8 7H18V16H27V7H37V16H46V7H56V26L51 31V54H13V31L8 26Z") +
    p(iron, "M32 19 54 16V26L49 31V52H32Z") +
    line(silver, "M11 10V24H52M15 33H32M15 43H32", 3) +
    line(ink, "M22 32V42M42 25V33M9 27H55") +
    edge(ink, "M24 54V42Q32 28 40 42V54Z") +
    line(gold, "M21 53V41Q32 24 43 41V53", 3) +
    gem(32, 25, 5, red),
  coin: turn(
    -19,
    ring(32, 35, 23, brass) +
      ring(32, 30, 23, gold) +
      ring(32, 30, 17, brass, light) +
      line(light, "M11 26Q15 9 33 9", 3) +
      star(32, 30, 14) +
      gem(32, 30, 5, gold) +
      line(ink, "M17 49V53M26 52V57M36 52V57M45 49V54") +
      star(52, 15, 7, white),
  ),
  mirror: turn(
    27,
    edge(steel, "M27 32H37L35 53 39 56 32 62 25 56 29 53Z") +
      edge(silver, "M14 13 24 4H40L50 13V34L39 44H25L14 34Z") +
      edge(iron, "M18 15 26 8H38L46 15V32L37 40H27L18 32Z") +
      p(steel, "M19 16 26 9H37L19 30Z") +
      p(ink, "M27 40Q26 27 34 18L42 34 37 39Z") +
      line(wine, "M35 6 27 21 37 23 28 43M27 21 17 23", 4) +
      line(red, "M35 6 27 21 37 23 28 43", 1.5) +
      gem(32, 45, 4, red),
  ),
  glass:
    edge(
      wine,
      "M16 20 12 10 21 7 28 19 29 5 39 4 38 15 47 10 53 18 44 24Q60 37 39 58L24 52 11 33Z",
    ) +
    p(red, "M14 32 22 21 34 24 25 49ZM35 26 44 25 50 34 40 53Z") +
    p("#ffafad", "M14 32 22 21 20 33 25 46ZM31 7 36 6 33 18Z") +
    line(silver, "M13 31 25 35 35 24 47 21M25 35 38 56 36 25") +
    line(ink, "M27 18 30 28 22 39 34 37 28 50", 3) +
    star(42, 27, 5, white),
  pact: turn(
    13,
    edge(brass, "M11 7H49Q58 8 52 18H47V54H9L15 43V15Z") +
      p(light, "M15 9H47L44 14V50H12L18 42V15Z") +
      edge(gold, "M11 6H49L45 14H11Q5 9 11 6ZM10 45H45L49 52H10Q4 49 10 45Z") +
      line(brass, "M20 20H39M20 25H36M20 30H30M19 39 25 34 26 39 32 37") +
      p(wine, "M36 41 34 60 42 53 50 59 47 42Z") +
      ring(41, 40, 10, red, wine, 3) +
      p(light, "M41 32Q53 47 41 46Q30 46 41 32Z"),
  ),
  book: turn(
    -17,
    edge(brass, "M10 10 46 6 54 12V55L16 59 10 53Z") +
      p(light, "M14 47 52 45V53L17 56Z") +
      edge(wine, "M9 9 48 5 53 11V46L15 50 9 45Z") +
      line(gold, "M18 11 48 8 49 42 19 46ZM12 14 17 14M12 38 17 38") +
      p(iron, "M8 25 54 20V32L9 37Z") +
      line(steel, "M9 26 53 21M10 35 53 30") +
      gem(34, 28, 10, gold) +
      gem(34, 28, 5, red) +
      p(red, "M24 51 31 50 31 62 27 58 24 61Z"),
  ),
  heavy:
    ring(32, 37, 21, iron) +
    ring(32, 37, 16, ink, steel) +
    p(violet, "M28 51Q15 40 28 30L29 37Q37 33 33 22Q47 35 39 47L33 44Z") +
    line(red, "M26 38 30 40M38 38 34 40", 3) +
    turn(
      -30,
      repeat(
        2,
        line(ink, "M26 3V15L32 20 38 15V3ZM32 12V29", 8) +
          line(steel, "M26 3V15L32 20 38 15V3ZM32 12V29", 4),
      ),
    ) +
    line(silver, "M9 29Q23 48 53 37", 4) +
    line(ink, "M9 29Q23 48 53 37", 1.4),
  unstable: turn(
    15,
    edge(iron, "M11 12 30 5 29 17 39 8 54 15 58 34 49 49 30 58 11 46 5 29Z") +
      ring(32, 32, 17, wine, steel, 4) +
      ring(32, 32, 11, red, wine) +
      star(32, 32, 10, white) +
      repeat(
        3,
        edge(steel, "M25 5H39L42 12 36 20H28L22 12Z") +
          line(silver, "M26 8H38") +
          line(ink, "M29 14H35"),
      ) +
      line(red, "M4 13 18 19 13 26 22 30M44 36 54 41 49 49 56 55", 3),
  ),
  phoenix:
    edge(
      wine,
      "M32 59Q1 42 5 12L19 26 15 8 27 20 35 2 43 24 56 10Q63 37 32 59Z",
    ) +
    p("#fd6a29", "M31 55 10 29 27 39 22 20 30 29 35 11 41 35 54 22 47 40Z") +
    p(light, "M31 49 14 34 27 38 33 23 38 38 50 31Z") +
    edge(red, "M32 53Q10 30 24 29L32 34 39 28Q55 29 32 53Z") +
    p(gold, "M32 48 24 33 32 38 40 33Z") +
    star(32, 39, 5, white),
  engine:
    repeat(
      4,
      edge(steel, "M25 4H39L42 16 32 23 22 16Z") + line(white, "M26 7H38"),
    ) +
    ring(32, 32, 21, iron, brass, 4) +
    turn(45, band(gold)) +
    turn(-45, band(silver)) +
    ring(32, 32, 10, blue, ink, 3) +
    ring(32, 32, 7, ice, "none") +
    star(32, 32, 6, white),
  elements:
    edge(brass, "M3 13 17 24 20 9 32 25 45 9 47 24 61 13 53 45 32 55 11 45Z") +
    p(gold, "M6 17 19 30 21 13 32 28 44 13 46 30 58 17 51 40 32 47 13 40Z") +
    line(light, "M12 43 32 51 52 43M6 16 16 31M58 16 48 31", 3) +
    gem(17, 34, 7, red) +
    gem(47, 34, 7, ice) +
    gem(32, 28, 12, iron) +
    gem(32, 28, 8, light) +
    star(32, 10, 5),
  abyss:
    ring(32, 32, 23, deep, ink, 3) +
    ring(32, 32, 19, ink, violet, 3) +
    turn(
      -24,
      line(deep, "M8 24Q-2 25 4 33Q32 53 60 32Q65 26 54 24", 6) +
        line("#d3adff", "M9 23Q-6 28 11 35Q32 44 55 34Q66 29 55 24", 3) +
        p(ink, "M16 32Q32 21 48 32Q33 40 16 32Z"),
    ) +
    line(white, "M14 27Q16 14 31 13") +
    star(48, 18, 6, violet) +
    star(18, 50, 4),
  time:
    turn(
      18,
      edge(steel, "M14 8H50L46 21 36 32 46 43 50 56H14L18 43 28 32 18 21Z") +
        p(iron, "M20 12H44L42 20 32 30 22 20ZM20 52H44L42 44 32 34 22 44Z") +
        p(ice, "M22 18H42L32 30ZM20 51 32 41 44 51Z") +
        line(gold, "M12 7H52M12 56H52", 6) +
        line(light, "M12 5H52M12 54H52") +
        line(ice, "M32 26V43") +
        line(violet, "M10 21 25 29 16 34 51 41", 3),
    ) +
    line(silver, "M10 34A22 22 0 0 1 43 13M54 31A22 22 0 0 1 23 51") +
    star(12, 31, 5),
  cosmos:
    ring(32, 32, 23, iron, gold, 3) +
    repeat(
      4,
      edge(gold, "M32 1 39 17 32 23 25 17Z") + line(light, "M32 5V18"),
    ) +
    turn(45, repeat(4, gem(32, 9, 5, ice))) +
    ring(32, 32, 16, deep, ink, 3) +
    turn(45, star(32, 32, 14, violet)) +
    star(32, 32, 16, light) +
    star(32, 32, 9, white),
};
const sealed =
  line(steel, "M21 29V21a11 11 0 0 1 22 0v8", 5) +
  edge(iron, "M14 27H50V54H14Z") +
  line(steel, "M16 29H48") +
  ring(32, 39, 4, silver, "none") +
  line(silver, "M32 40V46", 4);
const svg = (body: string) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
// Structural parts sit behind the object so highlights never cross the face.
const mount: Record<Id, string> = {
  clock: repeat(8, edge(brass, "M27 5H37V14H27Z") + line(light, "M29 7H35")),
  blood: edge(wine, "M10 39 15 13 27 26 37 26 49 13 54 39Z"),
  void:
    edge(iron, "M7 39 14 33 12 51ZM40 48 52 47 37 59Z") +
    p(violet, "M7 39 13 36 11 43Z"),
  titan: edge(
    steel,
    "M3 20 10 14 23 25 14 42 3 35ZM61 20 54 14 41 25 50 42 61 35Z",
  ),
  dice: star(9, 39, 7, ice) + star(53, 10, 7, light),
  storm: turn(
    38,
    line(ink, "M16 28H48M17 35H46", 9) + line(gold, "M16 28H48M17 35H46", 5),
  ),
  ice: repeat(
    6,
    edge(steel, "M12 9 23 14 19 24Z") + line(white, "M14 12 19 16"),
  ),
  fire: ring(23, 11, 7, ink, brass, 5) + line(gold, "M15 10Q19 2 25 5"),
  eye:
    edge(steel, "M3 13 30 23 61 13 54 29H10Z") +
    line(silver, "M4 14 16 19M60 14 48 19"),
  gravity: edge(steel, "M11 8 22 9 13 17ZM48 48 57 43 54 55Z"),
  mark: edge(wine, "M16 34H48V60L32 51 16 60Z"),
  soul:
    line(brass, "M27 19Q-1 16 15 41M37 19Q65 16 49 41", 6) +
    line(light, "M24 19Q7 17 10 29M40 19Q57 17 54 29"),
  wind: edge(iron, "M11 42H55L60 56 34 56 26 51 23 56H10Z"),
  shell:
    edge(pine, "M14 31 4 43 10 54 40 59 32 43Z") + ring(9, 16, 4, white, pine),
  seed:
    edge(pine, "M31 59Q8 58 4 34L31 49 59 34Q54 59 31 59Z") +
    line(sea, "M7 38 23 54M57 38 42 54"),
  range:
    edge(iron, "M5 43 57 36 57 47 36 60 5 53Z") +
    line(gold, "M8 50 36 57 54 46"),
  guard: edge(iron, "M13 30H51L59 58H5Z") + line(steel, "M7 55H57", 3),
  coin: ring(22, 39, 20, brass, gold, 3) + line(light, "M5 29 9 24"),
  mirror:
    edge(wine, "M10 13 31 23 18 42Z M53 25 61 32 51 42Z") +
    line(silver, "M53 30 56 34"),
  glass: p(red, "M7 24 11 41 4 34ZM53 45 60 34 57 49Z"),
  pact: turn(-8, edge(brass, "M9 10H42V53H9Z") + line(light, "M12 15V50H40")),
  book:
    edge(iron, "M6 17 42 4 57 12 60 44 24 61 10 52Z") +
    line(red, "M10 49 23 58"),
  heavy: turn(36, repeat(2, ring(32, 13, 9, ink, steel, 4))),
  unstable: repeat(
    3,
    edge(wine, "M10 6 25 16 12 25Z") + line(red, "M12 11 19 16"),
  ),
  phoenix: edge(red, "M1 22 13 28 32 50 51 28 63 22 54 43 32 58 10 43Z"),
  engine: turn(
    45,
    repeat(4, edge(brass, "M26 3H38V18H26Z") + line(light, "M28 6H36")),
  ),
  elements: edge(deep, "M8 23 23 8 32 21 41 8 56 23 44 43H20Z"),
  abyss: repeat(
    3,
    edge(iron, "M2 32Q8 6 38 2L22 11 19 25Z") + line(violet, "M5 27 13 15"),
  ),
  time: turn(
    19,
    line(steel, "M16 11V53M48 11V53", 4) + line(white, "M15 14V27M47 14V22"),
  ),
  cosmos: turn(
    22.5,
    repeat(8, edge(brass, "M32 1 36 18H28Z") + p(light, "M32 5V15H30Z")),
  ),
};
const seals = [
  sealed,
  sealed + line(red, "M38 27 30 35 38 41 29 55", 3),
  repeat(4, edge(steel, "M22 4H42L32 19Z")) + sealed,
];
export const glyph = (id: Id, known = true) =>
  svg(known ? mount[id] + art[id] : seals[byId[id].type]);
