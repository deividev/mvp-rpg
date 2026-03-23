import Phaser from "phaser";
import { GAME_WIDTH, GAME_HEIGHT } from "../config/gameConfig.js";
import {
  settingsService,
  DISPLAY_MODES,
  WINDOW_RESOLUTIONS,
} from "../services/settingsService.js";
import { saveService } from "../services/saveService.js";
import { electronBridge } from "../services/electronBridge.js";
import { audioService } from "../audio/audioService.js";
import { fadeIn, fadeToScene } from "../utils/sceneTransition.js";

const T = { fontFamily: "monospace" };
const MENU_IDLE = { ...T, fontSize: "22px", color: "#8ab8cc" };
const MENU_ACTIVE = { ...T, fontSize: "24px", color: "#ffffff" };
const LABEL_S = { ...T, fontSize: "14px", color: "#6a9aaa" };
const VALUE_S = { ...T, fontSize: "14px", color: "#dde8ee" };
const BTN_OK = { ...T, fontSize: "16px", color: "#4ec97a" };
const BTN_KO = { ...T, fontSize: "16px", color: "#c05050" };

export class MenuScene extends Phaser.Scene {
  constructor() {
    super("MenuScene");
  }

  create() {
    this._state = "menu";
    this._selectedIndex = 0;
    this._menuItems = [];
    this._menuObjects = [];
    this._settingsCont = null;
    this._settings = null;
    this._hasSave = false;

    // Fondo inmediato antes de que lleguen los datos async
    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x081018,
    );

    this._initAsync();
  }

  async _initAsync() {
    this._settings = await settingsService.load();
    this._hasSave = await saveService.exists();

    audioService.init(this);
    audioService.applySettings(this._settings);
    // audioService.playBgm('bgm-menu'); // descomentar en Fase 2

    this._buildTitle();
    this._buildMenu();
    this._buildVersionLabel();
    this._registerInput();
    fadeIn(this, 400);
  }

  // ── Fondo / título ────────────────────────────────────────────────────────

  _buildTitle() {
    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT * 0.2, "MVP RPG", {
        ...T,
        fontSize: "44px",
        color: "#dde8ee",
        stroke: "#1a3a4a",
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT * 0.2 + 54, "Campamento Niebla", {
        ...T,
        fontSize: "15px",
        color: "#3a6a7a",
      })
      .setOrigin(0.5);
  }

  // ── Menú principal ────────────────────────────────────────────────────────

  _buildMenu() {
    this._menuObjects.forEach((o) => o.destroy());
    this._menuObjects = [];
    this._menuItems = [];

    if (this._hasSave) {
      this._menuItems.push({
        label: "Continuar",
        action: () => this._continueGame(),
      });
    }
    this._menuItems.push({
      label: "Nueva partida",
      action: () => this._startNewGame(),
    });
    this._menuItems.push({
      label: "Ajustes",
      action: () => this._openSettings(),
    });
    if (electronBridge.isElectron) {
      this._menuItems.push({
        label: "Salir",
        action: () => electronBridge.quitApp(),
      });
    }

    const startY = GAME_HEIGHT * 0.46;
    const step = 44;

    this._menuItems.forEach((item, i) => {
      const obj = this.add
        .text(GAME_WIDTH / 2, startY + i * step, item.label, MENU_IDLE)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      obj.on("pointerover", () => {
        this._selectedIndex = i;
        this._refreshSelection();
      });
      obj.on("pointerdown", () => item.action());
      this._menuObjects.push(obj);
    });

    this._selectedIndex = 0;
    this._refreshSelection();
  }

  _refreshSelection() {
    this._menuObjects.forEach((obj, i) => {
      const active = i === this._selectedIndex;
      obj.setStyle(active ? MENU_ACTIVE : MENU_IDLE);
      obj.setX(GAME_WIDTH / 2 + (active ? 6 : 0));
    });
  }

  _buildVersionLabel() {
    electronBridge.getVersion().then((v) => {
      if (!this.scene.isActive("MenuScene")) return;
      this.add
        .text(GAME_WIDTH - 8, GAME_HEIGHT - 8, `v${v}`, {
          ...T,
          fontSize: "11px",
          color: "#223344",
        })
        .setOrigin(1, 1);
    });
  }

  // ── Panel de ajustes ──────────────────────────────────────────────────────

  _openSettings() {
    this._state = "settings";
    this._settingsCont?.destroy();
    this._settingsCont = this._buildSettingsPanel();
  }

  _buildSettingsPanel() {
    const pw = 440,
      ph = 300;
    const px = (GAME_WIDTH - pw) / 2;
    const py = (GAME_HEIGHT - ph) / 2;
    const cx = px + pw / 2;

    const cont = this.add.container(0, 0);

    // Backdrop semitransparente
    cont.add(
      this.add.rectangle(
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        GAME_WIDTH,
        GAME_HEIGHT,
        0x000000,
        0.6,
      ),
    );

    // Panel
    cont.add(
      this.add
        .rectangle(cx, py + ph / 2, pw, ph, 0x0c1e2c, 0.97)
        .setStrokeStyle(1, 0x2a5068),
    );

    cont.add(
      this.add
        .text(cx, py + 22, "Ajustes", {
          ...T,
          fontSize: "20px",
          color: "#dde8ee",
        })
        .setOrigin(0.5),
    );

    const rows = [
      { label: "Vol. master", key: "masterVolume", type: "volume" },
      { label: "Vol. música", key: "musicVolume", type: "volume" },
      { label: "Vol. SFX", key: "sfxVolume", type: "volume" },
      {
        label: "Pantalla",
        key: "displayMode",
        type: "enum",
        values: DISPLAY_MODES,
        labels: ["Ventana", "Pantalla completa"],
      },
      {
        label: "Resolución",
        key: "resolutionIndex",
        type: "enum",
        values: [0, 1, 2],
        labels: WINDOW_RESOLUTIONS.map((r) => r.label),
      },
    ];

    rows.forEach((row, i) => {
      const ry = py + 60 + i * 40;

      cont.add(
        this.add.text(px + 20, ry, row.label + ":", LABEL_S).setOrigin(0, 0),
      );

      const getLabel = () => {
        if (row.type === "volume")
          return `${Math.round(this._settings[row.key] * 100)}%`;
        const idx = row.values.indexOf(this._settings[row.key]);
        return row.labels[idx >= 0 ? idx : 0];
      };

      const valTxt = this.add
        .text(px + pw - 125, ry, getLabel(), VALUE_S)
        .setFixedSize(95, 0)
        .setOrigin(0, 0);
      cont.add(valTxt);

      const btnDec = this.add
        .text(px + pw - 142, ry, "◀", { ...LABEL_S, color: "#3a8aaa" })
        .setInteractive({ useHandCursor: true })
        .setOrigin(1, 0);
      const btnInc = this.add
        .text(px + pw - 18, ry, "▶", { ...LABEL_S, color: "#3a8aaa" })
        .setInteractive({ useHandCursor: true })
        .setOrigin(1, 0);
      cont.add(btnDec);
      cont.add(btnInc);

      const change = (dir) => {
        if (row.type === "volume") {
          this._settings[row.key] = +Math.max(
            0,
            Math.min(1, this._settings[row.key] + dir * 0.1),
          ).toFixed(1);
        } else {
          const cur = row.values.indexOf(this._settings[row.key]);
          this._settings[row.key] =
            row.values[(cur + dir + row.values.length) % row.values.length];
        }
        valTxt.setText(getLabel());
        audioService.applySettings(this._settings);
      };

      btnDec.on("pointerdown", () => change(-1));
      btnInc.on("pointerdown", () => change(+1));
    });

    // Botones Guardar / Cancelar
    const btnSave = this.add
      .text(cx - 55, py + ph - 32, "Guardar", BTN_OK)
      .setInteractive({ useHandCursor: true });
    cont.add(btnSave);
    btnSave.on("pointerdown", async () => {
      await settingsService.save(this._settings);
      await settingsService.apply(this._settings);
      this._closeSettings();
    });

    const btnCancel = this.add
      .text(cx + 25, py + ph - 32, "Cancelar", BTN_KO)
      .setInteractive({ useHandCursor: true });
    cont.add(btnCancel);
    btnCancel.on("pointerdown", () => this._closeSettings());

    return cont;
  }

  _closeSettings() {
    this._settingsCont?.destroy();
    this._settingsCont = null;
    this._state = "menu";
  }

  // ── Input ─────────────────────────────────────────────────────────────────

  _registerInput() {
    this.input.keyboard.on("keydown-UP", () => {
      if (this._state !== "menu") return;
      this._selectedIndex =
        (this._selectedIndex - 1 + this._menuItems.length) %
        this._menuItems.length;
      this._refreshSelection();
    });

    this.input.keyboard.on("keydown-DOWN", () => {
      if (this._state !== "menu") return;
      this._selectedIndex = (this._selectedIndex + 1) % this._menuItems.length;
      this._refreshSelection();
    });

    this.input.keyboard.on("keydown-ENTER", () => {
      if (this._state !== "menu") return;
      this._menuItems[this._selectedIndex]?.action();
    });

    this.input.keyboard.on("keydown-ESC", () => {
      if (this._state === "settings") this._closeSettings();
    });

    this.input.keyboard.on("keydown-F11", () => this._toggleFullScreen());
  }

  async _toggleFullScreen() {
    const current = await electronBridge.getFullScreen();
    await electronBridge.setFullScreen(!current);
  }

  // ── Transiciones ──────────────────────────────────────────────────────────

  _startNewGame() {
    fadeToScene(this, "GameScene", { isNewGame: true, savedData: null }, 400);
  }

  async _continueGame() {
    // Cargar el save ANTES de lanzar la escena para que GameScene.create() sea síncrono.
    const savedData = await saveService.load();
    fadeToScene(this, "GameScene", { isNewGame: false, savedData }, 400);
  }
}
