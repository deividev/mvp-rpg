import { CombatSystem } from '../combat/CombatSystem';
import { createPlayerCombatant, createSlimeCombatant } from '../combat/combatFactory';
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
  'WGGGGGGGGGGGGPPGGGGGGGEGGGGW',
  'WGGGGGGGGGGGGPPPPPPPPPGGGGGW',
  'WGGGGGGGGGGGGGGGGGGGGPGGGGGW',
  'WGGGGGGGGGGGGGGGGGGGGPGGGGGW',
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWW'
];
const WORLD_WIDTH = MAP[0].length * TILE;
const WORLD_HEIGHT = MAP.length * TILE;

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.questState = 'not-started';
    this.hasCrystal = false;
    this.dialogOpen = false;
    this.nearTarget = null;
    this.isInCombat = false;
    this.defeatedEnemies = new Set();
    this.playerCombatant = createPlayerCombatant();
    this.combatSystem = null;
    this.combatEnemySprite = null;

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.walls = this.physics.add.staticGroup();
    this.crystalGroup = this.physics.add.staticGroup();
    this.npcGroup = this.physics.add.staticGroup();
    this.enemyGroup = this.physics.add.staticGroup();
    this.createMap();

    this.player = this.physics.add.sprite(4 * TILE, 10 * TILE, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(18, 18).setOffset(1, 1);

    this.guardian = this.npcGroup.create(10 * TILE + 16, 8 * TILE + 16, 'npc');
    this.guardian.setData('id', 'guardian');
    this.guardian.body.setSize(18, 18).setOffset(1, 1);

    this.crystal = this.crystalGroup.create(20 * TILE + 16, 10 * TILE + 16, 'crystal');
    this.crystal.setData('id', 'crystal');

    this.trainingSlime = this.enemyGroup.create(22 * TILE + 16, 11 * TILE + 16, 'enemy');
    this.trainingSlime.setData('id', 'training-slime');
    this.trainingSlime.setData('label', 'Slime verde');
    this.trainingSlime.body.setSize(18, 18).setOffset(1, 1);

    this.physics.add.collider(this.player, this.walls);

    this.hud = createHud(this);
    this.updateStatus();
    this.updateHelpText();

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.roundPixels = true;
    this.cameras.main.setZoom(1);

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

    this.input.keyboard.on('keydown-E', () => this.handlePrimaryAction());
    this.input.keyboard.on('keydown-SPACE', () => this.handlePrimaryAction());
    this.input.keyboard.on('keydown-ESC', () => this.closeDialog());

    this.showIntro();
  }

  createMap() {
    MAP.forEach((row, rowIndex) => {
      row.split('').forEach((cell, colIndex) => {
        const x = colIndex * TILE + 16;
        const y = rowIndex * TILE + 16;

        let texture = 'grass';
        if (cell === 'P' || cell === 'N' || cell === 'C' || cell === 'E') texture = 'path';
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
    this.hud.showDialog('Has llegado al Campamento Niebla. El guardián busca un cristal de energía perdido al este. También hay un slime rondando la ruta. Acércate y pulsa E.');
  }

  handlePrimaryAction() {
    if (this.isInCombat) {
      this.handleCombatAction();
      return;
    }

    this.handleInteraction();
  }

  handleInteraction() {
    if (this.dialogOpen) {
      this.closeDialog();
      return;
    }

    if (this.nearTarget === 'guardian') {
      this.interactGuardian();
      return;
    }

    if (this.nearTarget === 'crystal' && !this.hasCrystal) {
      this.collectCrystal();
      return;
    }

    if (this.nearTarget === 'training-slime') {
      this.startCombatEncounter();
      return;
    }
  }

  handleCombatAction() {
    if (!this.combatSystem || !this.combatSystem.isPlayersTurn()) {
      return;
    }

    const target = this.combatSystem.enemies.find((enemy) => enemy.isAlive);

    if (!target) return;

    const result = this.combatSystem.performAttack(this.playerCombatant.id, target.id);
    this.applyCombatSnapshot(result);
  }

  startCombatEncounter() {
    if (!this.trainingSlime?.active || this.isInCombat) return;

    this.isInCombat = true;
    this.dialogOpen = false;
    this.hud.hideDialog();
    this.combatEnemySprite = this.trainingSlime;
    this.combatSystem = new CombatSystem({
      player: this.playerCombatant,
      enemies: [createSlimeCombatant()],
    });

    this.player.setTint(0xffffff);
    this.trainingSlime.setTint(0xff9f9f);
    this.applyCombatSnapshot(this.combatSystem.createSnapshot());
  }

  applyCombatSnapshot(snapshot) {
    if (!this.combatSystem) return;

    this.playerCombatant.currentHp = snapshot.player.currentHp;
    this.playerCombatant.isAlive = snapshot.player.isAlive;

    this.updateCombatHud(snapshot);
    this.updateStatus();
    this.updateHelpText();

    if (!snapshot.finished) {
      if (!this.combatSystem.isPlayersTurn()) {
        this.time.delayedCall(380, () => {
          if (!this.combatSystem || this.combatSystem.finished || this.combatSystem.isPlayersTurn()) {
            return;
          }

          const enemyResult = this.combatSystem.performEnemyTurn();
          this.applyCombatSnapshot(enemyResult);
        });
      }
      return;
    }

    if (snapshot.winner === 'player') {
      this.finishCombatVictory();
      return;
    }

    this.finishCombatDefeat();
  }

  finishCombatVictory() {
    this.isInCombat = false;
    this.defeatedEnemies.add('training-slime');

    if (this.combatEnemySprite?.active) {
      this.combatEnemySprite.destroy();
    }

    this.combatEnemySprite = null;
    this.combatSystem = null;
    this.hud.showDialog('Has derrotado al slime verde. Ya existe el flujo base de combate para escalar a habilidades, varios enemigos e inventario.');
    this.dialogOpen = true;
    this.hud.hideCombat();
    this.updateStatus();
    this.updateHelpText();
    this.cameras.main.shake(180, 0.004);
  }

  finishCombatDefeat() {
    this.isInCombat = false;
    this.playerCombatant.currentHp = this.playerCombatant.stats.maxHp;
    this.playerCombatant.isAlive = true;
    this.player.setPosition(4 * TILE, 10 * TILE);
    this.player.setVelocity(0, 0);
    this.combatEnemySprite?.clearTint();
    this.combatEnemySprite = null;
    this.combatSystem = null;
    this.hud.hideCombat();
    this.hud.showDialog('El slime te ha derrotado. Vuelves al campamento para reintentarlo.');
    this.dialogOpen = true;
    this.updateStatus();
    this.updateHelpText();
    this.cameras.main.flash(250, 255, 80, 80);
  }

  updateCombatHud(snapshot) {
    const enemy = snapshot.enemies[0];
    const actionText = snapshot.finished
      ? 'Combate resuelto.'
      : snapshot.activeCombatant?.team === 'player'
        ? 'Acción disponible: ATACAR (E / ESPACIO)'
        : 'Turno enemigo...';

    this.hud.showCombat([
      'COMBATE',
      `${snapshot.player.name}: ${snapshot.player.currentHp}/${snapshot.player.stats.maxHp} HP`,
      `${enemy.name}: ${enemy.currentHp}/${enemy.stats.maxHp} HP`,
      actionText,
      ...snapshot.log,
    ].join('\n'));
  }

  interactGuardian() {
    this.dialogOpen = true;

    if (this.questState === 'not-started') {
      this.questState = 'started';
      this.hud.showDialog('Guardián: Necesito el cristal azul del bosque. Está junto al agua del este. Cuidado con el slime. Tráemelo y abriré la ruta del campamento.');
      this.updateStatus();
      this.updateHelpText();
      return;
    }

    if (this.questState === 'started' && !this.hasCrystal) {
      this.hud.showDialog('Guardián: Sigue el camino hacia el este. Lo verás brillando junto al agua. Si el slime te corta el paso, ataca primero.');
      return;
    }

    if (this.questState === 'started' && this.hasCrystal) {
      this.questState = 'completed';
      this.hasCrystal = false;
      this.hud.showDialog('Guardián: Perfecto. El campamento vuelve a tener energía. Misión completada. Ahora la base también soporta combate escalable.');
      this.updateStatus();
      this.updateHelpText();
      this.spawnCelebration();
      return;
    }

    this.hud.showDialog('Guardián: Buen trabajo. El siguiente paso natural es añadir habilidades, más enemigos y botín.');
  }

  collectCrystal() {
    this.hasCrystal = true;
    this.crystal.destroy();
    this.dialogOpen = true;
    this.hud.showDialog('Has recogido el cristal de energía. Vuelve con el guardián.');
    this.updateStatus();
    this.updateHelpText();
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
    if (this.isInCombat) return;
    this.dialogOpen = false;
    this.hud.hideDialog();
    this.updateHelpText();
  }

  updateStatus() {
    const lines = [
      'Zona: Campamento Niebla',
      `Misión: ${this.getQuestLabel()}`,
      `Cristal: ${this.hasCrystal ? 'Sí' : 'No'}`,
      `Vida: ${this.playerCombatant.currentHp}/${this.playerCombatant.stats.maxHp}`,
      `Enemigo: ${this.defeatedEnemies.has('training-slime') ? 'Slime derrotado' : 'Slime activo'}`,
    ];
    this.hud.setStatus(lines.join('\n'));
  }

  updateHelpText() {
    if (this.isInCombat) {
      this.hud.setHelp('Combate: E / ESPACIO para atacar');
      return;
    }

    if (this.nearTarget === 'training-slime') {
      this.hud.setHelp('Slime detectado: E / ESPACIO para iniciar combate');
      return;
    }

    if (this.dialogOpen) {
      this.hud.setHelp('Diálogo: E / ESPACIO para continuar · ESC para cerrar');
      return;
    }

    this.hud.setHelp('Mover: WASD / flechas · Interactuar: E o ESPACIO');
  }

  getQuestLabel() {
    if (this.questState === 'not-started') return 'Hablar con el guardián';
    if (this.questState === 'started' && !this.hasCrystal) return 'Buscar el cristal al este';
    if (this.questState === 'started' && this.hasCrystal) return 'Entregar cristal al guardián';
    return 'Completada';
  }

  refreshNearbyTarget() {
    this.nearTarget = null;

    if (this.isInCombat) return;

    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.guardian.x, this.guardian.y) < 36) {
      this.nearTarget = 'guardian';
      return;
    }

    if (this.trainingSlime?.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.trainingSlime.x, this.trainingSlime.y) < 34) {
      this.nearTarget = 'training-slime';
      return;
    }

    if (this.crystal && this.crystal.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, this.crystal.x, this.crystal.y) < 28) {
      this.nearTarget = 'crystal';
    }
  }

  update() {
    this.refreshNearbyTarget();
    this.updateHelpText();

    const speed = this.dialogOpen || this.isInCombat ? 0 : 150;
    let velocityX = 0;
    let velocityY = 0;

    if (this.keys.left.isDown || this.keys.leftArrow.isDown) velocityX = -speed;
    else if (this.keys.right.isDown || this.keys.rightArrow.isDown) velocityX = speed;

    if (this.keys.up.isDown || this.keys.upArrow.isDown) velocityY = -speed;
    else if (this.keys.down.isDown || this.keys.downArrow.isDown) velocityY = speed;

    this.player.setVelocity(velocityX, velocityY);
    this.player.body.velocity.normalize().scale(speed);

    if (this.isInCombat) {
      this.player.setTint(0xffe66d);
      return;
    }

    if (velocityX !== 0 || velocityY !== 0) {
      this.player.setTint(this.hasCrystal ? 0xb388ff : 0xffffff);
    } else {
      this.player.setTint(this.hasCrystal ? 0xdcc6ff : 0xffffff);
    }
  }
}
