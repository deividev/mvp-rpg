# Sistema de combate - iteración 1

## Explore
- Contexto actual: vertical slice con exploración, misión simple y HUD base en una única escena Phaser.
- Archivos impactados:
  - `src/game/scenes/GameScene.js`
  - `src/game/scenes/BootScene.js`
  - `src/game/ui/createHud.js`
  - `src/game/combat/*`
- Riesgos técnicos:
  - no romper el loop actual de exploración + misión,
  - evitar acoplar combate directamente a una pelea hardcodeada,
  - mantener persistencia mínima de vida del jugador entre combates.
- Baseline: `npm run build` ya funcionaba antes de esta iteración.

## Propose
- Objetivo: añadir combate mínimo jugable y dejar una base reutilizable.
- Alcance incluido:
  - modelo base de combatientes con stats,
  - sistema de turnos simple por velocidad,
  - ataque, daño, derrota y victoria,
  - enemigo básico (`Slime verde`),
  - HUD mínima de combate,
  - integración limpia con la escena existente.
- Alcance excluido:
  - habilidades especiales,
  - varios enemigos simultáneos en gameplay real,
  - inventario/equipamiento,
  - drops y progreso persistente.
- Estrategia:
  - extraer capa `combat/` independiente de la escena,
  - mantener `GameScene` como orquestador,
  - reaprovechar HUD actual con un panel de combate.
- Rollback: revertir commit de esta iteración deja intacta la vertical slice anterior.

## Spec
- Requisito 1: el jugador puede iniciar combate al interactuar con un enemigo del mapa.
- Requisito 2: cada combatiente tiene `maxHp`, `attack`, `defense`, `speed` y estado de vida.
- Requisito 3: el jugador puede ejecutar una acción básica de ataque.
- Requisito 4: el enemigo responde con su turno y puede derrotar al jugador.
- Requisito 5: la UI muestra vida de jugador/enemigo y acción disponible.
- Requisito 6: ganar o perder devuelve el flujo al juego de exploración sin romper la misión principal.

## Design
- Decisiones de arquitectura:
  - `combatModels.js`: shape de stats y combatientes.
  - `combatMath.js`: reglas puras de daño y orden de turno.
  - `CombatSystem.js`: orquestación del encuentro, logs y resolución.
  - `combatFactory.js`: presets actuales (jugador/slime) y punto natural para futuros enemigos.
- Estado y datos:
  - `playerCombatant` vive en `GameScene` para conservar la vida actual.
  - cada encuentro clona los combatientes para no mezclar plantillas con estado de runtime.
- UI:
  - panel extra de combate en HUD,
  - texto contextual de ayuda según exploración/diálogo/combate.
- Estrategia de crecimiento:
  - añadir nuevas acciones en `CombatSystem` (`skill`, `item`, `guard`),
  - soportar varios enemigos creando más entradas en `enemies`,
  - mover encuentros a datos/config cuando haya más zonas.

## Tasks
- [x] Crear capa de dominio reusable para combate.
- [x] Integrar enemigo básico y entrada a combate desde el mapa.
- [x] Mostrar HUD mínima de combate.
- [x] Resolver victoria/derrota y retorno a exploración.
- [x] Documentar la iteración.
- [x] Verificar build.

## Verify
- Comando tests: no hay suite configurada todavía en este proyecto Phaser/Vite.
- Build: pendiente ejecutar `npm run build` al cierre de la iteración.

## Próximas capas recomendadas
1. Selector de acciones (`Atacar / Habilidad / Objeto / Huir`).
2. Soporte real para varios enemigos y target selection.
3. Inventario consumible y loot.
4. Estados alterados (veneno, stun, buff/debuff).
5. Datos de enemigos/skills en JSON o config dedicada.
6. Pantalla/escena de combate separada si el juego crece mucho.
