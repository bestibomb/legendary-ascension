import Phaser from "phaser";
import { ArenaScene } from "./scenes/ArenaScene";
new Phaser.Game({
  type: Phaser.AUTO,
  parent: "scene",
  width: innerWidth,
  height: innerHeight,
  backgroundColor: "#09081a",
  fps: { smoothStep: false },
  pixelArt: true,
  banner: false,
  input: { keyboard: false, mouse: false, touch: false },
  scene: [ArenaScene],
});
