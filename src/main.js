import Phaser from "phaser";
import { BootScene } from "./game/scenes/BootScene";
import { GameScene } from "./game/scenes/GameScene";

const config = {
  type: Phaser.AUTO,
  parent: "app",
  width: 896,
  height: 512,
  pixelArt: true,
  backgroundColor: "#081018",
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 0 },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  scene: [BootScene, GameScene],
};

new Phaser.Game(config);
