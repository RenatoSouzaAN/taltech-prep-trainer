"""Geometry lesson figures, set 2 (11 figures).  Usage: python figs_geo2.py [id ...]"""
from __future__ import annotations

import math
import os
import sys

import numpy as np
from matplotlib.patches import Ellipse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from figlib import *  # noqa: E402,F401,F403
from figlib import Fig, ang, unit, pol, angle_label_pos, tri_from_angles, tri_from_sides, export  # noqa: E402

FIGS = {}
DASH = (0, (5, 3))


def figure(fid):
    def deco(fn):
        FIGS[fid] = fn
        return fn
    return deco


def shift(pts, dx, dy):
    return [np.asarray(p, float) + np.array([dx, dy]) for p in pts]


def outline(F, pts, c=FG, lw=2.4, ls="-"):
    pts = [np.asarray(p, float) for p in pts]
    n = len(pts)
    for i in range(n):
        F.line(pts[i], pts[(i + 1) % n], c, lw, ls)


def vlabel(F, V, others, s, dist=0.32, c=FG, size=LABEL, weight="normal"):
    V = np.asarray(V, float)
    d = np.zeros(2)
    for o in others:
        d += unit(V - np.asarray(o, float))
    if np.linalg.norm(d) < 1e-6:
        d = np.array([0, -1.0])
    p = V + unit(d) * dist
    return F.text(p[0], p[1], s, c, size=size, weight=weight)


def side_label(F, P, Q, s, off=0.28, away_from=None, c=FG, size=LABEL, weight="normal", at=0.5):
    P, Q = np.asarray(P, float), np.asarray(Q, float)
    M = P + (Q - P) * at
    d = unit(Q - P)
    n = np.array([-d[1], d[0]])
    if away_from is not None and np.dot(n, M - np.asarray(away_from, float)) < 0:
        n = -n
    p = M + n * off
    return F.text(p[0], p[1], s, c, size=size, weight=weight)


def centroid(pts):
    return np.mean([np.asarray(p, float) for p in pts], axis=0)


def alabel(F, V, P, Q, s, dist, c=FG, weight="bold", size=LABEL):
    p = angle_label_pos(V, P, Q, dist)
    return F.text(p[0], p[1], s, c, size=size, weight=weight)


def chevrons(F, P, Q, n=1, c=FG, at=0.5, size=0.11, gap=0.24):
    P, Q = np.asarray(P, float), np.asarray(Q, float)
    L = np.linalg.norm(Q - P)
    for i in range(n):
        s = (i - (n - 1) / 2) * gap
        F.parallel_mark(P, Q, c=c, at=at + s / L, size=size)


def pieces(F, x, y, parts, size=LABEL, center=False):
    """Place text pieces side by side starting at x (or centred on x)."""
    F.fig.canvas.draw()
    r = F.fig.canvas.get_renderer()
    arts, widths = [], []
    for pc in parts:
        t = F.text(0, y, pc[0], pc[1], ha="left", size=size, weight=pc[2] if len(pc) > 2 else "normal")
        arts.append(t)
    F.fig.canvas.draw()
    for t in arts:
        widths.append(t.get_window_extent(r).width / F.fig.dpi)
    total = sum(widths) + 0.08 * (len(parts) - 1)
    xx = x - total / 2 if center else x
    for t, w in zip(arts, widths):
        t.set_x(xx)
        xx += w + 0.08
    return arts


def steps(F, x, y, lines, dy=0.44, ha="left", size=LABEL):
    """Write caption lines; an item may be a list of (text, color, weight) pieces put side by side
    (used to keep two '=' signs in separate text objects)."""
    for i, item in enumerate(lines):
        yy = y - i * dy
        if isinstance(item, str):
            F.text(x, yy, item, FG, ha=ha, size=size)
        elif isinstance(item, tuple):
            F.text(x, yy, item[0], item[1], ha=ha, size=size, weight=item[2] if len(item) > 2 else "normal")
        else:
            pieces(F, x, yy, item, size=size, center=(ha == "center"))
    return y - len(lines) * dy



def label_side(F, P, Q, s, away_from, c=FG, gap=0.13, at=0.5, weight="bold", size=LABEL, inside=False):
    """Place a horizontal text beside PQ with a clear gap between the line and the text box."""
    P, Q = np.asarray(P, float), np.asarray(Q, float)
    d = unit(Q - P)
    n = np.array([-d[1], d[0]])
    M = P + (Q - P) * at
    if np.dot(n, np.asarray(away_from, float) - M) > 0:
        n = -n
    if inside:
        n = -n
    t = F.text(M[0], M[1], s, c, size=size, weight=weight)
    F.fig.canvas.draw()
    bb = t.get_window_extent(F.fig.canvas.get_renderer())
    w, h = bb.width / F.fig.dpi, bb.height / F.fig.dpi
    off = gap + abs(n[0]) * w / 2 + abs(n[1]) * h / 2
    p = M + n * off
    t.set_position((p[0], p[1]))
    return t


# =====================================================================
# Pythagorean theorem and special triangles
# =====================================================================
@figure("ge-pythag-legs")
def f_pythag_legs():
    F = Fig(4.6, "Legs and hypotenuse")
    k = 1.0
    C = np.array([1.1, 0.8])
    A = C + np.array([0, 3 * k])
    B = C + np.array([4 * k, 0])
    F.line(C, A, BLUE, lw=3.4)
    F.line(C, B, BLUE, lw=3.4)
    F.line(A, B, GREEN, lw=3.4)
    F.right(C, A, B, 0.28, FG)
    F.text(C[0] + 0.5, C[1] + 0.46, "90°", FG, weight="bold")
    F.text(C[0] - 0.28, (A[1] + C[1]) / 2, "leg", BLUE, ha="right", weight="bold")
    F.text((C[0] + B[0]) / 2, C[1] - 0.32, "leg", BLUE, weight="bold")
    side_label(F, A, B, "hypotenuse", 0.62, away_from=C, c=GREEN, weight="bold")
    tx = 6.2
    F.text(tx, 3.75, "Legs", BLUE, ha="left", weight="bold", size=HEAD)
    F.text(tx, 3.32, "the two sides that form", FG, ha="left")
    F.text(tx, 2.94, "the right angle", FG, ha="left")
    F.text(tx, 2.25, "Hypotenuse", GREEN, ha="left", weight="bold", size=HEAD)
    F.text(tx, 1.82, "the side opposite the right", FG, ha="left")
    F.text(tx, 1.44, "angle; always the longest side", FG, ha="left")
    return F


def outward_square(F, P, Q, inside, c, alpha=0.18):
    P, Q = np.asarray(P, float), np.asarray(Q, float)
    d = Q - P
    n = np.array([-d[1], d[0]])
    if np.dot(n, (P + Q) / 2 - np.asarray(inside, float)) < 0:
        n = -n
    pts = [P, Q, Q + n, P + n]
    F.poly(pts, c, lw=2.0, fill=c, alpha=alpha, z=1)
    return pts


@figure("ge-pythagorean")
def f_pythagorean():
    F = Fig(6.9, "Pythagorean theorem: a square on each side")
    k = 0.52
    C = np.array([2.05, 2.43])
    A = C + np.array([0, 3 * k])          # leg a = 3 (vertical)
    B = C + np.array([4 * k, 0])          # leg b = 4 (horizontal)
    G = centroid([A, B, C])
    sq_a = outward_square(F, C, A, G, BLUE)
    sq_b = outward_square(F, C, B, G, ORANGE)
    sq_c = outward_square(F, A, B, G, GREEN)
    F.filled([A, B, C], FG, 0.08)
    F.line(C, A, BLUE, lw=3.2)
    F.line(C, B, ORANGE, lw=3.2)
    F.line(A, B, GREEN, lw=3.2)
    F.right(C, A, B, 0.22, FG)
    for sq, side, area, col in [(sq_a, "a = 3", "area 9", BLUE), (sq_b, "b = 4", "area 16", ORANGE), (sq_c, "c = 5", "area 25", GREEN)]:
        m = centroid(sq)
        F.text(m[0], m[1] + 0.2, side, col, weight="bold")
        F.text(m[0], m[1] - 0.2, area, col)
    tx = 6.55
    F.text(tx, 4.95, "a² + b² = c²", FG, ha="left", weight="bold", size=HEAD)
    F.text(tx, 4.35, "3² + 4² = 9 + 16", FG, ha="left")
    F.text(tx, 3.85, "9 + 16 = 25", FG, ha="left")
    F.text(tx, 3.35, "25 = 5²", GREEN, ha="left", weight="bold")
    F.text(tx, 2.95, "So c = 5", GREEN, ha="left", weight="bold")
    F.text(tx, 2.3, "The big square's area equals", FG, ha="left")
    F.text(tx, 1.92, "the two small areas together.", FG, ha="left")
    F.text(tx, 1.32, "c is the hypotenuse,", FG, ha="left")
    F.text(tx, 0.94, "opposite the 90° angle.", FG, ha="left")
    return F


@figure("ge-special-triangles")
def f_special():
    F = Fig(5.9, "Special right triangles")
    # ---------------- 45-45-90: half a square
    F.head(2.5, 5.22, "45°-45°-90°: half a square", BLUE)
    s = 2.85
    x0, y0 = 1.15, 1.95
    P = np.array([x0, y0]); Q = np.array([x0 + s, y0]); R = np.array([x0 + s, y0 + s]); S = np.array([x0, y0 + s])
    F.filled([P, Q, S], BLUE, 0.16)
    outline(F, [P, Q, R, S], "#73809e", lw=1.8, ls=DASH)
    F.line(P, Q, BLUE, lw=3.0)
    F.line(P, S, BLUE, lw=3.0)
    F.line(Q, S, GREEN, lw=3.0)
    F.right(P, Q, S, 0.24, FG)
    F.ticks(P, Q, 1, BLUE, at=0.3)
    F.ticks(P, S, 1, BLUE, at=0.3)
    F.wedge(S, P, Q, 0.42, ORANGE, 0.55)
    F.wedge(Q, P, S, 0.42, ORANGE, 0.55)
    alabel(F, S, P, Q, "45°", 0.74, FG, size=12)
    alabel(F, Q, P, S, "45°", 0.74, FG, size=12)
    F.text(P[0] - 0.25, (P[1] + S[1]) / 2, "x", BLUE, ha="right", weight="bold")
    F.text((P[0] + Q[0]) / 2, P[1] - 0.3, "x", BLUE, weight="bold")
    side_label(F, Q, S, "x√2", 0.32, away_from=P, c=GREEN, weight="bold")
    F.text(2.5, 0.98, "legs equal: x and x", FG)
    F.text(2.5, 0.58, "hypotenuse x√2", GREEN, weight="bold")
    F.text(2.5, 0.2, "(the square's diagonal)", FG)

    # ---------------- 30-60-90: half an equilateral triangle
    F.head(7.45, 5.22, "30°-60°-90°: half an equilateral", ORANGE)
    e = 3.4
    ex, ey = 5.75, 1.95
    L = np.array([ex, ey]); Rr = np.array([ex + e, ey]); T = np.array([ex + e / 2, ey + e * math.sqrt(3) / 2])
    M = np.array([ex + e / 2, ey])
    F.filled([L, M, T], ORANGE, 0.16)
    F.line(L, Rr, "#73809e", lw=1.8, ls=DASH)
    F.line(Rr, T, "#73809e", lw=1.8, ls=DASH)
    F.line(L, M, BLUE, lw=3.0)
    F.line(M, T, ORANGE, lw=3.0)
    F.line(L, T, GREEN, lw=3.0)
    F.right(M, L, T, 0.22, FG)
    F.ticks(L, T, 2, GREEN, at=0.32)
    F.ticks(T, Rr, 2, "#73809e")
    F.ticks(L, M, 1, BLUE, at=0.75)
    F.ticks(M, Rr, 1, "#73809e")
    F.wedge(L, M, T, 0.45, GREEN, 0.5)
    F.wedge(T, L, M, 0.5, ORANGE, 0.55)
    alabel(F, L, M, T, "60°", 0.8, FG, size=12)
    alabel(F, T, L, M, "30°", 1.02, FG, size=12)
    F.text((L[0] + M[0]) / 2, ey - 0.3, "x", BLUE, weight="bold")
    F.text(M[0] - 0.16, (M[1] + T[1]) / 2 - 0.35, "x√3", ORANGE, ha="right", weight="bold")
    label_side(F, L, T, "2x", M, GREEN, at=0.65)
    F.text((M[0] + Rr[0]) / 2, ey - 0.3, "x", FG)
    F.text(7.45, 0.98, "short leg x, opposite 30°", BLUE)
    F.text(7.45, 0.58, "long leg x√3, opposite 60°", ORANGE)
    F.text(7.45, 0.2, "hypotenuse 2x, opposite 90°", GREEN, weight="bold")
    return F


# =====================================================================
# Quadrilaterals
# =====================================================================
@figure("ge-quadrilaterals")
def f_quads():
    F = Fig(9.5, "Quadrilaterals")
    F.text(5.0, 8.82, "Any quadrilateral: 4 sides, and its angles add to 360°", FG)

    def caption(cx, y, name, col, lines):
        F.head(cx, y, name, col)
        for i, s in enumerate(lines):
            F.text(cx, y - 0.4 - i * 0.36, s, FG)

    def right_corners(P):
        for i in range(4):
            F.right(P[i], P[(i - 1) % 4], P[(i + 1) % 4], 0.22, FG)

    def marked(P, col, horizontal_arrows=True, vertical_arrows=True, tick2=2):
        outline(F, P, col, lw=2.8)
        # P: bottom-left, bottom-right, top-right, top-left
        for p, q in [(P[0], P[1]), (P[3], P[2])]:
            if tick2:
                F.ticks(p, q, 1, col, at=0.3)
            if horizontal_arrows:
                chevrons(F, p, q, 1, col, at=0.7)
        for p, q in [(P[1], P[2]), (P[0], P[3])]:
            if tick2:
                F.ticks(p, q, tick2, col, at=0.3)
            if vertical_arrows:
                chevrons(F, p, q, 2, col, at=0.7)

    def rect(cx, y, w, h, sk=0.0):
        x = cx - (w + sk) / 2
        return [np.array([x, y]), np.array([x + w, y]), np.array([x + w + sk, y + h]), np.array([x + sk, y + h])]

    top, bot = 6.1, 2.3

    P = rect(2.5, top, 2.15, 2.15)
    marked(P, BLUE, tick2=1)
    right_corners(P)
    caption(2.5, top - 0.45, "Square", BLUE, ["4 equal sides", "4 angles of 90°"])

    P = rect(7.5, top, 3.4, 2.15)
    marked(P, GREEN, tick2=2)
    right_corners(P)
    caption(7.5, top - 0.45, "Rectangle", GREEN, ["4 angles of 90°", "opposite sides equal"])

    P = rect(2.5, bot, 2.9, 1.9, sk=0.9)
    marked(P, ORANGE, tick2=2)
    caption(2.5, bot - 0.43, "Parallelogram", ORANGE, ["opposite sides parallel and equal"])

    cx = 7.5
    P = [np.array([cx - 1.8, bot]), np.array([cx + 1.8, bot]),
         np.array([cx + 0.9, bot + 1.9]), np.array([cx - 1.1, bot + 1.9])]
    outline(F, P, PURPLE, lw=2.8)
    chevrons(F, P[0], P[1], 1, PURPLE)
    chevrons(F, P[3], P[2], 1, PURPLE)
    caption(cx, bot - 0.43, "Trapezoid", PURPLE, ["one pair of parallel sides (the bases)"])

    # key
    F.line((0.4, 0.78), (9.6, 0.78), GRID, lw=1.4)
    y = 0.38
    F.line((0.45, y), (1.05, y), FG, lw=2.2)
    F.ticks((0.45, y), (1.05, y), 1, FG)
    F.text(1.2, y, "ticks: equal sides", FG, ha="left", size=12)
    F.line((3.45, y), (4.05, y), FG, lw=2.2)
    chevrons(F, (3.45, y), (4.05, y), 1, FG)
    F.text(4.2, y, "arrows: parallel sides", FG, ha="left", size=12)
    F.line((7.2, y - 0.16), (7.55, y - 0.16), FG, lw=2.2)
    F.line((7.2, y - 0.16), (7.2, y + 0.19), FG, lw=2.2)
    F.right((7.2, y - 0.16), (7.55, y - 0.16), (7.2, y + 0.19), 0.15, FG)
    F.text(7.75, y, "corner mark: right angle", FG, ha="left", size=12)
    return F


# =====================================================================
# Reading the figure
# =====================================================================
@figure("ge-reading-figure")
def f_reading():
    F = Fig(5.3, "Reading the figure: not to scale unless stated")
    for x in (3.35, 6.65):
        F.line((x, 0.3), (x, 4.25), GRID, lw=1.2)

    # ---- 1. angle that looks like 90
    F.head(1.65, 4.6, "1. Is the angle at B 90°?")
    A = np.array([0.45, 1.8]); B = np.array([2.3, 1.8]); C = np.array([2.3, 1.8 + 1.85 * math.tan(math.radians(50))])
    outline(F, [A, B, C], BLUE, lw=2.6)
    F.wedge(A, B, C, 0.5, GREEN, 0.5)
    alabel(F, A, B, C, "50°", 0.82, GREEN, size=12)
    F.text(B[0] - 0.42, B[1] + 0.42, "?", RED, weight="bold", size=HEAD)
    F.text(A[0] - 0.05, A[1] - 0.3, "A")
    F.text(B[0] + 0.22, B[1] - 0.3, "B")
    F.text(C[0] + 0.05, C[1] + 0.28, "C")
    F.text(1.65, 1.08, "No square mark at B and no", FG, size=12)
    F.text(1.65, 0.75, "text saying 90°, so angle B", FG, size=12)
    F.text(1.65, 0.42, "is not known.", RED, size=12, weight="bold")

    # ---- 2. lengths
    F.head(5.0, 4.6, "2. Lengths: trust the numbers")
    y = 2.75
    P = np.array([3.75, y]); Q = np.array([5.75, y]); R = np.array([6.25, y])
    F.line(P, R, BLUE, lw=2.8)
    for p in (P, Q, R):
        F.dot(p, ORANGE, ms=8)
    F.text(P[0], y - 0.34, "P")
    F.text(Q[0], y - 0.34, "Q")
    F.text(R[0], y - 0.34, "R")
    F.text((P[0] + Q[0]) / 2, y + 0.32, "PQ = 2", GREEN, weight="bold")
    F.text((Q[0] + R[0]) / 2 + 0.02, y + 0.66, "QR = 6", GREEN, weight="bold")
    F.line(((Q[0] + R[0]) / 2 + 0.02, y + 0.48), ((Q[0] + R[0]) / 2, y + 0.1), GREEN, lw=1.2)
    F.text(5.0, 3.75, "PQ is drawn longer than QR...", RED, size=12)
    F.text(5.0, 1.75, "...but the numbers say QR (6)", FG, size=12)
    F.text(5.0, 1.42, "is longer. The numbers win.", FG, size=12)
    F.text(5.0, 0.92, "PR = 8   (2 + 6)", GREEN, weight="bold")

    # ---- 3. what you can trust
    F.head(8.2, 4.6, "3. What you CAN trust")
    y = 2.6
    A = np.array([6.9, y]); B = np.array([8.2, y]); C = np.array([9.5, y])
    D = B + np.array([1.9 * math.cos(math.radians(50)), 1.9 * math.sin(math.radians(50))])
    F.line(A, C, BLUE, lw=2.8)
    F.line(B, D, ORANGE, lw=2.8)
    for p in (A, B, C):
        F.dot(p, FG, ms=6)
    F.text(A[0], y - 0.32, "A")
    F.text(B[0], y - 0.32, "B")
    F.text(C[0], y - 0.32, "C")
    F.wedge_deg(B, 0, 50, 0.55, GREEN, 0.5)
    F.wedge_deg(B, 50, 180, 0.5, ORANGE, 0.45)
    F.arc(B, 0.55, 0, 50, GREEN, lw=1.8)
    F.arc(B, 0.5, 50, 180, ORANGE, lw=1.8)
    q = pol(B, 25, 0.95); F.text(q[0] + 0.05, q[1] - 0.02, "x°", GREEN, weight="bold")
    q = pol(B, 115, 0.85); F.text(q[0], q[1], "130°", ORANGE, weight="bold")
    F.text(8.2, 1.5, "A–B–C looks straight, so it is", FG, size=12)
    F.text(8.2, 1.17, "straight (180°).", FG, size=12)
    F.text(8.2, 0.77, "x = 50   (180 − 130)", GREEN, size=12, weight="bold")
    F.text(8.2, 0.4, "B is between A and C.", FG, size=12)
    return F


# =====================================================================
# Similar triangles
# =====================================================================
@figure("ge-similar-scale")
def f_similar_scale():
    """ABC ~ DEF, AB = 8, AC = 10, DE = 12  ->  DF = 15, scale factor 3/2."""
    F = Fig(8.1, "Similar triangles ABC ~ DEF: scale factor 3/2")
    k = 0.37
    base = [np.array([0.0, 0.0]), np.array([8.0, 0.0]), pol((0, 0), 60, 10)]

    def place(scale, ox, oy):
        return [np.array([ox, oy]) + p * k * scale for p in base]

    A, B, C = place(1.0, 0.85, 2.0)
    D, E, Ff = place(1.5, 4.9, 2.0)

    for (P, Q, R) in [(A, B, C), (D, E, Ff)]:
        outline(F, [P, Q, R], FG, lw=1.5)
        F.line(P, Q, BLUE, lw=3.2)       # AB corresponds to DE
        F.line(P, R, ORANGE, lw=3.2)     # AC corresponds to DF
    for (P, Q, R), rr in [((A, B, C), 0.36), ((D, E, Ff), 0.5)]:
        F.wedge(P, Q, R, rr, GREEN, 0.55)
        F.wedge(Q, R, P, rr, PURPLE, 0.55)
        F.wedge(R, P, Q, rr, RED, 0.55)

    vlabel(F, A, [B, C], "A", 0.3)
    vlabel(F, B, [A, C], "B", 0.3)
    vlabel(F, C, [A, B], "C", 0.3)
    vlabel(F, D, [E, Ff], "D", 0.32)
    vlabel(F, E, [D, Ff], "E", 0.32)
    vlabel(F, Ff, [D, E], "F", 0.32)

    label_side(F, A, B, "AB = 8", C, BLUE)
    label_side(F, A, C, "AC = 10", B, ORANGE)
    label_side(F, D, E, "DE = 12", Ff, BLUE)
    label_side(F, D, Ff, "DF = 15", E, ORANGE)

    F.line((0.5, 1.42), (9.5, 1.42), GRID, lw=1.4)
    F.text(5, 1.12, "Matching corners: A with D, B with E, C with F. Same angle color means equal angles.", FG, size=12)
    F.text(5, 0.72, "Matching sides have the same color: AB with DE (blue), AC with DF (orange).", FG, size=12)
    F.text(2.7, 0.3, "Scale factor: k = 3/2 (12 ÷ 8)", FG, size=12)
    F.text(7.1, 0.3, "DF = 15   (10 multiplied by 3/2)", ORANGE, size=12, weight="bold")
    return F


@figure("ge-similar-triangles")
def f_similar_tri():
    """DE parallel to BC: AD = 4, DB = 6, DE = 5 -> AB = 10, k = 2.5, BC = 12.5."""
    F = Fig(5.6, "A line parallel to one side cuts off a similar triangle")
    k = 0.43
    B = np.array([1.1, 1.0])
    C = B + np.array([12.5 * k, 0])
    A = B + np.array([6.0 * k, 8.0 * k])      # AB = 10 units
    t = 4 / 10
    D = A + (B - A) * t
    E = A + (C - A) * t
    F.filled([A, D, E], GREEN, 0.14)
    outline(F, [A, B, C], BLUE, lw=2.8)
    F.line(D, E, GREEN, lw=3.2)
    chevrons(F, D, E, 1, GREEN, at=0.5)
    chevrons(F, B, C, 1, GREEN, at=0.5)
    F.wedge(B, A, C, 0.46, ORANGE, 0.55)
    F.wedge(D, A, E, 0.36, ORANGE, 0.6)
    F.wedge(C, A, B, 0.46, PURPLE, 0.55)
    F.wedge(E, A, D, 0.36, PURPLE, 0.6)
    F.wedge(A, B, C, 0.45, RED, 0.45)
    F.text(A[0], A[1] + 0.28, "A")
    vlabel(F, B, [A, C], "B", 0.3)
    F.text(C[0], C[1] - 0.33, "C")
    F.dot(D, FG, ms=4)
    F.dot(E, FG, ms=4)
    label_side(F, A, D, "D", C, FG, at=1.0, weight="normal")
    label_side(F, A, C, "E", B, FG, at=t, weight="normal")
    label_side(F, A, D, "AD = 4", C)
    label_side(F, D, B, "DB = 6", C)
    F.text((D[0] + E[0]) / 2, D[1] - 0.32, "DE = 5", GREEN, weight="bold")
    F.text((B[0] + C[0]) / 2, B[1] - 0.35, "BC = 12.5", FG, weight="bold")

    tx = 7.15
    # write as separate, clearly spaced lines
    F.text(tx, 4.55, "DE ∥ BC, so ADE ~ ABC.", FG, ha="left")
    F.text(tx, 4.05, "AB = 4 + 6", FG, ha="left")
    F.text(tx, 3.65, "So the whole side is 10", FG, ha="left")
    F.text(tx, 3.08, "k = 10 ÷ 4", ORANGE, ha="left", weight="bold")
    F.text(tx, 2.68, "Scale factor is 2.5", ORANGE, ha="left", weight="bold")
    F.text(tx, 2.11, "BC = 5 · 2.5", GREEN, ha="left", weight="bold")
    F.text(tx, 1.71, "So BC is 12.5", GREEN, ha="left", weight="bold")
    F.text(tx, 1.14, "Area ratio: k² = 6.25", FG, ha="left", weight="bold")
    F.text(tx, 0.57, "Same color = equal angles", FG, ha="left", size=12)
    return F


# =====================================================================
# Solids
# =====================================================================
DEP = np.array([0.62, 0.42])   # depth direction per unit depth


def box(F, o, l, h, d, col, lw=2.6, hidden=GRID, dep=None):
    """Oblique box, front-bottom-left corner at o; l to the right, h up, d deep.
    Returns corners keyed by (x, y, z), z = 0 front, z = 1 back."""
    o = np.asarray(o, float)

    def P(x, y, z):
        return o + np.array([x, y]) + (DEP if dep is None else np.asarray(dep, float)) * d * z
    V = {(x, y, z): P(x, y, z) for x in (0, l) for y in (0, h) for z in (0, 1)}
    hid = [((0, 0, 1), (l, 0, 1)), ((0, 0, 1), (0, h, 1)), ((0, 0, 1), (0, 0, 0))]
    for a, b in hid:
        F.line(V[a], V[b], hidden, lw=1.6, ls=(0, (4, 3)))
    front = [(0, 0, 0), (l, 0, 0), (l, h, 0), (0, h, 0)]
    vis = [(front[i], front[(i + 1) % 4]) for i in range(4)]
    vis += [((l, 0, 1), (l, h, 1)), ((l, h, 1), (0, h, 1)), ((l, 0, 0), (l, 0, 1)),
            ((l, h, 0), (l, h, 1)), ((0, h, 0), (0, h, 1))]
    for a, b in vis:
        F.line(V[a], V[b], col, lw=lw)
    return V


def cylinder(F, cx, yb, rx, ry, hc, col, lw=2.6):
    F.ax.add_patch(Ellipse((cx, yb + hc), 2 * rx, 2 * ry, fill=False, ec=col, lw=lw, zorder=2))
    F.ax.add_patch(Arc((cx, yb), 2 * rx, 2 * ry, theta1=180, theta2=360, color=col, lw=lw, zorder=2))
    back = Arc((cx, yb), 2 * rx, 2 * ry, theta1=0, theta2=180, color=GRID, lw=1.6, zorder=2, ls=(0, (4, 3)))
    F.ax.add_patch(back)
    F.line((cx - rx, yb), (cx - rx, yb + hc), col, lw=lw)
    F.line((cx + rx, yb), (cx + rx, yb + hc), col, lw=lw)


@figure("ge-solids")
def f_solids():
    F = Fig(8.2, "Solids: box, cube and cylinder")

    # ---- rectangular solid 5 x 4 x 3
    F.head(2.6, 7.52, "Rectangular solid", BLUE)
    k = 0.5
    l, h, d = 5 * k, 3 * k, 4 * k
    ox, oy = 1.25, 4.75
    V = box(F, (ox, oy), l, h, d, BLUE)
    G = centroid(list(V.values()))
    F.text(ox + l / 2, oy - 0.35, "l = 5", FG, weight="bold")
    F.text(ox - 0.2, oy + h / 2, "h = 3", FG, ha="right", weight="bold")
    label_side(F, V[(l, 0, 0)], V[(l, 0, 1)], "w = 4", G, FG, gap=0.17)
    F.text(2.6, 3.98, "V = l · w · h", FG)
    F.text(2.6, 3.58, "V = 60   (5 · 4 · 3)", GREEN, weight="bold")

    # ---- cube, V = 64 so s = 4
    F.head(7.4, 7.52, "Cube", ORANGE)
    e = 1.75
    cx0 = 6.35
    box(F, (cx0, oy), e, e, e, ORANGE)
    F.text(cx0 + e / 2, oy - 0.35, "s = 4", FG, weight="bold")
    F.text(7.4, 3.98, "Volume 64 gives edge s = 4", FG)
    F.text(7.4, 3.58, "S = 96   (6 faces of 16)", GREEN, weight="bold")

    F.line((0.5, 3.2), (9.5, 3.2), GRID, lw=1.4)

    # ---- cylinder A from the lesson: radius 3, height 4
    F.head(5.6, 2.88, "Cylinder", PURPLE, ha="left")
    k2 = 0.46
    cx, yb, rx, ry, hc = 2.65, 0.55, 3 * k2, 0.36, 4 * k2
    cylinder(F, cx, yb, rx, ry, hc, PURPLE)
    top = yb + hc
    F.line((cx, top), (cx - rx, top), FG, lw=2.0)
    F.dot((cx, top), FG, ms=5)
    F.text(cx - rx - 0.18, top, "r = 3", FG, ha="right", weight="bold")
    F.arrow((cx + rx + 0.35, yb), (cx + rx + 0.35, top), FG, lw=1.6)
    F.text(cx + rx + 0.52, yb + hc / 2, "h = 4", FG, ha="left", weight="bold")

    F.text(5.6, 2.15, "V = π r² h", FG, ha="left", weight="bold", size=HEAD)
    F.text(5.6, 1.65, "Radius 3, height 4", FG, ha="left")
    F.text(5.6, 1.15, "V = π · 3² · 4", FG, ha="left")
    F.text(5.6, 0.65, "Volume: 36π", GREEN, ha="left", weight="bold")
    return F


@figure("ge-solid-diagonal")
def f_solid_diagonal():
    F = Fig(5.8, "Space diagonal of a 2 × 3 × 6 box")
    # l = 6 along the front, h = 3 up, w = 2 deep
    k = 0.64
    l, h, d = 6 * k, 3 * k, 2 * k
    o = np.array([1.05, 1.65])
    V = box(F, o, l, h, d, FG, lw=2.4, dep=(1.0, 0.85))
    P000 = V[(0, 0, 0)]; P600 = V[(l, 0, 0)]; Pb = V[(l, 0, 1)]; Pt = V[(l, h, 1)]
    F.filled([P000, Pb, Pt], GREEN, 0.12)
    F.line(P000, Pb, ORANGE, lw=2.8, ls=DASH)
    F.line(Pb, Pt, BLUE, lw=3.0)
    F.line(P000, Pt, GREEN, lw=3.4)
    F.dot(P000, GREEN, ms=6)
    F.dot(Pt, GREEN, ms=6)
    # right angle between the floor diagonal and the vertical edge (projected)
    u = unit(P000 - Pb) * 0.24
    v = unit(Pt - Pb) * 0.24
    marks = [Pb + u, Pb + u + v, Pb + v]
    F.line(marks[0], marks[1], FG, lw=1.6, z=3)
    F.line(marks[1], marks[2], FG, lw=1.6, z=3)

    F.text((P000[0] + P600[0]) / 2, P000[1] - 0.35, "l = 6", FG, weight="bold")
    F.text(P000[0] - 0.2, (P000[1] + V[(0, h, 0)][1]) / 2, "h = 3", FG, ha="right", weight="bold")
    label_side(F, P600, Pb, "w = 2", centroid(list(V.values())), FG)

    # legend below the box
    F.line((0.85, 0.62), (1.45, 0.62), ORANGE, lw=2.8, ls=DASH)
    F.text(1.6, 0.62, "floor diagonal", ORANGE, ha="left")
    F.line((3.65, 0.62), (4.25, 0.62), GREEN, lw=3.4)
    F.text(4.4, 0.62, "space diagonal d = 7", GREEN, ha="left")

    tx = 6.85
    F.text(tx, 4.9, "Step 1: floor diagonal", ORANGE, ha="left", weight="bold")
    F.text(tx, 4.46, "6² + 2² = 36 + 4", FG, ha="left")
    F.text(tx, 4.06, "36 + 4 = 40", FG, ha="left")
    F.text(tx, 3.4, "Step 2: space diagonal", GREEN, ha="left", weight="bold")
    F.text(tx, 2.96, "40 + 3² = 40 + 9", FG, ha="left")
    F.text(tx, 2.56, "40 + 9 = 49", FG, ha="left")
    F.text(tx, 2.16, "d = 7   (√49)", GREEN, ha="left", weight="bold")
    F.text(tx, 1.4, "d = √(l² + w² + h²)", FG, ha="left")
    return F


# =====================================================================
# Triangle angles (summary) and triangle area
# =====================================================================
@figure("ge-triangle-angles")
def f_triangle_angles():
    F = Fig(5.4, "Triangle angles and the exterior angle")
    A0, B0, C0 = tri_from_angles(50, 60, 3.8)
    A, B, C = shift([A0, B0, C0], 0.75, 1.0)
    D = B + np.array([1.35, 0])
    F.filled([A, B, C], BLUE, 0.08)
    outline(F, [A, B, C], BLUE, lw=2.8)
    F.line(B, D, FG, lw=2.2, ls=DASH)
    F.wedge(A, B, C, 0.55, BLUE, 0.55)
    F.wedge(B, C, A, 0.5, ORANGE, 0.55)
    F.wedge(C, A, B, 0.55, GREEN, 0.55)
    ext = ang(B, C)
    F.wedge_deg(B, 0, ext, 0.62, RED, 0.5)
    alabel(F, A, B, C, "50°", 0.95, BLUE)
    F.text(B[0] - 0.80, B[1] + 0.36, "60°", ORANGE, weight="bold")
    alabel(F, C, A, B, "70°", 0.95, GREEN)
    F.text(B[0] + 0.91, B[1] + 0.40, "120°", RED, weight="bold")
    vlabel(F, A, [B, C], "A", 0.32)
    F.text(B[0] - 0.05, B[1] - 0.34, "B")
    F.text(C[0], C[1] + 0.3, "C")
    F.text(D[0] + 0.05, D[1] - 0.34, "D")

    tx = 6.25
    F.text(tx, 4.35, "Angle sum", FG, ha="left", weight="bold", size=HEAD)
    F.text(tx, 3.9, "50° + 60° + 70° = 180°", FG, ha="left", weight="bold")
    F.text(tx, 3.05, "Exterior angle at B", RED, ha="left", weight="bold", size=HEAD)
    F.text(tx, 2.6, "Side AB extended to D.", FG, ha="left")
    F.text(tx, 2.15, "180° − 60° = 120°", RED, ha="left")
    F.text(tx, 1.7, "Two far angles:", RED, ha="left")
    F.text(tx, 1.28, "50° + 70° = 120°", RED, ha="left", weight="bold")
    return F


@figure("ge-triangle-area")
def f_triangle_area():
    F = Fig(6.0, "Area = ½ · base · height")
    F.head(2.5, 5.35, "Height inside the triangle", BLUE)
    b, h = 3.6, 2.5
    x0, y0 = 0.7, 1.7
    B = np.array([x0, y0]); C = np.array([x0 + b, y0]); A = np.array([x0 + 1.4, y0 + h])
    Hp = np.array([A[0], y0])
    F.line((x0, y0 + h), (x0 + b, y0 + h), GRID, lw=1.5, ls=DASH)
    F.line((x0, y0), (x0, y0 + h), GRID, lw=1.5, ls=DASH)
    F.line((x0 + b, y0), (x0 + b, y0 + h), GRID, lw=1.5, ls=DASH)
    F.filled([A, B, C], BLUE, 0.18)
    outline(F, [A, B, C], BLUE, lw=2.8)
    F.line(B, C, ORANGE, lw=3.4)
    F.line(A, Hp, GREEN, lw=2.4, ls=DASH)
    F.right(Hp, A, C, 0.2, FG)
    F.text((B[0] + C[0]) / 2, y0 - 0.32, "base b", ORANGE, weight="bold")
    F.text(A[0] + 0.2, y0 + 0.85, "height h", GREEN, ha="left", weight="bold")
    F.text(A[0], A[1] + 0.28, "A")
    F.text(B[0] - 0.22, B[1] - 0.05, "B")
    F.text(C[0] + 0.22, C[1] - 0.05, "C")
    F.text(2.5, 0.92, "The triangle is half of the", FG)
    F.text(2.5, 0.54, "rectangle with the same", FG)
    F.text(2.5, 0.17, "base and height.", FG)

    F.head(7.5, 5.35, "Obtuse: height outside", PURPLE)
    x0 = 6.4
    B = np.array([x0, y0]); C = np.array([x0 + 2.2, y0]); A = np.array([x0 - 1.0, y0 + 2.2])
    Hp = np.array([A[0], y0])
    F.line(Hp, B, ORANGE, lw=2.2, ls=DASH)
    F.filled([A, B, C], PURPLE, 0.18)
    outline(F, [A, B, C], PURPLE, lw=2.8)
    F.line(B, C, ORANGE, lw=3.4)
    F.line(A, Hp, GREEN, lw=2.4, ls=DASH)
    F.right(Hp, A, B, 0.2, FG)
    F.text((B[0] + C[0]) / 2 + 0.2, y0 - 0.32, "base b", ORANGE, weight="bold")
    F.text(A[0] - 0.16, (A[1] + y0) / 2, "h", GREEN, ha="right", weight="bold")
    F.text(A[0] - 0.05, A[1] + 0.28, "A")
    F.text(B[0] - 0.25, B[1] - 0.32, "B")
    F.text(C[0] + 0.22, C[1] - 0.05, "C")
    F.text(7.5, 0.92, "The height can fall outside,", FG)
    F.text(7.5, 0.54, "on the base line extended.", FG)
    F.text(7.5, 0.17, "It is still perpendicular.", FG)
    return F


if __name__ == "__main__":
    os.makedirs(f"{HERE}/svg", exist_ok=True)
    os.makedirs(f"{HERE}/png", exist_ok=True)
    ids = sys.argv[1:] or list(FIGS)
    bad = 0
    for fid in ids:
        F = FIGS[fid]()
        iss = export(F, fid, f"{HERE}/svg/{fid}.svg", f"{HERE}/png/{fid}.png")
        print(("FAIL " if iss else "ok   ") + fid + ("  " + " | ".join(iss) if iss else ""))
        bad += bool(iss)
    print(f"{len(ids)} figures, {bad} with issues")
