import { evolved } from "../abilities/catalog";
import { shaderDetail as detail } from "./quality";
import Phaser from "phaser";
import fragShader from "./lens.frag?raw";
import { S } from "../game/state";
import { fx, envelope } from "./quality";
export class Lens extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  field?: Field;
  private time = 0;
  private x = 0;
  private y = 0;
  private life = 0;
  private cam = { x: 0, y: 0 };
  constructor(game: Phaser.Game) {
    super({ game, fragShader });
  }
  onBind() {
    const f = this.field;
    if (!f) return;
    this.set2f("viewport", S.W, S.H);
    this.set4f(
      "lens",
      (this.x - this.cam.x) * S.scale + S.W / 2,
      (this.y - this.cam.y) * S.scale + S.H / 2,
      f.r * S.scale,
      f.kind === "lava" || f.kind === "eruption"
        ? 3
        : f.kind === "gravity" || f.kind === "hole"
          ? 0
          : f.kind === "chrono"
            ? 1
            : 2,
    );
    this.set1f("chrome", evolved(f.kind) ? 1 : 0);
    this.set1f("time", this.time);
    this.set1f("detail", detail * 0.65 * envelope(f.d - this.life, this.life));
  }
  apply(plane: Phaser.GameObjects.Image) {
    this.time = S.time;
    Object.assign(this.cam, S.cam);
    this.field =
      S.mode !== "home" && fx.shaders && detail && !fx.boxes
        ? (S.fields.find((f) => f.kind === "hole") ??
          S.fields.find(
            (f) =>
              f.environment &&
              ["lava", "eruption", "gravity"].includes(f.kind) &&
              f.life < f.d - f.delay,
          ) ??
          (fx.quality > 1
            ? S.fields.find((f) => f.kind === "chrono" || f.kind === "dragon")
            : undefined))
        : undefined;
    if (this.field) {
      this.x = this.field.x;
      this.y = this.field.y;
      this.life = this.field.life;
      plane.setPipeline(this);
    } else if (plane.pipeline === this) plane.resetPipeline();
  }
}
