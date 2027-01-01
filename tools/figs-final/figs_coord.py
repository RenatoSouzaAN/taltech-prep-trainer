#!/usr/bin/env python3
"""Coordinate geometry and inequality lesson figures."""
from __future__ import annotations

import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import figlib as L
from figlib import *

HERE = os.path.dirname(os.path.abspath(__file__))
FIGS = {}
DASH = (0, (5, 3))


def figure(fid):
    def deco(fn):
        FIGS[fid] = fn
        return fn
    return deco


def n(v):
    if float(v).is_integer():
        v = int(v)
    return str(v).replace("-", "−")


def pt(p):
    return f"({n(p[0])}, {n(p[1])})"


def seq(r, step):
    if step is None:
        return []
    if isinstance(step, (list, tuple)):
        return list(step)
    k0 = math.ceil(r[0] / step - 1e-9)
    k1 = math.floor(r[1] / step + 1e-9)
    return [k * step for k in range(k0, k1 + 1)]


def subtract_intervals(a, b, cuts):
    parts = [(a, b)]
    for c, d in sorted(cuts):
        nxt = []
        for p, q in parts:
            if d <= p or c >= q:
                nxt.append((p, q))
            else:
                if p < c:
                    nxt.append((p, c))
                if d < q:
                    nxt.append((d, q))
        parts = nxt
    return [(p, q) for p, q in parts if q - p > 1e-6]


class Plane:
    """Coordinate plane. left/bottom locate the lower-left corner of the grid."""

    def __init__(self, F, xr, yr, left, bottom, sx, sy=None, *,
                 xt=1, yt=1, gx=1, gy=1, xside=-1, yside=-1,
                 outer=False, skipx=(), skipy=(), origin=True):
        self.F = F
        self.xr, self.yr = xr, yr
        self.left, self.bottom = left, bottom
        self.sx = sx
        self.sy = sx if sy is None else sy
        P = self.p
        xs = [v for v in seq(xr, xt) if v != 0 and v not in skipx]
        ys = [v for v in seq(yr, yt) if v != 0 and v not in skipy]

        ox, oy = P(0, 0)
        x0, y0 = P(xr[0], yr[0])
        x1, y1 = P(xr[1], yr[1])

        for x in seq(xr, gx):
            if x == 0:
                continue
            X = P(x, 0)[0]
            ln = F.line((X, y0), (X, y1), GRID, lw=0.9, z=0)
            ln.set_gid("grid")
        for y in seq(yr, gy):
            if y == 0:
                continue
            Y = P(0, y)[1]
            ln = F.line((x0, Y), (x1, Y), GRID, lw=0.9, z=0)
            ln.set_gid("grid")

        F.arrow((x0 - 0.10, oy), (x1 + 0.20, oy), FG, lw=1.5, style="-|>", z=1.6)
        F.arrow((ox, y0 - 0.10), (ox, y1 + 0.20), FG, lw=1.5, style="-|>", z=1.6)
        F.text(x1 + 0.37, oy, "x", FG, weight="bold")
        F.text(ox + 0.21, y1 + 0.16, "y", FG, weight="bold")

        for x in xs:
            X = P(x, 0)[0]
            if outer:
                F.line((X, y0), (X, y0 - 0.07), FG, lw=1.3, z=2)
                F.text(X, y0 - 0.25, n(x))
            else:
                F.line((X, oy - 0.045), (X, oy + 0.045), FG, lw=1.2, z=2)
                F.text(X, oy + xside * 0.23, n(x))
        for y in ys:
            Y = P(0, y)[1]
            if outer:
                F.line((x0, Y), (x0 - 0.07, Y), FG, lw=1.3, z=2)
                F.text(x0 - 0.12, Y, n(y), ha="right")
            else:
                F.line((ox - 0.045, Y), (ox + 0.045, Y), FG, lw=1.2, z=2)
                F.text(ox + yside * 0.12, Y, n(y), ha="right" if yside < 0 else "left")
        if origin:
            if outer:
                F.text(ox if xr[0] == 0 else ox - 0.13,
                       oy - 0.23 if xr[0] == 0 else oy - 0.23, "0",
                       ha="center" if xr[0] == 0 else "right")
            else:
                F.text(ox + yside * 0.12, oy + xside * 0.22, "0",
                       ha="right" if yside < 0 else "left")

    def p(self, x, y=None):
        if y is None:
            x, y = x
        return np.array([self.left + (x - self.xr[0]) * self.sx,
                         self.bottom + (y - self.yr[0]) * self.sy], float)

    def line(self, a, b, c=FG, lw=2.4, ls="-", z=2):
        return self.F.line(self.p(a), self.p(b), c=c, lw=lw, ls=ls, z=z)

    def dot(self, a, c=FG, ms=8, fill=True, z=5):
        return self.F.dot(self.p(a), c=c, ms=ms, fill=fill, z=z)

    def fill(self, pts, c=BLUE, alpha=0.22):
        return self.F.filled([self.p(a) for a in pts], c, alpha=alpha, z=-1)

    def extended(self, A, B, c=BLUE, lw=2.6):
        """Clip the infinite line through A and B to the grid rectangle."""
        A = np.asarray(A, float)
        d = np.asarray(B, float) - A
        lo, hi = -math.inf, math.inf
        for k, rng in enumerate((self.xr, self.yr)):
            if abs(d[k]) < 1e-12:
                continue
            t1 = (rng[0] - A[k]) / d[k]
            t2 = (rng[1] - A[k]) / d[k]
            lo = max(lo, min(t1, t2))
            hi = min(hi, max(t1, t2))
        return self.line(A + lo * d, A + hi * d, c=c, lw=lw, z=2.5)

def clear_grid(F):
    """Interrupt only the faint grid where it passes behind a label."""
    F.fig.canvas.draw()
    r = F.fig.canvas.get_renderer()
    inv = F.ax.transData.inverted()
    boxes = []
    for t in L._texts(F.fig):
        bb = L._grow(t.get_window_extent(r), 5)
        (a, b), (c, d) = inv.transform([(bb.x0, bb.y0), (bb.x1, bb.y1)])
        boxes.append((a, b, c, d))
    for ln in list(F.ax.lines):
        if ln.get_gid() != "grid":
            continue
        (x0, x1), (y0, y1) = ln.get_xdata(), ln.get_ydata()
        vertical = abs(x0 - x1) < 1e-9
        cuts = []
        for a, b, c, d in boxes:
            if vertical:
                if a <= x0 <= c:
                    cuts.append((b, d))
            else:
                if b <= y0 <= d:
                    cuts.append((a, c))
        if not cuts:
            continue
        ln.remove()
        start, end = (min(y0, y1), max(y0, y1)) if vertical else (min(x0, x1), max(x0, x1))
        for p, q in subtract_intervals(start, end, cuts):
            if q - p < 0.08:
                continue
            endpoints = ((x0, p), (x0, q)) if vertical else ((p, y0), (q, y0))
            new = F.line(*endpoints, c=GRID, lw=0.9, z=0)
            new.set_gid("grid")


def put(G, point, dx, dy, s, c=FG, ha="center", va="center", weight="bold"):
    p = G.p(point)
    return G.F.text(p[0] + dx, p[1] + dy, s, c, ha=ha, va=va, weight=weight)


def fraction(F, x, y, prefix, numerator, denominator, c=FG):
    """Draw a stacked fraction at the standard label size."""
    r = F.fig.canvas.get_renderer()

    def measure(t):
        return t.get_window_extent(r).width / F.fig.dpi

    F.fig.canvas.draw()
    p = F.text(x, y, prefix, c, ha="left", weight="bold")
    pw = measure(p)
    a = F.text(0, y + 0.15, numerator, c, weight="bold")
    b = F.text(0, y - 0.16, denominator, c, weight="bold")
    w = max(measure(a), measure(b), 0.24) + 0.12
    cx = x + pw + 0.10 + w / 2
    a.set_x(cx)
    b.set_x(cx)
    F.line((cx - w / 2, y), (cx + w / 2, y), c, lw=1.3, z=2)

def notes(F, x, y, items, step=0.40):
    for item in items:
        if item is None:
            y -= step * 0.45
            continue
        if isinstance(item, str):
            s, c, kind = item, FG, ""
        elif len(item) == 2:
            s, c = item
            kind = ""
        else:
            s, c, kind = item
        if kind == "head":
            F.head(x, y, s, c, ha="left")
        else:
            F.text(x, y, s, c, ha="left", weight="bold" if kind == "bold" else "normal")
        y -= step
    return y


# ======================================================================
# Coordinate geometry
# ======================================================================
@figure("cg-midpoint")
def f_midpoint():
    F = Fig(6.65, "Midpoint: average the coordinates")
    A = np.array([-2, 1], float)
    B = np.array([4, -7], float)
    M = (A + B) / 2
    G = Plane(F, (-3, 5.5), (-7.8, 2.2), 0.43, 0.25, 0.565, skipx=(-1,), skipy=(-1,), gx=1, gy=1)
    G.line(A, B, BLUE, lw=3.0, z=2.5)
    F.ticks(G.p(A), G.p(M), 1, GREEN, at=0.50)
    F.ticks(G.p(M), G.p(B), 1, GREEN, at=0.65)
    G.dot(A, BLUE)
    G.dot(B, BLUE)
    G.dot(M, GREEN, ms=9)
    put(G, A, 0.10, 0.28, "A " + pt(A), BLUE)
    put(G, B, -0.17, -0.20, "B " + pt(B), BLUE, ha="right")
    put(G, M, 0.18, 0.10, "M " + pt(M), GREEN, ha="left")

    notes(F, 5.90, 5.65, [
        ("1. Average the x-coordinates", FG, "head"),
        "−2 + 4 = 2",
        "2 ÷ 2 = 1",
        None,
        ("2. Average the y-coordinates", FG, "head"),
        "1 + (−7) = −6",
        "−6 ÷ 2 = −3",
        None,
        ("3. Midpoint", FG, "head"),
        ("M " + pt(M), GREEN, "bold"),
        None,
        ("Equal green marks: AM and MB", GREEN),
        ("have the same length.", GREEN),
    ], step=0.43)
    return F


@figure("cg-points-distance")
def f_distance():
    F = Fig(6.65, "Distance between two points")
    A, B = (1, 2), (4, 6)
    C = (B[0], A[1])
    dx, dy = B[0] - A[0], B[1] - A[1]
    d = math.hypot(dx, dy)
    G = Plane(F, (0, 6), (0, 7), 0.68, 0.50, 0.78)
    G.fill([A, C, B], BLUE, 0.16)
    G.line(A, B, BLUE, lw=3.2)
    G.line(A, C, ORANGE, lw=2.6, ls=DASH)
    G.line(C, B, GREEN, lw=2.6, ls=DASH)
    F.right(G.p(C), G.p(A), G.p(B), size=0.22)
    G.dot(A, BLUE)
    G.dot(B, BLUE)

    put(G, (2.8, 2), 0, 0.25, n(dx), ORANGE)
    put(G, (4, 4), 0.28, 0, n(dy), GREEN)
    D = unit(G.p(B) - G.p(A))
    normal = np.array([-D[1], D[0]])
    mp = (G.p(A) + G.p(B)) / 2 + normal * 0.34
    F.text(mp[0] - 0.06, mp[1], "d = " + n(d), BLUE, weight="bold")
    put(G, A, 0.05, -0.29, "A " + pt(A), BLUE)
    put(G, B, 0, 0.29, "B " + pt(B), BLUE)

    notes(F, 5.98, 5.45, [
        (f"Horizontal move: 4 − 1 = {dx}", ORANGE, "bold"),
        None,
        (f"Vertical move: 6 − 2 = {dy}", GREEN, "bold"),
        None,
        ("Pythagoras", FG, "head"),
        f"d² = {dx}² + {dy}²",
        f"d² = {dx * dx} + {dy * dy}",
        f"d² = {dx * dx + dy * dy}",
        f"d = √{dx * dx + dy * dy}",
        (f"d = {n(d)}", BLUE, "bold"),
    ], step=0.44)
    return F


@figure("cg-slope-53")
def f_slope():
    F = Fig(6.55, "Slope: rise divided by run")
    P2, P1 = (5, 4), (2, -1)
    C = (P2[0], P1[1])
    rise, run = P2[1] - P1[1], P2[0] - P1[0]
    G = Plane(F, (0, 7), (-2, 5), 0.62, 0.28, 0.73, skipx=(5,))
    G.fill([P1, C, P2], BLUE, 0.13)
    G.extended(P1, P2, BLUE, lw=3.0)
    F.arrow(G.p(P1), G.p(C), ORANGE, lw=2.8, style="-|>", z=3)
    F.arrow(G.p(C), G.p(P2), GREEN, lw=2.8, style="-|>", z=3)
    F.right(G.p(C), G.p(P1), G.p(P2), size=0.20)
    G.dot(P1, BLUE, z=6)
    G.dot(P2, BLUE, z=6)

    put(G, (3.5, -1), 0, -0.32, f"run = {run}", ORANGE)
    put(G, (5, 1.5), 0.16, 0, f"rise = {rise}", GREEN, ha="left")
    put(G, P2, -0.16, 0.17, pt(P2), BLUE, ha="right")
    put(G, P1, -0.16, 0, pt(P1), BLUE, ha="right")

    notes(F, 6.43, 5.60, [
        ("Change in y", GREEN, "head"),
        ("4 − (−1) = 4 + 1", FG),
        ( "Rise: 5", GREEN, "bold"),
        None,
        ("Change in x", ORANGE, "head"),
        ("5 − 2 = 3", FG),
        ("Run: 3", ORANGE, "bold"),
        None,
        ("Slope = rise ÷ run", FG, "head"),
    ], step=0.39)
    fraction(F, 6.43, 2.18, "m =", "5", "3", BLUE)
    notes(F, 6.43, 1.45, [
        "m > 0: the line rises",
        "as it moves to the right.",
    ], step=0.39)
    return F


@figure("cg-lines-slope")
def f_lines_slope():
    F = Fig(7.9, "The four kinds of slope")
    panels = [
        dict(title="Positive slope: rises", c=BLUE,
             A=(0, 0), B=(3, 4), xr=(0, 6), yr=(0, 5),
             xt=[2, 4, 6], yt=[2, 4], gx=1, gy=1,
             caption="(0, 0) to (3, 4)", result="m = 4/3"),
        dict(title="Negative slope: falls", c=ORANGE,
             A=(1, 8), B=(9, 2), xr=(0, 10), yr=(0, 9),
             xt=[2, 4, 6, 8, 10], yt=[2, 4, 6, 8], gx=2, gy=2,
             caption="(1, 8) to (9, 2)", result="m = −3/4"),
        dict(title="Zero slope: horizontal", c=GREEN,
             A=(-1, 4), B=(7, 4), xr=(-2, 8), yr=(0, 6),
             xt=[-2, 2, 4, 6, 8], yt=[2, 6], gx=2, gy=2,
             caption="(−1, 4) to (7, 4)", result="m = 0"),
        dict(title="Undefined slope: vertical", c=PURPLE,
             A=(3, 1), B=(3, -6), xr=(-3, 9), yr=(-7, 2),
             xt=[-2, 2, 6, 8], yt=[-6, -4, -2, 2], gx=2, gy=2,
             caption="(3, 1) to (3, −6)", result="m is undefined"),
    ]
    positions = [(0.0, 3.85), (5.0, 3.85), (0.0, 0.05), (5.0, 0.05)]
    for panel, (px, py) in zip(panels, positions):
        A, B = panel["A"], panel["B"]
        xr, yr = panel["xr"], panel["yr"]
        c = panel["c"]
        F.head(px + 2.5, py + 3.46, panel["title"], c)

        maxw, maxh = 4.05, 2.48
        scale = min(maxw / (xr[1] - xr[0]), maxh / (yr[1] - yr[0]))
        w = scale * (xr[1] - xr[0])
        h = scale * (yr[1] - yr[0])
        left = px + 2.48 - w / 2
        bottom = py + 0.58 + (maxh - h) / 2
        G = Plane(F, xr, yr, left, bottom, scale,
                  xt=panel["xt"], yt=panel["yt"], gx=panel["gx"], gy=panel["gy"])
        G.extended(A, B, c=c, lw=2.8)
        G.dot(A, c, ms=7)
        G.dot(B, c, ms=7)
        F.text(px + 2.5, py + 0.07, panel["caption"] + "       " + panel["result"], FG)

    F.line((5, 0.20), (5, 7.30), GRID, lw=1.2, z=0)
    F.line((0.35, 3.70), (9.65, 3.70), GRID, lw=1.2, z=0)
    return F


@figure("cg-quadrants")
def f_quadrants():
    F = Fig(6.65, "The four quadrants")
    X, Y = 10, 6
    G = Plane(F, (-X, X), (-Y, Y), 0.60, 0.30, 0.445,
              xt=2, yt=2, gx=2, gy=2)
    quads = [
        (1, 1, "I", "(+, +)", "x > 0,  y > 0", BLUE),
        (-1, 1, "II", "(−, +)", "x < 0,  y > 0", ORANGE),
        (-1, -1, "III", "(−, −)", "x < 0,  y < 0", GREEN),
        (1, -1, "IV", "(+, −)", "x > 0,  y < 0", PURPLE),
    ]
    for sx, sy, name, signs, desc, c in quads:
        G.fill([(0, 0), (sx * X, 0), (sx * X, sy * Y), (0, sy * Y)], c, 0.12)
        cx = sx * 6.3 if sx < 0 else sx * 5.3
        cy = sy * 2.8
        p = G.p(cx, cy)
        F.head(p[0], p[1] + 0.39, "Quadrant " + name, c)
        F.text(p[0], p[1], signs, c, weight="bold")
        F.text(p[0], p[1] - 0.37, desc, FG)

    G.dot((-3, 5), ORANGE)
    G.dot((-2, -5), GREEN)
    put(G, (-3, 5), -0.16, 0, "(−3, 5)", ORANGE, ha="right")
    put(G, (-2, -5), -0.16, 0, "(−2, −5)", GREEN, ha="right")
    return F


@figure("cg-region")
def f_region():
    F = Fig(6.65, "A triangular region in the coordinate plane")
    O, X, Y = (0, 0), (20, 0), (0, 8)
    G = Plane(F, (0, 21), (0, 10), 0.72, 0.95, 0.405, 0.49,
              xt=4, yt=2, gx=2, gy=1)
    G.fill([O, X, Y], BLUE, 0.22)
    G.line(O, X, BLUE, lw=3.0)
    G.line(O, Y, BLUE, lw=3.0)
    G.line(Y, X, BLUE, lw=3.0)

    inside, outside = (5, 5), (8, 5)
    for p in (O, X, Y):
        G.dot(p, BLUE, ms=7)
    G.dot(inside, GREEN, ms=7, z=6)
    G.dot(outside, RED, ms=6, z=6)

    put(G, Y, 0.16, 0.23, "(0, 8)", BLUE, ha="left")
    put(G, X, 0.05, 0.30, "(20, 0)", BLUE)
    put(G, inside, 0, -0.27, "(5, 5)", GREEN)
    put(G, outside, 0, 0.27, "(8, 5)", RED)

    put(G, (5.0, 1.65), 0, 0, "Inside", FG, weight="bold")
    put(G, (5.0, 0.95), 0, 0, "2x + 5y < 40", FG)
    put(G, (16.3, 3.25), 0, 0, "2x + 5y = 40", BLUE)
    put(G, (0, 3), 0.13, 0, "x = 0", BLUE, ha="left", weight="normal")
    put(G, (13.5, 0), 0, 0.24, "y = 0", BLUE, weight="normal")

    tx = G.p(11.6, 0)[0]
    ty = G.p(0, 9.55)[1]
    notes(F, tx, ty, [
        ("Test (5, 5):  2 · 5 + 5 · 5 = 35", GREEN, "bold"),
        ("35 < 40, so (5, 5) is inside", GREEN),
        None,
        ("Test (8, 5):  2 · 8 + 5 · 5 = 41", RED, "bold"),
        ("41 > 40, so (8, 5) is outside", RED),
    ], step=0.36)

    F.text(5, 0.25, "Inside: x > 0,  y > 0,  and 2x + 5y < 40", FG)
    return F


# ======================================================================
# Inequalities and absolute value
# ======================================================================
END_MS = 11
END_R = END_MS / 72 / 2


def endpoint(F, p, c, closed=True):
    F.dot(p, c=c, ms=END_MS, fill=closed, z=6)


class NumberLine:
    def __init__(self, F, y, lo, hi, labels=None, left=0.35, right=9.65,
                 holes=(), label_colors=None):
        self.F, self.y, self.lo, self.hi = F, y, lo, hi
        self.left, self.right = left + 0.38, right - 0.38
        self.holes = list(holes)
        self.cuts = [(self.x(h) - END_R - 0.015, self.x(h) + END_R + 0.015) for h in self.holes]
        # Base line, interrupted inside every open circle.
        a, b = left + 0.16, right - 0.16
        for i, (p, q) in enumerate(subtract_intervals(a, b, self.cuts)):
            F.line((p, y), (q, y), FG, lw=1.6, z=1.5, )
        F.arrow((left + 0.18, y), (left, y), FG, lw=1.6, style="-|>", z=1.5)
        F.arrow((right - 0.18, y), (right, y), FG, lw=1.6, style="-|>", z=1.5)
        if labels is None:
            labels = list(range(math.ceil(lo), math.floor(hi) + 1))
        label_colors = label_colors or {}
        for v in labels:
            X = self.x(v)
            if any(abs(v - h) < 1e-8 for h in self.holes):
                F.line((X, y - END_R - 0.06), (X, y - END_R - 0.01), FG, lw=1.3, z=2)
            else:
                F.line((X, y - 0.08), (X, y + 0.08), FG, lw=1.3, z=2)
            F.text(X, y - 0.30, n(v), label_colors.get(v, FG),
                   weight="bold" if v in label_colors else "normal")

    def x(self, v):
        return self.left + (v - self.lo) / (self.hi - self.lo) * (self.right - self.left)

    def solution(self, a=None, b=None, closed_a=False, closed_b=False, c=BLUE):
        F, y = self.F, self.y
        xa = self.left - 0.22 if a is None else self.x(a)
        xb = self.right + 0.22 if b is None else self.x(b)
        start = xa + (END_R if a is not None and not closed_a else 0)
        end = xb - (END_R if b is not None and not closed_b else 0)
        if b is None:
            F.arrow((start, y), (xb, y), c, lw=4.2, style="-|>", z=3)
        elif a is None:
            F.arrow((end, y), (xa, y), c, lw=4.2, style="-|>", z=3)
        else:
            F.line((start, y), (end, y), c, lw=4.2, z=3)
        if a is not None:
            endpoint(F, (xa, y), c, closed_a)
        if b is not None:
            endpoint(F, (xb, y), c, closed_b)

    def span(self, a, b, s, height=0.55, c=BLUE, start_arrow=True, end_arrow=True):
        F, y = self.F, self.y
        xa, xb = self.x(a), self.x(b)
        Y = y + height
        F.line((xa, y + 0.15), (xa, Y), c, lw=1.2, ls=(0, (3, 3)), z=1)
        F.line((xb, y + 0.15), (xb, Y), c, lw=1.2, ls=(0, (3, 3)), z=1)
        style = "<->" if start_arrow and end_arrow else ("->" if end_arrow else ("<-" if start_arrow else "-"))
        F.arrow((xa, Y), (xb, Y), c, lw=2.2, style=style, z=3)
        if s:
            F.text((xa + xb) / 2, Y + 0.26, s, c, weight="bold")


@figure("in-abs-distance")
def f_abs_distance():
    F = Fig(5.65, "Absolute value is distance on the number line")

    F.head(0.4, 4.90, "|x − 3| is the distance from x to 3", BLUE, ha="left")
    A = NumberLine(F, 3.55, -1, 9, label_colors={3: ORANGE, 8: BLUE})
    A.span(3, 8, "|8 − 3| = 5", height=0.48, c=BLUE)
    F.dot((A.x(3), A.y), ORANGE, ms=9, z=5)
    F.dot((A.x(8), A.y), BLUE, ms=9, z=5)
    F.text(A.x(3), A.y + 0.76, "3", ORANGE, weight="bold")
    F.text(A.x(8), A.y + 0.76, "x = 8", BLUE, weight="bold")
    F.text(5, 2.88, "For x = 8, count 5 steps: 8 is 5 units to the right of 3.", FG)

    F.head(0.4, 2.30, "|x + 25| is the distance from x to −25", GREEN, ha="left")
    # A single generic point x; the lesson does not assign it a numerical value.
    B = NumberLine(F, 0.95, -28, -18,
                   labels=list(range(-28, -17)),
                   label_colors={-25: ORANGE})
    B.span(-25, -21, "|x + 25|", height=0.48, c=GREEN)
    F.dot((B.x(-25), B.y), ORANGE, ms=9, z=5)
    F.dot((B.x(-21), B.y), GREEN, ms=9, z=5)
    F.text(B.x(-25), B.y + 0.76, "−25", ORANGE, weight="bold")
    F.text(B.x(-21), B.y + 0.76, "x", GREEN, weight="bold")
    F.text(5, 0.25, "Rewrite the inside: x + 25 = x − (−25)", FG)
    return F


@figure("in-absolute-value")
def f_absolute():
    F = Fig(4.55, "Absolute value: center and distance")
    F.text(5, 3.78, "|x + 4| > 1", FG, weight="bold")
    F.text(5, 3.39, "x is more than 1 unit away from −4", FG)

    N = NumberLine(F, 1.65, -8, 5, holes=(-5, -3),
                   label_colors={-4: ORANGE, -5: BLUE, -3: BLUE})
    N.solution(a=None, b=-5, closed_b=False, c=BLUE)
    N.solution(a=-3, b=None, closed_a=False, c=BLUE)
    y = N.y

    # Diamond distinguishes the center from the solution endpoints.
    F.ax.plot([N.x(-4)], [y], marker="D", color=ORANGE, ms=7, zorder=6, linestyle="None")

    top = y + 0.88
    for v in (-5, -4, -3):
        F.line((N.x(v), y + 0.15), (N.x(v), top), ORANGE,
               lw=1.0, ls=(0, (3, 3)), z=1)
    F.arrow((N.x(-4), top), (N.x(-5), top), ORANGE, lw=2.1, style="-|>")
    F.arrow((N.x(-4), top), (N.x(-3), top), ORANGE, lw=2.1, style="-|>")
    F.text(N.x(-4), top + 0.28, "1 unit left and 1 unit right", ORANGE, weight="bold")

    F.text((N.x(-8) + N.x(-5)) / 2, y + 0.36, "x < −5", BLUE, weight="bold")
    F.text(N.x(0.3), y + 0.36, "x > −3", BLUE, weight="bold")

    F.line((N.x(4), y + 0.14), (N.x(4), y + 0.66), FG, lw=1.0, ls=(0, (3, 3)), z=1)
    F.text(N.x(4), y + 0.88, "4 is not the center", FG)

    F.text(N.x(-4), y - 0.62, "Center: −4 (where x + 4 is 0)", ORANGE, weight="bold")
    F.text(N.x(-5) - 0.35, y - 0.95, "Left end: −4 − 1 = −5", FG, ha="right")
    F.text(N.x(-3) + 0.35, y - 0.95, "Right end: −4 + 1 = −3", FG, ha="left")

    F.dot((2.60, 0.30), BLUE, ms=END_MS, fill=False)
    F.text(2.83, 0.30, "Open circles: −5 and −3 are not included.", FG, ha="left")
    return F


@figure("in-linear")
def f_linear():
    F = Fig(7.35, "Graphing solutions of linear inequalities")

    def row_head(y, left, right, c):
        F.head(0.4, y, left, FG, ha="left")
        F.head(5.3, y, "Solution: " + right, c, ha="left")

    def callout(N, v, s, c):
        X = N.x(v)
        F.line((X, N.y + 0.14), (X, N.y + 0.30), c, lw=1.2, z=2)
        F.text(X, N.y + 0.47, s, c)

    # Example 1
    row_head(6.62, "6w − 1 > 2w + 9", "w > 5/2", BLUE)
    A = NumberLine(F, 5.55, 0, 6, holes=(2.5,), label_colors={3: GREEN})
    A.solution(a=2.5, closed_a=False, c=BLUE)
    callout(A, 2.5, "5/2: excluded", BLUE)
    F.dot((A.x(3), A.y), GREEN, ms=6.5, z=5)
    F.text(5, 4.88, "Check w = 3:   left side 17, right side 15;   17 > 15, true.", GREEN)

    # Example 2
    row_head(4.35, "−3x + 1 ≤ 10", "x ≥ −3", ORANGE)
    B = NumberLine(F, 3.28, -6, 2, label_colors={0: GREEN, -3: ORANGE})
    B.solution(a=-3, closed_a=True, c=ORANGE)
    callout(B, -3, "−3: included", ORANGE)
    F.dot((B.x(0), B.y), GREEN, ms=6.5, z=5)
    F.text(5, 2.61, "Check x = 0: the left side is 1, and 1 ≤ 10 is true.", GREEN)

    # Double inequality
    row_head(2.08, "−3 < 2x + 1 ≤ 7", "−2 < x ≤ 3", PURPLE)
    C = NumberLine(F, 1.02, -4, 5, holes=(-2,), label_colors={-2: PURPLE, 3: PURPLE})
    C.solution(a=-2, b=3, closed_a=False, closed_b=True, c=PURPLE)
    callout(C, -2, "−2: excluded", PURPLE)
    callout(C, 3, "3: included", PURPLE)

    F.dot((1.35, 0.25), FG, ms=END_MS, fill=False)
    F.text(1.57, 0.25, "Open: excluded (< or >)", FG, ha="left")
    F.dot((5.55, 0.25), FG, ms=END_MS, fill=True)
    F.text(5.77, 0.25, "Filled: included (≤ or ≥)", FG, ha="left")
    return F


from PIL import Image

def flatten_preview(path):
    """Give the transparent PNG preview the app's dark background."""
    im = Image.open(path).convert("RGBA")
    bg = Image.new("RGBA", im.size, BG)
    Image.alpha_composite(bg, im).convert("RGB").save(path)


if __name__ == "__main__":
    os.makedirs(os.path.join(HERE, "svg"), exist_ok=True)
    os.makedirs(os.path.join(HERE, "png"), exist_ok=True)
    ids = sys.argv[1:] or list(FIGS)
    bad = 0
    for fid in ids:
        F = FIGS[fid]()
        clear_grid(F)
        issues = export(F, fid, os.path.join(HERE, "svg", fid + ".svg"),
                        os.path.join(HERE, "png", fid + ".png"))
        flatten_preview(os.path.join(HERE, "png", fid + ".png"))
        print(("FAIL " if issues else "ok   ") + fid + ("  " + " | ".join(issues) if issues else ""))
        bad += bool(issues)
    print(f"{len(ids)} figures, {bad} with issues")
    sys.exit(1 if bad else 0)
