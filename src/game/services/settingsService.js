import { electronBridge } from "./electronBridge.js";

const SETTINGS_VERSION = 1;

export const DISPLAY_MODES = ["windowed", "fullscreen"];

export const WINDOW_RESOLUTIONS = [
  { label: "1280×720", w: 1280, h: 720 },
  { label: "1100×760", w: 1100, h: 760 },
  { label: "960×600", w: 960, h: 600 },
];

const DEFAULTS = {
  masterVolume: 0.8,
  musicVolume: 0.7,
  sfxVolume: 1.0,
  displayMode: "windowed", // 'windowed' | 'fullscreen'
  resolutionIndex: 0, // índice en WINDOW_RESOLUTIONS
  settingsVersion: SETTINGS_VERSION,
};

export const settingsService = {
  _cache: null,

  getDefaults() {
    return { ...DEFAULTS };
  },

  /**
   * Carga los ajustes del fichero local.
   * Primera ejecución: devuelve los valores por defecto (el fichero se crea al guardar).
   */
  async load() {
    const raw = await electronBridge.loadSettings();
    if (!raw || raw.settingsVersion !== SETTINGS_VERSION) {
      this._cache = { ...DEFAULTS };
      return this._cache;
    }
    this._cache = { ...DEFAULTS, ...raw };
    return this._cache;
  },

  /** Persiste los ajustes en el PC del usuario. */
  async save(settings) {
    this._cache = { ...settings, settingsVersion: SETTINGS_VERSION };
    await electronBridge.saveSettings(this._cache);
    return this._cache;
  },

  /** Aplica los ajustes de pantalla a la ventana Electron. */
  async apply(settings) {
    if (settings.displayMode === "fullscreen") {
      await electronBridge.setFullScreen(true);
    } else {
      await electronBridge.setFullScreen(false);
      // Espera a que la transición de fullscreen termine antes de redimensionar.
      // El guard !isFullScreen() en main.cjs devuelve true hasta que la animación
      // del sistema operativo completa; sin este delay setSize() se ignora.
      await new Promise((r) => setTimeout(r, 300));
      const res =
        WINDOW_RESOLUTIONS[settings.resolutionIndex] ?? WINDOW_RESOLUTIONS[0];
      await electronBridge.setWindowSize(res.w, res.h);
    }
  },
};
