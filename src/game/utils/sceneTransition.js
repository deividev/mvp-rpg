/**
 * Helpers de transición entre escenas usando el fade de cámara de Phaser.
 *
 * Uso rápido:
 *   fadeToScene(this, 'MenuScene', {}, 400);
 */

export function fadeIn(scene, duration = 300) {
  scene.cameras.main.fadeIn(duration, 0, 0, 0);
}

export function fadeOut(scene, duration = 300, onComplete) {
  scene.cameras.main.fadeOut(duration, 0, 0, 0);
  if (onComplete) {
    scene.cameras.main.once("camerafadeoutcomplete", onComplete);
  }
}

export function fadeToScene(scene, targetScene, data = {}, duration = 300) {
  fadeOut(scene, duration, () => scene.scene.start(targetScene, data));
}
