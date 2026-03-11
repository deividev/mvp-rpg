// ─── Tile & world ───────────────────────────────────────────────────────────
export const TILE = 32;
export const MAP_COLS = 28;
export const MAP_ROWS = 16;

/** Logical game resolution – matches exact world size to avoid UI gutters. */
export const GAME_WIDTH = MAP_COLS * TILE;   // 896
export const GAME_HEIGHT = MAP_ROWS * TILE;  // 512

// ─── Player ─────────────────────────────────────────────────────────────────
export const PLAYER_SPEED = 150;
export const CAMERA_LERP = 0.12;

// ─── Interaction radii ───────────────────────────────────────────────────────
export const INTERACTION_DISTANCE = {
  npc: 36,
  enemy: 34,
  item: 28,
};
