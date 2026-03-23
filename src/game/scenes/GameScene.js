import { CombatSystem } from "../combat/CombatSystem";
import {
  createPlayerCombatant,
  createCombatantsByTypes,
} from "../combat/combatFactory";
import { ENCOUNTERS } from "../combat/encounterData";
import { snapshotToHudText, buildStatusText } from "../combat/combatPresenter";
import { createHud } from "../ui/createHud";
import { createGameState } from "../state/gameState";
import { createMapFromAscii, detectNearbyTarget } from "../utils/sceneUtils";
import { createInteractionResolver } from "../utils/interactionResolver";
import { saveService } from "../services/saveService";
import { electronBridge } from "../services/electronBridge";
import { fadeIn, fadeToScene } from "../utils/sceneTransition";
import {
  TILE,
  GAME_WIDTH,
  GAME_HEIGHT,
  PLAYER_SPEED,
  CAMERA_LERP,
  INTERACTION_DISTANCE,
} from "../config/gameConfig";

const MAP = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "WGGGGGGGGGGGGGGGGGGGGGGGGGGW",
  "WGGGGGGGGGGGGGGGGGGGGGGGGGGW",
  "WGGGPPPPPPPPPPPGGGGGGGGGGGGW",
  "WGGGPBBBBBBBGPPGGGGGGGGGGGGW",
  "WGGGPBGGGGGBGPPGGGGGGGGGGGGW",
  "WGGGPBGGGGGBGPPGGGWWWWWGGGGW",
  "WGGGPBBBBBBBGPPGGGW~~~WGGGGW",
  "WGGGPPPPNPPPPPPGGGW~~~WGGGGW",
  "WGGGGGGGGGGGGPPGGGW~~~WGGGGW",
  "WGGGGGGGGGGGGPPGGGWWCWWGGGGW",
  "WGGGGGGGGGGGGPPGGGGGGGEGGGGW",
  "WGGGGGGGGGGGGPPPPPPPPPGGGGGW",
  "WGGGGGGGGGGGGGGGGGGGGPGGGGGW",
  "WGGGGGGGGGGGGGGGGGGGGPGGGGGW",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWW",
];

const TEXTURE_MAP = {
  P: "path",
  N: "path",
  C: "path",
  E: "path",
  "~": "water",
  B: "wall",
  W: "wall",
  _default: "grass",
  _solid: ["B", "W", "~"],
};

export class GameScene extends Phaser.Scene {
  constructor() {
    super("GameScene");
  }

  // data.savedData: objeto save cargado por MenuScene (null = nueva partida)
  create(data = {}) {
    const saved = data.savedData ?? null;

    // ── State ──────────────────────────────────────────────────────────────
    this.gameState = createGameState({
      questState: saved?.questState ?? "not-started",
      hasCrystal: saved?.hasCrystal ?? false,
      defeatedEnemies: saved?.defeatedEnemies ?? [],
    });
    this.dialogOpen = false;
    this.nearTarget = null;
    this.isInCombat = false;
    this._pauseOpen = false;
    this.playerCombatant = createPlayerCombatant();
    this.combatSystem = null;
    this.combatEnemySprite = null;
    this.activeEncounter = null;

    if (saved?.playerHp != null) {
      this.playerCombatant.currentHp = saved.playerHp;
    }

    // ── World ──────────────────────────────────────────────────────────────
    this.cameras.main.setBounds(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.physics.world.setBounds(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.walls = createMapFromAscii(this, MAP, TILE, TEXTURE_MAP);
    this.crystalGroup = this.physics.add.staticGroup();
    this.npcGroup = this.physics.add.staticGroup();
    this.enemyGroup = this.physics.add.staticGroup();

    this.player = this.physics.add.sprite(4 * TILE, 10 * TILE, "player");
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(18, 18).setOffset(1, 1);

    this.guardian = this.npcGroup.create(10 * TILE + 16, 8 * TILE + 16, "npc");
    this.guardian.setData("id", "guardian");
    this.guardian.body.setSize(18, 18).setOffset(1, 1);

    // Sólo spawn si el slime no fue derrotado ya en la partida cargada
    const slimeDefeated = this.gameState.hasDefeated("training-slime");
    this.trainingSlime = slimeDefeated
      ? null
      : this.enemyGroup.create(22 * TILE + 16, 11 * TILE + 16, "enemy");
    if (this.trainingSlime) {
      this.trainingSlime.setData("id", "training-slime");
      this.trainingSlime.body.setSize(18, 18).setOffset(1, 1);
    }

    // Sólo spawn si el cristal no fue recogido ni la misión completada
    const crystalGone =
      this.gameState.get().hasCrystal ||
      this.gameState.get().questState === "completed";
    this.crystal = crystalGone
      ? null
      : this.crystalGroup.create(20 * TILE + 16, 10 * TILE + 16, "crystal");
    if (this.crystal) {
      this.crystal.setData("id", "crystal");
    }

    this.physics.add.collider(this.player, this.walls);

    // ── HUD ────────────────────────────────────────────────────────────────
    this.hud = createHud(this);
    this.refreshHud();
    this.updateHelpText();

    // ── Camera ─────────────────────────────────────────────────────────────
    this.cameras.main.startFollow(this.player, true, CAMERA_LERP, CAMERA_LERP);
    this.cameras.main.roundPixels = true;
    this.cameras.main.setZoom(1);

    // ── Input teclado ──────────────────────────────────────────────────────
    this.resolver = this.buildResolver();

    this.keys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      upArrow: Phaser.Input.Keyboard.KeyCodes.UP,
      downArrow: Phaser.Input.Keyboard.KeyCodes.DOWN,
      leftArrow: Phaser.Input.Keyboard.KeyCodes.LEFT,
      rightArrow: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      escape: Phaser.Input.Keyboard.KeyCodes.ESC,
    });

    this.input.keyboard.on("keydown-E", () =>
      this.resolver.resolve(this.getContext()),
    );
    this.input.keyboard.on("keydown-SPACE", () =>
      this.resolver.resolve(this.getContext()),
    );
    this.input.keyboard.on("keydown-ESC", () => this._onEsc());
    this.input.keyboard.on("keydown-F11", () => this._toggleFullScreen());

    // ── Input mando ────────────────────────────────────────────────────────
    this.input.gamepad?.on("down", (_pad, button) => {
      if (button.index === 0) this.resolver.resolve(this.getContext()); // botón A / Cruz
    });

    // ── Debug overlay (solo en desarrollo) — esquina inferior derecha ─────
    if (import.meta.env.DEV) {
      this._debugText = this.add
        .text(GAME_WIDTH - 4, GAME_HEIGHT - 4, "", {
          fontFamily: "monospace",
          fontSize: "11px",
          color: "#ffff00",
          backgroundColor: "#00000099",
          padding: { x: 3, y: 2 },
        })
        .setOrigin(1, 1)
        .setScrollFactor(0)
        .setDepth(1000);
    }

    fadeIn(this, 300);
    // Intro solo en partida nueva (saved === null)
    if (saved === null) this.showIntro();
  }

  // ── Helpers sistema ────────────────────────────────────────────────────

  async _saveGame() {
    const s = this.gameState.get();
    await saveService.save({
      questState: s.questState,
      hasCrystal: s.hasCrystal,
      defeatedEnemies: [...s.defeatedEnemies],
      playerHp: this.playerCombatant.currentHp,
    });
  }

  async _toggleFullScreen() {
    const current = await electronBridge.getFullScreen();
    await electronBridge.setFullScreen(!current);
  }

  // ── ESC: cierra diálogo / pausa ────────────────────────────────────────

  _onEsc() {
    if (this.isInCombat) return; // ESC ignorado en combate
    if (this.dialogOpen) {
      this.closeDialog();
      return;
    }
    if (this._pauseOpen) {
      this._closePause();
      return;
    }
    this._openPause();
  }

  _openPause() {
    if (this._pauseOpen) return;
    this._pauseOpen = true;
    this.physics.pause();

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const pw = 280,
      ph = 160;
    const T = { fontFamily: "monospace" };

    this._pauseCont = this.add.container(0, 0).setDepth(500);

    // Backdrop
    this._pauseCont.add(
      this.add
        .rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.55)
        .setScrollFactor(0),
    );
    // Panel
    this._pauseCont.add(
      this.add
        .rectangle(cx, cy, pw, ph, 0x0c1e2c, 0.96)
        .setStrokeStyle(1, 0x2a5068)
        .setScrollFactor(0),
    );
    // Título
    this._pauseCont.add(
      this.add
        .text(cx, cy - ph / 2 + 22, "PAUSA", {
          ...T,
          fontSize: "20px",
          color: "#dde8ee",
        })
        .setOrigin(0.5)
        .setScrollFactor(0),
    );

    const btnStyle = { ...T, fontSize: "16px", color: "#8ab8cc" };
    const btnStyleAlt = { ...T, fontSize: "16px", color: "#c07070" };

    // Botón Reanudar
    const btnResume = this.add
      .text(cx, cy + 10, "Reanudar  (ESC)", btnStyle)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    btnResume.on("pointerover", () =>
      btnResume.setStyle({ ...btnStyle, color: "#ffffff" }),
    );
    btnResume.on("pointerout", () => btnResume.setStyle(btnStyle));
    btnResume.on("pointerdown", () => this._closePause());
    this._pauseCont.add(btnResume);

    // Botón Menú principal
    const btnMenu = this.add
      .text(cx, cy + 48, "Menú principal", btnStyleAlt)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    btnMenu.on("pointerover", () =>
      btnMenu.setStyle({ ...btnStyleAlt, color: "#ff8888" }),
    );
    btnMenu.on("pointerout", () => btnMenu.setStyle(btnStyleAlt));
    btnMenu.on("pointerdown", () => this._goToMenu());
    this._pauseCont.add(btnMenu);
  }

  _closePause() {
    if (!this._pauseOpen) return;
    this._pauseOpen = false;
    this.physics.resume();
    this._pauseCont?.destroy();
    this._pauseCont = null;
  }

  _goToMenu() {
    this._pauseOpen = false;
    this._pauseCont?.destroy();
    this._pauseCont = null;
    fadeToScene(this, "MenuScene", {}, 400);
  }

  buildResolver() {
    const resolver = createInteractionResolver();

    resolver.register({
      priority: 100,
      condition: (ctx) => ctx.isInCombat,
      action: () => this.handleCombatAction(),
    });

    resolver.register({
      priority: 90,
      condition: (ctx) => ctx.dialogOpen,
      action: () => this.closeDialog(),
    });

    resolver.register({
      priority: 80,
      condition: (ctx) => ctx.nearTarget === "guardian",
      action: () => this.interactGuardian(),
    });

    resolver.register({
      priority: 70,
      condition: (ctx) =>
        ctx.nearTarget === "crystal" && !this.gameState.get().hasCrystal,
      action: () => this.collectCrystal(),
    });

    resolver.register({
      priority: 60,
      condition: (ctx) => ctx.nearTarget === "training-slime",
      action: () => this.startCombatEncounter("training-slime"),
    });

    return resolver;
  }

  getContext() {
    return {
      isInCombat: this.isInCombat,
      dialogOpen: this.dialogOpen,
      nearTarget: this.nearTarget,
    };
  }

  // ── Scene events ────────────────────────────────────────────────────────────

  showIntro() {
    this.dialogOpen = true;
    this.hud.showDialog(
      "Has llegado al Campamento Niebla. El guardián busca un cristal de energía perdido al este. También hay un slime rondando la ruta. Acércate y pulsa E.",
    );
    this.updateHelpText();
  }

  // ── Combat ──────────────────────────────────────────────────────────────────

  handleCombatAction() {
    if (!this.combatSystem || !this.combatSystem.isPlayersTurn()) return;
    const target = this.combatSystem.enemies.find((e) => e.isAlive);
    if (!target) return;
    this.applyCombatSnapshot(
      this.combatSystem.performAttack(this.playerCombatant.id, target.id),
    );
  }

  startCombatEncounter(encounterId) {
    const encounter = ENCOUNTERS[encounterId];
    if (!encounter || this.isInCombat) return;

    const sprite = encounterId === "training-slime" ? this.trainingSlime : null;
    if (!sprite?.active) return;

    this.isInCombat = true;
    this.dialogOpen = false;
    this.hud.hideDialog();
    this.combatEnemySprite = sprite;
    this.activeEncounter = encounter;
    this.combatSystem = new CombatSystem({
      player: this.playerCombatant,
      enemies: createCombatantsByTypes(encounter.enemyTypes),
    });

    this.player.setTint(0xffffff);
    sprite.setTint(0xff9f9f);
    this.applyCombatSnapshot(this.combatSystem.createSnapshot());
  }

  applyCombatSnapshot(snapshot) {
    if (!this.combatSystem) return;

    this.playerCombatant.currentHp = snapshot.player.currentHp;
    this.playerCombatant.isAlive = snapshot.player.isAlive;

    this.hud.showCombat(snapshotToHudText(snapshot));
    this.refreshHud();
    this.updateHelpText();

    if (!snapshot.finished) {
      if (!this.combatSystem.isPlayersTurn()) {
        this.time.delayedCall(380, () => {
          if (
            !this.combatSystem ||
            this.combatSystem.finished ||
            this.combatSystem.isPlayersTurn()
          )
            return;
          this.applyCombatSnapshot(this.combatSystem.performEnemyTurn());
        });
      }
      return;
    }

    snapshot.winner === "player"
      ? this.finishCombatVictory()
      : this.finishCombatDefeat();
  }

  finishCombatVictory() {
    const encounter = this.activeEncounter;
    this.isInCombat = false;
    this.gameState.defeatEnemy(encounter.id);
    if (this.combatEnemySprite?.active) this.combatEnemySprite.destroy();
    if (
      this.trainingSlime === this.combatEnemySprite ||
      encounter.id === "training-slime"
    ) {
      this.trainingSlime = null;
    }
    this.combatEnemySprite = null;
    this.combatSystem = null;
    this.activeEncounter = null;
    this.hud.hideCombat();
    this.hud.showDialog(encounter.victoryText);
    this.dialogOpen = true;
    this.refreshHud();
    this.updateHelpText();
    this.cameras.main.shake(180, 0.004);
    this._saveGame();
  }

  finishCombatDefeat() {
    const encounter = this.activeEncounter;
    this.isInCombat = false;
    this.playerCombatant.currentHp = this.playerCombatant.stats.maxHp;
    this.playerCombatant.isAlive = true;
    this.player.setPosition(4 * TILE, 10 * TILE);
    this.player.setVelocity(0, 0);
    this.combatEnemySprite?.clearTint();
    this.combatEnemySprite = null;
    this.combatSystem = null;
    this.activeEncounter = null;
    this.hud.hideCombat();
    this.hud.showDialog(encounter.defeatText);
    this.dialogOpen = true;
    this.refreshHud();
    this.updateHelpText();
    this.cameras.main.flash(250, 255, 80, 80);
    this._saveGame();
  }

  // ── World interactions ──────────────────────────────────────────────────────

  interactGuardian() {
    this.dialogOpen = true;
    const s = this.gameState.get();

    if (s.questState === "not-started") {
      this.gameState.setQuestState("started");
      this.hud.showDialog(
        "Guardián: Necesito el cristal azul del bosque. Está junto al agua del este. Cuidado con el slime. Tráemelo y abriré la ruta del campamento.",
      );
      this.refreshHud();
      this.updateHelpText();
      return;
    }

    if (s.questState === "started" && !s.hasCrystal) {
      this.hud.showDialog(
        "Guardián: Sigue el camino hacia el este. Lo verás brillando junto al agua. Si el slime te corta el paso, ataca primero.",
      );
      return;
    }

    if (s.questState === "started" && s.hasCrystal) {
      this.gameState.setQuestState("completed");
      this.gameState.setHasCrystal(false);
      this.hud.showDialog(
        "Guardián: Perfecto. El campamento vuelve a tener energía. Misión completada. Ahora la base también soporta combate escalable.",
      );
      this.refreshHud();
      this.updateHelpText();
      this.spawnCelebration();
      this._saveGame();
      return;
    }

    this.hud.showDialog(
      "Guardián: Buen trabajo. El siguiente paso natural es añadir habilidades, más enemigos y botín.",
    );
  }

  collectCrystal() {
    this.gameState.setHasCrystal(true);
    this.crystal.destroy();
    this.crystal = null;
    this.dialogOpen = true;
    this.hud.showDialog(
      "Has recogido el cristal de energía. Vuelve con el guardián.",
    );
    this.refreshHud();
    this.updateHelpText();
    this.cameras.main.flash(250, 120, 200, 255);
    this._saveGame();
  }

  spawnCelebration() {
    const particles = this.add.particles(
      this.player.x,
      this.player.y,
      "crystal",
      {
        speed: { min: 30, max: 110 },
        scale: { start: 0.9, end: 0 },
        lifespan: 900,
        quantity: 18,
        tint: [0xb388ff, 0x4ecdc4, 0xffc857],
        emitting: false,
      },
    );
    particles.explode(24);
  }

  closeDialog() {
    if (this.isInCombat) return;
    this.dialogOpen = false;
    this.hud.hideDialog();
    this.updateHelpText();
  }

  // ── HUD helpers ─────────────────────────────────────────────────────────────

  refreshHud() {
    const s = this.gameState.get();
    this.hud.setStatus(
      buildStatusText({
        zone: "Campamento Niebla",
        questState: s.questState,
        hasCrystal: s.hasCrystal,
        playerHp: this.playerCombatant.currentHp,
        playerMaxHp: this.playerCombatant.stats.maxHp,
        defeatedEnemies: s.defeatedEnemies,
      }),
    );
  }

  updateHelpText() {
    if (this.isInCombat) {
      this.hud.setHelp("Combate: E / ESPACIO para atacar");
      return;
    }
    if (this.nearTarget === "training-slime") {
      this.hud.setHelp("Slime detectado: E / ESPACIO para iniciar combate");
      return;
    }
    if (this.dialogOpen) {
      this.hud.setHelp("Diálogo: E / ESPACIO para continuar · ESC para cerrar");
      return;
    }
    this.hud.setHelp("Mover: WASD / flechas · Interactuar: E o ESPACIO");
  }

  // ── Proximity detection ─────────────────────────────────────────────────

  refreshNearbyTarget() {
    this.nearTarget = detectNearbyTarget(
      this.player,
      [
        {
          sprite: this.guardian,
          id: "guardian",
          distance: INTERACTION_DISTANCE.npc,
        },
        this.trainingSlime && {
          sprite: this.trainingSlime,
          id: "training-slime",
          distance: INTERACTION_DISTANCE.enemy,
        },
        this.crystal && {
          sprite: this.crystal,
          id: "crystal",
          distance: INTERACTION_DISTANCE.item,
        },
      ].filter(Boolean),
    );
  }

  // ── Update loop ─────────────────────────────────────────────────────────

  update() {
    if (!this.isInCombat) this.refreshNearbyTarget();
    this.updateHelpText();

    const speed = this.dialogOpen || this.isInCombat ? 0 : PLAYER_SPEED;
    let vx = 0;
    let vy = 0;

    // Teclado
    if (this.keys.left.isDown || this.keys.leftArrow.isDown) vx = -speed;
    else if (this.keys.right.isDown || this.keys.rightArrow.isDown) vx = speed;
    if (this.keys.up.isDown || this.keys.upArrow.isDown) vy = -speed;
    else if (this.keys.down.isDown || this.keys.downArrow.isDown) vy = speed;

    // Mando (stick izq + Dpad); se combina con teclado, el mayor gana
    const gp = this.input.gamepad?.getPad(0);
    if (gp && speed > 0) {
      const lx = gp.leftStick?.x ?? 0;
      const ly = gp.leftStick?.y ?? 0;
      if (Math.abs(lx) > 0.15) vx = lx * speed;
      if (Math.abs(ly) > 0.15) vy = ly * speed;
      if (gp.left) vx = -speed;
      if (gp.right) vx = speed;
      if (gp.up) vy = -speed;
      if (gp.down) vy = speed;
    }

    this.player.setVelocity(vx, vy);
    this.player.body.velocity.normalize().scale(speed);

    // Debug overlay (solo en DEV)
    if (this._debugText) {
      this._debugText.setText(
        `FPS ${Math.floor(this.game.loop.actualFps)} | ${this.scene.key} | x${Math.floor(this.player.x)} y${Math.floor(this.player.y)}`,
      );
    }

    if (this.isInCombat) {
      this.player.setTint(0xffe66d);
      return;
    }

    const s = this.gameState.get();
    this.player.setTint(
      vx !== 0 || vy !== 0
        ? s.hasCrystal
          ? 0xb388ff
          : 0xffffff
        : s.hasCrystal
          ? 0xdcc6ff
          : 0xffffff,
    );
  }
}
