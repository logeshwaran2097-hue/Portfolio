"""Generates 12 high-resolution transparent PNG icon textures in public/tools/
for Logeshwaran G's Technology Universe (Scene 02), preserving the 12-card
3D WebGL composition without text abbreviations.
"""

import math
import os
import shutil
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "tools")
FULLBODY_CUTOUT = os.path.join(ROOT, "public", "media", "fullbody_cutout.png")

W, H = 512, 384


def load_font(size: int):
    for p in (
        "C:/Windows/Fonts/seguisb.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/arial.ttf",
    ):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def new_canvas():
    return Image.new("RGBA", (W, H), (0, 0, 0, 0))


def draw_label(draw: ImageDraw.ImageDraw, text: str, y: int = 304, size: int = 42):
    font = load_font(size)
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    draw.text(((W - tw) // 2, y), text, fill=(255, 255, 255, 255), font=font)


def icon_python():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    # Two interlocked rounded serpent blocks (blue + gold)
    d.rounded_rectangle([cx - 64, cy - 82, cx + 18, cy + 4], radius=26, fill=(55, 118, 171, 255))
    d.rounded_rectangle([cx - 18, cy - 4, cx + 64, cy + 82], radius=26, fill=(255, 211, 67, 255))
    d.ellipse([cx - 42, cy - 66, cx - 26, cy - 50], fill=(255, 255, 255, 255))
    d.ellipse([cx + 26, cy + 50, cx + 42, cy + 66], fill=(255, 255, 255, 255))
    draw_label(d, "Python")
    return im


def icon_fastapi():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    d.ellipse([cx - 80, cy - 80, cx + 80, cy + 80], fill=(0, 150, 136, 255))
    bolt = [(cx + 8, cy - 54), (cx - 34, cy + 8), (cx - 2, cy + 8), (cx - 14, cy + 54), (cx + 34, cy - 8), (cx + 2, cy - 8)]
    d.polygon(bolt, fill=(255, 255, 255, 255))
    draw_label(d, "FastAPI")
    return im


def icon_flask():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    # Erlenmeyer flask outline
    d.rectangle([cx - 22, cy - 72, cx + 22, cy - 28], outline=(245, 245, 245, 255), width=9)
    d.polygon([(cx - 18, cy - 28), (cx + 18, cy - 28), (cx + 68, cy + 72), (cx - 68, cy + 72)], outline=(245, 245, 245, 255), width=9)
    d.polygon([(cx - 46, cy + 32), (cx + 46, cy + 32), (cx + 60, cy + 66), (cx - 60, cy + 66)], fill=(255, 68, 68, 220))
    draw_label(d, "Flask")
    return im


def icon_react():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    col = (97, 218, 251, 255)
    d.ellipse([cx - 16, cy - 16, cx + 16, cy + 16], fill=col)
    for deg in (0, 60, 120):
        pts = []
        rad = math.radians(deg)
        for a in range(0, 365, 10):
            t = math.radians(a)
            ex = 82 * math.cos(t)
            ey = 30 * math.sin(t)
            rx = ex * math.cos(rad) - ey * math.sin(rad)
            ry = ex * math.sin(rad) + ey * math.cos(rad)
            pts.append((cx + rx, cy + ry))
        d.line(pts, fill=col, width=7)
    draw_label(d, "React.js")
    return im


def icon_tailwind():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    col = (56, 189, 248, 255)
    for dy in (-26, 20):
        pts = []
        for i in range(40):
            t = i / 39.0
            x = cx - 75 + t * 150
            y = cy + dy - math.sin(t * math.pi * 2) * 22
            pts.append((x, y))
        d.line(pts, fill=col, width=18, joint="curve")
    draw_label(d, "Tailwind CSS")
    return im


def icon_rag():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    nodes = [(cx - 58, cy - 38), (cx - 58, cy + 38), (cx, cy - 62), (cx, cy + 62), (cx + 60, cy)]
    for x, y in nodes:
        d.line([(cx, cy), (x, y)], fill=(255, 80, 80, 220), width=5)
        d.ellipse([x - 16, y - 16, x + 16, y + 16], fill=(212, 175, 55, 255))
    d.ellipse([cx - 24, cy - 24, cx + 24, cy + 24], fill=(255, 48, 48, 255), outline=(255, 255, 255, 255), width=4)
    draw_label(d, "RAG & LLM", size=34)
    return im


def icon_nlp():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    d.rounded_rectangle([cx - 82, cy - 58, cx + 82, cy + 44], radius=24, outline=(255, 255, 255, 240), width=7)
    d.polygon([(cx - 32, cy + 44), (cx - 46, cy + 74), (cx - 6, cy + 44)], fill=(255, 255, 255, 240))
    bars = [-44, -22, 0, 22, 44]
    heights = [22, 42, 56, 36, 20]
    for bx, bh in zip(bars, heights):
        d.rounded_rectangle([cx + bx - 6, cy - 7 - bh // 2, cx + bx + 6, cy - 7 + bh // 2], radius=4, fill=(255, 64, 64, 255))
    draw_label(d, "NLP")
    return im


def icon_multiagent():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    pts = [(cx, cy - 64), (cx - 62, cy + 44), (cx + 62, cy + 44)]
    d.polygon(pts, outline=(255, 90, 90, 240), width=6)
    for px, py in pts:
        d.ellipse([px - 22, py - 22, px + 22, py + 22], fill=(255, 48, 48, 255), outline=(255, 255, 255, 255), width=4)
    d.ellipse([cx - 14, cy - 10, cx + 14, cy + 18], fill=(212, 175, 55, 255))
    draw_label(d, "Multi-Agent AI", size=32)
    return im


def icon_postgres():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    col = (51, 103, 145, 255)
    # Database cylinder
    d.rectangle([cx - 56, cy - 42, cx + 56, cy + 48], fill=col)
    d.ellipse([cx - 56, cy - 64, cx + 56, cy - 20], fill=(82, 143, 194, 255), outline=(255, 255, 255, 230), width=4)
    d.arc([cx - 56, cy - 16, cx + 56, cy + 24], 0, 180, fill=(255, 255, 255, 220), width=4)
    d.ellipse([cx - 56, cy + 26, cx + 56, cy + 70], fill=col, outline=(255, 255, 255, 230), width=4)
    draw_label(d, "PostgreSQL", size=34)
    return im


def icon_redis():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    for dy, alpha in ((34, 180), (0, 220), (-34, 255)):
        pts = [(cx, cy + dy - 26), (cx + 72, cy + dy), (cx, cy + dy + 26), (cx - 72, cy + dy)]
        d.polygon(pts, fill=(220, 56, 44, alpha), outline=(255, 255, 255, 210), width=3)
    draw_label(d, "Redis")
    return im


def icon_systems():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    # Code brackets < / >
    d.line([(cx - 32, cy - 48), (cx - 74, cy), (cx - 32, cy + 48)], fill=(255, 255, 255, 250), width=11, joint="curve")
    d.line([(cx + 32, cy - 48), (cx + 74, cy), (cx + 32, cy + 48)], fill=(255, 255, 255, 250), width=11, joint="curve")
    d.line([(cx + 16, cy - 56), (cx - 16, cy + 56)], fill=(212, 175, 55, 255), width=11)
    draw_label(d, "C · Java · SQL", size=32)
    return im


def icon_devops():
    im = new_canvas()
    d = ImageDraw.Draw(im)
    cx, cy = W // 2, 165
    # Container + Vercel triangle + Git branch
    d.rounded_rectangle([cx - 68, cy - 48, cx + 68, cy + 52], radius=16, outline=(56, 189, 248, 245), width=7)
    d.polygon([(cx, cy - 30), (cx + 36, cy + 32), (cx - 36, cy + 32)], fill=(255, 255, 255, 245))
    draw_label(d, "Git · Docker · Vercel", size=28)
    return im


ICONS = {
    "python": icon_python,
    "fastapi": icon_fastapi,
    "flask": icon_flask,
    "react": icon_react,
    "tailwind": icon_tailwind,
    "rag": icon_rag,
    "nlp": icon_nlp,
    "multiagent": icon_multiagent,
    "postgres": icon_postgres,
    "redis": icon_redis,
    "systems": icon_systems,
    "devops": icon_devops,
}


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    if os.path.exists(FULLBODY_CUTOUT):
        shutil.copy2(FULLBODY_CUTOUT, os.path.join(OUT_DIR, "figure.png"))
    for name, fn in ICONS.items():
        im = fn()
        im.save(os.path.join(OUT_DIR, f"{name}.png"), "PNG")
    print(f"Generated {len(ICONS)} technology icons and updated public/tools/figure.png.")


if __name__ == "__main__":
    main()
