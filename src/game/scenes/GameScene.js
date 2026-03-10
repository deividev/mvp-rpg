import { createHud } from '../ui/createHud';

const TILE = 32;
const MAP = [
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  'WGGGGGGGGGGGGGGGGGGGGGGGGGGW',
  'WGGGGGGGGGGGGGGGGGGGGGGGGGGW',
  'WGGGPPPPPPPPPPPGGGGGGGGGGGGW',
  'WGGGPBBBBBBBGPPGGGGGGGGGGGGW',
  'WGGGPBGGGGGBGPPGGGGGGGGGGGGW',
  'WGGGPBGGGGGBGPPGGGWWWWWGGGGW',
  'WGGGPBBBBBBBGPPGGGW~~~WGGGGW',
  'WGGGPPPPNPPPPPPGGGW~~~WGGGGW',
  'WGGGGGGGGGGGGPPGGGW~~~WGGGGW',
  'WGGGGGGGGGGGGPPGGGWWCWWGGGGW',
  'WGGGGGGGGGGGGPPGGGGGGGGGGGGW',
  'WGGGGGGGGGGGGPPPPPPPPPGGGGGW',
  'WGGGGGGGGGGGGGGGGGGGGPGGGGGW',
  'WGGGGGGGGGGGGGGGGGGGGPGGGGGW',
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWW'
];

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.questState = 'not-started';
    this.hasCrystal = false;
    this.dialogOpen = false;
    this.nearTarget = null;

    this.cameras.main.setBounds(0, 0, MAP[0].length * TILE, MAP.length * TILE);
    this.physics.world.setBounds(0, 0, MAP[0].length * TILE, MAP.length * TILE);

    this.walls = this.physics.add.staticGroup();
    this.crystalGroup = this.physics.add.staticGroup();
    this.npcGroup = this.physics.add.staticGroup();
    this.createMap();

    this.player = this.physics.add.sprite(4 * TILE, 10 * TILE, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(18, 18).setOffset(1, 1);

    this.guardian = this.npcGroup.create(10 * TILE + 16, 8 * TILE + 16, 'npc');
    this.guardian.setData('id', 'guardian');
    this.guardian.body.setSize(18, 18).setOffset(1, 1);

    this.crystal = this.crystalGroup.create(20 * TILE + 16, 10 * TILE + 16, 'crystal');
    this.crystal.setData('id', 'crystal');

    this.physics.add.collider(this.player, this.walls);

    this.hud = createHud(this);
    this.updateStatus();

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setZoom(1.4);

    this.keys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      upArrow: Phaser.Input.Keyboard.KeyCodes.UP,
      downArrow: Phaser.Input.Keyboard.KeyCodes.DOWN,
      leftArrow: Phaser.Input.Keyboard.KeyCodes.LEFT,
      rightArrow: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      escape: Phaser.Input.Keyboard.KeyCodes.ESC,
    });

    this.input.keyboard.on('keydown-E', () => this.handleInteraction());
    this.input.keyboard.on('keydown-SPACE', () => this.handleInteraction());
    this.input.keyboard.on('keydown-ESC', () => this.closeDialog());

    this.showIntro();
  }

  createMap() {
    MAP.forEach((row, rowIndex) => {
      row.split('').forEach((cell, colIndex) => {
        const x = colIndex * TILE + 16;
        const y = rowIndex * TILE + 16;

        let texture = 'grass';
        if (cell === 'P' || cell === 'N' || cell === 'C') texture = 'path';
        if (cell === '~') texture = 'water';
        if (cell === 'B' || cell === 'W') texture = 'wall';

        this.add.image(x, y, texture).setDepth(0);

        if (cell === 'B' || cell === 'W' || cell === '~') {
          this.walls.create(x, y, 'wall').setVisible(false).refreshBody();
        }
      });
    });
  }

  showIntro() {
    this.dialogOpen = true;
    this.hud.showDialog('Has llegado al Campamento Niebla. El guardián busca un cristal de energía perdido al este. Acércate y pulsa E.');
  }

  handleInteraction() {
    if (this.nearTarget === 'guardian') {
      this.interactGuardian();
      return;
    }

    if (this.nearTarget === 'crystal' && !this.hasCrystal) {
      this.collectCrystal();
      return;
    }

    if (this.dialogOpen) {
      this.closeDialog();
    }
  }

  interactGuardian() {
    this.dialogOpen = true;

    if (this.questState === 'not-started') {
      this.questState = 'started';
      this.hud.showDialog('Guardián: Necesito el cristal azul del bosque. Está junto al agua del este. Tráemelo y abriré la ruta del campamento.');
      this.updateStatus();
      return;
    }

    if (this.questState === 'started' && !this.hasCrystal) {
      this.hud.showDialog('Guardián: Sigue el camino hacia el este. Lo verás brillando junto al agua.');
      return;
    }

    if (this.questState === 'started' && this.hasCrystal) {
      this.questState = 'completed';
      this.hasCrystal = false;
      this.hud.showDialog('Guardián: Perfecto. El campamento vuelve a tener energía. Misión completada. Mañana aquí puede empezar el combate o la siguiente zona.');
      this.updateStatus();
      this.spawnCelebration();
      return;
    }

    this.hud.showDialog('Guardián: Gracias otra vez. La vertical slice ya tiene un bucle básico funcional.');
  }

  collectCrystal() {
    this.hasCrystal = true;
    this.crystal.destroy();
    this.dialogOpen = true;
    this.hud.showDialog('Has recogido el cristal de energía. Vuelve con el guardián.');
    this.updateStatus();
    this.cameras.main.flash(250, 120, 200, 255);
  }

  spawnCelebration() {
    const particles = this.add.particles(this.player.x, this.player.y, 'crystal', {
      speed: { min: 30, max: 110 },
      scale: { start: 0.9, end: 0 },
      lifespan: 900,
      quantity: 18,
      tint: [0xb388ff, 0x4ecdc4, 0xffc857],
      emitting: false,
    });

    particles.explode(24);
  }

  closeDialog() {
    this.dialogOpen = false;
    this.hud.hideDialog();
  }

  updateStatus() {
    const lines = [
      'Zona: Campamento Niebla',
      `Misión: ${this.getQuestLabel()}`,
      `Cristal: ${this.hasCrystal ? 'Sí' : 'No'}`,
    ];
    this.hud.setStatus(lines.join('\n'));
  }

  getQuestLabel() {
    if (this.questState === 'not-started') return 'Hablar con el guardián';
    if (this.questState === 'started' && !this.hasCrystal) return 'Buscar el cristal al este';
    if (this.questState === 'started' && this.hasCrystal) return 'Entregar cristal al guardián';
    return 'Completada';
  }

  refreshNearbyTarget() {
    this.nearTarget = null;

    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.guardian.x, this.guardian.y) < 36) {
      this.nearTarget = 'guardian';
      return;
    }

    if (this.crystal && this.crystal.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.crystal.x, this.crystal.y) < 28) {
      this.nearTarget = 'crystal';
    }
  }

  update() {
    this.refreshNearbyTarget();

    const speed = this.dialogOpen ? 0 : 150;
    let velocityX = 0;
    let velocityY = 0;

    if (this.keys.left.isDown || this.keys.leftArrow.isDown) velocityX = -speed;
    else if (this.keys.right.isDown || this.keys.rightArrow.isDown) velocityX = speed;

    if (this.keys.up.isDown || this.keys.upArrow.isDown) velocityY = -speed;
    else if (this.keys.down.isDown || this.keys.downArrow.isDown) velocityY = speed;

    this.player.setVelocity(velocityX, velocityY);
    this.player.body.velocity.normalize().scale(speed);

    if (velocityX !== 0 || velocityY !== 0) {
      this.player.setTint(this.hasCrystal ? 0xb388ff : 0xffffff);
    } else {
      this.player.setTint(this.hasCrystal ? 0xdcc6ff : 0xffffff);
    }
  }
}
