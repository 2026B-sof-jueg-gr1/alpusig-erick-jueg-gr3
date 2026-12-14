# AGENTS.md — The Last Spartan

> **Guía operativa para agentes de IA y desarrolladores que trabajen en este repositorio.**
> Léela antes de escribir código, mover arte o cambiar la narrativa. Contiene las reglas,
> la arquitectura, las trampas conocidas de Phaser 4 y el criterio de validación del proyecto.
>
> **Fuentes de verdad (en orden de autoridad):**
> | Documento | Para qué |
> | :--- | :--- |
> | `README.md` | Guía de usuario, controles, pipeline de arte y despliegue |
> | `docs/contextoProyecto.md` | Contexto maestro: arquitectura, historial de decisiones y estado |
> | `docs/Parte1_ElPrecioDeLaGloria/parte1_precioDeLaGloria.md` | Especificación narrativa/mecánica de la Parte 1 (3 escenas, 9 hitos) |
> | Este `AGENTS.md` | Reglas de trabajo y convenciones para agentes |
>
> **[IMPORTANTE]** `docs/` está excluido en `.gitignore`: los dos documentos maestros son
> **contexto local**, no viajan con el repositorio. En un clon limpio no existen; no dependas
> de ellos en tiempo de ejecución ni los cites como si estuvieran publicados.

---

## 0. Reglas no negociables

| # | Marcador | Regla |
| :--- | :--- | :--- |
| 1 | **[CRÍTICO]** | **Sin bundler, sin transpilación, sin framework de UI.** JavaScript moderno con ES Modules nativos del navegador. `index.html` carga `lib/phaser.min.js` (global `Phaser`) y `<script type="module" src="src/main.js">`. No introducir Vite/webpack/React/TypeScript. Decisión formal en **§13 (ADR-001)**. |
| 2 | **[CRÍTICO]** | **Solo se publica `mi-primer-juego/`.** Nada de arte fuente, `tools/`, `docs/`, `screenshots/` ni código de build dentro de esa carpeta. El deploy pasa de ~19 MB a ~7,6 MB gracias a esta separación. |
| 3 | **[CRÍTICO]** | **El juego exige servidor HTTP.** Los módulos ES no funcionan abriendo `index.html` con `file://`. |
| 4 | **[PROHIBIDO]** | **No editar `art-source/`** (originales) **ni `mi-primer-juego/assets/cine/`** (generados) a mano. Todo cambio de ilustraciones/retratos/GIF se hace en `art-source/` y se regenera con `tools/prepare_cinematics.py`. |
| 5 | **[REGLA]** | **Todo asset que carga el juego se declara en `src/config/assetsConfig.js`** (`CUSTOM_TEXTURES`). `TextureGenerator` es el *fallback* procedural de cualquier clave no provista como archivo; `TextureGenerator.createTexture()` omite las claves ya existentes. |
| 6 | **[REGLA]** | **`src/config/narrativeTiming.js` es la única fuente de verdad de los tiempos** de cinemáticas, viñetas y bocadillos (`NARRATIVE_TIMING`, `readingTime()`). No poner `hold` / `duration` / `autoDismissDelay` como números sueltos en escenas o componentes. |
| 7 | **[REGLA]** | **Las escenas son orquestadores.** La lógica vive en `managers/`, `entities/`, `ui/` y `config/`; las escenas coordinan. Principios SRP / OCP / LSP / ISP / DIP: módulos con una única responsabilidad, extensibles sin reescribir el orquestador. |
| 8 | **[REGLA]** | **Toda escena nueva debe registrarse en el array `scene` de `src/config/gameConfig.js`**; de lo contrario Phaser no la instancia. `BootScene` va primero. |
| 9 | **[PROHIBIDO]** | **No reintroducir narrativa de Kratos / *Fallen God* / Monte Olimpo / Espadas del Caos.** Fue eliminada por completo. En la Parte 1 el protagonista **solo** dispone de la **Lanza (*Dory*)** y el **Escudo (*Hoplón*)**: sin espadas, magia ni armas arrojadizas adicionales. |
| 10 | **[REGLA]** | **Idioma:** español en UI, textos narrativos, comentarios/JSDoc y documentación; identificadores de código en inglés (`SpartanPlayer`, `CinematicDirector`) salvo las escenas de campaña, que conservan `Escena1Scene`, `Escena2Scene`, `Escena3Scene`. |
| 11 | **[CRÍTICO]** | **Conservar `.nojekyll`** en `mi-primer-juego/` y el `postinstall`/`copy:phaser` de `package.json`: el workflow de GitHub Pages ejecuta `npm ci`, que copia el bundle de Phaser antes de empaquetar. |

---

## 1. Qué es este proyecto

- **Nombre:** The Last Spartan · **Arco actual:** Parte 1 — *El Precio de la Gloria* (**completa y jugable**).
- **Tipo:** videojuego 2D *side-scroller* narrativo y de acción táctica, con cinemática híbrida 3D/primera persona y narrativa en tiempo real mediante **viñetas y bocadillos estilo cómic**.
- **Historia:** soldado espartano común, hombre de familia, que sale buscando gloria y vuelve a casa demasiado tarde.
- **Motor:** Phaser **`^4.2.1`** (dependencia npm local, **no CDN**). Física **Arcade** (gravedad `y: 850`), `Phaser.Scale.FIT` + `CENTER_BOTH`, 60 fps.
- **Resolución base:** `WIDTH = 1152`, `HEIGHT = 648`, `GROUND_Y = 548` (`src/config/constants.js`, junto a las paletas `COLORS`, `SPARTA_COLORS`, `GORGE_COLORS`, `ASHES_COLORS`).
- **Gráficos híbridos:** texturas procedurales en memoria (`Phaser.GameObjects.Graphics` / `TextureGenerator`) para entornos, UI y enemigos + **skins y spritesheets PNG del jugador** + **plates/retratos WebP** para las cinemáticas.
- **Audio:** 100% procedural con Web Audio API (`AudioManager`). **Cero archivos de audio.**

---

## 2. Flujo de arranque y arquitectura de escenas

```text
index.html ──> lib/phaser.min.js (global Phaser)
           └─> src/main.js ──> gameConfig ──> new Phaser.Game(...)
                                      │
BootScene (preload: CUSTOM_TEXTURES → TextureGenerator.generateAll
           → registerPlayerAnimations / registerAnimations → MenuScene)
                                      │
  MenuScene ──> Escena1Scene ──> Escena2Scene ──> Escena3Scene ──> FinalMenuScene
     │            (3 hitos)       (3 hitos)       (3 hitos)       (3 acciones)
     └── "Controles" → ControlsOverlay (ESC / Volver para cerrar)

  GameScene ── modo combate directo INDEPENDIENTE (no forma parte de la campaña)
  PauseScene · GameOverScene · VictoryScene ── escenas de servicio
```

**[IMPORTANTE]** `MenuScene` tiene **dos únicas acciones**: «Empezar campaña» y «Controles».
Se retiraron los accesos directos a Escena 2/3 y al combate libre. Las transiciones de campaña
son **fundido a negro** entre escenas; `Escena3Scene` espera 2,4 s tras el título de cierre y
entrega el control a `FinalMenuScene` (no dibuja botones dentro de la cinemática).

**Dos modos que NO deben mezclarse:**

| | Campaña (Parte 1) | Modo combate directo (`GameScene`) |
| :--- | :--- | :--- |
| Controlador | `entities/SpartanPlayer.js` (4 estados) | `entities/Player.js` |
| Enemigos | `entities/ArgosEnemyManager.js` | `entities/EnemyManager.js`, `bosses/`, `weapons/` |
| HUD | `ui/SpartanCombatHUD.js` | `ui/HUD.js`, `ProgressionManager.js` |
| Equipo | Solo Dory + Hoplón | Hacha, lanza detonable, jefes, mejoras |

---

## 3. Mapa del repositorio

| Ruta | Rol | ¿Se publica? |
| :--- | :--- | :--- |
| `mi-primer-juego/` | **Raíz web desplegable** | **SÍ (única)** |
| `mi-primer-juego/index.html`, `styles.css`, `.nojekyll` | Entrada, viewport del canvas, bypass de Jekyll | SÍ |
| `mi-primer-juego/lib/phaser.min.js` | Bundle copiado desde `node_modules` por `postinstall` | SÍ (generado, no editar) |
| `mi-primer-juego/assets/cine/` | 8 plates 1920 px, 12 retratos HD 512 px, hoja `cine_hito3_3_sheet.webp` | SÍ (generado, no editar) |
| `mi-primer-juego/assets/sprites/` | 7 skins PNG + 3 spritesheets del jugador + `README.md` de dimensiones | SÍ |
| `mi-primer-juego/src/` | Código fuente modular (ver §4) | SÍ |
| `art-source/` | Arte fuente original: ilustraciones 2752×1536, retratos, `Hito3_3.gif`, `sprites-frames/` | **NO** |
| `tools/prepare_cinematics.py` | Pipeline PIL que genera `assets/cine/` | **NO** |
| `docs/` | Contexto maestro + especificación de la Parte 1 (**gitignorado**) | **NO** |
| `screenshots/` | Capturas del README (jpg 960 px) | **NO** |
| `.github/workflows/deploy-pages.yml` | CI/CD a GitHub Pages | **NO** |
| `package.json`, `package-lock.json`, `.gitignore` | Dependencias y scripts | **NO** |

> **Nota sobre rutas desactualizadas:** `docs/contextoProyecto.md` enlaza la especificación como
> `parte1_precioDeLaGloria.md` en la raíz, pero el archivo real está en
> `docs/Parte1_ElPrecioDeLaGloria/parte1_precioDeLaGloria.md`.

---

## 4. Convenciones de código y módulos clave

**Pipeline de una escena:** `config/` (datos puros) → `ui/` + `managers/` + `entities/` (capacidades)
→ `scenes/` (orquestación del ciclo de vida `Phaser.Scene`). Todas las escenas extienden `Phaser.Scene`.

| Área | Archivo | Responsabilidad / dato |
| :--- | :--- | :--- |
| `src/config/` | `constants.js` | Dimensiones y paletas de color |
| | `gameConfig.js` | Motor, física Arcade, escalado y **registro de escenas** |
| | `assetsConfig.js` | `CUSTOM_TEXTURES`: registro de skins, sheets, plates y retratos |
| | `playerAnimations.js` | `PLAYER_ANIMATIONS`: 3 ciclos de locomoción |
| | `cinematicConfig.js` | `CINEMATIC_PLATES` (con `shots`: `focus`, `zoomFrom/To`, `panToX/Y`), `CINEMATIC_PORTRAITS`, `CINEMATIC_ANIMATIONS` |
| | `narrativeTiming.js` | `NARRATIVE_TIMING` + `readingTime()` |
| | `villageLayout.js` | Geometría compartida del pueblo (**mundo de 3400 px**, usado en Escena 1 y en sentido inverso por `escena3` en Escena 3) |
| | `gorgeLayout.js` | Geometría, escaramuzas y oleadas del desfiladero (Escena 2) |
| `src/ui/` | `ComicPanel.js` / `SpeechBubble.js` | Viñetas ancladas a esquinas y bocadillos 2D (aceptan `depth` opcional) |
| | `CinematicPlate.js` | Plate ilustrado: Ken Burns, grano, viñeteado, marco, sello, caption, `blur`, `animated` |
| | `SpartanCombatHUD.js` | Vitalidad, tutorial, objetivo y viñeteado rojo de daño crítico |
| | `MenuBackground.js` / `MenuButton.js` / `ControlsOverlay.js` | Familia visual de menús |
| `src/entities/` | `SpartanPlayer.js` | **4 estados**, combate Dory/Hoplón, `visualSignature` para no reiniciar animaciones por frame |
| | `ArgosEnemyManager.js` | Infantes, escuderos, lanceros, arqueros, flechas bloqueables, 4 oleadas |
| `src/managers/` | `CinematicDirector.js` | Orquestador cinematográfico (ver §6) |
| | `ComicNarrativeManager.js` | Viñetas/bocadillos; `dismissAll()` desbloquea promesas pendientes |
| | `DialogueFocusManager.js` | Foco narrativo estilo GTA V: congela mundo, cámara lenta, viñeta `top-right` |
| | `VillageDialogueManager.js` | 8 zonas de conversación con `E` a < 96 px (Escena 1) |
| | `AudioManager.js` | Síntesis procedural con Web Audio API |
| `src/utils/` | `TextureGenerator.js` | `generateAll()` / `createTexture()`: generador procedural y *fallback* |

**Estados de `SpartanPlayer` (no romper la progresión):**

| Estado | Nombre | Dónde | Capacidad |
| :--- | :--- | :--- | :--- |
| 1 | Guardia Pacífico | Escena 1 | Caminar, postura marcial sin daño, recibe Dory + Hoplón |
| 2 | `ACTIVE_COMBAT` | Escena 2 · Hito 2.1 | Estocada x3, barrido pesado, Guardia Férrea (100% bloqueo frontal), Shield Bash |
| 3 | `WOUNDED_FLEE` | Escena 2 · Hito 2.3 / Escena 3 · 3.1 | Sin escudo, cojera, sin ataque/bloqueo, agacharse y esquive corto |
| 4 | `DESPERATE_SPRINT` | Escena 3 · Hito 3.2 | Carrera errática pesada hacia la izquierda, sin combate |

**[IMPORTANTE]** `SpartanPlayer` inicializa `setGameplayState(initialState)` desde el constructor.
La `visualSignature` solo recalcula textura/hitbox/animación cuando cambia la combinación de
estado, guardia, agachado, pose o movimiento; la animación se reproduce con `play(key, true)` y
se detiene al quieto. **Hitboxes:** 34×74 (armado), 34×70 (herido/sprint).

---

## 5. Assets y pipeline de arte

**Registro → carga → fallback:**
1. Declarar la clave en `CUSTOM_TEXTURES` (`assetsConfig.js`); con `frameWidth`/`frameHeight` se carga como `spritesheet`, si no, como `image`.
2. `BootScene.preload()` carga todas las entradas; `BootScene.create()` llama a `TextureGenerator.generateAll(this)` y registra animaciones una sola vez con `registerAnimations()` (comprobando `anims.exists`).
3. `TextureGenerator.createTexture()` **omite las claves ya cargadas**: cambiar una skin nunca debe tocar físicas, estados ni combate.

**Dimensiones que ya consume el motor (no improvisar):**

| Recurso | Medida |
| :--- | :--- |
| Plates cinematográficos | 1920 px de ancho, ~250-400 KB, WebP |
| Retratos HD | 512 px cuadrados, WebP, con grado de color por personaje/emoción |
| `spartan_armed_walk_sheet` | 4 × 68×82 → `spartan_armed_walk_cycle` (10 fps, `110/90/110/90`) |
| `spartan_wounded_limp_sheet` | 3 × 60×76 → `spartan_wounded_limp_cycle` (`170/330/190` ms) |
| `spartan_desperate_sprint_sheet` | 3 × 66×76 → `spartan_desperate_sprint_cycle` (14 fps, `80/60/60`) |
| `cine_hito3_3_sheet.webp` | 30 frames de 900×506 en rejilla **4×8 (3600×4048)**, ~2,8 MB |

**[IMPORTANTE]** El límite habitual de textura es **4096 px**: de ahí la rejilla 4×8.
Phaser **no reproduce GIF animados en canvas**, por eso `Hito3_3.gif` se preconvierte en hoja
de sprites. `spartan_unarmed` sigue siendo procedural (el pack no incluye al soldado sin equipo).
`art-source/sprites-frames/` (`source_spartan_01…16_*.png`) solo sirve para regenerar skins:
**no se carga en el juego ni se publica**.

**Criterio visual de los ciclos:** la caminata armada usa frames reales (`14_walk_stride_plant`
y `16_run_stride_lift`) que alternan pie apoyado / pierna elevada con lanza y escudo idénticos;
las poses `13` y `15` se descartaron por provocar saltos de brazo. Los ciclos de herido y sprint
derivan de una sola postura base con desplazamiento suave, manteniendo fijos lanza y escudo.

---

## 6. Sistema cinematográfico y narrativa

**Tres piezas, no las mezcles:** `cinematicConfig.js` (**datos puros**: encuadres, zoom, pan,
caption) → `CinematicPlate.js` (**dibuja**: Ken Burns, grano, marco, sello, banda de narración)
→ `CinematicDirector.js` (**decide cuándo**).

**API del director:** `playFullscreen()`, `showInset()`, `playStrip()`, `playShotSequence()`
(encadena encuadres; `effect: "impact"`), `playFlash()` (corte seco sin marco ni letterbox ni
caption), `showFullscreenPlate()` / `closeFullscreenPlate()` (plate abierto para superponer capas),
`createAtmosphere("rain"|"ash"|"embers")`, `dismissInsets()`, `wait(skippable)`, `clear()`.

**Registros por escena:** Escena 1 → inserto no bloqueante (1.1), cinemática con letterbox (1.2),
tira de tres paneles (1.3). Escena 2 → apertura con lluvia animada, inserto en el cielo, flash de
emboscada, 4 planos de la muerte del General, huida/cierre ilustrados. Escena 3 → apertura con
brasas, flash del pórtico, inserto del sprint, **plate animado** en 3.3 + tres viñetas + título
`THE LAST SPARTAN`.

**Ritmo de lectura (§0, regla 6):** `fullscreen 6000`, `inset 7000`, `strip 6500`, `shot 2500`,
`flash 1400`, `banner 3400`, `skipHintDelay 1200`; `readingTime()` ≈ 280 ms/palabra con suelo
de 5 s y techo de 9 s. **`ENTER`** avanza/salta cinemáticas; **nunca usar `Espacio`**, que es el
esquive del Hito 2.3. `ComicPanel` y `SpeechBubble` guardan el `resolve` de `show()` para que un
cierre externo no deje la secuencia bloqueada.

**[IMPORTANTE]** `DialogueFocusManager` (`phaseState.dialogueFocus`) detiene jugador, IA de Argos,
progresión de hitos y salvas; la cámara deriva 24 px con `lerp 0,02`; las viñetas van siempre en
`top-right` y las llamadas durante un foco activo se **encolan**. `freezeStage()` / `unfreezeStage()`
**pausan `physics.world`** y ponen a cero velocidades residuales: sin esto Arcade sigue aplicando
velocidad aunque no se llame a `update()`. Si el control ya estaba desactivado (Hito 2.2), el foco
no llama a `setControlEnabled(false)` para no sobreescribir la pose de rodillas.

---

## 7. Trampas conocidas de Phaser 4.2.1

| Síntoma | Causa | Solución adoptada |
| :--- | :--- | :--- |
| `.each()` no existe en grupos | `Group#children` ahora es un **`Set`** nativo | Iterar con `.getChildren().forEach(...)` en `ArgosEnemyManager`, `EnemyManager`, `GameScene` |
| Máscaras desalineadas con el scroll de cámara | Las máscaras geométricas dependen de coordenadas de mundo; `RenderTexture.draw()` no compone de forma estable | **`setCrop()` sobre un frame exclusivo por plate** (`texture.add()`), liberado en `destroy()` |
| Botones que no responden con cámara desplazada | Contenedores fijos sin scroll factor | `.setScrollFactor(0)` explícito en `REINTENTAR` / `MENÚ PRINCIPAL` de `Escena2Scene` |
| Barra de vitalidad dibujada en las ilustraciones originales | Está en la esquina superior izquierda del arte | El **sello de capítulo** la cubre en todos los encuadres/zoom: nunca encuadrar un plate dejando esa esquina sin sello (solo aplica a Escena 1) |
| Texto/botones del menú oscurecidos | El degradado del fondo (`depth = 1`) tapaba la UI | Capa UI en **`depth = 10`** |
| Viñetas por debajo de las cinemáticas | Profundidad por defecto | `ComicPanel` / `SpeechBubble` aceptan `depth` (default 140/130) |
| Desenfoque de "vista nublada" | — | `enableFilters()` + `filters.internal.addBlur` |
| Preset de atmósfera `arrows` | La textura procedural de flecha se leía como trazos azules | **Descartado**: las ilustraciones ya incluyen las flechas |

**[REGLA]** Antes de "arreglar" cualquiera de estos puntos, comprueba la solución adoptada:
varias son decisiones técnicas deliberadas documentadas en `docs/contextoProyecto.md` §2.4, §2.7 y §2.9.

---

## 8. Controles (referencia para no colisionar con nuevas teclas)

| Tecla | Campaña | Modo combate directo |
| :--- | :--- | :--- |
| `A` `D` / `←` `→` | Mover (Escena 3: hacia la izquierda) | Mover |
| `E` | Interactuar: General, 8 conversaciones del pueblo, umbral | — |
| `J` | Postura marcial (E1) / Estocada rápida combo x3 (E2) | Atacar |
| `K` | Barrido / estocada pesada con carga y empuje (E2) | Detonar lanzas |
| `Shift` / `L` (mantener) | Guardia Férrea (bloqueo 100% frontal) | — |
| `Shift`/`L` + `J` | Golpe de Escudo (*Shield Bash*) | — |
| `S` / `↓`, `Espacio` | Agacharse / esquive corto (Estado 3) | `Espacio`, `W`, `↑`: saltar |
| `1` / `2` | — | Cambiar arma |
| `ENTER` | Avanzar / saltar cinemáticas | — |
| `P` | Pausa | Pausa |
| `ESC` | Cerrar `ControlsOverlay` | — |

---

## 9. Comandos

```bash
npm install                                # instala Phaser y copia el bundle (postinstall)
npm run copy:phaser                         # fuerza la copia a mi-primer-juego/lib/
npm run build                               # alias de copy:phaser (NO hay bundler)
npm start                                   # npx serve mi-primer-juego
python -m http.server 8000                  # alternativa → http://localhost:8000/mi-primer-juego/

python tools/prepare_cinematics.py          # plates + retratos + hojas de sprites
python tools/prepare_cinematics.py --only plates
python tools/prepare_cinematics.py --only portraits
python tools/prepare_cinematics.py --only gifs
```

Requisitos: **Node.js 18+**; **Python 3 + Pillow** solo para regenerar arte.

> **Brecha de reproducibilidad (ADR-001, §13):** `npm start` usa `npx serve`, que **no está
> declarado** en `package.json` y se descarga bajo demanda; y **Pillow no está declarado** en
> ningún `requirements.txt` (ni instalado en este entorno). Ninguno de los dos es un framework:
> son dependencias de desarrollo pendientes de formalizar si se aprueba la Fase 0.

---

## 10. Criterio de validación (Definition of Done)

**No hay suite de tests ni linter configurado** (ver §13, ADR-001: automatización propuesta
pero **no instalada**). La validación habitual del proyecto es:

1. **Sintaxis JS** de los archivos tocados (`node --check` sobre módulos ES).
2. **Comprobación estática** de rutas, dimensiones y frames contra `assetsConfig.js`,
   `playerAnimations.js` y `mi-primer-juego/assets/sprites/README.md`.
3. **Recorrido en navegador headless vía CDP** de los hitos afectados, con capturas de cada
   *beat*, verificando transiciones entre escenas, devolución de control/cámara y **cero errores
   de consola**.
4. Para cambios de arte: verificar que el pipeline regenera los recursos **idénticos** y que
   las rutas responden 200.

> **Excepción conocida:** el `404` de `favicon.ico` es preexistente y se tolera.
> **`main.js`** se ha usado como arnés temporal en pruebas CDP: debe quedar restaurado
> (`new Phaser.Game(gameConfig)`) al terminar.

---

## 11. Despliegue

`.github/workflows/deploy-pages.yml` se dispara en push a `main` / `master` o
`workflow_dispatch`: `actions/checkout@v4` → `setup-node@v4` (Node 20) → **`npm ci`**
(que ejecuta `postinstall` y copia `phaser.min.js`) → `configure-pages@v5` →
`upload-pages-artifact@v3` con **`path: ./mi-primer-juego`** → `deploy-pages@v4`.
Configuración en GitHub: **Settings → Pages → Source: GitHub Actions**.

---

## 12. Estado actual y trabajo pendiente

**HECHO:** Parte 1 completa (3 escenas, 9 hitos) · 7 skins PNG + 3 spritesheets de locomoción ·
capa cinematográfica en las 3 escenas · 12 retratos HD · tiempos de lectura centralizados ·
8 conversaciones opcionales y objetivo en HUD (Escena 1) · foco narrativo con congelación real
del escenario (Escena 2) · menú principal rediseñado y `FinalMenuScene` · collage de fondo con
rotación cada 6,5 s y fundido de 1,2 s.

**PENDIENTE OPCIONAL (no empezar sin que se pida):**
- Extender skins PNG y ciclos animados a enemigos de Argos, General y aliados (siguen procedurales).
- Migrar los retratos procedurales que quedan si se consigue arte fuente.
- Pantalla de carga con progreso: hoy el arte cinematográfico se precarga completo en `BootScene`.
- Una eventual **Parte 2**.

---

## 13. Decisión arquitectónica: frameworks y tooling (ADR-001)

**Estado:** Aceptada · **Fecha:** 2026-12-14 · **Alcance:** evaluación de frameworks para continuar el proyecto.

**[DECISIÓN]** **No instalar ningún framework nuevo de runtime.** Phaser `^4.2.1` **ya es el
framework del juego** (escenas, física Arcade, carga de assets, animaciones, input, tweens,
cámaras y filtros). Se conserva el modelo *zero-build*: ES Modules nativos + `lib/phaser.min.js`
+ despliegue estático de `mi-primer-juego/`.

| Candidato | Veredicto | Motivo arquitectónico |
| :--- | :--- | :--- |
| React / Vue / Svelte / Angular | **Rechazado** | La UI se dibuja en canvas con `Phaser.GameObjects`; el DOM es solo `#game-container` + `#loading`. |
| Vite / Webpack / Rollup | **Rechazado** | Impone un *build step*: rompe `npm ci` → `upload-pages-artifact` y la regla §0.1. Los paquetes npm no son importables por el navegador sin bundling. |
| TypeScript (como lenguaje) | **Diferido** | Requiere transpilación. Alternativa sin coste si algún día hace falta: `// @ts-check` + JSDoc. |
| Howler.js / Matter.js / plugins de Phaser | **Rechazado** | `AudioManager` (Web Audio procedural) y Arcade ya cubren audio y física; además exigirían bundling. |
| VitePress / Docusaurus / Storybook | **Rechazado** | Markdown + README bastan; duplicaría el pipeline de GitHub Pages. |

**Tooling de desarrollo permitido** (nunca dentro de `mi-primer-juego/`, cero impacto en el artefacto publicado):

| Herramienta | Para qué | Prioridad |
| :--- | :--- | :--- |
| Playwright | Convertir la validación manual por CDP (§10) en E2E reproducible: arranque, recorrido de hitos, transiciones, cero errores de consola | **Alta** |
| `serve` como `devDependency` | Eliminar la descarga implícita de `npx serve` | **Alta** (reproducibilidad) |
| `tools/requirements.txt` con Pillow | Declarar la única dependencia del pipeline de arte | **Alta** (reproducibilidad) |
| ESLint + Prettier | Calidad estática de ~50 módulos ES (hoy solo `node --check`) | Media |
| `node:test` (integrado en Node 22, **sin dependencias**) | Tests unitarios de módulos puros (`readingTime()`, layouts, configs) | Media |

**[CONSECUENCIAS]** El artefacto publicado permanece **idéntico**. Cualquier framework de
runtime exigiría un **ADR nuevo** que revise §0.1, `index.html`, `package.json` y
`.github/workflows/deploy-pages.yml`. **No se ha instalado nada** como parte de esta decisión.

**Brechas detectadas, sin resolver:** `npx serve` fuera de `package.json` · Pillow no declarado
ni instalado (`python -c "import PIL"` falla) · sin harness de tests ni linter ·
`npm run build` es solo un alias de `copy:phaser`. Entorno verificado: Node v22.23.4,
Python 3.13.14, `node_modules` con `phaser` + `eventemitter3` únicamente.

---

## 14. Mantenimiento de esta guía

Al tomar una **decisión técnica** (cambio de arquitectura, nueva convención, nueva trampa de
Phaser, migración de assets), actualiza en el mismo cambio:

- `docs/contextoProyecto.md` → nueva subsección en *§2 Decisiones Técnicas* + árbol de directorios + estado.
- `README.md` → solo si cambia algo visible para el usuario final (controles, instalación, pipeline, contenido).
- Este `AGENTS.md` → si la decisión se convierte en una **regla de trabajo** para futuros agentes.
