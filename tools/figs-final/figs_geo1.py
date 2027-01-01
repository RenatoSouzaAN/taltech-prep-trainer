"""Angles, area, circle and polygon figures."""
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from figlib import *  # noqa: E402,F403
from figlib import Fig, ang, unit, pol, angle_label_pos, interior_angle, export  # noqa: E402

FIGS = {}


def figure(fid):
    def deco(fn):
        FIGS[fid] = fn
        return fn
    return deco


def P(x, y):
    return np.array([float(x), float(y)])


def outline(F, pts, c=FG, lw=2.5, z=2.5):
    for i in range(len(pts)):
        F.line(pts[i], pts[(i + 1) % len(pts)], c, lw=lw, z=z)


def alabel(F, V, a1, a2, s, dist, c=FG, weight="bold"):
    p = pol(V, (a1 + a2) / 2, dist)
    return F.text(p[0], p[1], s, c, weight=weight)


def mark(F, V, a1, a2, s=None, r=0.45, dist=0.9, c=BLUE, alpha=0.5, tc=None):
    F.wedge_deg(V, a1, a2, r, c, alpha=alpha)
    if s is not None:
        alabel(F, V, a1, a2, s, dist, tc or FG)


def regular(cx, cy, R, n, start=90):
    return [pol((cx, cy), start + 360 * i / n, R) for i in range(n)]


def rows(F, x, y, items, dy=0.43):
    for i, it in enumerate(items):
        if it is None:
            continue
        if isinstance(it, str):
            F.text(x, y - i * dy, it, FG, ha="left")
        else:
            s, c = it
            F.text(x, y - i * dy, s, c, ha="left", weight="bold")


def dash():
    return (0, (4, 3))


# ---------------------------------------------------------------- lines and angles
@figure("ge-angles-lines")
def f_angles_lines():
    F = Fig(11.5, "Lines and angles")

    # Row 1: line vs segment, angle and vertex
    F.head(2.5, 9.98, "Line vs line segment")
    F.head(7.5, 9.98, "Angle and vertex")

    F.text(2.5, 9.55, "Line: endless in both directions", BLUE)
    F.arrow((0.35, 9.18), (4.65, 9.18), BLUE, lw=2.5)

    F.text(2.5, 8.68, "Line segment PQ: only from P to Q", ORANGE)
    a, b = P(1.05, 8.28), P(3.95, 8.28)
    F.line(a, b, ORANGE, lw=3)
    F.dot(a, ORANGE)
    F.dot(b, ORANGE)
    F.text(a[0], 7.95, "P")
    F.text(b[0], 7.95, "Q")

    V = P(6.15, 8.25)
    F.line(V, V + P(3.35, 0), FG, lw=2.5)
    F.line(V, pol(V, 50, 2.05), FG, lw=2.5)
    mark(F, V, 0, 50, None, r=0.72, c=GREEN)
    F.text(V[0] + 1.38, V[1] + 0.51, "50°", GREEN, weight="bold")
    F.dot(V, ORANGE, ms=9)
    F.text(V[0], 7.92, "vertex", ORANGE)
    F.text(8.45, 7.92, "angle: the shaded opening", GREEN)

    F.line((0.35, 7.62), (9.65, 7.62), GRID, lw=1.3)

    # Row 2: types of angles
    specs = [
        (35, BLUE, "Acute", "less than 90°", 0.65),
        (90, GREEN, "Right", "exactly 90°", 4.20),
        (125, ORANGE, "Obtuse", "between 90° and 180°", 8.00),
    ]
    for i, (deg, c, name, desc, vx) in enumerate(specs):
        V = P(vx, 5.78)
        F.line(V, V + P(2.10 if deg == 35 else 1.55, 0), c, lw=2.6)
        F.line(V, pol(V, deg, 1.58), c, lw=2.6)
        if deg == 90:
            F.right(V, V + P(1, 0), V + P(0, 1), 0.28)
            F.text(V[0] + 0.66, V[1] + 0.43, "90°", FG, weight="bold")
        elif deg < 90:
            mark(F, V, 0, deg, None, r=0.70, c=c)
            F.text(V[0] + 1.63, V[1] + 0.34, f"{deg}°", FG, weight="bold")
        else:
            mark(F, V, 0, deg, f"{deg}°", r=0.48, dist=0.98, c=c)
        cx = (i + 0.5) * 10 / 3
        F.head(cx, 5.40, name, c)
        F.text(cx, 5.03, desc, FG)

    F.line((0.35, 4.78), (9.65, 4.78), GRID, lw=1.3)

    # Move the first two rows upward to leave more room below.
    from matplotlib.transforms import Affine2D
    shifted = Affine2D().translate(0, 0.8) + F.ax.transData
    for art in list(F.ax.lines) + list(F.ax.patches) + list(F.ax.texts):
        if art is not F.title_artist:
            art.set_transform(shifted)

    # Row 3: perpendicular and parallel
    F.head(2.5, 5.20, "Perpendicular (⊥)")
    F.head(7.5, 5.20, "Parallel (∥)")

    C = P(1.80, 4.24)
    F.arrow((0.35, C[1]), (3.45, C[1]), BLUE, lw=2.4)
    F.arrow((C[0], 3.36), (C[0], 4.96), ORANGE, lw=2.4)
    F.right(C, C + P(1, 0), C + P(0, 1), 0.26)
    F.text(C[0] + 0.65, C[1] + 0.38, "90°", FG, weight="bold")
    F.text(3.72, C[1], "m", BLUE, weight="bold")
    F.text(C[0] - 0.26, 4.83, "n", ORANGE, weight="bold")
    F.text(3.65, 3.70, "m ⊥ n", FG, weight="bold", ha="left")

    x1, x2 = 5.55, 9.15
    yt, yb = 4.77, 3.78
    F.arrow((x1, yt), (x2, yt), BLUE, lw=2.4)
    F.arrow((x1, yb), (x2, yb), ORANGE, lw=2.4)
    F.text(9.45, yt, "m", BLUE, weight="bold")
    F.text(9.45, yb, "n", ORANGE, weight="bold")
    for xx in (6.10, 7.35, 8.60):
        F.line((xx, yb), (xx, yt), GRID, lw=1.6, ls=":")
    for yy, cc in ((yt, BLUE), (yb, ORANGE)):
        F.parallel_mark((x1, yy), (x2, yy), cc, at=0.325, size=0.10)
    F.text(7.35, 3.39, "m ∥ n: they never cross", FG)

    F.line((0.35, 3.09), (9.65, 3.09), GRID, lw=1.3)

    # Row 4: transversal
    F.head(5.0, 2.79, "Transversal crossing two parallel lines")
    top, bot = 1.91, 0.61
    F.arrow((0.30, top), (5.40, top), BLUE, lw=2.4)
    F.arrow((0.30, bot), (5.40, bot), ORANGE, lw=2.4)
    F.text(5.65, top, "m", BLUE, weight="bold")
    F.text(5.65, bot, "n", ORANGE, weight="bold")
    deg = 65
    B = P(1.80, bot)
    T = B + P((top - bot) / math.tan(math.radians(deg)), top - bot)
    lo = pol(B, deg, (0.16 - bot) / math.sin(math.radians(deg)))
    hi = pol(B, deg, (2.53 - bot) / math.sin(math.radians(deg)))
    F.arrow(lo, hi, FG, lw=2.2)
    F.text(hi[0] - 0.30, hi[1] - 0.10, "t", FG, weight="bold")
    for V in (B, T):
        mark(F, V, 0, deg, None, r=0.43, c=GREEN, alpha=0.65)
        F.text(V[0] + 0.78, V[1] + 0.30, "65°", GREEN, weight="bold")
    F.parallel_mark((0.3, top), (5.40, top), BLUE, at=0.76, size=0.10)
    F.parallel_mark((0.3, bot), (5.40, bot), ORANGE, at=0.76, size=0.10)

    rows(F, 6.10, 1.98, [
        ("Corresponding angles", GREEN),
        "Both are above their",
        "parallel line and to",
        "the right of transversal t.",
        ("m ∥ n, so both are 65°", FG),
    ], dy=0.38)
    return F


# ---------------------------------------------------------------- angle facts
@figure("ge-angles-facts")
def f_angles_facts():
    F = Fig(8.4, "Three facts about angles")

    # Straight line
    F.head(2.5, 7.68, "On a straight line")
    O = P(2.5, 5.32)
    F.wedge_deg(O, 0, 40, 2.02, BLUE, alpha=0.30)
    F.wedge_deg(O, 40, 180, 2.02, ORANGE, alpha=0.28)
    F.arrow((0.30, O[1]), (4.70, O[1]), FG, lw=2.4)
    F.line(O, pol(O, 40, 2.13), FG, lw=2.4)
    F.dot(O, FG, ms=6)
    alabel(F, O, 0, 40, "40°", 1.40, FG)
    alabel(F, O, 40, 180, "140°", 1.05, FG)
    F.text(2.5, 4.87, "40° + 140° = 180°", FG)

    # Vertical angles
    F.head(7.5, 7.68, "Vertical angles")
    C = P(7.5, 6.13)
    for a1, a2, c in [(0, 70, BLUE), (70, 180, ORANGE), (180, 250, BLUE), (250, 360, ORANGE)]:
        mark(F, C, a1, a2, None, r=0.53, c=c, alpha=0.65)
    F.arrow((5.40, C[1]), (9.60, C[1]), FG, lw=2.4)
    F.arrow(pol(C, 250, 1.35), pol(C, 70, 1.35), FG, lw=2.4)
    F.dot(C, FG, ms=6)
    for a1, a2, c in [(0, 70, BLUE), (180, 250, BLUE)]:
        p = pol(C, (a1 + a2) / 2, 1.04)
        F.text(p[0], p[1], "70°", c, weight="bold")
    for a1, a2 in [(70, 180), (250, 360)]:
        p = pol(C, (a1 + a2) / 2, 0.96)
        F.text(p[0], p[1], "110°", ORANGE, weight="bold")
    F.text(7.5, 4.62, "Opposite angles are equal", FG)

    F.line((0.35, 4.13), (9.65, 4.13), GRID, lw=1.3)
    O = P(2.50, 2.03)
    angles = [(0, 45, BLUE), (45, 135, GREEN), (135, 270, ORANGE), (270, 360, PURPLE)]
    for a1, a2, c in angles:
        F.wedge_deg(O, a1, a2, 1.80, c, alpha=0.30)
        F.line(O, pol(O, a1, 1.80), FG, lw=2.2)
    F.circle(O, 1.80, FG, lw=2.0)
    F.dot(O, FG, ms=6)
    for a1, a2, c in angles:
        dist = 1.25 if a2 - a1 == 45 else 1.00
        alabel(F, O, a1, a2, f"{a2-a1}°", dist, FG)
    # right-angle marks for the two 90-degree angles
    for a1, a2, c in angles:
        if a2 - a1 == 90:
            F.right(O, pol(O, a1, 1), pol(O, a2, 1), 0.24)

    F.head(5.15, 3.30, "Around a point", ha="left")
    rows(F, 5.15, 2.65, [
        "45 + 90 + 135 + 90",
        "45 + 90 + 135 = 270",
        "270 + 90 = 360",
        ("One full turn: 360°", GREEN),
    ], dy=0.50)
    return F


# ---------------------------------------------------------------- area
@figure("ge-area-half")
def f_area_half():
    F = Fig(5.0, "A triangle is half of a rectangle")
    k = 0.52
    x, y = 1.25, 0.72
    w, h = 10 * k, 7 * k
    A, B, C, D = P(x, y), P(x + w, y), P(x + w, y + h), P(x, y + h)
    F.filled([A, B, D], BLUE, alpha=0.38)
    F.filled([B, C, D], ORANGE, alpha=0.25)
    outline(F, [A, B, C, D], FG, lw=2.5)
    F.line(A, B, BLUE, lw=3.5, z=3)
    F.line(A, D, GREEN, lw=3.5, z=3)
    F.line(D, B, FG, lw=2.8, z=3)
    F.right(A, B, D, 0.28)
    F.text(x + w / 2, y - 0.34, "base b = 10", BLUE, weight="bold")
    F.text(x - 0.23, y + h / 2 + 0.17, "height", GREEN, ha="right")
    F.text(x - 0.23, y + h / 2 - 0.17, "h = 7", GREEN, ha="right", weight="bold")
    F.text(x + w * 0.34, y + h * 0.29, "area 35", FG, weight="bold")
    F.text(x + w * 0.68, y + h * 0.70, "area 35", FG, weight="bold")

    rows(F, 6.80, 4.00, [
        ("Rectangle", FG),
        "10 × 7 = 70",
        None,
        ("Each triangle", FG),
        "½ × 10 × 7",
        "½ × 70 = 35",
        None,
        ("Any base and height:", FG),
        "A = ½ × b × h",
    ], dy=0.40)
    return F



# ---------------------------------------------------------------- circles
@figure("ge-circles")
def f_circles():
    F = Fig(5.5, "Parts of a circle")
    O = P(2.85, 2.53)
    R = 2.32
    F.circle(O, R, FG, lw=2.4)

    L, Rt = pol(O, 180, R), pol(O, 0, R)
    F.line(L, Rt, GREEN, lw=3.4, z=3)
    for v in (L, Rt):
        F.dot(v, GREEN, ms=6)
    F.text(O[0], O[1] - 0.32, "diameter d = 2r", GREEN, weight="bold")

    Q = pol(O, 125, R)
    F.line(O, Q, BLUE, lw=3.2, z=3)
    F.dot(Q, BLUE, ms=6)
    p = pol(O, 125, R * 0.60) + P(0.28, 0.13)
    F.text(p[0], p[1], "r", BLUE, weight="bold")

    C1, C2 = pol(O, 220, R), pol(O, 320, R)
    F.line(C1, C2, PURPLE, lw=3.2, z=3)
    F.dot(C1, PURPLE, ms=6)
    F.dot(C2, PURPLE, ms=6)
    F.text(O[0], C1[1] + 0.30, "chord", PURPLE, weight="bold")

    F.arc(O, R, 20, 90, c=ORANGE, lw=6.0, z=4)
    F.dot(pol(O, 20, R), ORANGE, ms=6)
    F.dot(pol(O, 90, R), ORANGE, ms=6)
    p = pol(O, 55, R + 0.15)
    F.text(p[0], p[1], "minor arc", ORANGE, ha="left", weight="bold")

    F.dot(O, FG, ms=8, z=5)
    F.text(O[0] + 0.14, O[1] + 0.28, "center O", FG, ha="left")

    rows(F, 6.75, 4.45, [
        ("Radius r", BLUE),
        "center to edge",
        None,
        ("Diameter d", GREEN),
        "edge to edge",
        "through the center",
        None,
        ("Chord", PURPLE),
        "joins two edge points",
        None,
        ("Minor arc", ORANGE),
        "a piece of the edge,",
        "less than half the circle",
    ], dy=0.33)
    return F


# ---------------------------------------------------------------- sector
@figure("ge-circle-sector")
def f_sector():
    F = Fig(5.4, "A 90° sector is one quarter of the circle")
    O = P(2.65, 2.50)
    R = 2.20
    F.wedge_deg(O, 0, 90, R, BLUE, alpha=0.32)
    F.circle(O, R, FG, lw=2.4)
    F.line(O, pol(O, 180, R), FG, lw=1.5, ls=dash())
    F.line(O, pol(O, 270, R), FG, lw=1.5, ls=dash())
    F.line(O, pol(O, 0, R), BLUE, lw=3.0, z=3)
    F.line(O, pol(O, 90, R), BLUE, lw=3.0, z=3)
    F.arc(O, R, 0, 90, c=ORANGE, lw=6, z=4)
    F.right(O, pol(O, 0, 1), pol(O, 90, 1), 0.28)
    F.text(O[0] + 0.67, O[1] + 0.46, "90°", FG, weight="bold")
    F.text(O[0] + 1.12, O[1] + 1.15, "sector", FG, weight="bold")
    F.dot(O, FG, ms=8, z=5)
    F.text(O[0] - 0.23, O[1] - 0.34, "center O", FG, ha="right")
    for a in (135, 225, 315):
        p = pol(O, a, 1.15)
        F.text(p[0], p[1], "¼", FG)

    p = pol(O, 15, R + 0.20)
    F.text(p[0], p[1], "arc", ORANGE, ha="left", weight="bold")

    rows(F, 6.05, 4.15, [
        ("Full turn: 360°", FG),
        "90 ÷ 360 = ¼",
        None,
        ("Orange arc", ORANGE),
        "arc length = ¼ × C",
        None,
        ("Blue sector (pizza slice)", BLUE),
        "sector area = ¼ × A",
        None,
        "C: circumference; A: area",
    ], dy=0.39)
    return F


# ---------------------------------------------------------------- chord 60
@figure("ge-circle-chord60")
def f_chord60():
    F = Fig(5.5, "Triangles inside a circle")
    F.head(2.12, 4.77, "Two radii and a chord")
    F.head(7.55, 4.77, "A triangle on a diameter")

    O = P(2.12, 2.65)
    R = 1.95
    A, B = pol(O, 30, R), pol(O, -30, R)
    F.circle(O, R, FG, lw=2.3)
    F.filled([O, A, B], BLUE, alpha=0.20)
    F.line(O, A, BLUE, lw=3)
    F.line(O, B, BLUE, lw=3)
    F.line(A, B, ORANGE, lw=3.5)
    for V, X, Y in [(O, A, B), (A, B, O), (B, O, A)]:
        F.wedge(V, X, Y, 0.28, GREEN, alpha=0.55)

    F.text(O[0] + 0.72, O[1], "60°", FG, weight="bold")
    F.text(A[0] - 0.43, A[1] - 0.52, "60°", FG, weight="bold")
    F.text(B[0] - 0.43, B[1] + 0.52, "60°", FG, weight="bold")

    p = (O + A) / 2 + pol((0, 0), 120, 0.30)
    F.text(p[0], p[1], "r", BLUE, weight="bold")
    p = (O + B) / 2 + pol((0, 0), -120, 0.30)
    F.text(p[0], p[1], "r", BLUE, weight="bold")

    F.dot(O, FG, ms=7, z=5)
    F.dot(A, FG, ms=6, z=5)
    F.dot(B, FG, ms=6, z=5)
    F.text(O[0] - 0.16, O[1], "center O", FG, ha="right")
    F.text(O[0] + R + 0.12, O[1], "chord = r", ORANGE, ha="left", weight="bold")
    F.text(2.12, 0.35, "All three sides equal r", ORANGE)

    C = P(7.55, 2.65)
    F.circle(C, R, FG, lw=2.3)
    X, Y = pol(C, 180, R), pol(C, 0, R)
    Z = pol(C, 65, R)
    F.filled([X, Y, Z], PURPLE, alpha=0.20)
    F.line(X, Y, GREEN, lw=3.2)
    F.line(X, Z, PURPLE, lw=2.8)
    F.line(Y, Z, PURPLE, lw=2.8)
    F.right(Z, X, Y, 0.25)
    for v in (X, Y, Z):
        F.dot(v, FG, ms=6, z=5)
    F.dot(C, FG, ms=7, z=5)
    F.text(C[0], C[1] + 0.27, "center O", FG)
    F.text(C[0], C[1] - 0.28, "diameter", GREEN, weight="bold")
    p = angle_label_pos(Z, X, Y, 0.76)
    F.text(p[0], p[1], "90°", FG, weight="bold")
    F.text(7.55, 0.35, "Right angle opposite the diameter", PURPLE)
    return F


# ---------------------------------------------------------------- polygons
@figure("ge-polygon-split")
def f_polygon_split():
    F = Fig(5.45, "Splitting a polygon into triangles")
    colors = [BLUE, ORANGE, GREEN, PURPLE]

    for j, n in enumerate((4, 5, 6)):
        cx = 1.67 + j * 3.33
        cy = 3.30
        R = {4: 1.48, 5: 1.50, 6: 1.57}[n]
        if n == 5:
            cy -= 0.10
        start = {4: 135, 5: 90, 6: 120}[n]
        pts = regular(cx, cy, R, n, start)
        for i in range(1, n - 1):
            tri = [pts[0], pts[i], pts[i + 1]]
            F.filled(tri, colors[i - 1], alpha=0.38)
            # Place a number at the incenter of each triangle.
            a = np.linalg.norm(tri[1] - tri[2])
            b = np.linalg.norm(tri[0] - tri[2])
            c = np.linalg.norm(tri[0] - tri[1])
            inc = (a * tri[0] + b * tri[1] + c * tri[2]) / (a + b + c)
            F.text(inc[0], inc[1], str(i), FG, weight="bold")
        outline(F, pts, FG, lw=2.5)
        for i in range(2, n - 1):
            F.line(pts[0], pts[i], FG, lw=1.8, ls=dash(), z=3)
        for v in pts[1:]:
            F.dot(v, FG, ms=5)
        F.dot(pts[0], RED, ms=9, z=5)

        name = {4: "Quadrilateral", 5: "Pentagon", 6: "Hexagon"}[n]
        F.head(cx, 1.48, f"{name} (n = {n})")
        t = n - 2
        F.text(cx, 1.09, f"{t} triangles ({n} − 2)", FG)
        F.text(cx, 0.70, f"{t} × 180° = {t*180}°", FG, weight="bold")
    F.text(5.0, 0.25, "Red dot: starting corner. Each numbered triangle has 180°.", FG)
    return F


@figure("ge-polygon-exterior")
def f_polygon_exterior():
    F = Fig(5.6, "Exterior angles of a regular pentagon")
    C = P(3.00, 2.60)
    pts = regular(C[0], C[1], 1.80, 5, start=90)
    F.filled(pts, BLUE, alpha=0.15)

    for i in range(5):
        prev, V, nxt = pts[i - 1], pts[i], pts[(i + 1) % 5]
        E = V + unit(V - prev) * 0.98
        F.line(V, E, ORANGE, lw=2.1, ls=dash())
        F.wedge(V, E, nxt, 0.43, ORANGE, alpha=0.65)
        p = angle_label_pos(V, E, nxt, 0.77)
        F.text(p[0], p[1], "72°", ORANGE, weight="bold")
        if i == 0:
            F.wedge(V, prev, nxt, 0.43, BLUE, alpha=0.65)
            q = angle_label_pos(V, prev, nxt, 0.77)
            F.text(q[0], q[1], "108°", FG, weight="bold")

    outline(F, pts, BLUE, lw=2.8, z=3)
    for v in pts:
        F.dot(v, FG, ms=5, z=4)

    rows(F, 6.15, 4.35, [
        ("Each exterior angle", ORANGE),
        "360° ÷ 5 = 72°",
        None,
        ("All five exterior angles", ORANGE),
        "5 × 72° = 360°",
        None,
        ("At the top corner", FG),
        "interior + exterior",
        "108° + 72° = 180°",
        None,
        "Dashed lines extend the sides.",
    ], dy=0.38)
    return F


@figure("ge-polygon-angles")
def f_polygon_angles():
    F = Fig(5.4, "Interior angles of a regular pentagon")
    C = P(2.75, 2.60)
    pts = regular(C[0], C[1], 2.20, 5, start=90)
    F.filled(pts, BLUE, alpha=0.15)
    outline(F, pts, BLUE, lw=2.8)
    for i in range(5):
        V = pts[i]
        prev, nxt = pts[i - 1], pts[(i + 1) % 5]
        F.wedge(V, prev, nxt, 0.43, GREEN, alpha=0.60)
        p = angle_label_pos(V, prev, nxt, 0.75)
        F.text(p[0], p[1], "108°", FG, weight="bold")
        F.ticks(V, nxt, 1, BLUE)
        F.dot(V, FG, ms=5, z=4)

    rows(F, 5.65, 4.25, [
        ("Number of sides", FG),
        "n = 5",
        None,
        ("Sum of interior angles", FG),
        "5 − 2 = 3 triangles",
        "3 × 180° = 540°",
        None,
        ("Each angle in a regular pentagon", GREEN),
        "540° ÷ 5 = 108°",
    ], dy=0.43)
    return F


if __name__ == "__main__":
    os.makedirs(f"{HERE}/svg", exist_ok=True)
    os.makedirs(f"{HERE}/png", exist_ok=True)
    ids = sys.argv[1:] or list(FIGS)
    bad = 0
    for fid in ids:
        fig = FIGS[fid]()
        issues = export(fig, fid, f"{HERE}/svg/{fid}.svg", f"{HERE}/png/{fid}.png")
        print(("FAIL " if issues else "ok   ") + fid + ("  " + " | ".join(issues) if issues else ""))
        bad += bool(issues)
    print(f"{len(ids)} figures, {bad} with issues")
    sys.exit(1 if bad else 0)
