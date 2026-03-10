# MVP RPG

Vertical slice mínima de un RPG 2D orientado a **web + Electron**.

## Qué incluye hoy
- mapa simple jugable,
- movimiento 8 direcciones,
- colisiones con obstáculos y agua,
- 1 NPC (guardián) con diálogo contextual,
- mini misión real: recoger un cristal y devolverlo,
- sistema de combate básico por turnos con stats reutilizables,
- 1 enemigo inicial (`Slime verde`),
- HUD básica de misión + combate,
- ejecución en navegador y escritorio.

## Stack
- **Phaser 3**: gameplay 2D
- **Vite**: entorno web
- **Electron**: build escritorio
- **electron-builder**: empaquetado inicial para Windows

## Arranque rápido
```bash
npm install
npm run dev
```
Abre la URL que muestra Vite.

## Ejecutar en Electron durante desarrollo
```bash
npm run electron:dev
```

## Build web
```bash
npm run build
npm run preview
```

## Ejecutar build en Electron
```bash
npm run build
npm run electron
```

> Nota: en algunos entornos Linux de desarrollo/CI se usa `--no-sandbox` desde el script para evitar el error típico del helper SUID de Electron. En Windows no debería hacer falta ajuste extra para desarrollo normal.

## Empaquetar para Windows
Desde Linux puede fallar el target final de Windows si faltan dependencias del entorno o configuración adicional. La base ya queda preparada:
```bash
npm run dist
```

Si mañana se hace desde Windows, debería generar instalador NSIS con los ajustes actuales.

## Controles
- **WASD** o **flechas**: mover
- **E** o **ESPACIO**: interactuar / avanzar diálogo / atacar en combate
- **ESC**: cerrar diálogo

## Loop jugable actual
1. Llegas al campamento.
2. Hablas con el guardián.
3. Avanzas al este y puedes enfrentarte al `Slime verde`.
4. Buscas el cristal junto al agua.
5. Lo recoges.
6. Vuelves con el guardián y completas la misión.

## Estructura
```text
src/
  game/
    combat/
      CombatSystem.js
      combatFactory.js
      combatMath.js
      combatModels.js
    scenes/
      BootScene.js
      GameScene.js
    ui/
      createHud.js
  main.js
electron/
  main.cjs
docs/
  PLAN.md
  COMBAT-SYSTEM.md
```

## Siguiente iteración recomendada
- tiles/sprites reales,
- audio y FX,
- habilidades/acciones adicionales de combate,
- inventario simple,
- varios enemigos/encuentros,
- transición a segunda zona,
- guardado local,
- icono/app metadata para build Steam/Windows.

## Notas Steam / distribución
Para una futura subida a Steam:
- mantener build Windows estable desde Electron,
- añadir iconos, nombre final y assets de marca,
- configurar Steamworks SDK fuera de este MVP,
- definir resolución objetivo y soporte mando si el alcance crece.

## Estado
Vertical slice funcional pensada para iterar mañana sin rehacer la base.
