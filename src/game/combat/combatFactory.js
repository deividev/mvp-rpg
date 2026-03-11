import { createCombatant, createStats } from './combatModels';

// ─── Type registry ───────────────────────────────────────────────────────────
// Register every enemy type here.  encounterData.js references these ids.
export const ENEMY_TYPES = {
  'slime-verde': () => createSlimeCombatant(),
};

/**
 * Instantiate a list of enemy combatants by their type ids.
 * Unknown ids are silently skipped.
 *
 * @param {string[]} types
 * @returns {object[]}
 */
export function createCombatantsByTypes(types) {
  return types
    .map((type) => ENEMY_TYPES[type]?.())
    .filter(Boolean);
}

export function createPlayerCombatant() {
  return createCombatant({
    id: 'player',
    name: 'Explorador',
    team: 'player',
    stats: createStats({
      maxHp: 24,
      attack: 7,
      defense: 2,
      speed: 6,
    }),
  });
}

export function createSlimeCombatant() {
  return createCombatant({
    id: 'slime-verde',
    name: 'Slime verde',
    team: 'enemy',
    stats: createStats({
      maxHp: 14,
      attack: 5,
      defense: 1,
      speed: 4,
    }),
  });
}
