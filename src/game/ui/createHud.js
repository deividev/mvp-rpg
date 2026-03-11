// Re-export from hudController so existing imports keep working.
export { createHudController as createHud } from './hudController.js';

// Legacy stub kept for reference – do not use directly.
function _createHud_legacy(scene) {
  const getViewportSize = () => ({
    width: scene.scale.gameSize.width,
    height: scene.scale.gameSize.height,
  });

  const getSafeFrame = () => {
    const { width, height } = getViewportSize();
    const worldWidth = scene.physics?.world?.bounds?.width ?? width;
    const worldHeight = scene.physics?.world?.bounds?.height ?? height;
    const frameWidth = Math.min(width, worldWidth);
    const frameHeight = Math.min(height, worldHeight);

    return {
      x: Math.floor((width - frameWidth) / 2),
      y: Math.floor((height - frameHeight) / 2),
      width: frameWidth,
      height: frameHeight,
    };
  };

  const statusText = scene.add
    .text(18, 18, "", {
      fontFamily: "monospace",
      fontSize: "14px",
      color: "#d9f9ff",
      wordWrap: { width: 320 },
    })
    .setScrollFactor(0)
    .setDepth(20);

  const combatBox = scene.add
    .rectangle(760, 100, 360, 150, 0x081018, 0.9)
    .setStrokeStyle(2, 0xff6b6b)
    .setScrollFactor(0)
    .setDepth(20)
    .setVisible(false);

  const combatText = scene.add
    .text(600, 42, "", {
      fontFamily: "monospace",
      fontSize: "13px",
      color: "#ffe9e3",
      wordWrap: { width: 280 },
      lineSpacing: 6,
    })
    .setScrollFactor(0)
    .setDepth(21)
    .setVisible(false);

  const dialogBox = scene.add
    .rectangle(480, 470, 900, 110, 0x081018, 0.88)
    .setStrokeStyle(2, 0x4ecdc4)
    .setScrollFactor(0)
    .setDepth(20)
    .setVisible(false);

  const dialogText = scene.add
    .text(70, 430, "", {
      fontFamily: "monospace",
      fontSize: "16px",
      color: "#f7fff7",
      wordWrap: { width: 820 },
      lineSpacing: 6,
    })
    .setScrollFactor(0)
    .setDepth(21)
    .setVisible(false);

  const helpText = scene.add
    .text(18, 510, "Mover: WASD / flechas · Interactuar: E o ESPACIO", {
      fontFamily: "monospace",
      fontSize: "13px",
      color: "#7bdff2",
    })
    .setScrollFactor(0)
    .setDepth(20);

  const updateLayout = () => {
    const frame = getSafeFrame();
    const safeWidth = Math.max(320, frame.width);
    const safeHeight = Math.max(240, frame.height);
    const sidePadding = Math.max(10, Math.floor(safeWidth * 0.02));
    const topPadding = Math.max(10, Math.floor(safeHeight * 0.02));
    const bottomPadding = Math.max(10, Math.floor(safeHeight * 0.02));

    statusText.setPosition(frame.x + sidePadding, frame.y + topPadding);
    statusText.setWordWrapWidth(Math.min(360, Math.floor(safeWidth * 0.45)));

    const combatWidth = Math.min(360, Math.floor(safeWidth * 0.4));
    const combatHeight = Math.max(130, Math.floor(safeHeight * 0.24));
    const combatX = frame.x + safeWidth - sidePadding - combatWidth / 2;
    const combatY = frame.y + topPadding + combatHeight / 2;
    combatBox.setPosition(combatX, combatY);
    combatBox.setSize(combatWidth, combatHeight);

    combatText.setPosition(
      combatX - combatWidth / 2 + 14,
      combatY - combatHeight / 2 + 10,
    );
    combatText.setWordWrapWidth(combatWidth - 28);

    const dialogWidth = Math.max(260, Math.floor(safeWidth - sidePadding * 2));
    const dialogHeight = Math.max(90, Math.floor(safeHeight * 0.22));
    const dialogX = frame.x + safeWidth / 2;
    const dialogY = frame.y + safeHeight - bottomPadding - dialogHeight / 2 - 6;
    dialogBox.setPosition(dialogX, dialogY);
    dialogBox.setSize(dialogWidth, dialogHeight);

    dialogText.setPosition(
      dialogX - dialogWidth / 2 + 14,
      dialogY - dialogHeight / 2 + 10,
    );
    dialogText.setWordWrapWidth(dialogWidth - 28);

    helpText.setPosition(
      frame.x + sidePadding,
      frame.y + safeHeight - bottomPadding - 18,
    );
    helpText.setWordWrapWidth(safeWidth - sidePadding * 2);
  };

  updateLayout();
  scene.scale.on("resize", () => {
    updateLayout();
  });

  return {
    setStatus(text) {
      statusText.setText(text);
    },
    showCombat(text) {
      combatBox.setVisible(true);
      combatText.setVisible(true);
      combatText.setText(text);
    },
    hideCombat() {
      combatBox.setVisible(false);
      combatText.setVisible(false);
      combatText.setText("");
    },
    showDialog(text) {
      dialogBox.setVisible(true);
      dialogText.setVisible(true);
      dialogText.setText(text);
    },
    hideDialog() {
      dialogBox.setVisible(false);
      dialogText.setVisible(false);
      dialogText.setText("");
    },
    setHelp(text) {
      helpText.setText(text);
    },
  };
}
