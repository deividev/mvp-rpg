export function createHud(scene) {
  const statusText = scene.add.text(18, 18, '', {
    fontFamily: 'monospace',
    fontSize: '16px',
    color: '#d9f9ff',
    wordWrap: { width: 400 },
  }).setScrollFactor(0).setDepth(20);

  const combatBox = scene.add.rectangle(760, 100, 360, 150, 0x081018, 0.9)
    .setStrokeStyle(2, 0xff6b6b)
    .setScrollFactor(0)
    .setDepth(20)
    .setVisible(false);

  const combatText = scene.add.text(600, 42, '', {
    fontFamily: 'monospace',
    fontSize: '15px',
    color: '#ffe9e3',
    wordWrap: { width: 300 },
    lineSpacing: 6,
  }).setScrollFactor(0).setDepth(21).setVisible(false);

  const dialogBox = scene.add.rectangle(480, 470, 900, 110, 0x081018, 0.88)
    .setStrokeStyle(2, 0x4ecdc4)
    .setScrollFactor(0)
    .setDepth(20)
    .setVisible(false);

  const dialogText = scene.add.text(70, 430, '', {
    fontFamily: 'monospace',
    fontSize: '18px',
    color: '#f7fff7',
    wordWrap: { width: 820 },
    lineSpacing: 6,
  }).setScrollFactor(0).setDepth(21).setVisible(false);

  const helpText = scene.add.text(18, 510, 'Mover: WASD / flechas · Interactuar: E o ESPACIO', {
    fontFamily: 'monospace',
    fontSize: '14px',
    color: '#7bdff2',
  }).setScrollFactor(0).setDepth(20);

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
      combatText.setText('');
    },
    showDialog(text) {
      dialogBox.setVisible(true);
      dialogText.setVisible(true);
      dialogText.setText(text);
    },
    hideDialog() {
      dialogBox.setVisible(false);
      dialogText.setVisible(false);
      dialogText.setText('');
    },
    setHelp(text) {
      helpText.setText(text);
    },
  };
}
