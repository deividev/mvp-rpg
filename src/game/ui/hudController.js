import { createPanel } from "./createPanel.js";
import { onResize } from "./layoutService.js";
import {
  UI_COLOR,
  UI_FONT,
  UI_PADDING,
  UI_VARIANT,
  UI_DEPTH,
} from "./uiTheme.js";

/**
 * Creates a HUD controller that owns all overlay elements (status, help bar,
 * dialog panel, combat panel).  Layout is automatically recalculated on resize.
 *
 * Layer priorities (highest wins):
 *   combat > dialog > help contextual > status
 *
 * @param {Phaser.Scene} scene
 */
export function createHudController(scene) {
  // ── Always-visible elements ────────────────────────────────────────────────
  const statusText = scene.add
    .text(0, 0, "", {
      fontFamily: UI_FONT.family,
      fontSize: UI_FONT.sizeStatus,
      color: UI_COLOR.textStatus,
      wordWrap: { width: 320 },
    })
    .setScrollFactor(0)
    .setDepth(UI_DEPTH.text);

  const helpText = scene.add
    .text(0, 0, "", {
      fontFamily: UI_FONT.family,
      fontSize: UI_FONT.sizeHelp,
      color: UI_COLOR.textHelp,
    })
    .setScrollFactor(0)
    .setDepth(UI_DEPTH.text);

  // ── Contextual panels (hidden until triggered) ─────────────────────────────
  const dialogPanel = createPanel(scene, {
    ...UI_VARIANT.dialog,
    visible: false,
  });
  const combatPanel = createPanel(scene, {
    ...UI_VARIANT.combat,
    visible: false,
  });

  // ── Layout ─────────────────────────────────────────────────────────────────
  const applyLayout = (frame) => {
    const { x, y, width, height } = frame;
    const sp = UI_PADDING.side;
    const tp = UI_PADDING.top;
    const bp = UI_PADDING.bottom;

    // Status – top-left
    statusText.setPosition(x + sp, y + tp);
    statusText.setWordWrapWidth(Math.min(360, Math.floor(width * 0.45)));

    // Help bar – bottom-left
    helpText.setPosition(x + sp, y + height - bp - 18);
    helpText.setWordWrapWidth(width - sp * 2);

    // Combat panel – top-right
    const combatW = Math.min(360, Math.floor(width * 0.4));
    const combatH = Math.max(130, Math.floor(height * 0.26));
    combatPanel.resize(
      x + width - sp - combatW / 2,
      y + tp + combatH / 2,
      combatW,
      combatH,
    );

    // Dialog panel – bottom, full width with side margins
    const dialogW = Math.max(260, width - sp * 2);
    const dialogH = Math.max(90, Math.floor(height * 0.22));
    dialogPanel.resize(
      x + width / 2,
      y + height - bp - dialogH / 2 - 6,
      dialogW,
      dialogH,
    );
  };

  onResize(scene, applyLayout);

  // ── Public API ─────────────────────────────────────────────────────────────
  return {
    setStatus: (text) => statusText.setText(text),
    setHelp: (text) => helpText.setText(text),
    showDialog: (text) => dialogPanel.show(text),
    hideDialog: () => dialogPanel.hide(),
    showCombat: (text) => combatPanel.show(text),
    hideCombat: () => combatPanel.hide(),
  };
}
