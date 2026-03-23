import Phaser from "phaser";
import { BootScene } from "./game/scenes/BootScene";
import { MenuScene } from "./game/scenes/MenuScene";
import { GameScene } from "./game/scenes/GameScene";
import { GAME_WIDTH, GAME_HEIGHT } from "./game/config/gameConfig.js";

const config = {
  type: Phaser.AUTO,
  parent: "app",
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  pixelArt: true,
  backgroundColor: "#081018",
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 0 },
      debug: false,
    },
  },
  input: {
    gamepad: true,
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  scene: [BootScene, MenuScene, GameScene],
};

const game = new Phaser.Game(config);

// Phaser's internal ResizeObserver can miss the fullscreen→windowed
// transition in Electron. A manual refresh after the browser 'resize'
// event fires ensures the canvas re-scales to the new window size.
window.addEventListener("resize", () => {
  requestAnimationFrame(() => game.scale.refresh());
});
