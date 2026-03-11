/**
 * Priority-based interaction resolver.
 *
 * Register handlers with a `condition` predicate and an `action` callback.
 * When `resolve(context)` is called, handlers are evaluated in descending
 * priority order; the first matching handler fires and resolution stops.
 *
 * This keeps all input branching out of scene update loops.
 */
export function createInteractionResolver() {
  /** @type {Array<{ condition: (ctx:any)=>boolean, action: (ctx:any)=>void, priority: number }>} */
  const handlers = [];

  return {
    /**
     * @param {{ condition: (ctx:any)=>boolean, action: (ctx:any)=>void, priority?: number }} handler
     */
    register({ condition, action, priority = 0 }) {
      handlers.push({ condition, action, priority });
      handlers.sort((a, b) => b.priority - a.priority);
    },

    /**
     * Evaluate handlers and fire the first matching one.
     * @param {any} context  – whatever object the scene passes (e.g. { isInCombat, dialogOpen, nearTarget })
     * @returns {boolean}    – true if a handler matched
     */
    resolve(context) {
      for (const handler of handlers) {
        if (handler.condition(context)) {
          handler.action(context);
          return true;
        }
      }
      return false;
    },
  };
}
