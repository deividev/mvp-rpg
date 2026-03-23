const { contextBridge, ipcRenderer } = require("electron");

// Expone una API segura al renderer via contextBridge.
// nodeIntegration está deshabilitado; esta es la ÚNICA puerta de entrada al sistema de ficheros.
contextBridge.exposeInMainWorld("electronAPI", {
  saveGame: (data) => ipcRenderer.invoke("save-game", data),
  loadGame: () => ipcRenderer.invoke("load-game"),
  saveSettings: (data) => ipcRenderer.invoke("save-settings", data),
  loadSettings: () => ipcRenderer.invoke("load-settings"),
  setFullScreen: (flag) => ipcRenderer.invoke("set-fullscreen", flag),
  getFullScreen: () => ipcRenderer.invoke("get-fullscreen"),
  setWindowSize: (w, h) => ipcRenderer.invoke("set-window-size", w, h),
  getVersion: () => ipcRenderer.invoke("get-version"),
  quitApp: () => ipcRenderer.invoke("quit-app"),
});
