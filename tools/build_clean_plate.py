"""Generate a clean 1600x900 dark exhibition room plate for Scene 04.

Removes any baked-in original sample project screens from plate.jpg while
keeping the circular exhibition floor, overhead light ring, and dark crimson
atmospheric depth.
"""

from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public" / "projects" / "plate.jpg"


def main():
    w, h = 1600, 900
    img = Image.new("RGB", (w, h), (5, 5, 7))
    draw = ImageDraw.Draw(img)

    # Subtle vertical atmospheric crimson-to-black gradient
    for y in range(0, h, 2):
        frac = y / h
        # Peak faint crimson fog around mid-upper horizon
        glow = max(0.0, 1.0 - abs(frac - 0.36) * 2.2)
        r = int(6 + 26 * glow)
        g = int(4 + 5 * glow)
        b = int(6 + 8 * glow)
        draw.rectangle([(0, y), (w, y + 1)], fill=(r, g, b))

    # Reflective floor darkening below y=620
    for y in range(620, h, 2):
        f = (y - 620) / (h - 620)
        v = int(12 * (1.0 - 0.55 * f))
        draw.rectangle([(0, y), (w, y + 1)], fill=(v, max(3, v - 4), max(5, v - 2)))

    # Circular floor platform ellipses (matching FLOOR_OUT & FLOOR_IN)
    draw.ellipse([(798 - 390, 735 - 86), (798 + 390, 735 + 86)], outline=(85, 22, 22), width=2)
    draw.ellipse([(798 - 250, 741 - 60), (798 + 250, 741 + 60)], outline=(140, 42, 32), width=2)
    draw.ellipse([(798 - 115, 746 - 28), (798 + 115, 746 + 28)], fill=(14, 7, 8), outline=(180, 65, 45), width=1)

    # Overhead exhibition ring hint (matching RING)
    draw.ellipse([(802 - 392, 34 - 148), (802 + 392, 34 + 148)], outline=(75, 20, 20), width=2)

    img.save(OUT, "JPEG", quality=92)
    print("Saved clean exhibition plate:", OUT)


if __name__ == "__main__":
    main()
