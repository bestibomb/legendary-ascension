import { schedule, bound, setArenaBound } from "../game/config";
export const heroes = ["Vanguard", "Aegis", "Kage"];
export const loadout = {
  unlocked: false,
  hero: 0,
  seed: 0,
  regions: false,
  stress: false,
  disabled: false,
};
function unit(
  name: string,
  skill: string,
  hp: number,
  speed: number,
  damage: number,
  xp: number,
  weight = 1,
) {
  return { name, skill, hp, speed, damage, xp, weight };
}
export type Unit = ReturnType<typeof unit>;
function zone(
  name: string,
  kind: string,
  r: number,
  life: number,
  damage: number,
  delay = 1.15,
  cooldown = 7,
  limit = 4,
) {
  return { name, kind, r, life, damage, delay, cooldown, limit };
}
function world(
  id: string,
  name: string,
  level: number,
  mult: number,
  requires: string[],
  description: string,
  palette: string[],
  frequency: number,
  event: string,
  hazards: ReturnType<typeof zone>[],
  units: Unit[],
  boss: string,
  phases: string[],
  patterns: string[],
  first: number,
) {
  const timeline = schedule.slice();
  if (phases.length)
    timeline[7] = [1200, boss, palette[2], Math.round(210000 + level * 8000)];
  return {
    id,
    name,
    level,
    mult,
    requires,
    description,
    palette,
    frequency,
    event,
    hazards,
    units,
    boss,
    phases,
    patterns: patterns.map((p) => p.split(" ")),
    first,
    timeline,
    bound,
    particles: 28 + level * 5,
    interval: 95,
    duration: 17,
    bonus: level * 5,
    spawn: [0, 125, 305],
    share: 0.32 + 0.025 * level,
  };
}
export const worlds = [
  world(
    "arena",
    "Original Arena",
    1,
    1,
    [],
    "Classic neon grid · Eight encounters",
    ["#100d26", "#362c65", "#99eaff"],
    0,
    "",
    [],
    [],
    schedule[7][1],
    [],
    [],
    0,
  ),
  world(
    "fire",
    "Infernal Wasteland",
    2,
    1.15,
    ["juggernaut"],
    "Cross molten faults before they ignite. Keep moving past hounds.",
    ["#160e17", "#48212a", "#ff803c"],
    56,
    "Volcanic Awakening",
    [
      zone("Lava Eruption", "eruption", 74, 2.4, 10),
      zone("Magma Pools", "lava", 65, 5, 7),
    ],
    [
      unit("Magma Hound", "hound", 19, 113, 10, 3, 2),
      unit("Obsidian Golem", "slam", 155, 40, 22, 9),
      unit("Ember Caster", "ember", 57, 70, 12, 6),
    ],
    "Magma Colossus",
    ["Molten Fury", "Volcanic Rupture", "Core Meltdown"],
    ["slam wave volley", "eruption summon lava", "storm slam wave expose"],
    150,
  ),
  world(
    "ice",
    "Frozen Citadel",
    3,
    1.25,
    ["fire"],
    "Brake early on ice. Sidestep the crystalline lunge.",
    ["#0c1a31", "#284667", "#92ecff"],
    740,
    "Whiteout",
    [
      zone("Frozen Ground", "ice", 135, 10, 0, 0.8, 10),
      zone("Crystal Eruption", "crystal", 78, 1.6, 13),
    ],
    [
      unit("Frost Stalker", "lunge", 24, 92, 13, 3, 2),
      unit("Glacial Knight", "knight", 128, 48, 20, 8),
      unit("Ice Weaver", "weave", 55, 74, 12, 6),
    ],
    "Frost Monarch",
    ["Frozen Dominion", "Glacial Fortress", "Absolute Winter"],
    ["spears wave lance", "shield summon crystal", "spin snow double"],
    200,
  ),
  world(
    "cyber",
    "Cyber Nexus",
    3,
    1.25,
    ["fire"],
    "Dodge turret fire. Slip past the ends of laser fences.",
    ["#09121e", "#183345", "#21eafa"],
    145,
    "System Override",
    [
      zone("Security Laser", "beam", 410, 1.7, 12, 1.35, 8, 2),
      zone("Electromagnetic Pulse", "emp", 100, 0.6, 8),
    ],
    [
      unit("Hunter Drone", "drone", 26, 106, 9, 3, 2),
      unit("Cyber Enforcer", "charge", 124, 50, 21, 8),
      unit("Pulse Turret", "turret", 82, 8, 12, 7),
    ],
    "Omega Sentinel",
    ["Combat Protocol", "Defense Protocol", "Omega Overload"],
    ["volley spin arms", "shield summon beam", "cross wave overload"],
    200,
  ),
  world(
    "toxic",
    "Toxic Abyss",
    4,
    1.4,
    ["ice"],
    "Kite the swarm away from poison. Leave room for carrier deaths.",
    ["#081a19", "#1c402e", "#a2f745"],
    223,
    "Contamination Surge",
    [
      zone("Toxic Pools", "toxin", 84, 5, 6),
      zone("Spore Burst", "cloud", 98, 3, 7, 1.4),
    ],
    [
      unit("Toxic Crawler", "crawler", 22, 101, 11, 3, 2),
      unit("Spore Carrier", "spore", 72, 85, 13, 6),
      unit("Corrupted Behemoth", "acid", 174, 43, 23, 10),
    ],
    "Plague Leviathan",
    ["Corrosive Hunger", "Mutation", "Extinction Plague"],
    ["acid sweep toxin", "summon cloud arms", "double tendrils toxin expose"],
    260,
  ),
  world(
    "void",
    "The Void",
    4,
    1.5,
    ["cyber"],
    "Read the portals. Steer against the pull of each singularity.",
    ["#07071a", "#28204a", "#bf92ff"],
    67,
    "Dimensional Collapse",
    [
      zone("Gravity Anomaly", "gravity", 158, 3, 0, 1, 8, 2),
      zone("Dimensional Rift", "rift", 94, 0.42, 14),
    ],
    [
      unit("Void Phantom", "blink", 24, 83, 12, 3, 2),
      unit("Gravity Warden", "gravity", 145, 46, 19, 9),
      unit("Rift Predator", "portal", 63, 122, 16, 6),
    ],
    "Abyssal Devourer",
    ["Void Manifestation", "Reality Fracture", "Event Horizon"],
    [
      "gravityShot sweep wave",
      "rift warp summon gravity",
      "singularity rift spin expose",
    ],
    280,
  ),
  world(
    "sky",
    "Celestial Sanctuary",
    5,
    1.75,
    ["toxic", "void", "arena"],
    "Thread platinum rings and move between judgment strikes.",
    ["#14161d", "#393e48", "#f6fbff"],
    523,
    "Divine Trial",
    [
      zone("Celestial Judgment", "strike", 72, 0.48, 16),
      zone("Sacred Pulse", "wave", 455, 2.2, 14, 1.3, 9, 2),
    ],
    [
      unit("Celestial Guardian", "blade", 54, 76, 15, 5, 2),
      unit("Seraph Drone", "precision", 64, 95, 13, 6),
      unit("Divine Executioner", "execution", 165, 58, 22, 10),
    ],
    "The Celestial Architect",
    [
      "Divine Order",
      "Celestial Construction",
      "Reality Reconstruction",
      "Absolute Creation",
    ],
    [
      "radial spin wave",
      "shield summon strike wave",
      "barrier sequence gravity",
      "cross double prism expose",
    ],
    400,
  ),
];
export type World = (typeof worlds)[number];
export let active = worlds[0];
export function selectWorld(w: World) {
  active = w;
  setArenaBound(w.bound);
}
export function randomSeed(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
