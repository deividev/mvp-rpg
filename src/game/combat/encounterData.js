/**
 * Data-driven encounter definitions.
 *
 * Each entry maps an encounter id (= the sprite data-id in the scene) to a
 * config object consumed by `GameScene.startCombatEncounter`.
 *
 * Adding a new enemy to the game only requires:
 *   1. A new entry here.
 *   2. A matching key in `ENEMY_TYPES` inside `combatFactory.js`.
 *   3. Placing the sprite in the scene (no logic changes needed).
 */
export const ENCOUNTERS = {
  "training-slime": {
    id: "training-slime",
    enemyTypes: ["slime-verde"],
    victoryText:
      "Has derrotado al slime verde. Ya existe el flujo base de combate para escalar a habilidades, varios enemigos e inventario.",
    defeatText:
      "El slime te ha derrotado. Vuelves al campamento para reintentarlo.",
  },
};
