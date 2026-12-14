import { WIDTH, GROUND_Y, COLORS, SPARTA_COLORS, GORGE_COLORS, ASHES_COLORS } from "../config/constants.js";

/**
 * Generador procedural de texturas en memoria usando Phaser.GameObjects.Graphics.
 * Cumple con el Principio de Responsabilidad Única (SRP) al centralizar la definición
 * y creación visual de todos los assets del juego sin depender de imágenes externas.
 */
export class TextureGenerator {
  static createTexture(scene, key, width, height, drawCallback) {
    if (scene.textures.exists(key)) return;
    const graphics = scene.make.graphics({ add: false });
    drawCallback(graphics);
    graphics.generateTexture(key, width, height);
    graphics.destroy();
  }

  static generateAll(scene) {
    this.generateCombatModeTextures(scene);
    this.generateSpartanCharacters(scene);
    this.generateSpartanEnvironment(scene);
    this.generateComicPortraits(scene);
    this.generateParticles(scene);
    this.generateCinematicTextures(scene);
    this.generateEscena2Textures(scene);
    this.generateEscena3Textures(scene);
  }

  // --------------------------------------------------------------------------
  // TEXTURAS DE LA CAPA CINEMATOGRÁFICA
  // --------------------------------------------------------------------------
  static generateCinematicTextures(scene) {
    if (scene.textures.exists("cine_grain")) return;

    const size = 128;
    const canvasTexture = scene.textures.createCanvas("cine_grain", size, size);
    if (!canvasTexture) return;

    const context = canvasTexture.getContext();
    const imageData = context.createImageData(size, size);
    for (let index = 0; index < imageData.data.length; index += 4) {
      const value = 110 + Math.floor(Math.random() * 145);
      imageData.data[index] = value;
      imageData.data[index + 1] = value;
      imageData.data[index + 2] = value;
      imageData.data[index + 3] = 255;
    }
    context.putImageData(imageData, 0, 0);
    canvasTexture.refresh();
  }

  // --------------------------------------------------------------------------
  // TEXTURAS DEL MODO COMBATE LIBRE (GameScene)
  // --------------------------------------------------------------------------
  static generateCombatModeTextures(scene) {
    this.createTexture(scene, "player", 48, 72, (g) => {
      g.fillStyle(COLORS.steel).fillRoundedRect(9, 19, 30, 42, 7);
      g.fillStyle(COLORS.snow).fillCircle(24, 14, 13);
      g.fillStyle(COLORS.orange).fillRect(8, 28, 32, 7);
      g.fillStyle(COLORS.charcoal).fillRect(11, 58, 10, 14).fillRect(27, 58, 10, 14);
      g.lineStyle(3, COLORS.gold).strokeLineShape(new Phaser.Geom.Line(34, 34, 47, 16));
    });

    this.createTexture(scene, "wolf", 56, 38, (g) => {
      g.fillStyle(0xd6f2ff).fillEllipse(27, 22, 50, 25);
      g.fillStyle(0xb2d9ef).fillTriangle(8, 14, 16, 0, 23, 14);
      g.fillStyle(0xb2d9ef).fillTriangle(34, 12, 44, 0, 48, 19);
      g.fillStyle(COLORS.ice).fillCircle(40, 20, 3);
    });

    this.createTexture(scene, "draugr", 44, 68, (g) => {
      g.fillStyle(0x465b68).fillRoundedRect(5, 17, 34, 48, 8);
      g.fillStyle(0x9ab8c4).fillCircle(22, 12, 12);
      g.lineStyle(2, COLORS.ice).strokeLineShape(new Phaser.Geom.Line(12, 34, 32, 48));
      g.fillStyle(COLORS.ice).fillRect(13, 10, 5, 3).fillRect(26, 10, 5, 3);
    });

    this.createTexture(scene, "shaman", 46, 66, (g) => {
      g.fillStyle(0x596b94).fillTriangle(23, 0, 3, 63, 43, 63);
      g.fillStyle(0xd5f6ff).fillCircle(23, 19, 9);
      g.lineStyle(3, COLORS.ice).strokeLineShape(new Phaser.Geom.Line(39, 21, 39, 66));
      g.fillStyle(COLORS.ice).fillCircle(39, 18, 6);
    });

    this.createTexture(scene, "guardian", 94, 112, (g) => {
      g.fillStyle(0x8ca9ba).fillRoundedRect(8, 29, 78, 75, 16);
      g.fillStyle(0xdff8ff).fillCircle(47, 25, 25);
      g.fillStyle(COLORS.ice).fillCircle(38, 23, 5).fillCircle(56, 23, 5);
      g.fillStyle(COLORS.deepBlue).fillTriangle(47, 0, 34, 15, 60, 15);
      g.lineStyle(5, COLORS.ice).strokeLineShape(new Phaser.Geom.Line(16, 53, 78, 53));
    });

    this.createTexture(scene, "axe", 70, 18, (g) => {
      g.lineStyle(5, COLORS.gold).strokeLineShape(new Phaser.Geom.Line(4, 14, 58, 5));
      g.fillStyle(COLORS.snow).fillTriangle(52, 2, 68, 0, 62, 15);
    });

    this.createTexture(scene, "spear", 72, 12, (g) => {
      g.lineStyle(4, COLORS.gold).strokeLineShape(new Phaser.Geom.Line(3, 9, 57, 3));
      g.fillStyle(COLORS.ice).fillTriangle(54, 0, 72, 2, 59, 11);
    });

    this.createTexture(scene, "serpent", 150, 74, (g) => {
      g.fillStyle(0x3d7188).fillEllipse(75, 40, 140, 52);
      g.fillStyle(COLORS.ice).fillCircle(48, 33, 6).fillCircle(103, 33, 6);
      g.lineStyle(4, COLORS.gold).strokeLineShape(new Phaser.Geom.Line(25, 50, 125, 50));
    });

    this.createTexture(scene, "pickup", 24, 24, (g) => {
      g.fillStyle(COLORS.green).fillCircle(12, 12, 11);
      g.fillStyle(COLORS.snow).fillRect(9, 4, 6, 16).fillRect(4, 9, 16, 6);
    });

    this.createTexture(scene, "ground", WIDTH, 86, (g) => {
      g.fillStyle(COLORS.deepBlue).fillRect(0, GROUND_Y + 14, WIDTH, 72);
      g.fillStyle(COLORS.ice).fillRect(0, GROUND_Y + 7, WIDTH, 7);
    });
  }

  // --------------------------------------------------------------------------
  // PERSONAJES Y EQUIPO EXCLUSIVO DE ESPARTA (PARTE 1: EL PRECIO DE LA GLORIA)
  // --------------------------------------------------------------------------
  static drawSpartanBody(g, offsetX, offsetY, { wounded = false } = {}) {
    // Piernas y grebas de bronce
    g.fillStyle(0xc68e62).fillRect(offsetX + 16, offsetY + 50, 8, 22);
    g.fillStyle(0xc68e62).fillRect(offsetX + 28, offsetY + 50, 8, 22);
    g.fillStyle(SPARTA_COLORS.bronze).fillRect(offsetX + 16, offsetY + 58, 8, 12);
    g.fillStyle(SPARTA_COLORS.bronze).fillRect(offsetX + 28, offsetY + 58, 8, 12);
    // Sandalias
    g.fillStyle(0x5c3a21).fillRect(offsetX + 15, offsetY + 70, 11, 5);
    g.fillStyle(0x5c3a21).fillRect(offsetX + 27, offsetY + 70, 11, 5);

    // Túnica carmesí espartana + coraza de cuero/bronce ligero
    g.fillStyle(wounded ? 0x6e1919 : SPARTA_COLORS.crimson).fillRoundedRect(offsetX + 12, offsetY + 24, 28, 34, 5);
    g.fillStyle(0x6b4423).fillRect(offsetX + 12, offsetY + 42, 28, 6);
    g.fillStyle(SPARTA_COLORS.bronzeLight).fillRect(offsetX + 23, offsetY + 42, 6, 6);

    // Hombros y brazaletes
    g.fillStyle(0xd69d70).fillRoundedRect(offsetX + 6, offsetY + 24, 8, 22, 3);
    g.fillStyle(0xd69d70).fillRoundedRect(offsetX + 38, offsetY + 24, 8, 22, 3);
    g.fillStyle(0x5c3a21).fillRect(offsetX + 6, offsetY + 38, 8, 6);
    g.fillStyle(0x5c3a21).fillRect(offsetX + 38, offsetY + 38, 8, 6);

    // Cabeza descubierta (soldado común en casa/guardia)
    g.fillStyle(0xd69d70).fillCircle(offsetX + 26, offsetY + 14, 11);
    g.fillStyle(0x2a1d17).fillEllipse(offsetX + 25, offsetY + 7, 22, 10);
    g.fillStyle(0x2a1d17).fillRoundedRect(offsetX + 18, offsetY + 18, 16, 8, 3);
    g.fillStyle(0x1a1412).fillCircle(offsetX + 30, offsetY + 13, 1.8);
  }

  static drawHoplon(g, cx, cy, radius = 16) {
    g.fillStyle(SPARTA_COLORS.bronze).fillCircle(cx, cy, radius);
    g.fillStyle(SPARTA_COLORS.crimson).fillCircle(cx, cy, radius - 3.5);
    g.lineStyle(2, SPARTA_COLORS.bronzeLight).strokeCircle(cx, cy, radius - 1);
    // Emblema Lambda (Λ)
    g.lineStyle(2.5, SPARTA_COLORS.bronzeLight);
    g.strokeLineShape(new Phaser.Geom.Line(cx - 5, cy + 5, cx, cy - 6));
    g.strokeLineShape(new Phaser.Geom.Line(cx, cy - 6, cx + 5, cy + 5));
  }

  static drawDory(g, x1, y1, x2, y2) {
    g.lineStyle(3.5, 0x6b4423).strokeLineShape(new Phaser.Geom.Line(x1, y1, x2, y2));
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const tipX = x2 + Math.cos(angle) * 11;
    const tipY = y2 + Math.sin(angle) * 11;
    const perpX = Math.cos(angle + Math.PI / 2) * 4;
    const perpY = Math.sin(angle + Math.PI / 2) * 4;
    g.fillStyle(SPARTA_COLORS.bronzeLight);
    g.fillTriangle(x2 + perpX, y2 + perpY, tipX, tipY, x2 - perpX, y2 - perpY);
  }

  static generateSpartanCharacters(scene) {
    // 1. Soldado desarmado (inicio de Escena 1 en la puerta de casa)
    this.createTexture(scene, "spartan_unarmed", 54, 78, (g) => {
      this.drawSpartanBody(g, 1, 2);
    });

    // 2. Soldado armado con Lanza (Dory) y Escudo (Hoplón)
    this.createTexture(scene, "spartan_armed", 68, 82, (g) => {
      // Capa corta al hombro
      g.fillStyle(0x7a1212).fillTriangle(12, 26, 26, 26, 8, 58);
      this.drawSpartanBody(g, 6, 4);
      // Lanza Dory sostenida en mano derecha en diagonal hacia arriba
      this.drawDory(g, 42, 70, 56, 14);
      // Escudo Hoplón al brazo izquierdo
      this.drawHoplon(g, 33, 44, 15);
    });

    // 3. Soldado herido sin escudo (Estado 3 - listo para Escena 2.3 / 3)
    this.createTexture(scene, "spartan_wounded", 60, 76, (g) => {
      this.drawSpartanBody(g, 4, 2, { wounded: true });
      // Mancha de herida y mano sujetándose el costado
      g.fillStyle(0x880808).fillCircle(24, 40, 5);
      // Lanza usada como apoyo
      this.drawDory(g, 46, 74, 42, 12);
    });

    // 4. Esposa sin escudo (tras entregarlo)
    this.createTexture(scene, "spartan_wife", 48, 74, (g) => {
      // Peplos griego color crema y ocre
      g.fillStyle(0xf0e4ce).fillRoundedRect(12, 24, 24, 46, 6);
      g.fillStyle(0xd99b43).fillRect(14, 24, 20, 14);
      g.fillStyle(SPARTA_COLORS.terracotta).fillRect(14, 38, 20, 4);
      // Cabeza y cabello recogido
      g.fillStyle(0x3a241b).fillCircle(21, 13, 10);
      g.fillStyle(0xe2b189).fillCircle(25, 14, 9);
      g.fillStyle(0x3a241b).fillEllipse(24, 8, 18, 8);
      // Sonrisa cálida
      g.fillStyle(0x1a1412).fillCircle(28, 13, 1.4);
      g.lineStyle(1.5, 0x8c3b2b).strokeLineShape(new Phaser.Geom.Line(26, 17, 30, 16.5));
      // Brazos extendidos con calidez
      g.fillStyle(0xe2b189).fillRect(28, 28, 11, 5);
    });

    // 5. Esposa sosteniendo el Escudo Hoplón antes de entregarlo
    this.createTexture(scene, "spartan_wife_shield", 56, 74, (g) => {
      g.fillStyle(0xf0e4ce).fillRoundedRect(10, 24, 24, 46, 6);
      g.fillStyle(0xd99b43).fillRect(12, 24, 20, 14);
      g.fillStyle(SPARTA_COLORS.terracotta).fillRect(12, 38, 20, 4);
      g.fillStyle(0x3a241b).fillCircle(19, 13, 10);
      g.fillStyle(0xe2b189).fillCircle(23, 14, 9);
      g.fillStyle(0x3a241b).fillEllipse(22, 8, 18, 8);
      g.fillStyle(0x1a1412).fillCircle(26, 13, 1.4);
      this.drawHoplon(g, 37, 40, 14);
    });

    // 6. Hijo e Hija
    this.createTexture(scene, "spartan_child_boy", 32, 48, (g) => {
      g.fillStyle(0xd69d70).fillRect(10, 34, 4, 12).fillRect(18, 34, 4, 12);
      g.fillStyle(0x9c7b56).fillRoundedRect(7, 17, 18, 20, 4);
      g.fillStyle(0xd69d70).fillCircle(16, 11, 7);
      g.fillStyle(0x3a241b).fillEllipse(16, 6, 14, 6);
    });

    this.createTexture(scene, "spartan_child_girl", 32, 46, (g) => {
      g.fillStyle(0xe2b189).fillRect(10, 34, 4, 11).fillRect(18, 34, 4, 11);
      g.fillStyle(0xc86446).fillTriangle(16, 15, 5, 36, 27, 36);
      g.fillStyle(0xe2b189).fillCircle(16, 11, 7);
      g.fillStyle(0x42291e).fillCircle(14, 10, 7);
      g.fillStyle(SPARTA_COLORS.crimsonBright).fillRect(10, 5, 10, 3);
    });

    // 7. Pequeño escudo de madera de juguete (en el suelo junto a los niños)
    this.createTexture(scene, "toy_shield", 26, 26, (g) => {
      g.fillStyle(0x7c502b).fillCircle(13, 13, 11);
      g.lineStyle(2.5, 0xa87444).strokeCircle(13, 13, 10);
      g.lineStyle(2, 0xc82323);
      g.strokeLineShape(new Phaser.Geom.Line(9, 17, 13, 9));
      g.strokeLineShape(new Phaser.Geom.Line(13, 9, 17, 17));
    });

    // 8. Props independientes: Lanza Dory y Escudo Hoplón
    this.createTexture(scene, "dory_spear", 84, 14, (g) => {
      this.drawDory(g, 4, 7, 70, 7);
    });
    this.createTexture(scene, "hoplon_shield", 38, 38, (g) => {
      this.drawHoplon(g, 19, 19, 16);
    });

    // 9. El General (imponente, capa carmesí intacta, armadura ornamentada, penacho)
    this.createTexture(scene, "spartan_general", 68, 90, (g) => {
      // Capa carmesí amplia
      g.fillStyle(SPARTA_COLORS.crimsonBright).fillTriangle(26, 26, 56, 28, 6, 82);
      g.fillStyle(0x7a1212).fillTriangle(26, 26, 40, 28, 12, 76);
      // Piernas con grebas doradas
      g.fillStyle(0xc68e62).fillRect(22, 60, 8, 24).fillRect(36, 60, 8, 24);
      g.fillStyle(SPARTA_COLORS.bronzeLight).fillRect(22, 66, 8, 16).fillRect(36, 66, 8, 16);
      // Coraza muscular ornamentada de bronce dorado
      g.fillStyle(SPARTA_COLORS.bronze).fillRoundedRect(18, 28, 30, 32, 6);
      g.lineStyle(2, SPARTA_COLORS.bronzeLight).strokeRect(21, 32, 24, 18);
      g.fillStyle(SPARTA_COLORS.crimson).fillRect(18, 54, 30, 10);
      // Casco corintio con gran penacho transversal carmesí
      g.fillStyle(SPARTA_COLORS.crimsonBright).fillEllipse(33, 7, 26, 11);
      g.fillStyle(SPARTA_COLORS.bronzeLight).fillCircle(33, 18, 11);
      g.fillStyle(0x2a1d17).fillRect(24, 16, 7, 6); // Visor oscuro
      // Lanza dorada del General
      this.drawDory(g, 52, 84, 54, 12);
    });

    // 10. Soldado de la falange espartana (aliado en plaza)
    this.createTexture(scene, "spartan_ally", 60, 82, (g) => {
      g.fillStyle(SPARTA_COLORS.crimson).fillTriangle(20, 26, 36, 26, 10, 68);
      g.fillStyle(0xc68e62).fillRect(19, 54, 7, 22).fillRect(31, 54, 7, 22);
      g.fillStyle(SPARTA_COLORS.bronze).fillRoundedRect(16, 26, 26, 28, 5);
      // Casco corintio con cresta
      g.fillStyle(SPARTA_COLORS.crimsonBright).fillEllipse(29, 8, 18, 8);
      g.fillStyle(SPARTA_COLORS.bronze).fillCircle(29, 17, 10);
      g.fillStyle(0x231a16).fillRect(21, 16, 6, 5);
      this.drawDory(g, 44, 76, 48, 10);
      this.drawHoplon(g, 24, 44, 14);
    });

    // 11. Anciano guardia del pórtico
    this.createTexture(scene, "spartan_elder_guard", 52, 74, (g) => {
      g.fillStyle(0x6e6254).fillRoundedRect(14, 24, 24, 44, 6);
      g.fillStyle(SPARTA_COLORS.crimson).fillRect(14, 24, 24, 8);
      g.fillStyle(0xd0a27a).fillCircle(26, 14, 10);
      g.fillStyle(0xe5e7eb).fillRoundedRect(19, 17, 14, 12, 4); // Barba blanca
      g.fillStyle(0xe5e7eb).fillEllipse(26, 6, 18, 6);
      this.drawDory(g, 41, 70, 42, 16);
    });

    // 12. Aldeanos pacíficos
    this.createTexture(scene, "spartan_villager", 46, 72, (g) => {
      g.fillStyle(0xc8b89a).fillRoundedRect(12, 22, 22, 44, 6);
      g.fillStyle(0xd69d70).fillCircle(23, 13, 9);
      g.fillStyle(0x4b3428).fillEllipse(23, 7, 18, 6);
      // Ánfora de barro sobre el hombro
      g.fillStyle(SPARTA_COLORS.terracotta).fillEllipse(34, 22, 14, 18);
      g.fillStyle(0x8c3f26).fillRect(31, 11, 6, 4);
    });

    this.createTexture(scene, "spartan_blacksmith", 50, 74, (g) => {
      g.fillStyle(0x6b4f3a).fillRoundedRect(12, 23, 26, 46, 5);
      g.fillStyle(0xd69d70).fillCircle(25, 13, 10);
      g.fillStyle(0x2a1d17).fillRoundedRect(18, 17, 14, 7, 3);
      // Martillo de forja
      g.lineStyle(3, 0x4b3428).strokeLineShape(new Phaser.Geom.Line(36, 44, 45, 28));
      g.fillStyle(0x64748b).fillRect(40, 22, 10, 7);
    });

    // 13. Explorador herido a caballo y explorador caído
    this.createTexture(scene, "spartan_scout_horse", 112, 82, (g) => {
      // Caballo castaño galopando hacia la izquierda
      g.fillStyle(0x5c361e).fillEllipse(58, 48, 68, 28);
      g.fillStyle(0x472815).fillTriangle(26, 40, 12, 24, 28, 20); // Cuello y cabeza
      g.fillStyle(0x2e190c).fillRect(26, 20, 12, 18); // Crin
      // Patas en galope
      g.lineStyle(5, 0x472815);
      g.strokeLineShape(new Phaser.Geom.Line(34, 58, 18, 76));
      g.strokeLineShape(new Phaser.Geom.Line(44, 58, 38, 78));
      g.strokeLineShape(new Phaser.Geom.Line(74, 58, 88, 76));
      g.strokeLineShape(new Phaser.Geom.Line(84, 56, 98, 70));
      // Cola
      g.fillStyle(0x2e190c).fillTriangle(90, 44, 110, 56, 94, 56);
      // Jinete espartano herido inclinado
      g.fillStyle(0x881337).fillRoundedRect(46, 16, 22, 26, 5);
      g.fillStyle(0xd69d70).fillCircle(50, 12, 8);
      g.fillStyle(0x991b1b).fillCircle(56, 26, 5); // Herida de flecha/sangre
    });

    this.createTexture(scene, "spartan_scout_fallen", 76, 46, (g) => {
      g.fillStyle(0x881337).fillRoundedRect(14, 16, 34, 20, 5);
      g.fillStyle(0xc68e62).fillRect(44, 24, 24, 12);
      g.fillStyle(0xd69d70).fillCircle(14, 18, 9);
      g.fillStyle(0x991b1b).fillCircle(28, 24, 6);
    });
  }

  // --------------------------------------------------------------------------
  // ENTORNO DE ESPARTA (HOGAR, SENDEROS, PÓRTICO Y PLAZA)
  // --------------------------------------------------------------------------
  static generateSpartanEnvironment(scene) {
    // Paleta tomada de las tres franjas de Escena1.jpeg: caliza cálida, tejas
    // de terracota, tierra de sendero y verde de olivo. Así las texturas del
    // escenario concuerdan con el fondo en capas sin nuevos archivos.
    const P = {
      stone: 0xe0d0af,
      stoneMid: 0xc7b391,
      stoneDark: 0x9d8a6c,
      stoneShadow: 0x78684f,
      tile: 0xb5613c,
      tileLight: 0xcd7b4f,
      tileDark: 0x8b4429,
      wood: 0x6b4326,
      woodDark: 0x412814,
      earth: 0x9d7a4c,
      earthLight: 0xc7a56c,
      earthDark: 0x765933,
      grass: 0x6f8d46,
      grassLight: 0x93ad63,
      olive: 0x5c7c3e,
      oliveLight: 0x86a55c,
      oliveDark: 0x3d5528,
      flower: 0xbd3b31,
      flowerLight: 0xe6b23f
    };

    // Determinista: las texturas deben regenerarse siempre igual.
    const rand = (seed) => {
      const value = Math.sin(seed * 12.9898) * 43758.5453;
      return value - Math.floor(value);
    };

    /** Muro de sillares con juntas y sombreado por hiladas. */
    const stoneWall = (g, x, y, w, h, seed) => {
      g.fillStyle(P.stoneMid).fillRect(x, y, w, h);
      const rowHeight = 14;
      const rows = Math.ceil(h / rowHeight);
      for (let row = 0; row < rows; row += 1) {
        const top = y + row * rowHeight;
        const blockHeight = Math.min(rowHeight - 2, y + h - top);
        if (blockHeight <= 1) continue;
        const offset = row % 2 ? 13 : 0;
        for (let bx = x - 26 + offset; bx < x + w; bx += 26) {
          const tone = rand(seed + row * 31 + bx) > 0.7 ? P.stone : P.stoneDark;
          g.fillStyle(tone).fillRect(bx + 1, top + 1, 24, blockHeight - 1);
          g.fillStyle(P.stoneShadow, 0.35).fillRect(bx + 1, top + blockHeight - 2, 24, 1);
        }
      }
    };

    /** Cubierta de tejas: base triangular e hiladas escalonadas. */
    const tiledRoof = (g, left, right, ridgeY, baseY) => {
      const center = (left + right) / 2;
      g.fillStyle(P.tileDark).fillTriangle(left - 4, baseY, center, ridgeY, right + 4, baseY);
      for (let row = 0; row < 6; row += 1) {
        const t = row / 5;
        const y = ridgeY + t * (baseY - ridgeY);
        const half = (right - left) * 0.5 * t + 7;
        for (let x = center - half; x <= center + half; x += 13) {
          g.fillStyle(row % 2 ? P.tile : P.tileLight).fillRoundedRect(x, y, 12, 9, 3);
          g.fillStyle(P.tileDark, 0.3).fillRect(x, y + 6, 12, 2);
        }
      }
      g.lineStyle(2, P.tileDark).strokeTriangle(left - 4, baseY, center, ridgeY, right + 4, baseY);
    };

    // Suelo de sendero de tierra cálida, hierba y guijarros
    this.createTexture(scene, "spartan_ground", 512, 100, (g) => {
      g.fillStyle(P.earthDark).fillRect(0, 12, 512, 88);
      g.fillStyle(P.earth).fillRect(0, 18, 512, 82);
      g.fillStyle(P.earthLight, 0.5).fillRect(0, 22, 512, 9);
      g.fillStyle(P.grass).fillRect(0, 4, 512, 12);
      for (let i = 0; i < 46; i += 1) {
        const x = (i * 37 + 7) % 508;
        const height = 4 + rand(i) * 7;
        g.fillStyle(i % 3 ? P.grass : P.grassLight)
          .fillTriangle(x, 14, x + 4, 14 - height, x + 8, 14);
      }
      for (let i = 0; i < 26; i += 1) {
        const x = (i * 53 + 11) % 500;
        const y = 30 + Math.floor(rand(i + 31) * 60);
        const width = 6 + Math.floor(rand(i + 7) * 12);
        g.fillStyle(P.stoneShadow).fillRoundedRect(x, y + 2, width, 5, 2);
        g.fillStyle(P.stone).fillRoundedRect(x, y, width - 1, 4, 2);
      }
      for (let i = 0; i < 10; i += 1) {
        g.fillStyle(P.flower).fillCircle((i * 97 + 23) % 500, 52 + Math.floor(rand(i + 91) * 40), 2);
        g.fillStyle(P.flowerLight).fillCircle((i * 113 + 41) % 500, 58 + Math.floor(rand(i + 55) * 36), 1.5);
      }
    });

    // Suelo empedrado de la plaza de armas
    this.createTexture(scene, "plaza_ground", 512, 100, (g) => {
      g.fillStyle(0x5d554b).fillRect(0, 10, 512, 90);
      g.fillStyle(P.stoneDark).fillRect(0, 6, 512, 10);
      for (let row = 0; row < 4; row += 1) {
        const y = 14 + row * 20;
        const offset = row % 2 ? 32 : 0;
        for (let x = -32 + offset; x < 512; x += 64) {
          g.fillStyle(row % 2 ? P.stoneMid : P.stone).fillRoundedRect(x + 2, y + 1, 60, 17, 3);
          g.fillStyle(P.stoneShadow, 0.4).fillRect(x + 2, y + 15, 60, 2);
          g.lineStyle(1, P.stoneShadow, 0.5).strokeRoundedRect(x + 2, y + 1, 60, 17, 3);
        }
      }
    });

    // Casa del Soldado (con puerta abierta, techo de tejas, escudo decorativo)
    this.createTexture(scene, "spartan_house", 240, 190, (g) => {
      g.fillStyle(0x6b5841, 0.28).fillEllipse(120, 184, 212, 10);
      stoneWall(g, 20, 64, 200, 126, 3);
      g.fillStyle(P.stoneShadow).fillRect(20, 166, 200, 24);
      g.fillStyle(P.stoneMid).fillRect(20, 166, 200, 5);
      tiledRoof(g, 4, 236, 12, 70);
      // Puerta principal de madera con tableros y aldaba
      g.fillStyle(P.woodDark).fillRoundedRect(54, 102, 52, 88, 8);
      g.fillStyle(P.wood).fillRoundedRect(59, 107, 42, 83, 6);
      g.fillStyle(0x2e1c10).fillRect(63, 111, 34, 79);
      g.lineStyle(1, P.woodDark).strokeLineShape(new Phaser.Geom.Line(74, 111, 74, 190));
      g.lineStyle(1, P.woodDark).strokeLineShape(new Phaser.Geom.Line(86, 111, 86, 190));
      g.fillStyle(SPARTA_COLORS.bronzeLight).fillCircle(92, 152, 2.5);
      // Ventana con postigos y vidrio cálido
      g.fillStyle(P.woodDark).fillRect(140, 94, 48, 46);
      g.fillStyle(0xe8c47a, 0.75).fillRect(146, 99, 36, 36);
      g.lineStyle(2, P.woodDark).strokeLineShape(new Phaser.Geom.Line(164, 99, 164, 135));
      g.lineStyle(2, P.woodDark).strokeLineShape(new Phaser.Geom.Line(146, 117, 182, 117));
      g.fillStyle(P.wood).fillRoundedRect(136, 92, 8, 50, 2).fillRoundedRect(184, 92, 8, 50, 2);
      this.drawHoplon(g, 120, 84, 11);
    });

    // Casa de aldeano para el camino
    this.createTexture(scene, "spartan_village_house", 200, 165, (g) => {
      g.fillStyle(0x6b5841, 0.26).fillEllipse(100, 160, 176, 9);
      stoneWall(g, 16, 56, 168, 109, 11);
      g.fillStyle(P.stoneShadow).fillRect(16, 149, 168, 16);
      tiledRoof(g, 4, 196, 10, 62);
      g.fillStyle(P.woodDark).fillRoundedRect(78, 96, 44, 69, 5);
      g.fillStyle(P.wood).fillRoundedRect(83, 101, 34, 64, 4);
      g.lineStyle(1, P.woodDark).strokeLineShape(new Phaser.Geom.Line(100, 101, 100, 165));
      for (const x of [34, 138]) {
        g.fillStyle(P.woodDark).fillRect(x, 84, 28, 28);
        g.fillStyle(0xe8c47a, 0.7).fillRect(x + 4, 88, 20, 20);
        g.lineStyle(1.5, P.woodDark).strokeRect(x + 4, 88, 20, 20);
      }
      // Ánforas junto a la puerta, como en la ilustración del pueblo
      g.fillStyle(P.tile).fillRoundedRect(128, 137, 10, 14, 4);
      g.fillStyle(P.tileDark).fillRect(130, 134, 6, 4);
    });

    // Árbol de olivo mediterráneo
    this.createTexture(scene, "olive_tree", 114, 164, (g) => {
      g.fillStyle(0x5a4a32, 0.25).fillEllipse(58, 158, 82, 11);
      g.lineStyle(3, P.woodDark).strokeLineShape(new Phaser.Geom.Line(57, 118, 30, 82));
      g.lineStyle(3, P.woodDark).strokeLineShape(new Phaser.Geom.Line(58, 110, 86, 78));
      g.fillStyle(P.woodDark).fillRoundedRect(50, 88, 15, 70, 4);
      g.fillStyle(P.wood).fillRoundedRect(52, 88, 9, 70, 3);
      g.lineStyle(1, P.woodDark).strokeLineShape(new Phaser.Geom.Line(56, 94, 56, 152));
      const clusters = [
        [57, 60, 38],
        [34, 66, 26],
        [81, 64, 27],
        [57, 38, 27]
      ];
      clusters.forEach(([cx, cy, radius], index) => {
        g.fillStyle(P.oliveDark).fillCircle(cx, cy + 3, radius);
        g.fillStyle(P.olive).fillCircle(cx, cy, radius - 3);
        g.fillStyle(P.oliveLight, 0.85)
          .fillCircle(cx - radius * 0.22, cy - radius * 0.3, radius * 0.42);
        for (let i = 0; i < 4; i += 1) {
          g.fillStyle(0x2f4a22)
            .fillCircle(cx + (rand(index * 9 + i) - 0.5) * radius, cy + (rand(index * 17 + i) - 0.5) * radius, 1.6);
        }
      });
    });

    // Pozo del pueblo
    this.createTexture(scene, "spartan_well", 74, 70, (g) => {
      g.fillStyle(0x6a5a42, 0.3).fillEllipse(37, 66, 66, 8);
      stoneWall(g, 8, 38, 58, 30, 23);
      g.fillStyle(P.stoneShadow).fillEllipse(37, 41, 50, 12);
      g.fillStyle(0x2c2823).fillEllipse(37, 39, 40, 9);
      g.fillStyle(P.woodDark).fillRect(11, 12, 6, 30).fillRect(57, 12, 6, 30);
      g.fillStyle(P.wood).fillRect(12, 12, 3, 30).fillRect(58, 12, 3, 30);
      g.fillStyle(P.tileDark).fillTriangle(4, 16, 37, 2, 70, 16);
      g.fillStyle(P.tile).fillTriangle(7, 15, 37, 4, 67, 15);
      g.lineStyle(2, P.tileDark).strokeTriangle(4, 16, 37, 2, 70, 16);
      g.lineStyle(1.5, 0x8a7351).strokeLineShape(new Phaser.Geom.Line(37, 15, 37, 44));
      g.fillStyle(P.wood).fillRoundedRect(31, 42, 12, 10, 2);
      g.fillStyle(P.woodDark).fillRect(31, 46, 12, 2);
    });

    // Pórtico de vigilancia (puesto que el protagonista debe cuidar)
    this.createTexture(scene, "watchpost_arch", 176, 196, (g) => {
      g.fillStyle(0x6b5841, 0.26).fillEllipse(88, 192, 166, 9);
      stoneWall(g, 16, 46, 28, 150, 31);
      stoneWall(g, 132, 46, 28, 150, 37);
      stoneWall(g, 4, 24, 168, 30, 41);
      g.fillStyle(P.stone).fillRect(12, 8, 28, 16).fillRect(74, 8, 28, 16).fillRect(136, 8, 28, 16);
      g.fillStyle(P.stoneShadow, 0.5).fillRect(16, 20, 144, 4);
      // Arco de medio punto tallado en la piedra
      g.fillStyle(0x2c2823).fillRoundedRect(48, 82, 80, 114, { tl: 40, tr: 40, bl: 0, br: 0 });
      g.lineStyle(3, P.stoneShadow).strokeRoundedRect(48, 82, 80, 114, { tl: 40, tr: 40, bl: 0, br: 0 });
      g.fillStyle(P.stoneMid, 0.5).fillRect(54, 120, 68, 76);
      this.drawHoplon(g, 88, 39, 13);
    });

    // Estandarte espartano (Lambda)
    this.createTexture(scene, "spartan_banner", 40, 138, (g) => {
      g.fillStyle(P.woodDark).fillRect(18, 12, 4, 126);
      g.fillStyle(P.wood).fillRect(19, 12, 2, 126);
      g.fillStyle(SPARTA_COLORS.bronzeLight).fillTriangle(20, 0, 14, 14, 26, 14);
      g.fillStyle(SPARTA_COLORS.crimsonBright).fillRect(6, 22, 28, 66);
      g.fillStyle(SPARTA_COLORS.crimson).fillTriangle(6, 88, 20, 74, 34, 88);
      g.lineStyle(1, SPARTA_COLORS.bronze, 0.7).strokeRect(8, 24, 24, 62);
      g.lineStyle(2.5, SPARTA_COLORS.bronzeLight);
      g.strokeLineShape(new Phaser.Geom.Line(13, 62, 20, 42));
      g.strokeLineShape(new Phaser.Geom.Line(20, 42, 27, 62));
      g.lineStyle(1, SPARTA_COLORS.bronzeLight, 0.8);
      for (let x = 8; x < 34; x += 5) {
        g.strokeLineShape(new Phaser.Geom.Line(x, 88, x + 2, 96));
      }
    });
  }

  // --------------------------------------------------------------------------
  // RETRATOS PARA VIÑETAS DE CÓMIC
  // --------------------------------------------------------------------------
  static generateComicPortraits(scene) {
    // Retrato Esposa sonriendo
    this.createTexture(scene, "portrait_wife", 72, 72, (g) => {
      g.fillStyle(0xf3d499).fillRect(0, 0, 72, 72);
      g.fillStyle(0xd99b43).fillCircle(36, 72, 26);
      g.fillStyle(0x3a241b).fillCircle(33, 30, 18);
      g.fillStyle(0xe2b189).fillCircle(37, 32, 16);
      g.fillStyle(0x3a241b).fillEllipse(36, 20, 32, 14);
      g.fillStyle(0x1a1412).fillCircle(33, 31, 2).fillCircle(43, 31, 2);
      g.lineStyle(2, 0x8c3b2b).strokeLineShape(new Phaser.Geom.Line(33, 39, 41, 39));
    });

    // Retrato Soldado determinado / golpeando pecho
    this.createTexture(scene, "portrait_soldier", 72, 72, (g) => {
      g.fillStyle(0xd8c3a5).fillRect(0, 0, 72, 72);
      g.fillStyle(SPARTA_COLORS.crimson).fillCircle(36, 74, 28);
      g.fillStyle(0xd69d70).fillCircle(36, 32, 17);
      g.fillStyle(0x2a1d17).fillEllipse(36, 18, 34, 14);
      g.fillStyle(0x2a1d17).fillRoundedRect(24, 36, 24, 13, 5);
      // Cejas decididas
      g.lineStyle(2.5, 0x1a1412);
      g.strokeLineShape(new Phaser.Geom.Line(27, 26, 34, 28));
      g.strokeLineShape(new Phaser.Geom.Line(45, 26, 38, 28));
      g.fillStyle(0x1a1412).fillCircle(31, 30, 2).fillCircle(41, 30, 2);
    });

    // Retrato Soldado pensativo (mirando el horizonte)
    this.createTexture(scene, "portrait_soldier_thought", 72, 72, (g) => {
      g.fillStyle(0xb6c7d6).fillRect(0, 0, 72, 72);
      g.fillStyle(SPARTA_COLORS.crimson).fillCircle(30, 74, 28);
      g.fillStyle(0xd69d70).fillCircle(34, 33, 17);
      g.fillStyle(0x2a1d17).fillEllipse(33, 19, 32, 14);
      g.fillStyle(0x2a1d17).fillRoundedRect(26, 38, 20, 12, 4);
      g.fillStyle(0x1a1412).fillCircle(42, 31, 2);
      g.lineStyle(2, 0x4b3428).strokeLineShape(new Phaser.Geom.Line(37, 26, 46, 26));
    });

    // Retrato General: mirada fiera
    this.createTexture(scene, "portrait_general_fierce", 72, 72, (g) => {
      g.fillStyle(0x6b1414).fillRect(0, 0, 72, 72);
      g.fillStyle(SPARTA_COLORS.crimsonBright).fillEllipse(36, 10, 44, 16);
      g.fillStyle(SPARTA_COLORS.bronzeLight).fillRoundedRect(18, 18, 36, 42, 12);
      g.fillStyle(0x1a1412).fillRect(24, 30, 24, 10);
      g.fillStyle(0xffffff).fillCircle(30, 35, 2.2).fillCircle(42, 35, 2.2);
      g.lineStyle(2.5, 0x1a1412);
      g.strokeLineShape(new Phaser.Geom.Line(25, 29, 34, 33));
      g.strokeLineShape(new Phaser.Geom.Line(47, 29, 38, 33));
    });

    // Retrato General: frunciendo el ceño
    this.createTexture(scene, "portrait_general_frown", 72, 72, (g) => {
      g.fillStyle(0x4b3a32).fillRect(0, 0, 72, 72);
      g.fillStyle(SPARTA_COLORS.crimson).fillEllipse(36, 10, 40, 14);
      g.fillStyle(SPARTA_COLORS.bronze).fillRoundedRect(18, 18, 36, 42, 12);
      g.fillStyle(0x1a1412).fillRect(24, 31, 24, 9);
      g.fillStyle(0xffe49e).fillCircle(30, 35, 2).fillCircle(42, 35, 2);
      g.lineStyle(2.5, 0x1a1412).strokeLineShape(new Phaser.Geom.Line(28, 49, 44, 49));
    });

    // Retrato General: sonrisa arrogante
    this.createTexture(scene, "portrait_general_smirk", 72, 72, (g) => {
      g.fillStyle(0x523018).fillRect(0, 0, 72, 72);
      g.fillStyle(SPARTA_COLORS.crimsonBright).fillEllipse(36, 10, 42, 15);
      g.fillStyle(SPARTA_COLORS.bronzeLight).fillRoundedRect(18, 18, 36, 42, 12);
      g.fillStyle(0x1a1412).fillRect(24, 30, 24, 9);
      g.fillStyle(0xffffff).fillCircle(30, 34, 2).fillCircle(42, 34, 2);
      g.lineStyle(2, 0x1a1412).strokeLineShape(new Phaser.Geom.Line(30, 49, 44, 45));
    });
  }

  // --------------------------------------------------------------------------
  // PARTÍCULAS AMBIENTALES
  // --------------------------------------------------------------------------
  static generateParticles(scene) {
    this.createTexture(scene, "sun_mote", 10, 10, (g) => {
      g.fillStyle(0xffe9a3, 0.45).fillCircle(5, 5, 5);
      g.fillStyle(0xffffff, 0.9).fillCircle(5, 5, 2);
    });

    this.createTexture(scene, "dust_puff", 18, 18, (g) => {
      g.fillStyle(0xd9c29c, 0.75).fillCircle(9, 9, 8);
    });

    this.createTexture(scene, "olive_leaf", 10, 6, (g) => {
      g.fillStyle(SPARTA_COLORS.oliveLeaf).fillEllipse(5, 3, 10, 5);
    });
  }

  // --------------------------------------------------------------------------
  // TEXTURAS DE ESCENA 2: EL BARRO, LA LANZA Y LA CAÍDA (DESFILADERO Y ARGOS)
  // --------------------------------------------------------------------------
  static generateEscena2Textures(scene) {
    // Paleta tomada de las tres franjas de Escena2.jpeg: pizarra fría, barro
    // oscuro con charcos, madera empapada y hierro/brandes desgastados.
    const P = {
      stone: 0x79858a,
      stoneLight: 0x9aa6a9,
      stoneDark: 0x424b50,
      mud: 0x5b574f,
      mudDark: 0x36322b,
      water: 0x93a6ab,
      wood: 0x6e5236,
      woodDark: 0x3b2b1c,
      iron: 0xaab6bd,
      bronze: 0xc79a4c,
      rust: 0x8a4a2a
    };
    const rand = (seed) => {
      const value = Math.sin(seed * 12.9898) * 43758.5453;
      return value - Math.floor(value);
    };

    // Estados de combate / herida del Soldado Espartano
    this.createTexture(scene, "spartan_armed_guard", 68, 82, (g) => {
      g.fillStyle(0x7a1212).fillTriangle(10, 26, 24, 26, 6, 58);
      this.drawSpartanBody(g, 5, 4);
      this.drawDory(g, 26, 60, 56, 22);
      // Hoplón alzado firme al frente en Guardia Férrea
      this.drawHoplon(g, 48, 42, 16);
    });

    this.createTexture(scene, "spartan_armed_thrust", 84, 82, (g) => {
      g.fillStyle(0x7a1212).fillTriangle(8, 28, 22, 28, 4, 58);
      this.drawSpartanBody(g, 4, 4);
      // Lanza extendida en estocada frontal recta
      this.drawDory(g, 24, 38, 72, 38);
      this.drawHoplon(g, 30, 46, 14);
    });

    this.createTexture(scene, "spartan_kneeling_wounded", 64, 66, (g) => {
      // Rodillas en el barro, sosteniéndose herida en la espalda
      g.fillStyle(0x6e1919).fillRoundedRect(16, 24, 28, 24, 5);
      g.fillStyle(0xc68e62).fillRect(14, 44, 14, 16).fillRect(34, 46, 16, 14);
      g.fillStyle(0xd69d70).fillCircle(30, 15, 10);
      g.fillStyle(0x2a1d17).fillEllipse(29, 9, 20, 9);
      g.fillStyle(GORGE_COLORS.bloodRed).fillCircle(20, 34, 7);
      // Lanza caída junto a él
      this.drawDory(g, 8, 56, 56, 54);
    });

    this.createTexture(scene, "spartan_wounded_duck", 62, 56, (g) => {
      // Agachado cubriéndose de flechas
      g.fillStyle(0x6e1919).fillRoundedRect(14, 18, 28, 22, 6);
      g.fillStyle(0xc68e62).fillRect(14, 36, 12, 16).fillRect(32, 36, 12, 16);
      g.fillStyle(0xd69d70).fillCircle(32, 13, 10);
      g.fillStyle(0x2a1d17).fillEllipse(31, 7, 20, 8);
      g.fillStyle(GORGE_COLORS.bloodRed).fillCircle(22, 28, 5);
      this.drawDory(g, 10, 44, 56, 26);
    });

    // Helper para dibujar soldados de Argos (túnica azul grisácea, casco/armadura de hierro)
    const drawArgosBase = (g, ox, oy, withShield = false, isArcher = false, isLancer = false) => {
      g.fillStyle(GORGE_COLORS.argosCape).fillTriangle(ox + 18, oy + 24, ox + 36, oy + 24, ox + 42, oy + 62);
      g.fillStyle(0xb5855c).fillRect(ox + 16, oy + 50, 8, 22).fillRect(ox + 28, oy + 50, 8, 22);
      g.fillStyle(0x475569).fillRect(ox + 16, oy + 58, 8, 12).fillRect(ox + 28, oy + 58, 8, 12);
      g.fillStyle(GORGE_COLORS.argosBlue).fillRoundedRect(ox + 12, oy + 24, 28, 32, 5);
      g.fillStyle(GORGE_COLORS.argosIron).fillRect(ox + 14, oy + 26, 24, 18);
      // Casco de hierro argivo con cresta azul oscura
      g.fillStyle(0x1e3a5f).fillEllipse(ox + 26, oy + 6, 18, 7);
      g.fillStyle(GORGE_COLORS.argosIron).fillCircle(ox + 26, oy + 14, 10);
      g.fillStyle(0x0f172a).fillRect(ox + 17, oy + 13, 6, 5);

      if (isArcher) {
        g.lineStyle(3, 0x5c3a21).strokeCircle(ox + 12, oy + 36, 14);
        g.lineStyle(1, 0xe2e8f0).strokeLineShape(new Phaser.Geom.Line(ox + 14, oy + 22, ox + 14, oy + 50));
      } else if (isLancer) {
        g.lineStyle(3, 0x4b3428).strokeLineShape(new Phaser.Geom.Line(ox + 4, oy + 42, ox + 58, oy + 30));
        g.fillStyle(0xcbd5e1).fillTriangle(ox + 4, oy + 38, ox - 8, oy + 43, ox + 4, oy + 46);
      } else {
        // Espada corta de hierro
        g.fillStyle(0xcbd5e1).fillTriangle(ox + 2, oy + 38, ox + 16, oy + 34, ox + 16, oy + 42);
      }

      if (withShield) {
        g.fillStyle(0x334155).fillCircle(ox + 16, oy + 42, 15);
        g.lineStyle(2.5, 0x94a3b8).strokeCircle(ox + 16, oy + 42, 14);
        g.lineStyle(2, 0x38bdf8).strokeLineShape(new Phaser.Geom.Line(ox + 11, oy + 36, ox + 21, oy + 48));
      }
    };

    this.createTexture(scene, "argos_soldier", 58, 78, (g) => drawArgosBase(g, 4, 2));
    this.createTexture(scene, "argos_shield_bearer", 62, 80, (g) => drawArgosBase(g, 6, 4, true, false, false));
    this.createTexture(scene, "argos_lancer", 68, 80, (g) => drawArgosBase(g, 10, 4, false, false, true));
    this.createTexture(scene, "argos_archer", 54, 76, (g) => drawArgosBase(g, 4, 2, false, true, false));

    this.createTexture(scene, "argos_arrow", 36, 10, (g) => {
      g.lineStyle(2.5, 0x7c5836).strokeLineShape(new Phaser.Geom.Line(6, 5, 32, 5));
      g.fillStyle(0xcbd5e1).fillTriangle(0, 5, 9, 1, 9, 9);
      g.fillStyle(0x38bdf8).fillRect(28, 2, 6, 6);
    });

    // Suelo de barro, piedras y charcos del desfiladero
    this.createTexture(scene, "gorge_mud_ground", 512, 100, (g) => {
      g.fillStyle(P.mudDark).fillRect(0, 12, 512, 88);
      g.fillStyle(P.mud).fillRect(0, 4, 512, 12);
      for (let i = 0; i < 9; i += 1) {
        const x = (i * 67 + 19) % 500;
        const y = 26 + Math.floor(rand(i + 3) * 58);
        g.fillStyle(P.water, 0.45).fillEllipse(x, y, 52, 13);
        g.fillStyle(0xdbe6e8, 0.22).fillEllipse(x - 6, y - 2, 28, 5);
      }
      for (let i = 0; i < 24; i += 1) {
        const x = (i * 53 + 11) % 500;
        const y = 22 + Math.floor(rand(i + 17) * 66);
        const size = 12 + Math.floor(rand(i + 29) * 12);
        g.fillStyle(P.stoneDark).fillEllipse(x, y, size, 6);
        g.fillStyle(P.stone).fillEllipse(x - 1, y - 2, size - 3, 4);
      }
      for (let i = 0; i < 16; i += 1) {
        g.fillStyle(0x241c16, 0.55)
          .fillCircle((i * 91 + 7) % 500, 30 + Math.floor(rand(i + 41) * 60), 2 + rand(i) * 2);
      }
    });

    this.createTexture(scene, "broken_shield", 36, 20, (g) => {
      g.fillStyle(P.bronze).fillEllipse(18, 12, 32, 14);
      g.fillStyle(P.rust, 0.75).fillEllipse(18, 12, 28, 12);
      g.fillStyle(SPARTA_COLORS.crimson).fillEllipse(18, 12, 24, 9);
      g.lineStyle(1.5, P.bronze).strokeEllipse(18, 12, 30, 12);
      g.lineStyle(3, 0x1a1412).strokeLineShape(new Phaser.Geom.Line(14, 4, 22, 18));
      g.lineStyle(1, P.mudDark, 0.8).strokeLineShape(new Phaser.Geom.Line(9, 10, 16, 14));
      g.fillStyle(P.mudDark, 0.5).fillCircle(8, 16, 3).fillCircle(26, 8, 2);
    });

    this.createTexture(scene, "stuck_spear", 24, 66, (g) => {
      g.lineStyle(3.5, P.woodDark).strokeLineShape(new Phaser.Geom.Line(6, 6, 18, 64));
      g.lineStyle(1, P.wood).strokeLineShape(new Phaser.Geom.Line(6, 6, 18, 64));
      g.fillStyle(P.iron).fillTriangle(4, 0, 11, 10, 2, 12);
      g.fillStyle(0xe2e8f0, 0.55).fillTriangle(4, 0, 8, 7, 4, 10);
      g.fillStyle(P.mudDark).fillEllipse(18, 64, 12, 5);
    });

    this.createTexture(scene, "fallen_spartan_body", 76, 36, (g) => {
      g.fillStyle(P.mudDark, 0.5).fillEllipse(38, 33, 70, 6);
      g.fillStyle(0x5c1111).fillRoundedRect(14, 12, 36, 18, 5);
      g.fillStyle(0x7a1a1a).fillRoundedRect(16, 14, 32, 14, 4);
      g.fillStyle(0xc68e62).fillRect(46, 16, 20, 10);
      g.fillStyle(SPARTA_COLORS.bronze).fillCircle(14, 18, 8);
      g.lineStyle(1.5, P.rust).strokeCircle(14, 18, 7);
      g.fillStyle(GORGE_COLORS.bloodRed).fillEllipse(34, 28, 44, 9);
      g.fillStyle(P.stoneDark, 0.6).fillCircle(52, 28, 3);
    });

    this.createTexture(scene, "fallen_argos_body", 76, 36, (g) => {
      g.fillStyle(P.mudDark, 0.5).fillEllipse(38, 33, 68, 6);
      g.fillStyle(GORGE_COLORS.argosBlue).fillRoundedRect(14, 12, 36, 18, 5);
      g.fillStyle(0xb5855c).fillRect(46, 16, 20, 10);
      g.fillStyle(GORGE_COLORS.argosIron).fillCircle(14, 18, 8);
      g.lineStyle(1.5, P.stoneLight, 0.7).strokeCircle(14, 18, 7);
      g.fillStyle(GORGE_COLORS.bloodRed).fillEllipse(32, 28, 38, 8);
      g.fillStyle(P.stoneDark, 0.6).fillCircle(54, 27, 3);
    });

    // Partículas de lluvia, ceniza, barro, chispas y sangre
    this.createTexture(scene, "rain_drop", 4, 20, (g) => {
      g.lineStyle(1.8, GORGE_COLORS.rainBlue, 0.75).strokeLineShape(new Phaser.Geom.Line(3, 0, 1, 19));
    });
    this.createTexture(scene, "ash_mote", 8, 8, (g) => {
      g.fillStyle(GORGE_COLORS.ashGrey, 0.7).fillCircle(4, 4, 3);
    });
    this.createTexture(scene, "mud_splash", 12, 12, (g) => {
      g.fillStyle(0x5c4635, 0.85).fillCircle(6, 6, 5);
    });
    this.createTexture(scene, "blood_splat", 14, 14, (g) => {
      g.fillStyle(GORGE_COLORS.bloodRed, 0.9).fillCircle(7, 7, 6);
    });
    this.createTexture(scene, "spark_clank", 14, 14, (g) => {
      g.fillStyle(0xffe082, 0.95).fillCircle(7, 7, 4);
      g.lineStyle(2, 0xffffff).strokeLineShape(new Phaser.Geom.Line(1, 7, 13, 7));
      g.lineStyle(2, 0xffffff).strokeLineShape(new Phaser.Geom.Line(7, 1, 7, 13));
    });
  }

  // --------------------------------------------------------------------------
  // TEXTURAS DE ESCENA 3: CENIZAS DEL DEBER (PUEBLO EN LLAMAS Y HITO 3.3)
  // --------------------------------------------------------------------------
  static generateEscena3Textures(scene) {
    // Paleta tomada de las tres franjas de Escena3.jpeg: piedra chamuscada,
    // ceniza, madera carbonizada, latón y brasas. Mismos tonos que el fondo.
    const P = {
      stone: 0x6b6058,
      stoneLight: 0x8c8074,
      stoneDark: 0x3a322d,
      ash: 0x24201d,
      char: 0x140f0d,
      wood: 0x3a2a20,
      ember: ASHES_COLORS.emberOrange,
      emberBright: ASHES_COLORS.emberBright,
      bronze: 0xb4863e
    };
    const rand = (seed) => {
      const value = Math.sin(seed * 12.9898) * 43758.5453;
      return value - Math.floor(value);
    };
    /** Muro de piedra ennegrecida con juntas y brasas entre los sillares. */
    const burnedWall = (g, x, y, w, h, seed) => {
      g.fillStyle(P.stoneDark).fillRect(x, y, w, h);
      const rowHeight = 14;
      for (let row = 0; row * rowHeight < h; row += 1) {
        const top = y + row * rowHeight;
        const blockHeight = Math.min(rowHeight - 2, y + h - top);
        if (blockHeight <= 1) continue;
        const offset = row % 2 ? 13 : 0;
        for (let bx = x - 26 + offset; bx < x + w; bx += 26) {
          const tone = rand(seed + row * 31 + bx) > 0.68 ? P.stone : P.stoneLight;
          g.fillStyle(tone).fillRect(bx + 1, top + 1, 24, blockHeight - 1);
          g.fillStyle(P.char, 0.55).fillRect(bx + 1, top + blockHeight - 2, 24, 1);
        }
      }
      for (let e = 0; e < 4; e += 1) {
        g.fillStyle(P.ember, 0.5)
          .fillCircle(x + 8 + rand(seed + e * 7) * (w - 16), y + h - 6 - rand(seed + e) * 20, 1.6);
      }
    };

    // Estado 4: Soldado en sprint desesperado herido (hacia la derecha base; flipX hacia la izquierda)
    this.createTexture(scene, "spartan_desperate_sprint", 66, 76, (g) => {
      g.fillStyle(0x5c1111).fillTriangle(4, 24, 22, 24, 0, 56);
      this.drawSpartanBody(g, 8, 2, { wounded: true });
      g.fillStyle(GORGE_COLORS.bloodRed).fillCircle(28, 38, 6);
      // Lanza sujeta en diagonal mientras corre desesperado
      this.drawDory(g, 14, 52, 60, 18);
    });

    // Suelo calcinado del pueblo y plaza saqueada
    this.createTexture(scene, "spartan_ground_burned", 512, 100, (g) => {
      g.fillStyle(P.ash).fillRect(0, 12, 512, 88);
      g.fillStyle(P.stoneDark).fillRect(0, 5, 512, 11);
      for (let i = 0; i < 22; i += 1) {
        const x = (i * 53 + 13) % 500;
        const y = 22 + Math.floor(rand(i + 3) * 66);
        const size = 16 + Math.floor(rand(i + 11) * 18);
        g.fillStyle(P.char).fillEllipse(x, y, size, 7);
        g.fillStyle(i % 3 ? P.stone : P.stoneLight).fillEllipse(x - 1, y - 2, size - 4, 4);
      }
      // Raíces y ramas carbonizadas sobre la ceniza
      g.lineStyle(2, P.char, 0.9);
      for (let i = 0; i < 7; i += 1) {
        const x = (i * 83 + 21) % 500;
        g.strokeLineShape(new Phaser.Geom.Line(x, 92, x + 18 + rand(i) * 22, 74));
      }
      for (let e = 0; e < 10; e += 1) {
        g.fillStyle(e % 3 ? P.ember : P.emberBright, 0.55)
          .fillCircle((e * 67 + 20) % 495, 20 + Math.floor(rand(e + 29) * 66), 1.8);
      }
    });

    this.createTexture(scene, "plaza_ground_burned", 512, 100, (g) => {
      g.fillStyle(P.char).fillRect(0, 10, 512, 90);
      g.fillStyle(P.stoneDark).fillRect(0, 4, 512, 10);
      for (let row = 0; row < 4; row += 1) {
        const y = 14 + row * 20;
        const offset = row % 2 ? 32 : 0;
        for (let x = -32 + offset; x < 512; x += 64) {
          const tone = rand(row * 17 + x) > 0.6 ? P.stone : P.stoneDark;
          g.fillStyle(tone).fillRoundedRect(x + 2, y + 1, 60, 17, 3);
          g.lineStyle(1.5, P.char, 0.85).strokeRoundedRect(x + 2, y + 1, 60, 17, 3);
          g.fillStyle(P.ash, 0.7).fillRect(x + 4, y + 3, 56, 3);
        }
      }
      for (let e = 0; e < 6; e += 1) {
        g.fillStyle(P.ember, 0.5).fillCircle((e * 97 + 33) % 500, 30 + e * 9, 1.8);
      }
    });

    // Casa del Soldado en llamas y umbral carbonizado
    this.createTexture(scene, "spartan_house_burned", 240, 190, (g) => {
      g.fillStyle(P.char, 0.3).fillEllipse(120, 184, 212, 10);
      burnedWall(g, 20, 74, 200, 116, 3);
      g.fillStyle(P.ash).fillRect(20, 162, 200, 28);
      // Techo colapsado y vigas quemadas
      g.fillStyle(P.wood).fillTriangle(8, 78, 92, 26, 178, 78);
      g.fillStyle(0x2a1b14).fillTriangle(110, 78, 178, 42, 232, 78);
      g.lineStyle(4, P.char);
      g.strokeLineShape(new Phaser.Geom.Line(18, 76, 112, 22));
      g.strokeLineShape(new Phaser.Geom.Line(132, 48, 226, 76));
      g.lineStyle(2, P.wood, 0.8);
      for (let i = 0; i < 5; i += 1) {
        g.strokeLineShape(new Phaser.Geom.Line(30 + i * 34, 70, 44 + i * 34, 84));
      }
      // Resplandor de brasas tras el umbral quemado
      g.fillStyle(P.char).fillRoundedRect(54, 102, 52, 88, { tl: 8, tr: 8, bl: 0, br: 0 });
      g.fillStyle(P.ember, 0.42).fillRect(60, 110, 40, 80);
      g.fillStyle(P.emberBright, 0.35).fillRect(68, 130, 24, 60);
      // Ventana humeante
      g.fillStyle(P.char).fillRect(144, 96, 44, 42);
      g.fillStyle(P.ember, 0.3).fillRect(150, 102, 32, 30);
      g.lineStyle(2, P.ash, 0.7).strokeRect(144, 96, 44, 42);
    });

    // Casa de aldeano colapsada y quemada
    this.createTexture(scene, "spartan_village_house_burned", 200, 165, (g) => {
      g.fillStyle(P.char, 0.28).fillEllipse(100, 160, 176, 9);
      burnedWall(g, 16, 66, 168, 99, 11);
      g.fillStyle(P.wood).fillTriangle(6, 70, 72, 24, 152, 70);
      g.lineStyle(3, P.char).strokeLineShape(new Phaser.Geom.Line(10, 70, 150, 26));
      g.fillStyle(P.char).fillRect(80, 98, 40, 67);
      g.fillStyle(P.ember, 0.38).fillRect(84, 104, 32, 61);
      g.fillStyle(P.char).fillRect(36, 86, 28, 28).fillRect(136, 86, 28, 28);
      g.fillStyle(P.ash, 0.6).fillRect(38, 88, 24, 3).fillRect(138, 88, 24, 3);
    });

    // Olivo calcinado
    this.createTexture(scene, "olive_tree_burned", 114, 164, (g) => {
      g.fillStyle(P.char, 0.28).fillEllipse(57, 158, 80, 10);
      g.fillStyle(P.wood).fillRoundedRect(49, 80, 17, 84, 4);
      g.fillStyle(P.char).fillRoundedRect(52, 82, 9, 80, 3);
      g.lineStyle(5, P.char);
      g.strokeLineShape(new Phaser.Geom.Line(54, 88, 28, 48));
      g.strokeLineShape(new Phaser.Geom.Line(58, 84, 86, 44));
      g.strokeLineShape(new Phaser.Geom.Line(56, 72, 56, 24));
      g.lineStyle(2, P.stoneDark, 0.7).strokeLineShape(new Phaser.Geom.Line(54, 110, 74, 70));
      for (let e = 0; e < 5; e += 1) {
        g.fillStyle(P.ember, 0.6).fillCircle(42 + e * 8, 154 - rand(e) * 6, 1.6);
      }
    });

    // Pozo destrozado
    this.createTexture(scene, "spartan_well_burned", 74, 70, (g) => {
      g.fillStyle(P.char, 0.3).fillEllipse(37, 66, 66, 8);
      burnedWall(g, 10, 36, 54, 34, 23);
      g.fillStyle(P.char).fillEllipse(37, 39, 44, 11);
      g.fillStyle(P.ember, 0.4).fillEllipse(37, 40, 30, 7);
      g.lineStyle(4, P.char).strokeLineShape(new Phaser.Geom.Line(16, 36, 24, 14));
      g.strokeLineShape(new Phaser.Geom.Line(58, 36, 48, 20));
      g.lineStyle(2, P.wood, 0.6).strokeLineShape(new Phaser.Geom.Line(12, 16, 60, 12));
    });

    // Pórtico de vigilancia chamuscado y roto
    this.createTexture(scene, "watchpost_arch_burned", 176, 196, (g) => {
      g.fillStyle(P.char, 0.3).fillEllipse(88, 192, 166, 9);
      burnedWall(g, 16, 46, 28, 150, 31);
      burnedWall(g, 132, 54, 28, 142, 37);
      burnedWall(g, 4, 28, 168, 26, 41);
      g.fillStyle(P.char, 0.7).fillCircle(88, 40, 20);
      g.lineStyle(3, P.char).strokeLineShape(new Phaser.Geom.Line(44, 30, 112, 52));
      g.lineStyle(2, P.ash, 0.8).strokeLineShape(new Phaser.Geom.Line(30, 70, 52, 120));
      g.fillStyle(P.ember, 0.45).fillCircle(88, 52, 3);
    });

    // Estandarte quebrado y quemado de la plaza
    this.createTexture(scene, "broken_banner_pole", 40, 138, (g) => {
      g.fillStyle(P.wood).fillRect(18, 48, 4, 90);
      g.fillStyle(P.char).fillRect(19, 48, 2, 90);
      g.fillStyle(0x4b1212).fillTriangle(10, 56, 28, 52, 16, 98);
      g.fillStyle(P.char, 0.75).fillTriangle(10, 56, 18, 54, 14, 82);
      for (let e = 0; e < 3; e += 1) {
        g.fillStyle(P.ember, 0.6).fillCircle(12 + e * 6, 92 - e * 10, 1.4);
      }
    });

    // Cajas y ánforas saqueadas
    this.createTexture(scene, "looted_crate", 52, 34, (g) => {
      g.fillStyle(P.wood).fillRect(4, 12, 26, 20);
      g.lineStyle(2, P.char).strokeRect(4, 12, 26, 20);
      g.lineStyle(1, P.char, 0.7).strokeLineShape(new Phaser.Geom.Line(4, 22, 30, 22));
      g.fillStyle(P.bronze).fillEllipse(38, 24, 18, 12);
      g.fillStyle(P.stoneDark).fillEllipse(38, 24, 14, 9);
      g.fillStyle(P.char).fillCircle(32, 24, 4);
      g.fillStyle(P.ash, 0.6).fillRect(6, 14, 22, 3);
    });

    // Cuerpos sin vida de ancianos guardias, aldeanos y escudo de juguete partido
    this.createTexture(scene, "elder_guard_dead", 76, 40, (g) => {
      g.fillStyle(GORGE_COLORS.bloodRed, 0.8).fillEllipse(38, 32, 46, 10);
      g.fillStyle(0x4b4339).fillRoundedRect(16, 14, 34, 18, 5);
      g.fillStyle(0xd0a27a).fillCircle(14, 20, 8);
      g.fillStyle(0xe5e7eb).fillEllipse(12, 26, 12, 8);
      g.fillStyle(0xc68e62).fillRect(48, 20, 20, 8);
    });

    this.createTexture(scene, "fallen_villager", 72, 36, (g) => {
      g.fillStyle(GORGE_COLORS.bloodRed, 0.75).fillEllipse(34, 28, 40, 8);
      g.fillStyle(0x6e6252).fillRoundedRect(14, 12, 32, 16, 5);
      g.fillStyle(0xd69d70).fillCircle(14, 18, 7);
    });

    // Partículas de llamas, brasas y humo denso
    this.createTexture(scene, "fire_flame", 22, 30, (g) => {
      g.fillStyle(ASHES_COLORS.emberOrange, 0.78).fillEllipse(11, 19, 18, 20);
      g.fillStyle(ASHES_COLORS.emberBright, 0.9).fillEllipse(11, 21, 9, 13);
    });

    this.createTexture(scene, "ember_spark", 8, 8, (g) => {
      g.fillStyle(ASHES_COLORS.emberOrange, 0.9).fillCircle(4, 4, 3.5);
      g.fillStyle(ASHES_COLORS.emberBright, 1).fillCircle(4, 4, 1.5);
    });

    this.createTexture(scene, "black_smoke", 48, 48, (g) => {
      g.fillStyle(ASHES_COLORS.smokeDark, 0.55).fillCircle(24, 24, 21);
      g.fillStyle(0x272326, 0.45).fillCircle(19, 20, 14);
    });
  }
}
