type HeroId = import("./heroes/registry").HeroId;
type Ctx = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
type Mode =
  | "home"
  | "play"
  | "upgrade"
  | "reward"
  | "pause"
  | "victory"
  | "over";
type ElementFor<K> = K extends "preview" | "overlay" | "devPanel"
  ? HTMLDialogElement
  : K extends "logo" | "demoCanvas"
    ? HTMLCanvasElement
    : K extends "devKey" | "devBoss" | "devLevel" | "devTime"
      ? HTMLSelectElement
      : K extends "god" | "devEvo"
        ? HTMLInputElement
        : HTMLElement;
type Upgrade = [string, string, number, string, (level: number) => string];
type Entry = [string, string, (level: number) => (number | string)[], string];
type Legend = [string, string, string, string, string, string];
type Schedule = [number, string, string, number, string[]?];
type HitCallback = (e: Enemy) => void;
interface Profile {
  mastery?: import("./ascension/mastery").Mastery;
  vault: import("./equipment/loadouts").Vault;
  version: number;
  heroes: HeroId[];
  selectedHero: HeroId;
  heroBest: Partial<Record<HeroId, number>>;
  coins: number;
  abilities: string[];
  evolutions: string[];
  kills: number;
  bosses: number;
  wins: number;
  best: number;
}
interface Dev extends Pick<
  Profile,
  "coins" | "abilities" | "evolutions" | "heroes" | "selectedHero"
> {
  vault?: Profile["vault"];
  mastery?: import("./ascension/mastery").Mastery;
  god: boolean;
  disablePassives?: boolean;
  stress?: boolean;
  benchmark?: boolean;
}
interface Demo {
  hero?: HeroId;
  moving?: boolean;
  k: string;
  n: number;
  acc: number;
}
interface Point {
  x: number;
  y: number;
  r?: number;
}
interface Mover extends Point {
  mult?: number;
  id?: number;
  stun?: number;
}
interface Player extends Mover {
  gear: ReturnType<typeof import("./equipment/runtime").createGear>;
  hero: HeroId;
  passives: boolean;
  aim: number;
  attacked: number;
  interval: number;
  hand: number;
  hurtAt: number;
  healAt: number;
  dealt: number;
  swing?: {
    start: number;
    aim: number;
    duration: number;
    seen: Set<Enemy>;
    rapid: boolean;
  };

  hp: number;
  max: number;
  mods: Record<string, number>;
  asc: Record<string, boolean>;
  waiting: Record<string, number>;
  suppressed: Record<string, boolean>;
  rescued: boolean;
  shield: number;
  until: number;
  sprint: number;
  inv: number;
  level: number;
  xp: number;
  fire: number;
  zap: number;
  pulse: number;
  face: number;
  moving?: boolean;
  slowed?: boolean;
}
interface Enemy extends Mover {
  fixed?: Point;
  type: number;
  r: number;
  hp: number;
  max: number;
  speed: number;
  flash: number;
  bladeCd: number;
  phase: number;
  wait: number;
  pattern: number;
  action: string;
  angle: number;
  stage: number;
  c: string;
  name: string;
  elite: boolean;
  stun: number;
  burn: number;
  weakStart: number;
  weakEnd: number;
  ward: number;
  child?: boolean;
  block?: boolean;
}
interface Shot extends Point {
  relic?: boolean;
  vx: number;
  vy: number;
  life: number;
  n: number;
  home?: boolean;
  target?: Enemy | null;
  bolt?: boolean;
  kunai?: boolean;
  pierce?: number;
  seen?: Set<Enemy> | null;
  c?: string;
}
interface Orb extends Mover {
  owner: Enemy;
  vx: number;
  vy: number;
  r: number;
  life: number;
  col: string;
  n: number;
}
interface Particle extends Point {
  vx: number;
  vy: number;
  life: number;
  size: number;
  col: string;
}
interface Floating extends Point {
  life: number;
  col: string;
  n: string | number;
}
interface Gem extends Point {
  v: number;
  active: boolean;
  value: number;
}
interface Ring extends Point {
  death?: number;
  r: number;
  col: string;
  life: number;
  d: number;
}
interface Arc {
  sky?: boolean;
  line: number[][];
  life: number;
}
interface Field extends Point {
  kind: string;
  life: number;
  d: number;
  r: number;
  c: string;
  next: number;
  hostile?: boolean;
  owner: Enemy;
  delay: number;
  a: number;
  gap: number;
  turn?: number;
  count: number;
  nextShot: number;
  n: number;
  q: number;
  side: number;
  width: number;
  radius: number;
  seen: Set<Enemy>;
}
interface Profile {
  worlds?: Record<
    string,
    {
      open: boolean;
      clears: number;
      claimed: boolean;
      best: number;
      bosses: number;
      juggernaut: boolean;
    }
  >;
  selected?: string;
  hero?: number;
}
interface Enemy {
  unit?: import("./worlds/registry").Unit;
  slot?: number;
  destination?: Point;
}
interface Field {
  environment?: boolean;
  damage?: number;
  slide?: number;
}
