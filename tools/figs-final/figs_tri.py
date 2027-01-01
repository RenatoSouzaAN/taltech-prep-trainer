"""Triangle figures."""
import math
import numpy as np
from figlib import *  # noqa
from figlib import Fig, ang, unit, pol, angle_label_pos, tri_from_angles, tri_from_sides, interior_angle
from make_figs import figure, shift, outline, vlabel, side_label, centroid


def alabel(F, V, P, Q, s, dist, c=FG, weight="bold", size=LABEL):
    p = angle_label_pos(V, P, Q, dist)
    return F.text(p[0], p[1], s, c, size=size, weight=weight)


def fmt_len(x):
    return f"{x:.1f}"


# ---------------------------------------------------------------- types
@figure("ge-triangle-types")
def f_types():
    F = Fig(7.0, "Types of triangles")
    cols = [1.35, 3.8, 6.25, 8.7]
    base_y = 4.45

    def draw(pts, col):
        outline(F, pts, col, lw=2.6)

    # equilateral
    s = 1.9
    cx = cols[0]
    A = np.array([cx - s / 2, base_y]); B = np.array([cx + s / 2, base_y])
    C = np.array([cx, base_y + s * math.sqrt(3) / 2])
    draw([A, B, C], GREEN)
    for P, Q in [(A, B), (B, C), (C, A)]:
        F.ticks(P, Q, 1, GREEN)
    for V, P, Q in [(A, B, C), (B, C, A), (C, A, B)]:
        F.wedge(V, P, Q, 0.36, GREEN, 0.45)
        alabel(F, V, P, Q, "60°", 0.62, FG, size=12)
    F.head(cx, 3.9, "Equilateral", GREEN)
    F.text(cx, 3.48, "3 equal sides", FG)
    F.text(cx, 3.1, "3 angles of 60°", FG)

    # isosceles: AB = AC = 5, apex 40
    cx = cols[1]
    h = 5 * math.cos(math.radians(20))
    half = 5 * math.sin(math.radians(20))
    sc = 2.05 / h
    A = np.array([cx, base_y + h * sc]); B = np.array([cx - half * sc, base_y]); C = np.array([cx + half * sc, base_y])
    draw([A, B, C], BLUE)
    F.ticks(A, B, 2, BLUE)
    F.ticks(A, C, 2, BLUE)
    F.wedge(A, B, C, 0.42, GREEN, 0.5)
    F.wedge(B, C, A, 0.36, ORANGE, 0.55)
    F.wedge(C, A, B, 0.36, ORANGE, 0.55)
    F.text(A[0], A[1] - 1.02, "40°", FG, size=12, weight="bold")
    alabel(F, B, C, A, "70°", 0.62, FG, size=12)
    alabel(F, C, A, B, "70°", 0.62, FG, size=12)
    F.head(cx, 3.9, "Isosceles", BLUE)
    F.text(cx, 3.48, "2 equal sides", FG)
    F.text(cx, 3.1, "2 equal angles", FG)

    # scalene 40-60-80
    cx = cols[2]
    A0, B0, C0 = tri_from_angles(40, 60, 2.25)
    A, B, C = shift([A0, B0, C0], cx - 1.125, base_y)
    draw([A, B, C], ORANGE)
    for V, P, Q, t in [(A, B, C, "40°"), (B, C, A, "60°"), (C, A, B, "80°")]:
        F.wedge(V, P, Q, 0.34, ORANGE, 0.45)
        if t == "40°":
            F.text(V[0] + 0.66, V[1] + 0.27, t, FG, size=12, weight="bold")
        else:
            alabel(F, V, P, Q, t, 0.6, FG, size=12)
    F.head(cx, 3.9, "Scalene", ORANGE)
    F.text(cx, 3.48, "all sides different", FG)
    F.text(cx, 3.1, "all angles different", FG)

    # right 90-35-55
    cx = cols[3]
    w = 2.1
    hh = w * math.tan(math.radians(35))
    B = np.array([cx - w / 2, base_y]); C = np.array([cx + w / 2, base_y]); A = np.array([cx - w / 2, base_y + hh])
    draw([A, B, C], PURPLE)
    F.right(B, A, C, 0.24, FG)
    F.wedge(A, B, C, 0.42, PURPLE, 0.5)
    F.wedge(C, A, B, 0.36, PURPLE, 0.5)
    alabel(F, A, B, C, "55°", 0.7, FG, size=12)
    F.text(C[0] - 0.80, C[1] + 0.24, "35°", FG, size=12, weight="bold")
    F.text(B[0] + 0.42, B[1] + 0.42, "90°", FG, size=12, weight="bold")
    F.head(cx, 3.9, "Right", PURPLE)
    F.text(cx, 3.48, "one angle of 90°", FG)
    F.text(cx, 3.1, "marked with a square", FG)

    # isosceles rule
    F.line((0.5, 2.7), (9.5, 2.7), GRID, lw=1.4)
    F.head(5.0, 2.42, "In an isosceles triangle, the equal angles are opposite the equal sides")
    # small copy
    sc2 = 0.62
    ox = 1.3
    oy = 0.4
    A = np.array([ox + half * sc, oy + h * sc * sc2 / 1]); 
    # simpler: rebuild with scale
    k = 1.3 / h
    A = np.array([2.0, oy + h * k]); B = np.array([2.0 - half * k, oy]); C = np.array([2.0 + half * k, oy])
    F.line(A, B, BLUE, lw=3.2)
    F.line(A, C, ORANGE, lw=3.2)
    F.line(B, C, FG, lw=2.2)
    F.ticks(A, B, 2, BLUE)
    F.ticks(A, C, 2, ORANGE)
    F.wedge(B, C, A, 0.26, ORANGE, 0.6)
    F.wedge(C, A, B, 0.26, BLUE, 0.6)
    vlabel(F, A, [B, C], "A", 0.26)
    vlabel(F, B, [A, C], "B", 0.26)
    vlabel(F, C, [A, B], "C", 0.26)
    side_label(F, A, B, "5", 0.26, away_from=C, c=BLUE, weight="bold")
    side_label(F, A, C, "5", 0.26, away_from=B, c=ORANGE, weight="bold")
    tx = 3.6
    F.text(tx, 1.55, "Blue side AB (5) faces angle C, across the triangle.", BLUE, ha="left")
    F.text(tx, 1.05, "Orange side AC (5) faces angle B.", ORANGE, ha="left")
    F.text(tx, 0.55, "Equal sides, so angles B and C are both 70°.", GREEN, ha="left", weight="bold")
    return F


# ---------------------------------------------------------------- side-angle
@figure("ge-triangle-side-angle")
def f_side_angle():
    F = Fig(5.8, "Longest side faces the largest angle")
    A0, B0, C0 = tri_from_angles(40, 60, 6.2)
    A, B, C = shift([A0, B0, C0], 0.9, 1.35)
    # sides colored like the opposite angle
    F.line(B, C, BLUE, lw=4.2)     # opposite A (40) shortest
    F.line(C, A, ORANGE, lw=4.2)   # opposite B (60) middle
    F.line(A, B, RED, lw=4.2)      # opposite C (80) longest
    F.wedge(A, B, C, 0.8, BLUE, 0.55)
    F.wedge(B, C, A, 0.75, ORANGE, 0.55)
    F.wedge(C, A, B, 0.7, RED, 0.55)
    alabel(F, A, B, C, "40°", 1.2, BLUE)
    alabel(F, B, C, A, "60°", 1.15, ORANGE)
    alabel(F, C, A, B, "80°", 1.1, RED)
    vlabel(F, A, [B, C], "A", 0.36)
    vlabel(F, B, [A, C], "B", 0.36)
    F.text(C[0] + 0.32, C[1] + 0.12, "C")
    # side lengths (law of sines), scaled so the drawing is proportional
    ab = np.linalg.norm(B - A); bc = np.linalg.norm(C - B); ca = np.linalg.norm(A - C)
    unit_len = ab / 7.0 * (7.0 / 7.0)
    # choose scale so AB shows 7.0: AB opposite 80, BC opposite 40, CA opposite 60
    k = 7.0 / ab
    side_label(F, A, B, f"AB ≈ {ab * k:.1f}", 0.38, away_from=C, c=RED, weight="bold")
    side_label(F, B, C, f"BC ≈ {bc * k:.1f}", 0.55, away_from=A, c=BLUE, weight="bold")
    side_label(F, C, A, f"CA ≈ {ca * k:.1f}", 0.55, away_from=B, c=ORANGE, weight="bold")
    F.text(5.0, 0.62, "Same color = an angle and the side across from it.", FG)
    F.text(5.0, 0.22, "80° is largest, so AB is longest.  40° is smallest, so BC is shortest.", FG)
    return F


# ---------------------------------------------------------------- inequality
@figure("ge-triangle-inequality")
def f_inequality():
    F = Fig(6.9, "Two sides 5 and 9: the third side t must satisfy 4 < t < 14")
    k = 0.21  # inches per unit length

    def flat_panel(x0, y, t, title, col, captions, gap=False):
        F.head(x0 + 2.25, y + 2.05, title, col)
        yb = y + 0.95
        F.line((x0, yb), (x0 + 9 * k, yb), FG, lw=3.0)
        F.text(x0 + 4.5 * k, yb - 0.3, "9", FG, weight="bold")
        yt = yb + 0.46
        F.line((x0, yt), (x0 + 5 * k, yt), BLUE, lw=4.0)
        F.text(x0 + 2.5 * k, yt + 0.28, "5", BLUE, weight="bold")
        xs = x0 + 5 * k + (0.55 if gap else 0.0)
        F.line((xs, yt), (xs + t * k, yt), ORANGE, lw=4.0)
        F.text(xs + t * k / 2, yt + 0.28, f"t = {t}", ORANGE, weight="bold")
        if gap:
            F.arrow((x0 + 5 * k + 0.05, yt), (xs - 0.05, yt), RED, lw=1.8, style="<->")
            F.text(x0 + 5 * k + 0.27, yt + 0.3, "gap", RED, size=12)
        else:
            F.dot((x0 + 5 * k, yt), RED, ms=7)
        for j, cap in enumerate(captions):
            F.text(x0 + 2.25, y + 0.32 - j * 0.36, cap, FG, size=12)

    flat_panel(0.3, 3.75, 3, "t = 3: too short, can't close", RED,
               ["5 + 3 = 8, less than 9:", "the sides can't meet."], gap=True)
    flat_panel(5.2, 3.75, 4, "t = 4: the ends just touch, flat", RED,
               ["5 + 4 = 9: flat, height 0.", "Not a triangle."])

    # t = 10 triangle
    x0, y = 0.3, 0.45
    F.head(x0 + 2.25, y + 2.35, "t = 10: a real triangle", GREEN)
    P, Q, R = tri_from_sides(10, 5, 9)
    P, Q, R = shift([P, Q, R], x0 + 1.2, y + 0.95)
    base = P.copy()
    P, Q, R = [base + (p - base) * k for p in (P, Q, R)]
    F.line(P, Q, ORANGE, lw=4.0)
    F.line(P, R, BLUE, lw=4.0)
    F.line(Q, R, FG, lw=3.0)
    F.text((P[0] + Q[0]) / 2, P[1] - 0.3, "t = 10", ORANGE, weight="bold")
    side_label(F, P, R, "5", 0.28, away_from=Q, c=BLUE, weight="bold")
    side_label(F, Q, R, "9", 0.28, away_from=P, c=FG, weight="bold")
    F.text(x0 + 2.25, y + 0.32, "Between the ends: more than 4, less than 14,", FG, size=12)
    F.text(x0 + 2.25, y - 0.04, "so it closes with real height.", FG, size=12)

    flat_panel(5.2, 0.45, 14, "t = 14: too long, flat again", RED,
               ["5 + 9 = 14: sides 5 and 9", "lie flat on t."])
    return F
