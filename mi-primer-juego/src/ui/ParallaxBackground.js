import { WIDTH } from "../config/constants.js";
import { PARALLAX_SOURCE, VILLAGE_PARALLAX_LAYERS } from "../config/parallaxConfig.js";

/**
 * Fondo en capas con desplazamiento diferencial (parallax scrolling).
 *
 * Cada capa es una ilustración completa de 1344×756 ya recortada y con su
 * transparencia horneada en el WebP. No se generan texturas derivadas en
 * runtime: Phaser solo escala, aplica `setScrollFactor` y coloca copias
 * contiguas, con un solape configurable (`overlapX`) que funde los bordes ya
 * desvanecidos del WebP. Las copias impares se reflejan con `flipX`.
 */
export class ParallaxBackground {
  constructor(scene, layers = VILLAGE_PARALLAX_LAYERS, worldWidth = WIDTH) {
    this.scene = scene;
    this.layers = [];

    layers.forEach((definition) => this.#createLayer(definition, worldWidth));
    scene.events.once("shutdown", () => this.destroy());
  }

  #createLayer(definition, worldWidth) {
    if (!this.scene.textures.exists(definition.key)) return;

    const displayHeight =
      PARALLAX_SOURCE.height * (WIDTH / PARALLAX_SOURCE.width);
    const travel = Math.max(0, worldWidth - WIDTH);
    const reach = WIDTH + travel * definition.scrollFactor;
    // Las capas con borde difuminado se solapan para fundir el empalme.
    const step = WIDTH - (definition.overlapX ?? 0);
    const copies = Math.ceil(reach / step) + 1;

    const images = [];
    for (let index = 0; index < copies; index += 1) {
      const image = this.scene.add
        .image(index * step, definition.top ?? 0, definition.key)
        .setOrigin(0, 0)
        .setDisplaySize(WIDTH, displayHeight)
        .setScrollFactor(definition.scrollFactor, 0)
        .setDepth(definition.depth)
        .setAlpha(definition.alpha ?? 1);

      if (index % 2 === 1) image.setFlipX(true);
      images.push(image);
    }

    this.layers.push({ definition, images });
  }

  /** Libera las imágenes creadas por esta instancia. */
  destroy() {
    this.layers.forEach(({ images }) => images.forEach((image) => image.destroy()));
    this.layers = [];
  }
}
