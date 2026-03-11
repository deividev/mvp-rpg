/**
 * Decoupled game state with a simple pub/sub interface.
 * Scenes read state via `get()` and mutate via setters.
 * Interested parties (HUD, analytics, etc.) can `subscribe` to changes.
 *
 * @param {object} [initial]
 */
export function createGameState(initial = {}) {
  const state = {
    questState: initial.questState ?? "not-started",
    hasCrystal: initial.hasCrystal ?? false,
    defeatedEnemies: new Set(initial.defeatedEnemies ?? []),
  };

  const listeners = new Set();

  const snapshot = () => ({
    questState: state.questState,
    hasCrystal: state.hasCrystal,
    defeatedEnemies: new Set(state.defeatedEnemies),
  });

  const notify = () => listeners.forEach((fn) => fn(snapshot()));

  return {
    /** Return an immutable copy of current state. */
    get: snapshot,

    setQuestState(value) {
      state.questState = value;
      notify();
    },

    setHasCrystal(value) {
      state.hasCrystal = value;
      notify();
    },

    defeatEnemy(id) {
      state.defeatedEnemies.add(id);
      notify();
    },

    hasDefeated(id) {
      return state.defeatedEnemies.has(id);
    },

    /**
     * Subscribe to state changes.
     * @param {(snapshot: object) => void} fn
     * @returns {() => void} unsubscribe function
     */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
