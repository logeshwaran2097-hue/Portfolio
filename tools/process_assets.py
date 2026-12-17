"""Local full-body character asset processor for Logeshwaran G.

Processes assets_src/logesh_fullbody.jpg (864x1152) on a pure white backdrop:
1. Seeds border-connected flood-fill from ALL 4 borders (top, left, right, bottom)
   so the exterior white background and the floor/space between the legs & shoes
   become cleanly transparent, while the all-black suit, black shirt, skin, and
   shoes remain 100% opaque.
2. Saves:
   - public/media/Logeshwaran_G_FullBody.webp
   - public/media/fullbody_cutout.png
   - public/media/fullbody_packed.png (double-width premultiplied RGB + Alpha for WebGL)
   - public/years/figure.png (Scene 03 Time Machine)
   - public/projects/person.png (Scene 04 Gallery)
   - public/fin/man.png (Scene 06 Closing Finale)
   - public/fin/plate.jpg (dark crimson studio backdrop)
3. Also updates public/resume/Logeshwaran_G_Premium_Resume.pdf.
"""

from collections import deque
import math
import os
import shutil
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_FULLBODY = os.path.join(ROOT, "assets_src", "logesh_fullbody.jpg")
SRC_RESUME = os.path.join(ROOT, "Logeshwaran_G_Premium_Resume.pdf")


def remove_border_white_fullbody(img: Image.Image) -> tuple[Image.Image, list[float]]:
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()

    bg = [[False] * w for _ in range(h)]
    q = deque()

    def is_near_white(r: int, g: int, b: int, thresh: int = 230) -> bool:
        return r >= thresh and g >= thresh and b >= thresh and (max(r, g, b) - min(r, g, b)) <= 24

    # Seed from all 4 borders so space between legs/shoes is also cleared
    for x in range(w):
        for y in (0, h - 1):
            if is_near_white(*px[x, y]) and not bg[y][x]:
                bg[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if is_near_white(*px[x, y]) and not bg[y][x]:
                bg[y][x] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx]:
                if is_near_white(*px[nx, ny], thresh=222):
                    bg[ny][nx] = True
                    q.append((nx, ny))

    alpha = Image.new("L", (w, h), 255)
    apx = alpha.load()
    for y in range(h):
        for x in range(w):
            if bg[y][x]:
                apx[x, y] = 0

    alpha = alpha.filter(ImageFilter.GaussianBlur(radius=1.0))
    apx = alpha.load()
    min_x, min_y, max_x, max_y = w, h, 0, 0
    for y in range(h):
        for x in range(w):
            a = apx[x, y]
            if bg[y][x] and a < 42:
                apx[x, y] = 0
            elif not bg[y][x] and a > 210:
                apx[x, y] = 255
            if apx[x, y] > 20:
                min_x = min(min_x, x)
                min_y = min(min_y, y)
                max_x = max(max_x, x)
                max_y = max(max_y, y)

    rgba = rgb.convert("RGBA")
    rgba.putalpha(alpha)
    bbox = [
        round(min_x / w, 4),
        round(min_y / h, 4),
        round(max_x / w, 4),
        round(max_y / h, 4),
    ]
    return rgba, bbox


def make_packed_portrait(rgba: Image.Image) -> Image.Image:
    w, h = rgba.size
    packed = Image.new("RGB", (w * 2, h), (0, 0, 0))
    rpx = rgba.load()
    ppx = packed.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = rpx[x, y]
            af = a / 255.0
            ppx[x, y] = (int(r * af), int(g * af), int(b * af))
            ppx[x + w, y] = (a, a, a)
    return packed


def make_finale_plate(path: str, w: int = 1600, h: int = 900) -> None:
    plate = Image.new("RGB", (w, h), (5, 5, 6))
    px = plate.load()
    cx, cy = w * 0.5, h * 0.44
    for y in range(h):
        dy = (y - cy) / h
        for x in range(w):
            dx = (x - cx) / w * (w / h)
            dist = math.sqrt(dx * dx + dy * dy)
            glow = math.exp(-dist * dist * 3.8)
            r = min(255, int(6 + 104 * glow))
            g = min(255, int(6 + 12 * glow))
            b = min(255, int(8 + 14 * glow))
            px[x, y] = (r, g, b)
    plate.save(path, "JPEG", quality=90)


def main() -> None:
    for sub in ("media", "resume", "years", "projects", "fin"):
        os.makedirs(os.path.join(ROOT, "public", sub), exist_ok=True)

    im = Image.open(SRC_FULLBODY)
    cutout, bbox = remove_border_white_fullbody(im)

    cutout.save(os.path.join(ROOT, "public", "media", "Logeshwaran_G_FullBody.webp"), "WEBP", quality=92)
    cutout.save(os.path.join(ROOT, "public", "media", "fullbody_cutout.png"), "PNG")
    cutout.save(os.path.join(ROOT, "public", "years", "figure.png"), "PNG")
    cutout.save(os.path.join(ROOT, "public", "projects", "person.png"), "PNG")
    cutout.save(os.path.join(ROOT, "public", "fin", "man.png"), "PNG")

    packed = make_packed_portrait(cutout)
    packed.save(os.path.join(ROOT, "public", "media", "fullbody_packed.png"), "PNG")

    make_finale_plate(os.path.join(ROOT, "public", "fin", "plate.jpg"))
    shutil.copy2(SRC_RESUME, os.path.join(ROOT, "public", "resume", "Logeshwaran_G_Premium_Resume.pdf"))
    print("Full-body character processed. BBox:", bbox)


if __name__ == "__main__":
    main()
