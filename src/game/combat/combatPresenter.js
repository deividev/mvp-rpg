/**
 * Pure presentation layer for combat data.
 * Transforms CombatSystem snapshots and game state into display strings.
 * No Phaser or scene dependencies – trivially testable.
 */

/**
 * Turn a CombatSystem snapshot into a multi-line HUD string.
 * Supports single-enemy encounters; scaffolded for multi-enemy loops.
 *
 * @param {object} snapshot
 * @returns {string}
 */
export function snapshotToHudText(snapshot) {
  const playerLine = `${snapshot.player.name}: ${snapshot.player.currentHp}/${snapshot.player.stats.maxHp} HP`;

  const enemyLines = snapshot.enemies.map(
    (e) => `${e.name}: ${e.currentHp}/${e.stats.maxHp} HP`,
  );

  const actionText = snapshot.finished
    ? "Combate resuelto."
    : snapshot.activeCombatant?.team === "player"
      ? "Acción disponible: ATACAR (E / ESPACIO)"
      : "Turno enemigo...";

  return [
    "COMBATE",
    playerLine,
    ...enemyLines,
    actionText,
    ...snapshot.log,
  ].join("\n");
}

/**
 * Convert quest state + crystal flag into a human-readable mission label.
 *
 * @param {string}  questState
 * @param {boolean} hasCrystal
 * @returns {string}
 */
export function getQuestLabel(questState, hasCrystal) {
  if (questState === "not-started") return "Hablar con el guardián";
  if (questState === "started" && !hasCrystal)
    return "Buscar el cristal al este";
  if (questState === "started" && hasCrystal)
    return "Entregar cristal al guardián";
  return "Completada";
}

/**
 * Build the full status panel text from game state and player combatant data.
 *
 * @param {{ zone: string, questState: string, hasCrystal: boolean,
 *           playerHp: number, playerMaxHp: number, defeatedEnemies: Set<string> }} opts
 * @returns {string}
 */
export function buildStatusText({
  zone,
  questState,
  hasCrystal,
  playerHp,
  playerMaxHp,
  defeatedEnemies,
}) {
  return [
    `Zona: ${zone}`,
    `Misión: ${getQuestLabel(questState, hasCrystal)}`,
    `Cristal: ${hasCrystal ? "Sí" : "No"}`,
    `Vida: ${playerHp}/${playerMaxHp}`,
    `Enemigo: ${defeatedEnemies.has("training-slime") ? "Slime derrotado" : "Slime activo"}`,
  ].join("\n");
}
