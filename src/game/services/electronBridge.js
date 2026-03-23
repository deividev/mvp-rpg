/**
 * Puerta de entrada única al sistema nativo (Electron) con fallback a
 * localStorage para desarrollo en navegador.
 *
 * Regla: NUNCA importar window.electronAPI fuera de este módulo.
 */
const inElectron = typeof window !== "undefined" && !!window.electronAPI;

export const electronBridge = {
  /** true cuando la app corre dentro de Electron */
  isElectron: inElectron,

  // ── Partida guardada ────────────────────────────────────────────────────────
  async saveGame(data) {
    if (inElectron) return window.electronAPI.saveGame(data);
    localStorage.setItem("mvp-rpg-save", JSON.stringify(data));
  },
  async loadGame() {
    if (inElectron) return window.electronAPI.loadGame();
    const raw = localStorage.getItem("mvp-rpg-save");
    return raw ? JSON.parse(raw) : null;
  },

  // ── Ajustes generales ───────────────────────────────────────────────────────
  async saveSettings(data) {
    if (inElectron) return window.electronAPI.saveSettings(data);
    localStorage.setItem("mvp-rpg-settings", JSON.stringify(data));
  },
  async loadSettings() {
    if (inElectron) return window.electronAPI.loadSettings();
    const raw = localStorage.getItem("mvp-rpg-settings");
    return raw ? JSON.parse(raw) : null;
  },

  // ── Pantalla ────────────────────────────────────────────────────────────────
  async setFullScreen(flag) {
    if (inElectron) return window.electronAPI.setFullScreen(flag);
    if (flag) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  },
  async getFullScreen() {
    if (inElectron) return window.electronAPI.getFullScreen();
    return !!document.fullscreenElement;
  },
  async setWindowSize(w, h) {
    if (inElectron) return window.electronAPI.setWindowSize(w, h);
  },

  // ── App ─────────────────────────────────────────────────────────────────────
  async getVersion() {
    if (inElectron) return window.electronAPI.getVersion();
    return "0.1.0";
  },
  async quitApp() {
    if (inElectron) return window.electronAPI.quitApp();
  },
};
