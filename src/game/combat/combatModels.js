export function createStats({ maxHp, attack, defense, speed }) {
  return { maxHp, attack, defense, speed };
}

export function createCombatant({ id, name, team, stats }) {
  return {
    id,
    name,
    team,
    stats: { ...stats },
    currentHp: stats.maxHp,
    isAlive: true,
    statusEffects: [],
  };
}

export function cloneCombatant(combatant) {
  return {
    ...combatant,
    stats: { ...combatant.stats },
    statusEffects: [...combatant.statusEffects],
  };
}
