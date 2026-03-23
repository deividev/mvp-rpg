import { electronBridge } from "./electronBridge.js";

const SAVE_VERSION = 1;

const DEFAULT_SAVE = {
  questState: "not-started",
  hasCrystal: false,
  defeatedEnemies: [],
  playerHp: null,
  saveVersion: SAVE_VERSION,
};

export const saveService = {
  /**
   * Persiste el estado actual de la partida en el PC del usuario.
   * En Electron: userData/save.json · En navegador: localStorage.
   */
  async save({ questState, hasCrystal, defeatedEnemies, playerHp }) {
    const data = {
      questState,
      hasCrystal,
      defeatedEnemies: [...defeatedEnemies], // Set → Array para JSON
      playerHp,
      savedAt: Date.now(),
      saveVersion: SAVE_VERSION,
    };
    await electronBridge.saveGame(data);
    return data;
  },

  /** Carga la partida. Devuelve null si no existe o la versión no es compatible. */
  async load() {
    const data = await electronBridge.loadGame();
    if (!data || data.saveVersion !== SAVE_VERSION) return null;
    return data;
  },

  /** true si existe una partida guardada válida */
  async exists() {
    const data = await electronBridge.loadGame();
    return !!data && data.saveVersion === SAVE_VERSION;
  },

  /** Estado inicial para una partida nueva */
  getDefault() {
    return { ...DEFAULT_SAVE };
  },
};
