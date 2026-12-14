/**
 * Definición de los fondos en paralaje de las tres escenas de campaña.
 *
 * Cada escena tiene tres capas generadas por
 * `tools/prepare_cinematics.py --only backgrounds` desde una sola ilustración
 * (2688×1512). Cada capa es un WebP completo de 1344×756 (16:9): la lejana es
 * opaca y las otras dos llevan el fundido de transparencia ya horneado en el
 * canal alpha, así que se apilan sin degradados artificiales ni franjas vacías.
 * El runtime solo escala a 1152 px de ancho y aplica `setScrollFactor`.
 *
 * Este módulo es datos puros: la lógica de renderizado vive en
 * `src/ui/ParallaxBackground.js`.
 */
export const PARALLAX_SOURCE = { width: 1344, height: 756 };

const layer = (key, scrollFactor, depth, overlapX = 0) => ({
  key,
  top: 0,
  scrollFactor,
  depth,
  alpha: 1,
  // Solape horizontal de las copias para fundir los bordes del WebP.
  overlapX
});

/** Escena 1: pueblo al amanecer (`village_far` / `village_mid` / `village_near`). */
export const VILLAGE_PARALLAX_LAYERS = [
  layer("village_far", 0.06, 0),
  layer("village_mid", 0.24, 2, 96),
  layer("village_near", 0.46, 4, 96)
];

/** Escena 2: desfiladero de Argos bajo la lluvia. */
export const GORGE_PARALLAX_LAYERS = [
  layer("gorge_far", 0.06, 0),
  layer("gorge_mid", 0.24, 2, 96),
  layer("gorge_near", 0.46, 4, 96)
];

/** Escena 3: pueblo en cenizas al atardecer. */
export const ASHES_PARALLAX_LAYERS = [
  layer("ashes_far", 0.06, 0),
  layer("ashes_mid", 0.24, 2, 96),
  layer("ashes_near", 0.46, 4, 96)
];
