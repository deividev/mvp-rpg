import { calculateDamage, calculateTurnOrder } from './combatMath';
import { cloneCombatant } from './combatModels';

export class CombatSystem {
  constructor({ player, enemies }) {
    this.combatants = [cloneCombatant(player), ...enemies.map(cloneCombatant)];
    this.turnOrder = calculateTurnOrder(this.combatants);
    this.activeIndex = 0;
    this.finished = false;
    this.winner = null;
    this.log = ['Empieza el combate.'];
  }

  get player() {
    return this.combatants.find((combatant) => combatant.team === 'player');
  }

  get enemies() {
    return this.combatants.filter((combatant) => combatant.team === 'enemy');
  }

  get activeCombatant() {
    return this.turnOrder[this.activeIndex] ?? null;
  }

  isPlayersTurn() {
    return !this.finished && this.activeCombatant?.team === 'player';
  }

  performAttack(attackerId, targetId) {
    if (this.finished) return this.createSnapshot();

    const attacker = this.combatants.find((combatant) => combatant.id === attackerId);
    const target = this.combatants.find((combatant) => combatant.id === targetId);

    if (!attacker || !target || !attacker.isAlive || !target.isAlive) {
      return this.createSnapshot();
    }

    const damage = calculateDamage(attacker, target);
    target.currentHp = Math.max(0, target.currentHp - damage);

    this.log = [`${attacker.name} ataca a ${target.name} y causa ${damage} de daño.`];

    if (target.currentHp === 0) {
      target.isAlive = false;
      this.log.push(`${target.name} ha caído.`);
    }

    this.resolveState();

    if (!this.finished) {
      this.advanceTurn();
    }

    return this.createSnapshot();
  }

  performEnemyTurn() {
    if (this.finished || this.isPlayersTurn()) return this.createSnapshot();

    const enemy = this.activeCombatant;
    const player = this.player;

    if (!enemy || !player?.isAlive) return this.createSnapshot();

    return this.performAttack(enemy.id, player.id);
  }

  resolveState() {
    const playerAlive = this.player?.isAlive;
    const enemyAlive = this.enemies.some((enemy) => enemy.isAlive);

    if (!playerAlive) {
      this.finished = true;
      this.winner = 'enemy';
      this.log.push('Has sido derrotado.');
      return;
    }

    if (!enemyAlive) {
      this.finished = true;
      this.winner = 'player';
      this.log.push('Combate ganado.');
    }
  }

  advanceTurn() {
    const currentId = this.activeCombatant?.id;
    this.turnOrder = calculateTurnOrder(this.combatants);

    if (!this.turnOrder.length) {
      this.finished = true;
      return;
    }

    const nextIndex = this.turnOrder.findIndex((combatant) => combatant.id === currentId);

    if (nextIndex >= 0 && nextIndex + 1 < this.turnOrder.length) {
      this.activeIndex = nextIndex + 1;
    } else {
      this.activeIndex = 0;
    }
  }

  createSnapshot() {
    return {
      player: this.player,
      enemies: this.enemies,
      activeCombatant: this.activeCombatant,
      finished: this.finished,
      winner: this.winner,
      log: [...this.log],
    };
  }
}
