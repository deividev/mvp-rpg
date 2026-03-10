import { createCombatant, createStats } from './combatModels';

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
