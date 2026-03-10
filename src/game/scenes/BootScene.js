export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {}

  create() {
    this.createTexture('player', 0x4ecdc4, 20, 20);
    this.createTexture('npc', 0xffc857, 20, 20);
    this.createTexture('crystal', 0xb388ff, 14, 18);
    this.createTexture('enemy', 0xff6b6b, 20, 20);
    this.createTexture('wall', 0x3a506b, 32, 32);
    this.createTexture('grass', 0x2b9348, 32, 32);
    this.createTexture('path', 0x8d6e63, 32, 32);
    this.createTexture('water', 0x277da1, 32, 32);
    this.scene.start('GameScene');
  }

  createTexture(key, color, width, height) {
    const gfx = this.make.graphics({ x: 0, y: 0, add: false });
    gfx.fillStyle(color, 1);
    gfx.fillRoundedRect(0, 0, width, height, 4);
    gfx.generateTexture(key, width, height);
    gfx.destroy();
  }
}
