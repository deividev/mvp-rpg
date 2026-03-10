export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function calculateDamage(attacker, defender) {
  const rawDamage = attacker.stats.attack - defender.stats.defense;
  return clamp(rawDamage, 1, 999);
}

export function calculateTurnOrder(combatants) {
  return [...combatants]
    .filter((combatant) => combatant.isAlive)
    .sort((a, b) => b.stats.speed - a.stats.speed || a.id.localeCompare(b.id));
}
