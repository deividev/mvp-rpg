# Plan rápido - Vertical Slice MVP RPG

## Objetivo de esta noche
Dejar una primera versión jugable y empaquetable con:
- mapa único simple,
- movimiento del personaje,
- colisiones con obstáculos,
- 1 NPC con diálogo,
- 1 mini misión/interacción real,
- estructura base preparada para crecer,
- ejecución en web y en Electron.

## Stack elegido
- **Phaser 3** para gameplay 2D rápido y mantenible.
- **Vite** para desarrollo web veloz.
- **Electron** para escritorio/Windows.
- Placeholder art generado con primitivas del propio motor (sin bloquear por assets).

## Alcance funcional
1. Pantalla de juego única.
2. Aldea/campamento pequeño con zonas bloqueadas.
3. Jugador con movimiento 8 direcciones.
4. NPC guardián con diálogo contextual.
5. Cristal perdido como objetivo de misión.
6. Entrega del objeto y cierre de misión con feedback visual.

## Estructura prevista
- `src/game/core` implícito en la escena principal por simplicidad inicial.
- `src/game/scenes/BootScene.js`
- `src/game/scenes/GameScene.js`
- `src/game/ui/createHud.js`
- `electron/main.cjs`
- `docs/PLAN.md`

## Verificación mínima
- `npm install`
- `npm run build`
- `npm run electron` sobre build generada
- validación visual de flujo principal

## Pendientes intencionales para mañana
- sprites/tiles reales,
- ampliar combate (habilidades, varios enemigos, objetos),
- guardado,
- más escenas,
- audio real,
- pipeline Steam completo.
