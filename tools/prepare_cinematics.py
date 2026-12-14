"""
Prepara los recursos cinematográficos de The Last Spartan.

Toma las ilustraciones originales de `art-source/` (fuera de la carpeta que se
publica) y genera copias optimizadas para el runtime en
`mi-primer-juego/assets/cine/`:

  * Plates cinematográficos (ilustraciones de hito) a 1920 px de ancho.
  * Retratos cuadrados de personaje (recorte de rostro + grado de color) a 512 px.
  * Hojas de sprites de los GIF animados (Phaser no reproduce GIF en canvas).
  * Tres capas WebP por escena para el parallax (far / mid / near), recortadas
    de una sola ilustración por escena.

Los originales nunca se modifican: siguen siendo la fuente de verdad.

Uso:
    python tools/prepare_cinematics.py
    python tools/prepare_cinematics.py --only plates
    python tools/prepare_cinematics.py --only portraits
    python tools/prepare_cinematics.py --only gifs
    python tools/prepare_cinematics.py --only backgrounds
"""

import argparse
import os

try:
    from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps
except ImportError:
    # Pillow hace falta para plates, retratos, hojas de GIF y fondos en capas.
    Image = ImageDraw = ImageEnhance = ImageFilter = ImageOps = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART_SOURCE = os.path.join(ROOT, "art-source")
OUT_DIR = os.path.join(ROOT, "mi-primer-juego", "assets", "cine")
BACKGROUND_SOURCE = os.path.join(ART_SOURCE, "Fondos")
BACKGROUND_OUT = os.path.join(ROOT, "mi-primer-juego", "assets", "backgrounds")
BACKGROUND_SIZE = (1344, 756)

# Cada escena parte de una ilustración 2688x1512 con tres franjas apiladas y
# separadas por un filete gris. La fuente se reduce a 1344x756 (escala 1:2) y
# cada franja conserva TODO su ancho: se coloca en su porción vertical de la
# pantalla y solo se funde con la vecina en una franja corta de solape.
# Esto evita el recorte horizontal de `ImageOps.fit` y mantiene la composición
# original intacta mientras las tres capas se desplazan a velocidades distintas.
BACKGROUND_OVERLAP = 24  # píxeles de fundido cruzado entre capas contiguas
BACKGROUND_EDGE_FADE = 48  # fundido horizontal en los bordes de mid/near
BACKGROUND_WASH = {
    "village": (196, 132, 66, 0.07),
    "gorge": (96, 110, 118, 0.08),
    "ashes": (214, 120, 64, 0.08)
}
BACKGROUND_SOURCES = {
    "Escena 1": {
        "source": "Fondo_Escena1/Escena1.jpeg",
        "wash": BACKGROUND_WASH["village"],
        "bands": [
            {"name": "village_far.webp", "crop": (0, 0, 2688, 504)},
            {"name": "village_mid.webp", "crop": (0, 557, 2688, 1009)},
            {"name": "village_near.webp", "crop": (0, 1141, 2688, 1512)},
        ],
    },
    "Escena 2": {
        "source": "Fondo_Escena2/Escena2.jpeg",
        "wash": BACKGROUND_WASH["gorge"],
        "bands": [
            {"name": "gorge_far.webp", "crop": (0, 79, 2688, 505)},
            {"name": "gorge_mid.webp", "crop": (0, 543, 2688, 969)},
            {"name": "gorge_near.webp", "crop": (0, 1073, 2688, 1432)},
        ],
    },
    "Escena 3": {
        "source": "Fondo_Escena3/Escena3.jpeg",
        "wash": BACKGROUND_WASH["ashes"],
        "bands": [
            {"name": "ashes_far.webp", "crop": (0, 0, 2688, 503)},
            {"name": "ashes_mid.webp", "crop": (0, 505, 2688, 1004)},
            {"name": "ashes_near.webp", "crop": (0, 1056, 2688, 1512)},
        ],
    },
}

PLATE_WIDTH = 1920
PLATE_QUALITY = 82
PORTRAIT_SIZE = 512
PORTRAIT_QUALITY = 86

# Ilustraciones de hito -> clave de textura de runtime
PLATES = [
    ("Escena 1 El Escudo del Pueblo y el Llamado de la Sangre/hito1_1.webp", "cine_hito1_1"),
    ("Escena 1 El Escudo del Pueblo y el Llamado de la Sangre/hito1_2.webp", "cine_hito1_2"),
    ("Escena 1 El Escudo del Pueblo y el Llamado de la Sangre/hito1_3.webp", "cine_hito1_3"),
    ("Escena 2 El Barro, la Lanza y la Caída/Hito2_1.webp", "cine_hito2_1"),
    ("Escena 2 El Barro, la Lanza y la Caída/Hito2_2.webp", "cine_hito2_2"),
    ("Escena 2 El Barro, la Lanza y la Caída/Hito2_3.webp", "cine_hito2_3"),
    ("Escena 3 Cenizas del Deber/Hito3_1.webp", "cine_hito3_1"),
    ("Escena 3 Cenizas del Deber/Hito3_2.webp", "cine_hito3_2"),
]

# Retratos: (archivo, clave, centroX, centroY, lado de recorte, grado)
# centroX / centroY son relativos (0..1) al tamaño de la imagen original.
PORTRAITS = [
    ("esposa/esposa.webp", "hd_portrait_wife", 0.52, 0.44, 1320, "warm"),
    ("soldado/soldado.webp", "hd_portrait_soldier", 0.47, 0.21, 980, "resolve"),
    ("soldado/soldado.webp", "hd_portrait_soldier_thought", 0.47, 0.21, 1120, "thought"),
    ("soldado/soldado.webp", "hd_portrait_soldier_shock", 0.47, 0.20, 1040, "shock"),
    ("soldado/soldado.webp", "hd_portrait_soldier_despair", 0.47, 0.21, 1120, "despair"),
    ("soldado/soldado.webp", "hd_portrait_soldier_penance", 0.47, 0.19, 980, "penance"),
    ("general/general.webp", "hd_portrait_general_sepia", 0.50, 0.20, 1000, "sepia"),
    ("general/general.webp", "hd_portrait_general_fierce", 0.50, 0.19, 900, "fierce"),
    ("general/general.webp", "hd_portrait_general_frown", 0.50, 0.20, 1040, "frown"),
    ("general/general.webp", "hd_portrait_general_smirk", 0.50, 0.21, 1180, "smirk"),
    ("hijos/hijos.webp", "hd_portrait_children", 0.50, 0.44, 1400, "warm"),
    ("familia/familia.webp", "hd_portrait_family", 0.50, 0.50, 1520, "warm"),
]

# GIF animados -> hoja de sprites (Phaser no reproduce GIF animados en canvas).
# (archivo, clave, ancho de frame, alto de frame, columnas, filas)
GIF_SHEETS = [
    ("Escena 3 Cenizas del Deber/Hito3_3.gif", "cine_hito3_3_sheet", 900, 506, 4, 8),
]

GRADES = {
    "fierce": {"contrast": 1.14, "color": 1.12, "brightness": 1.0, "tint": None},
    "frown": {"contrast": 1.08, "color": 0.82, "brightness": 0.86, "tint": (0x22, 0x33, 0x4d, 0.10)},
    "smirk": {"contrast": 1.05, "color": 1.06, "brightness": 1.05, "tint": (0x8a, 0x4a, 0x1e, 0.07)},
    "thought": {"contrast": 0.98, "color": 0.62, "brightness": 1.02, "tint": (0x33, 0x4a, 0x66, 0.12)},
    "shock": {"contrast": 1.22, "color": 0.3, "brightness": 0.9, "tint": (0x1c, 0x28, 0x38, 0.2)},
    "despair": {"contrast": 1.16, "color": 0.4, "brightness": 0.82, "tint": (0x24, 0x1a, 0x18, 0.22)},
    "penance": {"contrast": 1.24, "color": 0.32, "brightness": 0.74, "tint": (0x2a, 0x12, 0x10, 0.26)},
    "sepia": {"contrast": 1.05, "color": 1.0, "brightness": 1.0, "tint": None, "mode": "sepia"},
    "resolve": {"contrast": 1.07, "color": 1.04, "brightness": 1.01, "tint": None},
    "warm": {"contrast": 1.02, "color": 1.03, "brightness": 1.02, "tint": (0x9a, 0x5a, 0x28, 0.05)},
}


def apply_grade(image, grade_name):
    grade = GRADES.get(grade_name)
    if not grade:
        return image

    if grade.get("mode") == "sepia":
        gray = image.convert("L")
        result = ImageOps.colorize(gray, black=(38, 24, 14), white=(236, 216, 182))
        return ImageEnhance.Contrast(result).enhance(grade["contrast"])

    result = ImageEnhance.Brightness(image).enhance(grade["brightness"])
    result = ImageEnhance.Contrast(result).enhance(grade["contrast"])
    result = ImageEnhance.Color(result).enhance(grade["color"])

    if grade["tint"]:
        r, g, b, alpha = grade["tint"]
        layer = Image.new("RGB", result.size, (r, g, b))
        result = Image.blend(result, layer, alpha)

    return result


def ensure_out_dir():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(BACKGROUND_OUT, exist_ok=True)


def build_backgrounds():

    """Divide cada tríptico en tres capas contiguas, sin recortar el panorama.

    La ilustración original se reduce primero a 1344x756. Después cada franja
    conserva su ancho completo y se coloca en su porción vertical de la pantalla;
    la altura se ajusta solo lo necesario para cubrir los 756 px. La capa lejana
    es opaca en su franja, la media se funde al entrar y al salir, y la cercana
    se funde al entrar y queda opaca hasta abajo. El resultado es un único
    encuadre repartido en tres planos que el runtime desplaza a distintas
    velocidades.
    """
    if Image is None:
        print("  ! Pillow no disponible: se omiten los fondos")
        return

    out_width, out_height = BACKGROUND_SIZE
    overlap = BACKGROUND_OVERLAP

    def ramp(distance):
        if distance >= overlap:
            return 255
        return int(255 * max(0, distance) / overlap)

    for scene_name, definition in BACKGROUND_SOURCES.items():
        source = os.path.join(BACKGROUND_SOURCE, definition["source"])
        if not os.path.exists(source):
            print(f"  ! falta {definition['source']}")
            continue

        print(f"{scene_name}:")
        with Image.open(source) as original:
            # Escala 1:2 del tríptico completo: conserva Todo el ancho y el
            # orden de las tres franjas, sin recortes laterales.
            full = original.convert("RGB").resize(BACKGROUND_SIZE, Image.Resampling.LANCZOS)
            bands = []
            for spec in definition["bands"]:
                x0, y0, x1, y1 = spec["crop"]
                bands.append(full.crop((x0 // 2, y0 // 2, x1 // 2, y1 // 2)))

            # Reparte 756 px + 2 solapes entre las tres franjas según su altura
            # natural, para estirarlas lo menos posible.
            heights = [band.height for band in bands]
            total_height = sum(heights)
            targets = [
                round(height / total_height * (out_height + 2 * overlap))
                for height in heights
            ]

            cursor = 0
            slices = []
            for index, target_height in enumerate(targets):
                if index == 0:
                    top, bottom = 0, target_height
                elif index == len(targets) - 1:
                    top, bottom = out_height - target_height, out_height
                else:
                    top = cursor - overlap
                    bottom = top + target_height
                slices.append((top, bottom))
                cursor = bottom

            for index, (spec, band) in enumerate(zip(definition["bands"], bands)):
                top, bottom = slices[index]
                height = bottom - top

                if index == 0:
                    # El plano lejano es el telón: cubre TODA la pantalla para
                    # que los recortes de las otras dos capas nunca dejen ver
                    # el color del canvas. Se estira solo en vertical.
                    backdrop = band.resize(BACKGROUND_SIZE, Image.Resampling.LANCZOS)
                    canvas = backdrop.convert("RGBA")
                    destination = os.path.join(BACKGROUND_OUT, spec["name"])
                    canvas.save(destination, format="WEBP", quality=88, method=6)
                    size_kb = os.path.getsize(destination) / 1024
                    print(
                        f"  fondo  {spec['name']:18s} {out_width}x{out_height} "
                        f"opaco  {size_kb:5.0f} KB"
                    )
                    continue

                # La clave de transparencia se calcula sobre el arte original:
                # el velo atmosférico se aplica después para no desplazar el gris.
                key_source = band.resize((out_width, height), Image.Resampling.LANCZOS)
                rgb = key_source

                # Velo cálido/frío solo en el plano medio, como atmósfera.
                if index == 1 and definition.get("wash"):
                    color, alpha = definition["wash"][:3], definition["wash"][3]
                    rgb = Image.blend(rgb, Image.new("RGB", rgb.size, color), alpha)

                canvas = Image.new("RGBA", BACKGROUND_SIZE, (0, 0, 0, 0))
                canvas.paste(rgb.convert("RGBA"), (0, top))

                mask = Image.new("L", BACKGROUND_SIZE, 0)
                # El tríptico usa un gris plano como "fondo recortable" detrás
                # de casas y delante del suelo. Se detecta el gris dominante
                # de la franja (varía entre escenas: 123 / 133 / 152) y se
                # elimina del canal alfa para que el telón se vea a través,
                # sin franjas grises ni muestreos en zona de arte.
                small = key_source.resize(
                    (max(1, out_width // 10), max(1, height // 10)),
                    Image.Resampling.BOX
                )
                counts = {}
                for r, g, b in small.getdata():
                    if max(r, g, b) - min(r, g, b) <= 6:
                        value = (r + g + b) // 3
                        counts[value] = counts.get(value, 0) + 1
                matte = max(counts, key=counts.get) if counts else 133
                source_pixels = key_source.load()
                mask_pixels = mask.load()
                for y in range(top, bottom):
                    if index == len(bands) - 1:
                        vertical = ramp(y - top)
                    else:
                        vertical = min(ramp(y - top), ramp(bottom - y - 1))
                    for x in range(out_width):
                        # Fundido horizontal: las copias contiguas se solapan
                        # 2 * EDGE_FADE y el empalme espejo deja de ser una línea.
                        horizontal = min(
                            255,
                            int(255 * min(x, out_width - 1 - x) / BACKGROUND_EDGE_FADE)
                        )
                        r, g, b = source_pixels[x, y - top]
                        chroma = max(r, g, b) - min(r, g, b)
                        distance = max(chroma, abs((r + g + b) / 3 - matte) * 2)
                        if distance <= 10:
                            key = 0
                        elif distance >= 18:
                            key = 255
                        else:
                            key = int((distance - 10) * 255 / 8)
                        mask_pixels[x, y] = min(vertical, horizontal, key)
                # Limpia el grano JPEG suelto dentro del matte y los poros
                # aislados en el arte, sin suavizar los bordes de las franjas.
                mask = mask.filter(ImageFilter.MedianFilter(size=3))
                canvas.putalpha(mask)

                destination = os.path.join(BACKGROUND_OUT, spec["name"])
                canvas.save(destination, format="WEBP", quality=88, method=6)
                size_kb = os.path.getsize(destination) / 1024
                print(
                    f"  fondo  {spec['name']:18s} {out_width}x{out_height}  "
                    f"y={top:3d}..{bottom:3d}  {size_kb:5.0f} KB"
                )


def build_plates():
    if Image is None:
        print("  ! Pillow no disponible: se omiten los plates")
        return

    for relative_path, key in PLATES:
        source = os.path.join(ART_SOURCE, relative_path)
        if not os.path.exists(source):
            print(f"  ! falta {relative_path}")
            continue

        image = Image.open(source).convert("RGB")
        width, height = image.size
        target_height = round(height * (PLATE_WIDTH / width))
        image = image.resize((PLATE_WIDTH, target_height), Image.LANCZOS)

        destination = os.path.join(OUT_DIR, f"{key}.webp")
        image.save(destination, "WEBP", quality=PLATE_QUALITY, method=6)
        size_kb = os.path.getsize(destination) / 1024
        print(f"  plate  {key:18s} {image.size[0]}x{image.size[1]}  {size_kb:6.0f} KB")


def build_portraits():
    if Image is None:
        print("  ! Pillow no disponible: se omiten los retratos")
        return

    for relative_path, key, cx, cy, side, grade in PORTRAITS:
        source = os.path.join(ART_SOURCE, relative_path)
        if not os.path.exists(source):
            print(f"  ! falta {relative_path}")
            continue

        image = Image.open(source).convert("RGB")
        width, height = image.size
        crop_side = min(side, width, height)

        left = int(cx * width - crop_side / 2)
        top = int(cy * height - crop_side / 2)
        left = max(0, min(left, width - crop_side))
        top = max(0, min(top, height - crop_side))

        portrait = image.crop((left, top, left + crop_side, top + crop_side))
        portrait = portrait.resize((PORTRAIT_SIZE, PORTRAIT_SIZE), Image.LANCZOS)
        portrait = apply_grade(portrait, grade)

        destination = os.path.join(OUT_DIR, f"{key}.webp")
        portrait.save(destination, "WEBP", quality=PORTRAIT_QUALITY, method=6)
        size_kb = os.path.getsize(destination) / 1024
        print(f"  portrait {key:26s} {size_kb:6.0f} KB")


def build_gif_sheets():
    if Image is None:
        print("  ! Pillow no disponible: se omiten las hojas de GIF")
        return

    for relative_path, key, frame_width, frame_height, cols, rows in GIF_SHEETS:
        source = os.path.join(ART_SOURCE, relative_path)
        if not os.path.exists(source):
            print(f"  ! falta {relative_path}")
            continue

        gif = Image.open(source)
        frame_count = getattr(gif, "n_frames", 1)
        capacity = cols * rows
        if frame_count > capacity:
            print(f"  ! {key}: {frame_count} frames no caben en {cols}x{rows}")
            continue

        sheet = Image.new("RGB", (frame_width * cols, frame_height * rows), (8, 6, 8))
        for index in range(frame_count):
            gif.seek(index)
            frame = gif.convert("RGB").resize((frame_width, frame_height), Image.LANCZOS)
            # Compensa la ampliación desde 640x360 con un enfoque suave
            frame = frame.filter(ImageFilter.UnsharpMask(radius=1.6, percent=65, threshold=2))
            sheet.paste(frame, ((index % cols) * frame_width, (index // cols) * frame_height))

        destination = os.path.join(OUT_DIR, f"{key}.webp")
        sheet.save(destination, "WEBP", quality=82, method=6)
        size_kb = os.path.getsize(destination) / 1024
        print(
            f"  gif    {key:18s} {sheet.size[0]}x{sheet.size[1]}  "
            f"{frame_count} frames de {frame_width}x{frame_height}  {size_kb:6.0f} KB"
        )


def main():
    parser = argparse.ArgumentParser(description="Genera los recursos cinematográficos optimizados.")
    parser.add_argument(
        "--only",
        choices=["plates", "portraits", "gifs", "backgrounds"],
        help="Genera solo un grupo de recursos."
    )
    arguments = parser.parse_args()

    ensure_out_dir()
    print(f"Salida: {OUT_DIR}")

    if arguments.only in (None, "plates"):
        print("Plates cinematográficos:")
        build_plates()

    if arguments.only in (None, "portraits"):
        print("Retratos HD:")
        build_portraits()

    if arguments.only in (None, "gifs"):
        print("Hojas de sprites animadas:")
        build_gif_sheets()

    if arguments.only in (None, "backgrounds"):
        print("Fondos en capas de la Escena 1:")
        build_backgrounds()

    print("Listo.")


if __name__ == "__main__":
    main()
