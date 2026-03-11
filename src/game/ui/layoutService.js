/**
 * Returns the "safe frame" – the largest rectangle that fits inside both the
 * Phaser game canvas and the physics world bounds.  Anchoring all HUD elements
 * inside this frame keeps them from drifting into letterbox bars.
 *
 * @param {Phaser.Scene} scene
 * @returns {{ x: number, y: number, width: number, height: number }}
 */
export function getSafeFrame(scene) {
  const { width, height } = scene.scale.gameSize;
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
}

/**
 * Calls `callback` immediately and every time Phaser fires a resize event.
 * The callback receives the updated safe frame.
 *
 * @param {Phaser.Scene} scene
 * @param {(frame: ReturnType<getSafeFrame>) => void} callback
 */
export function onResize(scene, callback) {
  callback(getSafeFrame(scene));
  scene.scale.on("resize", () => callback(getSafeFrame(scene)));
}
