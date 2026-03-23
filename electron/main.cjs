const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

// Referencia global a la ventana para los handlers de IPC
let win = null;

function getUserDataFile(filename) {
  return path.join(app.getPath("userData"), filename);
}

function readJsonFile(filepath) {
  if (!fs.existsSync(filepath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filepath, "utf8"));
  } catch {
    return null;
  }
}

function writeJsonFile(filepath, data) {
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2), "utf8");
}

// ── IPC Handlers ────────────────────────────────────────────────────────────

ipcMain.handle("save-game", (_e, data) => {
  writeJsonFile(getUserDataFile("save.json"), data);
  return { ok: true };
});

ipcMain.handle("load-game", () => {
  return readJsonFile(getUserDataFile("save.json"));
});

ipcMain.handle("save-settings", (_e, data) => {
  writeJsonFile(getUserDataFile("settings.json"), data);
  return { ok: true };
});

ipcMain.handle("load-settings", () => {
  return readJsonFile(getUserDataFile("settings.json"));
});

ipcMain.handle("set-fullscreen", (_e, flag) => {
  win?.setFullScreen(flag);
  return { ok: true };
});

ipcMain.handle("get-fullscreen", () => {
  return win?.isFullScreen() ?? false;
});

ipcMain.handle("set-window-size", (_e, w, h) => {
  if (win && !win.isFullScreen()) win.setSize(w, h);
  return { ok: true };
});

ipcMain.handle("get-version", () => {
  return app.getVersion();
});

ipcMain.handle("quit-app", () => {
  app.quit();
});

// ── Window ───────────────────────────────────────────────────────────────────

function createWindow() {
  win = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: "#081018",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.cjs"),
    },
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;

  if (devServerUrl) {
    win.loadURL(devServerUrl);
  } else {
    win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
