// ─── Depth layers ────────────────────────────────────────────────────────────
export const UI_DEPTH = {
  panel: 20,
  text: 21,
};

// ─── Spacing / padding ───────────────────────────────────────────────────────
export const UI_PADDING = {
  side: 12,
  top: 10,
  bottom: 10,
  inner: 14,
};

// ─── Typography ──────────────────────────────────────────────────────────────
export const UI_FONT = {
  family: 'monospace',
  sizeStatus: '14px',
  sizeDialog: '16px',
  sizeHelp: '13px',
  sizeCombat: '13px',
  lineSpacing: 6,
};

// ─── Colors ──────────────────────────────────────────────────────────────────
export const UI_COLOR = {
  panelBg: 0x081018,
  panelBgAlpha: 0.88,
  borderDialog: 0x4ecdc4,
  borderCombat: 0xff6b6b,
  borderToast: 0xffc857,
  borderSuccess: 0xb5ead7,
  textStatus: '#d9f9ff',
  textDialog: '#f7fff7',
  textHelp: '#7bdff2',
  textCombat: '#ffe9e3',
  textWarning: '#ffc857',
  textSuccess: '#b5ead7',
};

// ─── Panel variant presets ───────────────────────────────────────────────────
export const UI_VARIANT = {
  dialog: {
    borderColor: 0x4ecdc4,
    textColor: '#f7fff7',
    fontSize: '16px',
  },
  combat: {
    borderColor: 0xff6b6b,
    textColor: '#ffe9e3',
    fontSize: '13px',
  },
  toast: {
    borderColor: 0xffc857,
    textColor: '#ffc857',
    fontSize: '13px',
  },
  questUpdate: {
    borderColor: 0xb5ead7,
    textColor: '#b5ead7',
    fontSize: '16px',
  },
};
