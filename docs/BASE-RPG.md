# BASE-RPG — Hoja de ruta completa

> Documento vivo. Actualizar al cerrar cada fase.
> Estado actual: **Fase 1 completada.**

---

## Estructura de módulos ya implementados (Fase 1)

```
src/game/
  config/gameConfig.js          constantes de tile, mundo, velocidad, radios
  ui/uiTheme.js                 tokens de color, fuente, padding, variantes
  ui/layoutService.js           getSafeFrame + onResize
  ui/createPanel.js             factory de paneles reutilizables
  ui/hudController.js           controlador de HUD con prioridades
  ui/createHud.js               re-export limpio (backward compatible)
  state/gameState.js            estado desacoplado con subscribe/notify
  utils/sceneUtils.js           createMapFromAscii, detectNearbyTarget
  utils/interactionResolver.js  cadena de handlers por prioridad
  combat/encounterData.js       definiciones de encuentros data-driven
  combat/combatPresenter.js     texto HUD desde snapshots (puro, testeable)
  combat/combatFactory.js       ENEMY_TYPES + createCombatantsByTypes
  combat/CombatSystem.js        motor de turnos
  combat/combatMath.js          daño, orden de turno
  combat/combatModels.js        createCombatant, cloneCombatant
  scenes/BootScene.js           carga de texturas placeholder
  scenes/GameScene.js           escena principal refactorizada
```

---

## Fase 2 — Assets generados por IA

### Objetivo

Reemplazar los rectángulos de colores por sprites y tiles reales sin contratar
a un artista, usando modelos de IA de generación de imagen y una herramienta
de pipeline integrada en el proyecto.

### Herramienta de generación de assets (a construir)

El flujo **no requiere ninguna API de pago** ni consumo de tokens extra.
Usa la suscripción de IA que ya tienes (ChatGPT Plus, Midjourney, Adobe
Firefly, Gemini Advanced…) para generar las imágenes manualmente y la
herramienta solo se encarga de preparar los prompts y procesar los ficheros
descargados.

#### Paso 1 — Manifiesto `tools/assets-manifest.json`

Define cada asset con su nombre de fichero final, tamaño en píxeles y el
prompt optimizado para pixel art:

```json
{
  "player-idle": {
    "size": [32, 32],
    "prompt": "top-down RPG hero, cyan armor, pixel art 32x32, transparent background, no anti-aliasing"
  },
  "npc-guardian": {
    "size": [32, 32],
    "prompt": "top-down RPG old guardian NPC, yellow cloak, pixel art 32x32, transparent background"
  },
  "tile-grass": {
    "size": [32, 32],
    "prompt": "top-down RPG grass tile, pixel art 32x32, seamless, no background"
  },
  "tile-wall": {
    "size": [32, 32],
    "prompt": "top-down RPG stone wall tile, pixel art 32x32, seamless"
  },
  "tile-water": {
    "size": [32, 32],
    "prompt": "top-down RPG water tile, pixel art 32x32, seamless, animated frame 1 of 4"
  },
  "tile-path": {
    "size": [32, 32],
    "prompt": "top-down RPG dirt path tile, pixel art 32x32, seamless"
  },
  "crystal": {
    "size": [14, 18],
    "prompt": "top-down RPG blue energy crystal item, pixel art 14x18, transparent background"
  },
  "enemy-slime": {
    "size": [20, 20],
    "prompt": "top-down RPG green slime enemy, pixel art 20x20, transparent background"
  }
}
```

#### Paso 2 — `tools/generate-prompts.mjs` (genera la hoja de trabajo)

Script que lee el manifiesto y produce `tools/PROMPTS.md`, un documento
Markdown listo para abrir y copiar prompts uno a uno en ChatGPT Plus,
Midjourney o cualquier otra herramienta con suscripción activa:

```
# Assets a generar — copia cada prompt en tu IA favorita

## player-idle  →  guardar como raw/player-idle.png
Tamaño destino: 32 × 32 px
Prompt: top-down RPG hero, cyan armor, pixel art 32x32, transparent background, no anti-aliasing

## npc-guardian  →  guardar como raw/npc-guardian.png
...
```

El documento también incluye instrucciones de descarga:

> Descarga cada imagen y guárdala en `tools/raw/` con el nombre exacto indicado.

#### Paso 3 — `tools/process-assets.mjs` (post-procesado local)

Una vez guardadas las imágenes en `tools/raw/`, este script:

1. Lee cada entrada del manifiesto.
2. Abre la imagen correspondiente de `tools/raw/` con `sharp`.
3. La redimensiona al tamaño exacto definido en el manifiesto.
4. La guarda en `public/assets/sprites/` o `public/assets/tiles/` según el prefijo del nombre.
5. Genera `public/assets/index.json` con la lista de assets disponibles.

```bash
node tools/process-assets.mjs
```

Sin conexión a internet, sin clave de API, sin coste adicional.

#### Dependencia única

```bash
npm install --save-dev sharp
```

`sharp` es una librería local de procesado de imagen (no hace peticiones de red).

### Flujo completo de trabajo

```
1. npm run assets:prompts   → genera tools/PROMPTS.md
2. Abre PROMPTS.md          → copia cada prompt en ChatGPT Plus / Midjourney
3. Descarga cada imagen     → guarda en tools/raw/<nombre>.png
4. npm run assets:process   → redimensiona y copia a public/assets/
5. npm run dev              → el juego carga los sprites reales automáticamente
```

Añadir a `package.json`:

```json
"assets:prompts":  "node tools/generate-prompts.mjs",
"assets:process":  "node tools/process-assets.mjs"
```

### Integración con BootScene

Modificar `BootScene.js` para que:

- Si existe `public/assets/index.json`, cargue los sprites reales.
- Si no existe (aún no se han procesado assets), use los placeholders actuales.
- Así el juego arranca siempre, con o sin assets generados.

### Tareas de esta fase

- [ ] Crear `tools/assets-manifest.json`
- [ ] Crear `tools/generate-prompts.mjs`
- [ ] Crear `tools/process-assets.mjs`
- [ ] Añadir scripts `assets:prompts` y `assets:process` a `package.json`
- [ ] Actualizar `BootScene.js` con carga condicional desde `index.json`
- [ ] Generar set inicial completo (player, npc, crystal, enemy, 4 tiles)
- [ ] Ajustar hitboxes en `GameScene.js` si los sprites cambian de tamaño

---

## Fase 3 — Mecánicas de juego

### Combate ampliado

- Más acciones por turno: Atacar, Usar objeto, Habilidad especial, Huir.
- Soporte de múltiples enemigos simultáneos (el presenter y el CombatSystem ya
  están preparados para ello).
- Sistema de habilidades con coste de MP / energía.
- Animación de hit (flash en el sprite atacado).

### Inventario

- Crear `src/game/inventory/inventoryState.js` (añadir, quitar, listar ítems).
- Panel de inventario reutilizable usando `createPanel` (preset nuevo `inventory`).
- Integración con sistema de combate: usar pociones desde el turno del jugador.
- Ítem de Crystal ya recogible; ampliar con llave, poción, munición.

### Datos de ítems

- Crear `src/game/inventory/itemData.js` (catálogo data-driven similar a encounterData).

### Recompensas de combate

- Al ganar un encuentro, `encounterData` puede definir `rewards: [{ itemId, qty }]`.
- `finishCombatVictory` aplica recompensas al inventario automáticamente.

---

## Fase 4 — Progresión y persistencia

### Segunda zona / transición de escena

- Crear `src/game/scenes/Zone2Scene.js` reutilizando `createMapFromAscii` y
  `createInteractionResolver`.
- Añadir tile de puerta/salida en el mapa de `GameScene` que dispara
  `this.scene.start('Zone2Scene', { playerState })`.
- Pasar el estado del jugador (HP, inventario, quest flags) entre escenas a
  través de `gameState`.

### Guardado local

- Crear `src/game/persistence/saveService.js`:
  - En web: serializa `gameState` a `localStorage`.
  - En Electron: escribe a un fichero JSON en `userData` via IPC.
- `BootScene` comprueba si existe partida guardada y ofrece "Continuar".
- Guardado automático al cambiar de zona y al cerrar el juego.

### Carga de partida

- Pantalla de selección: "Nueva partida / Continuar".
- Si el archivo de guardado está corrupto, lo elimina y arranca de cero.

---

## Fase 5 — Pulido y distribución

### Menú principal

- Crear `src/game/scenes/MenuScene.js`:
  - Título del juego.
  - Opciones: Nueva partida, Continuar (si hay guardado), Ajustes, Salir (solo Electron).
  - Música de menú (loop corto).

### Pantallas de estado

- Game over con opción de reintentar desde el último guardado.
- Pantalla de victorla / créditos al completar la zona final.

### Audio

- Crear `src/game/audio/audioService.js` con helpers `playBgm`, `playSfx`, `stopBgm`.
- SFX mínimos: paso, interacción, recibir daño, victoria, recoger ítem.
- BGM: un loop por zona.
- Generación de audio con IA (Suno, Udio, ElevenLabs SFX o similar) siguiendo
  el mismo patrón del manifiesto de assets.

### Build Electron / Windows

- Icono `.ico` para Windows (generado vía herramienta de assets si procede).
- Nombre final, versión y descripción en `package.json` y `electron-builder.yml`.
- Firma de código si se distribuye fuera de Steam (opcional en MVP).
- Pipeline `npm run dist` funcional desde Windows sin ajustes manuales.

### Steam (opcional, fase posterior)

- Integrar Steamworks SDK a través de `greenworks` o `steamworks.js`.
- Achievements mínimos (completar la primera misión, derrotar primer enemigo).
- Cloud saves via Steam Cloud como alternativa a guardado local.
- Página de tienda: cápsula, descripción, screenshots generados desde el juego.

---

## Convenciones del proyecto

| Concepto           | Decisión                                                                                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Resolución lógica  | 896 × 512 (28 × 16 tiles de 32 px)                                                                                                             |
| Escalado Phaser    | `Scale.FIT` + `NO_CENTER` (CSS centra el canvas)                                                                                               |
| Zoom de cámara     | 1 (sin zoom; UI con `scrollFactor(0)` no se deforma)                                                                                           |
| Fuentes            | Monospace en todos los paneles HUD                                                                                                             |
| Módulos            | ES Modules con imports relativos explícitos                                                                                                    |
| Estado global      | `gameState.js` con subscribe – sin store externo                                                                                               |
| Encuentros         | Data-driven via `encounterData.js` – sin lógica en escena                                                                                      |
| Assets placeholder | Generados en `BootScene` con primitivas Phaser                                                                                                 |
| Assets reales      | Generados manualmente con suscripción IA (ChatGPT Plus / Midjourney / Firefly), procesados localmente con `tools/process-assets.mjs` + `sharp` |
