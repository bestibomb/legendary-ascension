import { display, recheck } from "../game/display";
import { loseFocus } from "../ui/input";
import { Lens } from "../render/lens";
import { meter } from "../ui/graphics";
import { adapt, fx, particleStride } from "../render/quality";
import Phaser from "phaser";
import { S } from "../game/state";
import { setup } from "../game/setup";
import { frame } from "../game/simulation";
import { bindAudio } from "../audio/context";

export class ArenaScene extends Phaser.Scene {
  private nextPaint = 0;
  private lastPaint = 0;
  private lens?: Lens;
  private plane!: Phaser.GameObjects.Image;
  private layer!: Phaser.Textures.CanvasTexture;
  private sparks: Phaser.GameObjects.Image[] = [];
  create() {
    bindAudio(this.sound);
    S.nativeParticles = this.game.renderer.type === Phaser.WEBGL;
    if (S.nativeParticles) {
      try {
        const renderer = this.game
          .renderer as Phaser.Renderer.WebGL.WebGLRenderer;
        const lens = new Lens(this.game);
        renderer.pipelines.add("GravityLens", lens);
        this.lens = lens;
      } catch (error) {
        console.warn("Canvas VFX fallback", error);
      }
    }
    if (S.nativeParticles) {
      const gl = (this.game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).gl;
      display.gpu = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      this.game.canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        loseFocus();
      });
      this.game.canvas.addEventListener("webglcontextrestored", () => {
        S.dirty = true;
        recheck();
      });
    }
    setup();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.lens)
        (
          this.game.renderer as Phaser.Renderer.WebGL.WebGLRenderer
        ).pipelines.remove("GravityLens");
      this.textures.remove("arena");
      this.sparks.length = 0;
    });
  }
  update(now: number, delta: number) {
    const w = Math.round(S.W * S.dpr),
      h = Math.round(S.H * S.dpr);
    if (!this.layer || this.layer.width !== w || this.layer.height !== h) {
      if (this.layer) {
        this.plane.destroy();
        this.textures.remove("arena");
      }
      this.scale.resize(w, h);
      this.layer = this.textures.createCanvas("arena", w, h)!;
      this.plane = this.add.image(0, 0, this.layer).setOrigin(0).setDepth(-1);
      S.ctx = this.layer.context;
      S.dirty = true;
    }
    frame(now, delta, () => this.upload());
    meter(delta);
  }
  private upload() {
    this.layer.refresh();
    this.lens?.apply(this.plane);
    let count = 0;
    if (S.nativeParticles && fx.particles && S.mode !== "home")
      for (let i = 0; i < S.fx.length; i += particleStride()) {
        const f = S.fx[i];
        const x = (f.x - S.cam.x) * S.scale + S.W / 2,
          y = (f.y - S.cam.y) * S.scale + S.H / 2;
        if (x < 0 || x > S.W || y < 0 || y > S.H) continue;
        const sprite = (this.sparks[count] ??= this.add
          .image(0, 0, "__WHITE")
          .setOrigin(0));
        const size = f.size * S.scale * S.dpr;
        sprite
          .setVisible(true)
          .setPosition(x * S.dpr, y * S.dpr)
          .setRotation(Math.atan2(f.vy, f.vx))
          .setDisplaySize(size * (fx.trails ? 1.8 : 1), size * 0.75)
          .setAlpha(Math.min(1, f.life * 6))
          .setTintFill(Number.parseInt(f.col.slice(1), 16));
        count++;
      }
    for (; count < this.sparks.length; count++)
      this.sparks[count].setVisible(false);
  }
}
