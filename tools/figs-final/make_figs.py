#!/usr/bin/env python3
"""TreinoTalTech lesson figures — final set.  Usage: python make_figs.py [id ...]"""
from __future__ import annotations

import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figlib import *  # noqa: E402,F403
from figlib import Fig, ang, unit, pol, angle_label_pos, bisector_dir, tri_from_angles, tri_from_sides, interior_angle  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
FIGS = {}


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
    """Vertex label placed on the side of V opposite the other vertices."""
    V = np.asarray(V, float)
    d = np.zeros(2)
    for o in others:
        d += unit(V - np.asarray(o, float))
    if np.linalg.norm(d) < 1e-6:
        d = np.array([0, -1.0])
    p = V + unit(d) * dist
    return F.text(p[0], p[1], s, c, size=size, weight=weight)


def side_label(F, P, Q, s, off=0.28, away_from=None, c=FG, size=LABEL, weight="normal"):
    """Label beside segment PQ, offset perpendicular; away from 'away_from' point if given."""
    P, Q = np.asarray(P, float), np.asarray(Q, float)
    M = (P + Q) / 2
    d = unit(Q - P)
    n = np.array([-d[1], d[0]])
    if away_from is not None and np.dot(n, M - np.asarray(away_from, float)) < 0:
        n = -n
    p = M + n * off
    return F.text(p[0], p[1], s, c, size=size, weight=weight)


def centroid(pts):
    return np.mean([np.asarray(p, float) for p in pts], axis=0)


# =====================================================================
# Triangle angles, sides and types
# =====================================================================
@figure("ge-triangle-opposite")
def f_triangle_opposite():
    F = Fig(5.6, "Side opposite an angle")
    A, B, C = tri_from_angles(58, 52, 4.6)
    A, B, C = shift([A, B, C], 0.75, 1.05)
    F.line(A, B, FG)
    F.line(A, C, FG)
    F.line(B, C, BLUE, lw=4.5)
    F.wedge(A, B, C, 0.75, BLUE, 0.6)
    G = centroid([A, B, C])
    # dashed arrow from angle A toward the middle of BC
    start = A + unit(G - A) * 1.05
    Mbc = (B + C) / 2
    end = Mbc + unit(A - Mbc) * 0.12
    F.arrow(start, end, BLUE, lw=2.0, style="->", ls=(0, (4, 3)))
    vlabel(F, A, [B, C], "A", 0.34)
    vlabel(F, B, [A, C], "B", 0.34)
    vlabel(F, C, [A, B], "C", 0.34)
    side_label(F, B, C, "side BC", off=0.55, away_from=A, c=BLUE, weight="bold")
    tx = 6.05
    F.text(tx, 3.75, "Angle A touches sides AB and AC.", FG, ha="left")
    F.text(tx, 3.25, "The side it faces, across the", FG, ha="left")
    F.text(tx, 2.80, "triangle, is BC: the side", FG, ha="left")
    F.text(tx, 2.35, "opposite angle A.", BLUE, ha="left", weight="bold")
    F.text(tx, 1.65, "In the same way:", FG, ha="left")
    F.text(tx, 1.20, "AC is opposite angle B,", FG, ha="left")
    F.text(tx, 0.75, "AB is opposite angle C.", FG, ha="left")
    return F


@figure("ge-triangle-golden")
def f_triangle_golden():
    """Three steps stacked, one per row: triangle | explanation."""
    F = Fig(9.9, "The three angles of a triangle add to 180°")
    a, b, c = 50, 60, 70
    A0, B0, C0 = tri_from_angles(a, b, 2.7)

    def captions(y_mid, lines):
        n = len(lines)
        for k, (s_, col, w) in enumerate(lines):
            y = y_mid + (n - 1) * 0.24 - k * 0.48
            F.text(6.15, y, s_, col, ha="left", weight=w)

    # ---- row 1
    F.head(0.45, 9.15, "1. A triangle with angles 50°, 60°, 70°", ha="left")
    A, B, C = shift([A0, B0, C0], 1.25, 6.75)
    outline(F, [A, B, C])
    F.wedge(A, B, C, 0.62, BLUE)
    F.wedge(B, C, A, 0.62, ORANGE)
    F.wedge(C, A, B, 0.62, GREEN)
    p = angle_label_pos(A, B, C, 0.98); F.text(p[0], p[1], "50°", BLUE, weight="bold")
    p = angle_label_pos(B, C, A, 0.98); F.text(p[0], p[1], "60°", ORANGE, weight="bold")
    p = angle_label_pos(C, A, B, 0.95); F.text(p[0], p[1], "70°", GREEN, weight="bold")
    vlabel(F, A, [B, C], "A")
    vlabel(F, B, [A, C], "B")
    F.text(C[0] + 0.3, C[1] + 0.2, "C")
    captions(7.55, [("Tear off the three colored corners", FG, "normal"),
                    ("and put them side by side.", FG, "normal")])

    # ---- row 2
    F.head(0.45, 6.05, "2. Put the corners side by side", ha="left")
    O = np.array([2.75, 3.95])
    r = 1.55
    F.line((O[0] - 1.95, O[1]), (O[0] + 1.95, O[1]), FG, lw=2.6)
    for t1, t2, col in [(0, a, BLUE), (a, a + c, GREEN), (a + c, 180, ORANGE)]:
        F.wedge_deg(O, t1, t2, r, col, 0.6)
        F.line(O, pol(O, t2, r), FG, lw=1.4)
    for t1, t2, col, s_ in [(0, a, BLUE, "50°"), (a, a + c, GREEN, "70°"), (a + c, 180, ORANGE, "60°")]:
        q = pol(O, (t1 + t2) / 2, 0.95)
        F.text(q[0], q[1], s_, FG, weight="bold")
    captions(4.65, [("The three corners fill a straight line,", FG, "normal"),
                    ("and a straight line is 180°.", FG, "normal"),
                    ("50° + 70° + 60° = 180°", GREEN, "bold")])

    # ---- row 3
    F.head(0.45, 2.75, "3. Exterior angle at B", ha="left")
    A, B, C = shift([A0, B0, C0], 1.25, 0.5)
    D = B + np.array([1.25, 0])
    outline(F, [A, B, C])
    F.line(B, D, FG, lw=2.4, ls=(0, (5, 3)))
    F.wedge(A, B, C, 0.62, BLUE)
    F.wedge(C, A, B, 0.62, GREEN)
    F.wedge(B, C, A, 0.5, FG, 0.22)
    ext = ang(B, C)
    F.wedge_deg(B, 0, ext, 0.8, RED, 0.55)
    p = angle_label_pos(A, B, C, 0.98); F.text(p[0], p[1], "50°", BLUE, weight="bold")
    p = angle_label_pos(C, A, B, 0.95); F.text(p[0], p[1], "70°", GREEN, weight="bold")
    p = angle_label_pos(B, C, A, 0.86); F.text(p[0], p[1], "60°", FG)
    q = pol(B, ext / 2, 1.2)
    F.text(q[0] + 0.12, q[1], "120°", RED, weight="bold")
    vlabel(F, A, [B, C], "A")
    F.text(B[0] - 0.05, B[1] - 0.34, "B")
    F.text(C[0] + 0.3, C[1] + 0.2, "C")
    F.text(D[0] + 0.05, D[1] - 0.34, "D")
    captions(1.3, [("Side AB is extended past B to D.", FG, "normal"),
                    ("Exterior angle: 180° − 60° = 120°", RED, "bold"),
                    ("Two far angles: 50° + 70° = 120°", RED, "bold")])
    return F
import figs_tri
import figs_coord, figs_geo1, figs_geo2, figs_data
import figs_lesson220
