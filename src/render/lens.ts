import Phaser from "phaser";
import fragShader from "./lens.frag?raw";
import { S } from "../game/state";
import { fx, envelope } from "./quality";
export class Lens extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  field?: Field;
  constructor(game: Phaser.Game) {
    super({ game, fragShader });
  }
  onBind() {
    const f = this.field;
    if (!f) return;
    this.set2f("viewport", S.W, S.H);
    this.set4f(
      "lens",
      (f.x - S.cam.x) * S.scale + S.W / 2,
      (f.y - S.cam.y) * S.scale + S.H / 2,
      f.r * S.scale,
      f.kind === "lava" || f.kind === "eruption"
        ? 3
        : f.kind === "gravity" || f.kind === "hole"
          ? 0
          : f.kind === "chrono"
            ? 1
            : 2,
    );
    this.set1f("time", S.time);
    this.set1f("detail", fx.quality * 0.65 * envelope(f.d - f.life, f.life));
  }
  apply(plane: Phaser.GameObjects.Image) {
    this.field =
      S.mode !== "home" && fx.shaders && fx.quality && !fx.boxes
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
    if (this.field) plane.setPipeline(this);
    else if (plane.pipeline === this) plane.resetPipeline();
  }
}
