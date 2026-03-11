/**
 * Build a tile-map from an ASCII string array and return a static-group of
 * solid (collidable) tiles.
 *
 * `textureMap` must be a plain object mapping ASCII chars to texture keys.
 * Two special keys control solid detection and the fallback texture:
 *   - `_solid`: string[] of chars that should get a physics body
 *   - `_default`: texture key used for unrecognised chars
 *
 * @param {Phaser.Scene} scene
 * @param {string[]} map
 * @param {number} tileSize
 * @param {{ _solid?: string[], _default?: string, [char: string]: string }} textureMap
 * @returns {Phaser.Physics.Arcade.StaticGroup}
 */
export function createMapFromAscii(scene, map, tileSize, textureMap) {
  const walls = scene.physics.add.staticGroup();
  const half = tileSize / 2;

  map.forEach((row, rowIndex) => {
    row.split("").forEach((cell, colIndex) => {
      const x = colIndex * tileSize + half;
      const y = rowIndex * tileSize + half;
      const texture = textureMap[cell] ?? textureMap._default ?? "grass";

      scene.add.image(x, y, texture).setDepth(0);

      if (textureMap._solid?.includes(cell)) {
        walls.create(x, y, "wall").setVisible(false).refreshBody();
      }
    });
  });

  return walls;
}

/**
 * Walk a list of candidate targets and return the id of the closest one
 * within its interaction radius.  Returns `null` when nothing is in range.
 *
 * @param {{ x: number, y: number }} origin  – usually the player sprite
 * @param {Array<{ sprite: Phaser.GameObjects.GameObject|null, id: string, distance: number }>} targets
 * @returns {string|null}
 */
export function detectNearbyTarget(origin, targets) {
  for (const { sprite, id, distance } of targets) {
    if (!sprite?.active) continue;
    const dist = Phaser.Math.Distance.Between(
      origin.x,
      origin.y,
      sprite.x,
      sprite.y,
    );
    if (dist < distance) return id;
  }
  return null;
}

/**
 * Helper to batch-create invisible static colliders from a list of positions.
 * Useful when you want to add walls / blockers programmatically.
 *
 * @param {Phaser.Scene} scene
 * @param {Array<{ x: number, y: number, key?: string }>} positions
 * @returns {Phaser.Physics.Arcade.StaticGroup}
 */
export function createStaticColliders(scene, positions) {
  const group = scene.physics.add.staticGroup();
  positions.forEach(({ x, y, key = "wall" }) => {
    group.create(x, y, key).setVisible(false).refreshBody();
  });
  return group;
}
