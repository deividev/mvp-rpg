import { UI_DEPTH, UI_FONT, UI_COLOR, UI_PADDING } from "./uiTheme.js";

/**
 * Generic panel factory.  Creates a rounded rectangle + text object pair that
 * can be shown, hidden, resized and re-used for dialogs, combat HUD, toasts, etc.
 *
 * @param {Phaser.Scene} scene
 * @param {object} opts
 * @param {number}  [opts.x=0]
 * @param {number}  [opts.y=0]
 * @param {number}  [opts.width=300]
 * @param {number}  [opts.height=120]
 * @param {number}  [opts.borderColor]
 * @param {number}  [opts.bgColor]
 * @param {number}  [opts.bgAlpha]
 * @param {string}  [opts.textColor]
 * @param {string}  [opts.fontSize]
 * @param {number}  [opts.depth]
 * @param {boolean} [opts.visible=false]
 */
export function createPanel(
  scene,
  {
    x = 0,
    y = 0,
    width = 300,
    height = 120,
    borderColor = UI_COLOR.borderDialog,
    bgColor = UI_COLOR.panelBg,
    bgAlpha = UI_COLOR.panelBgAlpha,
    textColor = UI_COLOR.textDialog,
    fontSize = UI_FONT.sizeDialog,
    depth = UI_DEPTH.panel,
    visible = false,
  } = {},
) {
  const box = scene.add
    .rectangle(x, y, width, height, bgColor, bgAlpha)
    .setStrokeStyle(2, borderColor)
    .setScrollFactor(0)
    .setDepth(depth)
    .setVisible(visible);

  const txt = scene.add
    .text(
      x - width / 2 + UI_PADDING.inner,
      y - height / 2 + UI_PADDING.inner,
      "",
      {
        fontFamily: UI_FONT.family,
        fontSize,
        color: textColor,
        wordWrap: { width: Math.max(1, width - UI_PADDING.inner * 2) },
        lineSpacing: UI_FONT.lineSpacing,
      },
    )
    .setScrollFactor(0)
    .setDepth(depth + 1)
    .setVisible(visible);

  return {
    /** Show the panel with `content` as text. */
    show(content) {
      box.setVisible(true);
      txt.setVisible(true);
      txt.setText(content);
    },

    /** Hide the panel and clear its text. */
    hide() {
      box.setVisible(false);
      txt.setVisible(false);
      txt.setText("");
    },

    /**
     * Reposition and resize the panel.  Call this from a layout callback so
     * the panel always stays inside the safe frame.
     */
    resize(newX, newY, newWidth, newHeight) {
      box.setPosition(newX, newY);
      box.setSize(newWidth, newHeight);
      txt.setPosition(
        newX - newWidth / 2 + UI_PADDING.inner,
        newY - newHeight / 2 + UI_PADDING.inner,
      );
      txt.setWordWrapWidth(Math.max(1, newWidth - UI_PADDING.inner * 2));
    },

    isVisible() {
      return box.visible;
    },

    destroy() {
      box.destroy();
      txt.destroy();
    },
  };
}
