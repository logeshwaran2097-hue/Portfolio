"""Generate 5 visually rich curved exhibition screens for Scene 04.

Each screen follows ~70% visual software preview, ~20% title/description, ~10% status.
No internal layout labels (TOP CENTER, etc.), no duplicate badges, no bar charts.
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "projects"


def load_font(size: int, bold: bool = True):
    for path in (
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/segoeui.ttf",
    ):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default()


def base_screen(w: int, h: int, accent: tuple, title: str, desc: str, status: str):
    img = Image.new("RGBA", (w, h), (9, 10, 14, 248))
    draw = ImageDraw.Draw(img)
    for y in range(0, h, 4):
        v = int(16 - 7 * (y / h))
        draw.rectangle([(0, y), (w, y + 3)], fill=(v, v, v + 5, 248))

    # Thin illuminated monitor border & subtle inner bezel
    draw.rectangle([(2, 2), (w - 3, h - 3)], outline=(*accent, 225), width=2)
    draw.rectangle([(10, 10), (w - 11, h - 11)], outline=(255, 255, 255, 26), width=1)

    s = w / 860.0
    px = int(34 * s)
    # 70% visual preview area: y = 24..h*0.72
    vis_x0, vis_y0 = px, int(24 * s)
    vis_x1, vis_y1 = w - px, int(h * 0.70)
    draw.rectangle([(vis_x0, vis_y0), (vis_x1, vis_y1)], fill=(13, 15, 21, 242), outline=(255, 255, 255, 34), width=1)

    # Bottom 30%: 20% title+desc, 10% status pill (status pill top-right of footer, title capped left)
    f_title = load_font(max(19, int(30 * s)), bold=True)
    f_desc = load_font(max(12, int(16 * s)), bold=False)
    f_stat = load_font(max(10, int(13 * s)), bold=True)

    ty = vis_y1 + int(16 * s)
    draw.text((px, ty), title, font=f_title, fill=(255, 255, 255, 255))
    draw.text((px, ty + int(42 * s)), desc, font=f_desc, fill=(192, 198, 208, 240))

    # Single clean status pill aligned top-right of footer, clear of title
    sw = int(len(status) * 9.5 * s + 24 * s)
    sh = int(24 * s)
    sx0, sy0 = w - px - sw, ty + int(4 * s)
    draw.rectangle([(sx0, sy0), (sx0 + sw, sy0 + sh)], fill=(*accent, 34), outline=(*accent, 195), width=1)
    draw.text((sx0 + int(12 * s), sy0 + int(5 * s)), status, font=f_stat, fill=(255, 255, 255, 240))

    return img, draw, (vis_x0, vis_y0, vis_x1, vis_y1), s


def draw_quantum():
    w, h = 960, 560
    acc = (255, 48, 48)
    img, draw, (x0, y0, x1, y1), s = base_screen(
        w, h, acc,
        "QuantumMentor",
        "AI-Assisted Quantum Learning Platform · Circuit Simulation & AI Mentor",
        "FEATURED PROJECT",
    )
    f = load_font(int(15 * s), bold=True)
    f_sm = load_font(int(13 * s), bold=False)
    # Left 62%: Quantum circuit wires & glowing gates
    cx0, cx1 = x0 + int(22 * s), x0 + int((x1 - x0) * 0.62)
    for qi, label in enumerate(("|q0>", "|q1>", "|q2>")):
        wy = y0 + int((72 + qi * 76) * s)
        draw.text((cx0, wy - int(10 * s)), label, font=f, fill=(210, 215, 225, 230))
        draw.line([(cx0 + int(46 * s), wy), (cx1, wy)], fill=(255, 255, 255, 95), width=2)
    # Glowing H, X, Z gates
    gates = [(0, 110, "H", (255, 48, 48)), (1, 180, "CNOT", (212, 175, 55)), (0, 260, "RZ", (255, 80, 80)), (2, 260, "M", (255, 48, 48))]
    for qi, gx_off, glbl, gcol in gates:
        wy = y0 + int((72 + qi * 76) * s)
        gx = cx0 + int(gx_off * s)
        gw = int(48 * s)
        draw.rectangle([(gx, wy - int(22 * s)), (gx + gw, wy + int(22 * s))], fill=(*gcol, 48), outline=(*gcol, 240), width=2)
        draw.text((gx + int(10 * s), wy - int(9 * s)), glbl, font=f, fill=(255, 255, 255, 255))
    # CNOT vertical link
    cnot_x = cx0 + int(204 * s)
    draw.line([(cnot_x, y0 + int(72 * s)), (cnot_x, y0 + int(148 * s))], fill=(212, 175, 55, 220), width=2)
    draw.ellipse([(cnot_x - 6, y0 + int(72 * s) - 6), (cnot_x + 6, y0 + int(72 * s) + 6)], fill=(212, 175, 55, 255))

    # Right 35%: AI Mentor Workspace panel
    mx0 = cx1 + int(20 * s)
    mx1 = x1 - int(20 * s)
    draw.rectangle([(mx0, y0 + int(24 * s)), (mx1, y1 - int(24 * s))], fill=(18, 20, 28, 245), outline=(255, 48, 48, 120), width=1)
    draw.text((mx0 + int(16 * s), y0 + int(40 * s)), "AI QUANTUM MENTOR", font=f, fill=(255, 80, 80, 255))
    draw.rectangle([(mx0 + int(16 * s), y0 + int(74 * s)), (mx1 - int(16 * s), y0 + int(148 * s))], fill=(26, 28, 38, 240), outline=(255, 255, 255, 30))
    draw.text((mx0 + int(24 * s), y0 + int(86 * s)), "Superposition created:", font=f_sm, fill=(225, 228, 235, 240))
    draw.text((mx0 + int(24 * s), y0 + int(108 * s)), "H|0> -> (|0> + |1>) / sqrt(2)", font=f_sm, fill=(212, 175, 55, 240))
    draw.text((mx0 + int(16 * s), y0 + int(172 * s)), "Module: Bell State Lab", font=f_sm, fill=(185, 192, 205, 230))
    draw.text((mx0 + int(16 * s), y0 + int(198 * s)), "Quiz & Interactive Games Ready", font=f_sm, fill=(185, 192, 205, 230))
    img.save(OUT_DIR / "p03_build.png", "PNG")


def draw_exam():
    w, h = 820, 520
    acc = (255, 64, 64)
    img, draw, (x0, y0, x1, y1), s = base_screen(
        w, h, acc,
        "Online Examination System",
        "Python · Flask · PostgreSQL · Timed Exams & Automated Evaluation",
        "WEB PLATFORM",
    )
    f = load_font(int(15 * s), bold=True)
    f_sm = load_font(int(13 * s), bold=False)
    # Top header bar inside exam UI
    draw.rectangle([(x0, y0), (x1, y0 + int(42 * s))], fill=(20, 22, 30, 245), outline=(255, 255, 255, 30))
    draw.text((x0 + int(18 * s), y0 + int(12 * s)), "STUDENT EXAM PORTAL · OTP VERIFIED", font=f, fill=(255, 255, 255, 235))
    draw.text((x1 - int(145 * s), y0 + int(12 * s)), "TIMER  44:18", font=f, fill=(255, 64, 64, 255))

    # Left: Question + 4 MCQ options
    qx0, qx1 = x0 + int(20 * s), x0 + int((x1 - x0) * 0.65)
    draw.text((qx0, y0 + int(62 * s)), "Q04. Which index structure speeds up range queries?", font=f, fill=(245, 247, 250, 250))
    opts = ["A. Hash Index", "B. B+ Tree Index", "C. Heap Scan", "D. Bloom Filter"]
    for i, opt in enumerate(opts):
        oy = y0 + int((102 + i * 48) * s)
        sel = i == 1
        draw.rectangle([(qx0, oy), (qx1, oy + int(36 * s))], fill=(255, 64, 64, 48) if sel else (20, 22, 30, 230), outline=(255, 64, 64, 220) if sel else (255, 255, 255, 36), width=1)
        draw.text((qx0 + int(14 * s), oy + int(9 * s)), opt, font=f_sm, fill=(255, 255, 255, 245))

    # Right: Question Navigator Grid (1..12)
    nx0 = qx1 + int(22 * s)
    draw.text((nx0, y0 + int(62 * s)), "QUESTION NAVIGATOR", font=f, fill=(200, 206, 218, 240))
    for i in range(12):
        r, c = divmod(i, 4)
        bx = nx0 + c * int(46 * s)
        by = y0 + int((98 + r * 46) * s)
        done = i < 4
        draw.rectangle([(bx, by), (bx + int(36 * s), by + int(34 * s))], fill=(255, 64, 64, 60) if done else (22, 24, 32, 240), outline=(255, 64, 64, 200) if done else (255, 255, 255, 40))
        draw.text((bx + int(11 * s), by + int(8 * s)), str(i + 1), font=f_sm, fill=(255, 255, 255, 240))
    img.save(OUT_DIR / "p01_timeless.png", "PNG")


def draw_cx():
    w, h = 820, 520
    acc = (255, 48, 48)
    img, draw, (x0, y0, x1, y1), s = base_screen(
        w, h, acc,
        "CX Intelligence AI",
        "FastAPI · NLP · RAG · Multi-Agent Dispute Workflows",
        "PROTOTYPE",
    )
    f = load_font(int(14 * s), bold=True)
    f_sm = load_font(int(13 * s), bold=False)
    # 3 connected workflow stages horizontally
    stages = [
        ("01  NLP TRIAGE", ["Complaint Intake", "Emotion: Urgent", "Priority: High"]),
        ("02  RAG KNOWLEDGE", ["Policy Vector Search", "Context Grounding", "Citation Match"]),
        ("03  AGENTIC ACTION", ["Dispute Agent", "Resolution Draft", "Escalation Check"]),
    ]
    pad = int(20 * s)
    gap = int(24 * s)
    cw = ((x1 - x0) - 2 * pad - 2 * gap) // 3
    for i, (st_title, items) in enumerate(stages):
        sx = x0 + pad + i * (cw + gap)
        sy0, sy1 = y0 + int(34 * s), y1 - int(34 * s)
        draw.rectangle([(sx, sy0), (sx + cw, sy1)], fill=(19, 21, 29, 245), outline=(255, 48, 48, 165), width=1)
        draw.rectangle([(sx, sy0), (sx + cw, sy0 + int(4 * s))], fill=(255, 48, 48, 235))
        draw.text((sx + int(14 * s), sy0 + int(18 * s)), st_title, font=f, fill=(255, 84, 84, 255))
        for j, it in enumerate(items):
            iy = sy0 + int((62 + j * 52) * s)
            draw.rectangle([(sx + int(14 * s), iy), (sx + cw - int(14 * s), iy + int(38 * s))], fill=(26, 28, 38, 235), outline=(255, 255, 255, 30))
            draw.text((sx + int(22 * s), iy + int(10 * s)), it, font=f_sm, fill=(235, 238, 244, 245))
        if i < 2:
            ax = sx + cw + int(4 * s)
            ay = (sy0 + sy1) // 2
            draw.line([(ax, ay), (ax + gap - int(8 * s), ay)], fill=(255, 48, 48, 230), width=2)
    img.save(OUT_DIR / "p04_driven.png", "PNG")


def draw_robotwin():
    w, h = 780, 490
    acc = (212, 175, 55)
    img, draw, (x0, y0, x1, y1), s = base_screen(
        w, h, acc,
        "AI Robo Twin",
        "Digital Twin Robot Monitoring · Anomaly Detection · Predictive Maintenance",
        "CONCEPT",
    )
    f = load_font(int(14 * s), bold=True)
    f_sm = load_font(int(13 * s), bold=False)
    # Left: Wireframe robotic arm schematic
    rx0, ry0 = x0 + int(24 * s), y0 + int(24 * s)
    rx1 = x0 + int((x1 - x0) * 0.52)
    draw.rectangle([(rx0, ry0), (rx1, y1 - int(24 * s))], fill=(15, 17, 23, 240), outline=(212, 175, 55, 130))
    pts = [
        (rx0 + int(70 * s), y1 - int(55 * s)),
        (rx0 + int(110 * s), y1 - int(150 * s)),
        (rx0 + int(210 * s), y0 + int(100 * s)),
        (rx0 + int(290 * s), y0 + int(135 * s)),
    ]
    for i in range(len(pts) - 1):
        draw.line([pts[i], pts[i + 1]], fill=(212, 175, 55, 230), width=4)
    for px_j, py_j in pts:
        draw.ellipse([(px_j - 8, py_j - 8), (px_j + 8, py_j + 8)], fill=(255, 48, 48, 255), outline=(255, 255, 255, 220), width=2)
    draw.text((rx0 + int(14 * s), ry0 + int(12 * s)), "3D DIGITAL TWIN MODEL", font=f, fill=(212, 175, 55, 245))

    # Right: Telemetry & Anomaly nodes
    tx0 = rx1 + int(20 * s)
    cards = [
        ("JOINT TELEMETRY", "Thermal & Torque Stream", (212, 175, 55)),
        ("ANOMALY DETECTION", "Pattern Drift Check", (255, 64, 64)),
        ("PREDICTIVE CARE", "Maintenance Schedule", (212, 175, 55)),
    ]
    for i, (t1, t2, col) in enumerate(cards):
        cy = y0 + int((28 + i * 86) * s)
        draw.rectangle([(tx0, cy), (x1 - int(22 * s), cy + int(70 * s))], fill=(20, 22, 30, 240), outline=(*col, 165))
        draw.text((tx0 + int(14 * s), cy + int(14 * s)), t1, font=f, fill=(*col, 255))
        draw.text((tx0 + int(14 * s), cy + int(38 * s)), t2, font=f_sm, fill=(220, 224, 232, 235))
    img.save(OUT_DIR / "p11_cleaner.png", "PNG")


def draw_lbdc():
    w, h = 780, 490
    acc = (212, 175, 55)
    img, draw, (x0, y0, x1, y1), s = base_screen(
        w, h, acc,
        "LB Digital Creations",
        "Event Websites · Animated Invitations · Illustrative Preview · lbdigitalcreations.in",
        "MY STARTUP",
    )
    f = load_font(int(14 * s), bold=True)
    f_sm = load_font(int(13 * s), bold=False)
    # Desktop event website mockup on left + Mobile animated invitation on right
    wx0, wy0 = x0 + int(22 * s), y0 + int(24 * s)
    wx1 = x0 + int((x1 - x0) * 0.62)
    draw.rectangle([(wx0, wy0), (wx1, y1 - int(24 * s))], fill=(18, 16, 22, 245), outline=(212, 175, 55, 180))
    draw.text((wx0 + int(16 * s), wy0 + int(14 * s)), "ILLUSTRATIVE EVENT WEBSITE", font=f, fill=(212, 175, 55, 255))
    draw.rectangle([(wx0 + int(16 * s), wy0 + int(48 * s)), (wx1 - int(16 * s), wy0 + int(156 * s))], fill=(35, 14, 18, 230), outline=(255, 48, 48, 140))
    draw.text((wx0 + int(30 * s), wy0 + int(74 * s)), "Wedding & Celebration", font=load_font(int(20 * s), True), fill=(255, 255, 255, 250))
    draw.text((wx0 + int(30 * s), wy0 + int(108 * s)), "Interactive Countdown · Venue Map · RSVP", font=f_sm, fill=(212, 175, 55, 240))
    draw.text((wx0 + int(16 * s), wy0 + int(182 * s)), "WhatsApp Invite Links & Live Updates", font=f_sm, fill=(210, 215, 225, 235))

    # Mobile invite mockup
    mx0 = wx1 + int(28 * s)
    mx1 = x1 - int(28 * s)
    draw.rectangle([(mx0, wy0), (mx1, y1 - int(24 * s))], fill=(14, 14, 19, 248), outline=(212, 175, 55, 220), width=2)
    draw.text((mx0 + int(16 * s), wy0 + int(18 * s)), "MOBILE INVITE", font=f, fill=(212, 175, 55, 255))
    draw.text((mx0 + int(16 * s), wy0 + int(52 * s)), "Birthday &", font=f_sm, fill=(255, 255, 255, 240))
    draw.text((mx0 + int(16 * s), wy0 + int(74 * s)), "Event Pass", font=f_sm, fill=(255, 255, 255, 240))
    # QR block
    qx, qy = mx0 + int(24 * s), wy0 + int(116 * s)
    qs = int(86 * s)
    draw.rectangle([(qx, qy), (qx + qs, qy + qs)], fill=(255, 255, 255, 235))
    draw.rectangle([(qx + 8, qy + 8), (qx + 28, qy + 28)], fill=(12, 12, 16, 255))
    draw.rectangle([(qx + qs - 28, qy + 8), (qx + qs - 8, qy + 28)], fill=(12, 12, 16, 255))
    draw.rectangle([(qx + 8, qy + qs - 28), (qx + 28, qy + qs - 8)], fill=(12, 12, 16, 255))
    draw.text((mx0 + int(16 * s), qy + qs + int(14 * s)), "QR-Based Access", font=f_sm, fill=(212, 175, 55, 235))
    img.save(OUT_DIR / "p10_play.png", "PNG")


if __name__ == "__main__":
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    draw_quantum()
    draw_exam()
    draw_cx()
    draw_robotwin()
    draw_lbdc()
    print("Generated 5 rich project UI screens in", OUT_DIR)
