import "./styles/heroes.css";
import Phaser from "phaser";
import { ArenaScene } from "./scenes/ArenaScene";
import { pace, recheck } from "./game/display";
import "./styles/chrome.css";
import "./styles/forge.css";
document.addEventListener("visibilitychange", recheck);
window.addEventListener("resize", recheck);
function watchDisplay() {
  matchMedia("(resolution: " + devicePixelRatio + "dppx)").addEventListener(
    "change",
    () => {
      recheck();
      window.dispatchEvent(new Event("resize"));
      watchDisplay();
    },
    { once: true },
  );
}
watchDisplay();
class Ascension extends Phaser.Game {
  override step(time: number) {
    const delta = pace(time);
    if (delta !== undefined) super.step(time, delta);
  }
}
new Ascension({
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
