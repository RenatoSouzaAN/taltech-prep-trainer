"""Remaining lesson/Formulas figures in the same matplotlib style as fig_user.py."""
from __future__ import annotations

import numpy as np
from matplotlib.patches import Arc, Circle, FancyBboxPatch, Polygon, Rectangle, Wedge, Ellipse, FancyArrowPatch
from matplotlib.lines import Line2D

from common import (
    A,
    B,
    C,
    FG,
    G,
    R,
    FigSpec,
    ang,
    interior_wedge,
    lab,
    new_fig,
    right_square,
    setup,
    tick_marks,
)


def _tri_from_angles(ang_b, ang_c, base=6.0):
    """Place B at origin, C at (base,0), A from angles at B and C (degrees)."""
    ang_a = 180 - ang_b - ang_c
    Bb = np.array([0.0, 0.0])
    Cc = np.array([base, 0.0])
    BA = base * np.sin(np.radians(ang_c)) / np.sin(np.radians(ang_a))
    Aa = Bb + BA * np.array([np.cos(np.radians(ang_b)), np.sin(np.radians(ang_b))])
    return Aa, Bb, Cc


def _label_bisector(P, Q, R, dist):
    """Point along the interior angle bisector from P."""
    v1 = np.asarray(Q, float) - np.asarray(P, float)
    v2 = np.asarray(R, float) - np.asarray(P, float)
    v1 = v1 / (np.linalg.norm(v1) or 1)
    v2 = v2 / (np.linalg.norm(v2) or 1)
    b = v1 + v2
    b = b / (np.linalg.norm(b) or 1)
    return np.asarray(P, float) + dist * b


# ---------------------------------------------------------------------------
# Subject-level
# ---------------------------------------------------------------------------


def fig_ge_triangle_angles():
    """Formulas Types + angle-sum overview (one stacked figure)."""
    fig, axs = new_fig(2, 1, figsize=(11.5, 9.6), gridspec_kw={"height_ratios": [1.05, 1.0]})
    # Panel 1: 50-60-70 sum
    ax = axs[0]
    Aa, Bb, Cc = _tri_from_angles(50, 60, base=7.0)
    setup(ax, "Every triangle: angles add to 180°", xl=(-1.2, 8.2), yl=(-1.4, 5.6))
    ax.add_patch(Polygon([Aa, Bb, Cc], fill=False, ec=A, lw=2.6))
    for P, Q, R, col, r in [(Bb, Cc, Aa, A, 0.85), (Cc, Aa, Bb, B, 0.85), (Aa, Bb, Cc, C, 0.75)]:
        interior_wedge(ax, P, Q, R, r, col, 0.5)
    lab(ax, -0.45, -0.55, "B")
    lab(ax, Cc[0] + 0.15, -0.55, "C")
    lab(ax, Aa[0] + 0.35, Aa[1] - 0.15, "A")
    p50 = _label_bisector(Bb, Cc, Aa, 1.35)
    p60 = _label_bisector(Cc, Aa, Bb, 1.35)
    p70 = _label_bisector(Aa, Bb, Cc, 1.15)
    lab(ax, p50[0], p50[1], "50°", A, ha="center", va="center")
    lab(ax, p60[0], p60[1], "60°", B, ha="center", va="center")
    lab(ax, p70[0], p70[1], "70°", C, ha="center", va="center")
    lab(ax, 3.5, -1.15, "50° + 60° + 70° = 180°", FG, ha="center", fontsize=13)

    # Panel 2: types — isosceles / equilateral / right in one row
    ax = axs[1]
    setup(ax, "Types", xl=(-0.5, 16.5), yl=(-1.2, 6.5))

    # Tall isosceles 40/70/70
    side = 5.2
    base = side * np.sin(np.radians(40)) / np.sin(np.radians(70))
    B1 = np.array([0.6, 0.6])
    C1 = np.array([0.6 + base, 0.6])
    A1 = B1 + side * np.array([np.cos(np.radians(70)), np.sin(np.radians(70))])
    ax.add_patch(Polygon([A1, B1, C1], fill=False, ec=A, lw=2.4))
    tick_marks(ax, A1, B1, 2, A, span=0.18, spacing=0.1)
    tick_marks(ax, A1, C1, 2, A, span=0.18, spacing=0.1)
    for P, Q, R in [(B1, C1, A1), (C1, A1, B1), (A1, B1, C1)]:
        interior_wedge(ax, P, Q, R, 0.55, A, 0.4)
    lab(ax, B1[0] - 0.55, B1[1] + 0.55, "70°", A)
    lab(ax, C1[0] + 0.15, C1[1] + 0.55, "70°", A)
    p40 = _label_bisector(A1, B1, C1, 0.95)
    lab(ax, p40[0], p40[1], "40°", A, ha="center", va="center")
    lab(ax, (B1[0] + C1[0]) / 2, -0.55, "isosceles", A, ha="center")

    # Equilateral
    s = 4.2
    h = s * np.sqrt(3) / 2
    cx = 7.6
    Lpt = np.array([cx - s / 2, 0.6])
    Rpt = np.array([cx + s / 2, 0.6])
    top = np.array([cx, 0.6 + h])
    ax.add_patch(Polygon([top, Lpt, Rpt], fill=False, ec=B, lw=2.4))
    tick_marks(ax, top, Lpt, 3, B, span=0.16, spacing=0.09)
    tick_marks(ax, top, Rpt, 3, B, span=0.16, spacing=0.09)
    tick_marks(ax, Lpt, Rpt, 3, B, span=0.16, spacing=0.09)
    for P, Q, R in [(Lpt, Rpt, top), (Rpt, top, Lpt), (top, Lpt, Rpt)]:
        interior_wedge(ax, P, Q, R, 0.5, B, 0.4)
    lab(ax, Lpt[0] - 0.65, Lpt[1] + 0.55, "60°", B)
    lab(ax, Rpt[0] + 0.2, Rpt[1] + 0.55, "60°", B)
    p60e = _label_bisector(top, Lpt, Rpt, 0.9)
    lab(ax, p60e[0], p60e[1], "60°", B, ha="center", va="center")
    lab(ax, cx, -0.55, "equilateral", B, ha="center")

    # Right 30-60-90
    short, long = 3.2, 3.2 * np.sqrt(3)
    ox, oy = 12.2, 0.6
    V = np.array([ox, oy])
    Top = np.array([ox, oy + short])
    Far = np.array([ox + long, oy])
    ax.plot([V[0], Top[0]], [V[1], Top[1]], color=C, lw=2.4)
    ax.plot([V[0], Far[0]], [V[1], Far[1]], color=C, lw=2.4)
    ax.plot([Top[0], Far[0]], [Top[1], Far[1]], color=C, lw=2.4)
    right_square(ax, V, size=0.28, along=0, up=90)
    lab(ax, ox + 0.45, oy + 0.45, "90°", C)
    p60r = _label_bisector(Top, V, Far, 0.85)
    lab(ax, p60r[0], p60r[1], "60°", C, ha="center", va="center")
    lab(ax, Far[0] - 0.55, Far[1] + 0.45, "30°", C)
    lab(ax, (ox + Far[0]) / 2, -0.55, "right", C, ha="center")

    fig.tight_layout()
    return FigSpec("ge-triangle-angles", fig)


def fig_ge_pythagorean():
    fig, ax = new_fig(1, 1, figsize=(9.2, 7.0))
    ax = ax if not hasattr(ax, "flatten") else ax
    # Large 3-4-5 filling the panel; steps under the drawing.
    setup(ax, "Right triangle 3-4-5", xl=(-0.8, 8.6), yl=(-2.6, 6.4))
    u = 1.95
    a, b = 3 * u, 4 * u
    ox, oy = 1.1, 0.85
    V = np.array([ox, oy])
    Top = np.array([ox, oy + a])
    Far = np.array([ox + b, oy])
    ax.add_patch(Polygon([V, Top, Far], fill=False, ec=A, lw=3.2))
    right_square(ax, V, size=0.4, along=0, up=90)
    lab(ax, ox - 0.8, oy + a / 2, "a = 3", B, ha="center", va="center", fontsize=14)
    lab(ax, ox + b / 2, oy - 0.5, "b = 4", B, ha="center", fontsize=14)
    lab(ax, ox + b / 2 + 0.5, oy + a / 2 + 0.15, "c = 5", C, fontsize=14)
    lab(ax, 4.5, -1.0, "a² + b² = c²", FG, fontsize=14, fontweight="bold", ha="center")
    lab(ax, 4.5, -1.5, "3² + 4² = 9 + 16", FG, fontsize=12, ha="center")
    lab(ax, 4.5, -1.9, "9 + 16 = 25", FG, fontsize=12, ha="center")
    lab(ax, 4.5, -2.3, "25 = 5², so c = 5  ·  c is the hypotenuse (opposite the 90°)", C, fontsize=12, ha="center")
    fig.tight_layout()
    return FigSpec("ge-pythagorean", fig)


def fig_ge_triangle_area():
    fig, ax = new_fig(1, 1, figsize=(10.5, 6.2))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Area = ½ · base · height", xl=(-1, 10), yl=(-1.2, 6.5))
    B0 = np.array([1.0, 1.0])
    C0 = np.array([8.0, 1.0])
    A0 = np.array([4.2, 5.2])
    foot = np.array([4.2, 1.0])
    ax.add_patch(Polygon([A0, B0, C0], fill=False, ec=A, lw=2.6))
    ax.plot([A0[0], foot[0]], [A0[1], foot[1]], color=C, lw=2.2, ls="--")
    right_square(ax, foot, size=0.28, along=0, up=90)
    ax.plot([B0[0], C0[0]], [B0[1], C0[1]], color=B, lw=3.0)
    lab(ax, 4.5, 0.35, "base b", B, ha="center")
    lab(ax, 4.55, 3.0, "height h", C)
    lab(ax, A0[0] - 0.3, A0[1] + 0.25, "A")
    lab(ax, B0[0] - 0.35, B0[1] - 0.35, "B")
    lab(ax, C0[0] + 0.15, C0[1] - 0.35, "C")
    fig.tight_layout()
    return FigSpec("ge-triangle-area", fig)


def fig_ge_similar_triangles():
    fig, axs = new_fig(1, 2, figsize=(12.0, 6.4))
    for ax, scale, title in [(axs[0], 1.0, "Triangle ABC"), (axs[1], 1.6, "Similar A'B'C'")]:
        Aa, Bb, Cc = _tri_from_angles(50, 70, base=4.0 * scale)
        pad = 1.0 * scale
        setup(ax, title, xl=(-pad, Cc[0] + pad), yl=(-pad, Aa[1] + 1.2 * pad))
        ax.add_patch(Polygon([Aa, Bb, Cc], fill=False, ec=A if scale == 1 else B, lw=2.5))
        for P, Q, R, col in [(Bb, Cc, Aa, C), (Cc, Aa, Bb, C), (Aa, Bb, Cc, C)]:
            interior_wedge(ax, P, Q, R, 0.45 * scale, col, 0.45)
        lab(ax, Bb[0] - 0.25, Bb[1] - 0.35, "B" if scale == 1 else "B'")
        lab(ax, Cc[0] + 0.1, Cc[1] - 0.35, "C" if scale == 1 else "C'")
        lab(ax, Aa[0] + 0.2, Aa[1] - 0.15, "A" if scale == 1 else "A'")
        lab(ax, (Bb[0] + Cc[0]) / 2, -0.55 * scale, f"scale x{scale:g}", FG, ha="center")
    fig.subplots_adjust(top=0.88, wspace=0.25)
    fig.tight_layout()
    return FigSpec("ge-similar-triangles", fig)


def fig_ge_quadrilaterals():
    fig, axs = new_fig(1, 2, figsize=(12.0, 5.8))
    ax = axs[0]
    setup(ax, "Rectangle / square corners", xl=(-0.5, 6.5), yl=(-0.8, 5.0))
    ax.add_patch(Rectangle((0.8, 0.8), 4.2, 2.8, fill=False, ec=A, lw=2.5))
    for xy, along, up in [((0.8, 0.8), 0, 90), ((5.0, 0.8), 90, 180), ((5.0, 3.6), 180, 270), ((0.8, 3.6), 270, 360)]:
        right_square(ax, np.array(xy), size=0.28, along=along % 360, up=up % 360)
    lab(ax, 2.9, 2.2, "4 right angles\nsum = 360°", FG, ha="center", va="center")

    ax = axs[1]
    setup(ax, "Any quadrilateral", xl=(-0.5, 6.5), yl=(-0.8, 5.0))
    pts = [(1.0, 1.0), (5.2, 0.7), (4.6, 3.8), (0.7, 3.2)]
    ax.add_patch(Polygon(pts, fill=False, ec=B, lw=2.5))
    lab(ax, 2.9, 2.0, "angles sum\nto 360°", FG, ha="center")
    fig.tight_layout()
    return FigSpec("ge-quadrilaterals", fig)


def fig_ge_polygon_angles():
    fig, ax = new_fig(1, 1, figsize=(10.0, 7.0))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Regular pentagon — interior angles", xl=(-2.2, 2.2), yl=(-2.4, 2.6))
    n = 5
    ang0 = 90 + 180 / n
    pts = [
        (np.cos(np.radians(ang0 + i * 360 / n)), np.sin(np.radians(ang0 + i * 360 / n)))
        for i in range(n)
    ]
    ax.add_patch(Polygon(pts, fill=False, ec=A, lw=2.6))
    # one interior angle mark near a vertex
    V = np.array(pts[0])
    Q, R = np.array(pts[1]), np.array(pts[-1])
    interior_wedge(ax, V, Q, R, 0.35, C, 0.5)
    p = _label_bisector(V, Q, R, 0.55)
    lab(ax, p[0], p[1], "108°", C, ha="center", va="center")
    lab(ax, 0, -2.15, "(n−2)·180° = 3·180° = 540°\neach = 540°/5 = 108°", FG, ha="center", fontsize=12)
    fig.tight_layout()
    return FigSpec("ge-polygon-angles", fig)


def fig_ge_circles():
    """Large circle parts: radius, diameter, chord, arc — carefully labeled."""
    fig, ax = new_fig(1, 1, figsize=(8.6, 8.2))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Radius, diameter, chord, arc", xl=(-3.0, 3.2), yl=(-3.05, 3.25))
    r = 2.75
    ax.add_patch(Circle((0, 0), r, fill=False, ec=FG, lw=2.4))
    ax.plot(0, 0, "o", color=B, ms=8, zorder=5)

    # Diameter along ~110° — clear of horizontal radius; label stays off the stroke
    th_d = np.radians(110)
    d0 = r * np.array([np.cos(th_d), np.sin(th_d)])
    d1 = -d0
    ax.plot([d0[0], d1[0]], [d0[1], d1[1]], color=C, lw=2.2, zorder=2)
    # Offset label along the normal to the diameter (SW open half)
    nrm = np.array([-np.sin(th_d), np.cos(th_d)])
    # choose the normal pointing roughly southwest
    if nrm[0] > 0:
        nrm = -nrm
    lab(ax, *(1.45 * nrm), "d = 2r", C, fontsize=13, ha="center", va="center")

    # Radius along 0°
    ax.plot([0, r], [0, 0], color=A, lw=2.8, zorder=3)
    lab(ax, r * 0.62, -0.48, "r", A, fontsize=14, ha="center")

    # Center label in the open NE pocket (between radius at 0° and diameter ~110°)
    lab(ax, 1.15, 0.55, "center", FG, fontsize=12, ha="left")

    # Chord + short top arc; arc label sits beside the arc on the right
    ch_y = 1.65
    half = np.sqrt(max(r * r - ch_y * ch_y, 0.01))
    ax.plot([-half, half], [ch_y, ch_y], color=B, lw=2.4, zorder=3)
    lab(ax, 0, ch_y - 0.45, "chord", B, ha="center", fontsize=12)
    t1 = np.degrees(np.arctan2(ch_y, -half))
    t2 = np.degrees(np.arctan2(ch_y, half))
    ax.add_patch(Arc((0, 0), 2 * r, 2 * r, theta1=t1, theta2=t2, color=C, lw=2.8))
    lab(ax, half + 0.15, ch_y + 0.55, "arc", C, fontsize=12, ha="left")

    fig.tight_layout()
    return FigSpec("ge-circles", fig)


def fig_ge_solids():
    fig, axs = new_fig(1, 2, figsize=(12.0, 5.8))
    # Cube (isometric-ish)
    ax = axs[0]
    setup(ax, "Cube", xl=(-0.5, 5.5), yl=(-0.5, 5.5))
    o = np.array([1.0, 1.2])
    ex, ey, ez = np.array([2.4, 0]), np.array([0.9, 0.9]), np.array([0, 2.4])
    faces = [
        [o, o + ex, o + ex + ey, o + ey],
        [o + ey, o + ey + ex, o + ey + ex + ez, o + ey + ez],
        [o + ex, o + ex + ey, o + ex + ey + ez, o + ex + ez],
    ]
    for f in faces:
        ax.add_patch(Polygon(f, fill=False, ec=A, lw=2.2))
    # hidden edges dashed
    ax.plot([o[0], (o + ez)[0]], [o[1], (o + ez)[1]], color=FG, lw=1.2, ls=":")
    ax.plot([(o + ez)[0], (o + ez + ex)[0]], [(o + ez)[1], (o + ez + ex)[1]], color=FG, lw=1.2, ls=":")
    ax.plot([(o + ez)[0], (o + ez + ey)[0]], [(o + ez)[1], (o + ez + ey)[1]], color=FG, lw=1.2, ls=":")
    lab(ax, 2.5, 0.3, "edge length s", FG, ha="center")

    # Cylinder
    ax = axs[1]
    setup(ax, "Cylinder", xl=(-0.5, 5.5), yl=(-0.5, 5.5))
    ax.add_patch(Ellipse((2.5, 4.0), 3.2, 0.9, fill=False, ec=B, lw=2.2))
    ax.add_patch(Ellipse((2.5, 1.2), 3.2, 0.9, fill=False, ec=B, lw=2.2))
    ax.plot([0.9, 0.9], [1.2, 4.0], color=B, lw=2.2)
    ax.plot([4.1, 4.1], [1.2, 4.0], color=B, lw=2.2)
    lab(ax, 2.5, 0.25, "radius r · height h", FG, ha="center")
    fig.tight_layout()
    return FigSpec("ge-solids", fig)


def fig_cg_points_distance():
    fig, ax = new_fig(1, 1, figsize=(10.5, 7.0))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Distance between A(1,1) and B(4,5)", xl=(-0.5, 7.5), yl=(-0.5, 7.0), aspect="equal")
    # axes
    ax.annotate("", xy=(7.2, 0), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=1.5))
    ax.annotate("", xy=(0, 6.5), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=1.5))
    A_ = np.array([1.0, 1.0])
    B_ = np.array([4.0, 5.0])
    ax.plot([A_[0], B_[0]], [A_[1], B_[1]], color=A, lw=2.5)
    ax.plot([A_[0], B_[0]], [A_[1], A_[1]], color=B, lw=1.8, ls="--")
    ax.plot([B_[0], B_[0]], [A_[1], B_[1]], color=C, lw=1.8, ls="--")
    ax.plot(*A_, "o", color=B, ms=8)
    ax.plot(*B_, "o", color=C, ms=8)
    lab(ax, 0.55, 0.55, "A(1,1)")
    lab(ax, 4.2, 5.15, "B(4,5)")
    lab(ax, 2.5, 0.55, "Δx = 3", B, ha="center")
    lab(ax, 4.35, 3.0, "Δy = 4", C)
    lab(ax, 5.4, 3.2, "d = √(3²+4²)\n= √25 = 5", FG, fontsize=12)
    fig.tight_layout()
    return FigSpec("cg-points-distance", fig)


def fig_cg_lines_slope():
    fig, ax = new_fig(1, 1, figsize=(10.0, 6.5))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Slope = rise / run", xl=(-0.5, 8.5), yl=(-0.5, 6.5), aspect="equal")
    ax.annotate("", xy=(8.2, 0), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=1.4))
    ax.annotate("", xy=(0, 6.2), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=1.4))
    P = np.array([1.5, 1.5])
    Q = np.array([1.5 + 4, 1.5 + 3])
    ax.plot([P[0], Q[0]], [P[1], Q[1]], color=A, lw=2.6)
    ax.plot([P[0], Q[0]], [P[1], P[1]], color=B, lw=2.0)
    ax.plot([Q[0], Q[0]], [P[1], Q[1]], color=C, lw=2.0)
    ax.plot(*P, "o", color=FG, ms=7)
    ax.plot(*Q, "o", color=FG, ms=7)
    lab(ax, 3.5, 1.15, "run = 4", B, ha="center")
    lab(ax, 5.75, 3.0, "rise = 3", C)
    lab(ax, 6.4, 5.2, "m = 3/4", FG, fontsize=14)
    fig.tight_layout()
    return FigSpec("cg-lines-slope", fig)


def fig_in_linear():
    fig, ax = new_fig(1, 1, figsize=(11.0, 3.2))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Solution of x > 2", xl=(-1, 11), yl=(-1.2, 1.8), aspect="auto")
    ax.annotate("", xy=(10.5, 0), xytext=(0.3, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=2))
    for x, lab_ in [(1, "1"), (2, "2"), (3, "3"), (4, "4"), (5, "5")]:
        ax.plot([x * 1.6, x * 1.6], [-0.12, 0.12], color=FG, lw=1.5)
        lab(ax, x * 1.6, -0.55, lab_, ha="center")
    # open circle at 2, ray to the right
    ax.plot(2 * 1.6, 0, "o", mfc="none", mec=A, ms=12, mew=2.2, zorder=5)
    ax.annotate("", xy=(10.0, 0), xytext=(2 * 1.6 + 0.15, 0), arrowprops=dict(arrowstyle="->", color=A, lw=3))
    lab(ax, 6.5, 0.9, "x > 2  (open circle → not including 2)", A, ha="center")
    fig.tight_layout()
    return FigSpec("in-linear", fig)


def fig_in_absolute_value():
    fig, ax = new_fig(1, 1, figsize=(11.0, 3.4))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "|x| = distance from 0", xl=(-6, 6), yl=(-1.4, 1.8), aspect="auto")
    ax.annotate("", xy=(5.5, 0), xytext=(-5.5, 0), arrowprops=dict(arrowstyle="<->", color=FG, lw=2))
    for x in range(-4, 5):
        ax.plot([x, x], [-0.12, 0.12], color=FG, lw=1.4)
        lab(ax, x, -0.55, str(x), ha="center", fontsize=10)
    ax.plot(0, 0, "o", color=B, ms=9, zorder=5)
    ax.plot([-3, 3], [0.55, 0.55], color=A, lw=2.5)
    ax.plot([-3, -3], [0.35, 0.75], color=A, lw=2)
    ax.plot([3, 3], [0.35, 0.75], color=A, lw=2)
    lab(ax, 0, 1.15, "|−3| = |3| = 3", A, ha="center", fontsize=13)
    fig.tight_layout()
    return FigSpec("in-absolute-value", fig)


def fig_pr_sets_venn():
    fig, ax = new_fig(1, 1, figsize=(9.5, 6.5))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Sets A and B", xl=(-3.2, 3.2), yl=(-2.6, 2.8))
    ax.add_patch(Circle((-0.85, 0), 1.6, fill=True, fc=A, alpha=0.25, ec=A, lw=2.2))
    ax.add_patch(Circle((0.85, 0), 1.6, fill=True, fc=B, alpha=0.25, ec=B, lw=2.2))
    lab(ax, -1.7, 1.85, "A", A, fontsize=14)
    lab(ax, 1.55, 1.85, "B", B, fontsize=14)
    lab(ax, 0, 0, "A ∩ B", FG, ha="center", va="center", fontsize=12)
    lab(ax, 0, -2.25, "A ∪ B = everything in A or B (or both)", FG, ha="center", fontsize=11)
    fig.tight_layout()
    return FigSpec("pr-sets-venn", fig)


def fig_st_boxplot_percentiles():
    fig, ax = new_fig(1, 1, figsize=(11.0, 4.0))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Boxplot and percentiles", xl=(0, 12), yl=(-1.5, 3.2), aspect="auto")
    # whiskers and box: min=1.5, Q1=3.5, med=5.5, Q3=8, max=10.5
    y = 1.2
    ax.plot([1.5, 3.5], [y, y], color=FG, lw=2)
    ax.plot([8, 10.5], [y, y], color=FG, lw=2)
    ax.add_patch(Rectangle((3.5, y - 0.55), 4.5, 1.1, fill=False, ec=A, lw=2.4))
    ax.plot([5.5, 5.5], [y - 0.55, y + 0.55], color=B, lw=2.6)
    for x, t in [(1.5, "min"), (3.5, "Q1"), (5.5, "med"), (8.0, "Q3"), (10.5, "max")]:
        ax.plot([x, x], [y - 0.12, y + 0.12], color=FG, lw=1.5)
        lab(ax, x, -0.35, t, ha="center", fontsize=11)
    lab(ax, 5.5, 2.5, "box = middle 50% of the data", FG, ha="center")
    fig.tight_layout()
    return FigSpec("st-boxplot-percentiles", fig)


def fig_st_range_quartiles():
    fig, ax = new_fig(1, 1, figsize=(11.0, 3.6))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Range and IQR", xl=(0, 12), yl=(-1.6, 2.8), aspect="auto")
    ax.annotate("", xy=(11, 0.8), xytext=(1, 0.8), arrowprops=dict(arrowstyle="<->", color=A, lw=2.2))
    lab(ax, 6, 1.55, "range = max − min", A, ha="center")
    ax.annotate("", xy=(8, 0.0), xytext=(3.5, 0.0), arrowprops=dict(arrowstyle="<->", color=C, lw=2.2))
    lab(ax, 5.75, -0.75, "IQR = Q3 − Q1", C, ha="center")
    for x, t in [(1, "min"), (3.5, "Q1"), (8, "Q3"), (11, "max")]:
        ax.plot([x, x], [0.65, 0.95], color=FG, lw=1.4)
        lab(ax, x, 0.25 if t in ("Q1", "Q3") else 1.95, t, ha="center", fontsize=10)
    fig.tight_layout()
    return FigSpec("st-range-quartiles", fig)


def fig_st_normal():
    fig, ax = new_fig(1, 1, figsize=(11.0, 6.5))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Normal curve bands", xl=(-3.6, 3.6), yl=(-0.35, 1.35), aspect="auto")
    z = np.linspace(-3.4, 3.4, 400)
    y = np.exp(-0.5 * z * z) / np.sqrt(2 * np.pi) * 2.2  # scaled for drawing
    # shade ±2σ then ±σ
    z2 = np.linspace(-2, 2, 200)
    y2 = np.exp(-0.5 * z2 * z2) / np.sqrt(2 * np.pi) * 2.2
    ax.fill_between(z2, 0, y2, color=B, alpha=0.15)
    z1 = np.linspace(-1, 1, 120)
    y1 = np.exp(-0.5 * z1 * z1) / np.sqrt(2 * np.pi) * 2.2
    ax.fill_between(z1, 0, y1, color=C, alpha=0.35)
    ax.plot(z, y, color=A, lw=2.4)
    for xv, sty in [(-2, ":"), (-1, "--"), (0, "-"), (1, "--"), (2, ":")]:
        ax.plot([xv, xv], [0, np.exp(-0.5 * xv * xv) / np.sqrt(2 * np.pi) * 2.2], color=FG, lw=1.2, ls=sty)
    ax.plot([-3.4, 3.4], [0, 0], color=FG, lw=1.2)
    lab(ax, 0, -0.18, "μ", B, ha="center")
    lab(ax, -1, -0.18, "μ−σ", C, ha="center", fontsize=10)
    lab(ax, 1, -0.18, "μ+σ", C, ha="center", fontsize=10)
    lab(ax, -2, -0.32, "μ−2σ", FG, ha="center", fontsize=10)
    lab(ax, 2, -0.32, "μ+2σ", FG, ha="center", fontsize=10)
    # 68% ABOVE the peak with padding — not on the curve
    peak = np.exp(0) / np.sqrt(2 * np.pi) * 2.2
    lab(ax, 0, peak + 0.38, "68%", C, ha="center", fontsize=13, fontweight="bold")
    lab(ax, -2.7, 0.62, "95%", FG, fontsize=12)
    fig.tight_layout()
    return FigSpec("st-normal", fig)


def fig_st_standard_deviation():
    fig, ax = new_fig(1, 1, figsize=(11.0, 4.2))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Standard deviation σ — typical spread from the mean", xl=(-0.5, 11), yl=(-1.4, 3.0), aspect="auto")
    xs = [1.2, 2.0, 2.8, 3.6, 4.5, 5.5, 6.4, 7.2, 8.0, 8.8]
    ys = [0.9] * len(xs)
    ax.plot(xs, ys, "o", color=A, ms=9)
    mu = 5.0
    ax.plot([mu, mu], [0.2, 1.55], color=B, lw=2.2)
    lab(ax, mu, 2.55, "mean μ", B, ha="center")
    ax.annotate("", xy=(mu + 2.4, 1.65), xytext=(mu + 0.08, 1.65), arrowprops=dict(arrowstyle="<->", color=C, lw=2))
    lab(ax, mu + 1.25, 1.95, "about 1σ", C, ha="center")
    fig.tight_layout()
    return FigSpec("st-standard-deviation", fig)


def fig_fr_ratios():
    fig, ax = new_fig(1, 1, figsize=(10.5, 3.8))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Ratio 2 : 3 as a bar of 5 equal parts", xl=(-0.5, 11), yl=(-1.2, 2.8), aspect="auto")
    # 2 blue + 3 orange
    for i in range(2):
        ax.add_patch(Rectangle((1 + i * 1.6, 0.6), 1.5, 1.1, facecolor=A, edgecolor=FG, lw=1.5, alpha=0.85))
    for i in range(3):
        ax.add_patch(Rectangle((1 + (2 + i) * 1.6, 0.6), 1.5, 1.1, facecolor=B, edgecolor=FG, lw=1.5, alpha=0.85))
    lab(ax, 2.55, 2.2, "2 parts", A, ha="center")
    lab(ax, 7.0, 2.2, "3 parts", B, ha="center")
    lab(ax, 5.0, -0.55, "total 5 parts  ·  dogs:cats = 2:3", FG, ha="center")
    fig.tight_layout()
    return FigSpec("fr-ratios", fig)


# ---------------------------------------------------------------------------
# Rule-level
# ---------------------------------------------------------------------------


def fig_ge_triangle_opposite():
    fig, ax = new_fig(1, 1, figsize=(9.5, 6.8))
    ax = ax if not hasattr(ax, "flatten") else ax
    Aa, Bb, Cc = _tri_from_angles(55, 65, base=6.5)
    setup(ax, "Side opposite an angle", xl=(-1.0, 7.5), yl=(-1.2, 5.8))
    ax.add_patch(Polygon([Aa, Bb, Cc], fill=False, ec=FG, lw=2.5))
    ax.plot([Bb[0], Cc[0]], [Bb[1], Cc[1]], color=A, lw=3.2)
    interior_wedge(ax, Aa, Bb, Cc, 0.7, A, 0.5)
    lab(ax, Aa[0] + 0.3, Aa[1] - 0.2, "A")
    lab(ax, Bb[0] - 0.35, Bb[1] - 0.4, "B")
    lab(ax, Cc[0] + 0.15, Cc[1] - 0.4, "C")
    lab(ax, (Bb[0] + Cc[0]) / 2, -0.7, "side BC opposite angle A", A, ha="center")
    fig.tight_layout()
    return FigSpec("ge-triangle-opposite", fig)


def fig_ge_angles_facts():
    fig, axs = new_fig(1, 3, figsize=(14.5, 5.6))
    # straight line
    ax = axs[0]
    setup(ax, "On a straight line", xl=(-0.5, 4.5), yl=(-1.0, 3.4))
    ax.plot([-0.2, 4.2], [1.0, 1.0], color=FG, lw=2.4)
    ax.plot([2, 2 + 1.2 * np.cos(np.radians(55))], [1, 1 + 1.2 * np.sin(np.radians(55))], color=A, lw=2.2)
    ax.add_patch(Wedge((2, 1), 0.55, 0, 55, color=A, alpha=0.45))
    ax.add_patch(Wedge((2, 1), 0.55, 55, 180, color=B, alpha=0.45))
    lab(ax, 2.7, 1.25, "r", A)
    lab(ax, 1.15, 1.35, "s", B)
    lab(ax, 2.0, -0.55, "r + s = 180°", FG, ha="center")

    # around a point
    ax = axs[1]
    setup(ax, "Around a point", xl=(-2.4, 2.4), yl=(-2.6, 2.6))
    wedges = [(0, 90, A), (90, 180, B), (180, 270, C), (270, 360, R)]
    for t1, t2, col in wedges:
        ax.add_patch(Wedge((0, 0), 1.4, t1, t2, color=col, alpha=0.45))
    ax.plot(0, 0, "o", color=FG, ms=6)
    lab(ax, 0, -2.25, "sum = 360°", FG, ha="center")

    # vertical angles
    ax = axs[2]
    setup(ax, "Vertical angles", xl=(-2.4, 2.4), yl=(-2.6, 2.6))
    ax.plot([-2, 2], [-1.2, 1.2], color=FG, lw=2.2)
    ax.plot([-2, 2], [1.2, -1.2], color=FG, lw=2.2)
    ax.add_patch(Wedge((0, 0), 0.7, np.degrees(np.arctan2(1.2, 2)), np.degrees(np.arctan2(-1.2, 2)), color=A, alpha=0.5))
    # opposite wedge
    ax.add_patch(Wedge((0, 0), 0.7, 180 + np.degrees(np.arctan2(1.2, 2)), 180 + np.degrees(np.arctan2(-1.2, 2)), color=A, alpha=0.5))
    lab(ax, 0.95, 0.15, "equal", A)
    fig.subplots_adjust(top=0.86, wspace=0.3)
    fig.tight_layout()
    return FigSpec("ge-angles-facts", fig)


def fig_ge_pythag_legs():
    fig, ax = new_fig(1, 1, figsize=(9.0, 6.5))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Legs and hypotenuse", xl=(-1, 8), yl=(-1.2, 6.5))
    V = np.array([1.5, 1.2])
    Top = np.array([1.5, 5.0])
    Far = np.array([6.5, 1.2])
    ax.plot([V[0], Top[0]], [V[1], Top[1]], color=A, lw=2.8)
    ax.plot([V[0], Far[0]], [V[1], Far[1]], color=A, lw=2.8)
    ax.plot([Top[0], Far[0]], [Top[1], Far[1]], color=C, lw=2.8)
    right_square(ax, V, size=0.35, along=0, up=90)
    lab(ax, 0.55, 3.1, "leg", A)
    lab(ax, 3.8, 0.55, "leg", A, ha="center")
    lab(ax, 4.4, 3.6, "hypotenuse", C)
    fig.tight_layout()
    return FigSpec("ge-pythag-legs", fig)


def fig_ge_special_triangles():
    fig, axs = new_fig(1, 2, figsize=(12.5, 5.8))
    # 45-45-90
    ax = axs[0]
    setup(ax, "45°–45°–90°", xl=(-0.8, 5.5), yl=(-0.8, 5.5))
    V = np.array([0.8, 0.8])
    Top = np.array([0.8, 4.2])
    Far = np.array([4.2, 0.8])
    ax.add_patch(Polygon([V, Top, Far], fill=False, ec=A, lw=2.5))
    right_square(ax, V, size=0.3, along=0, up=90)
    tick_marks(ax, V, Top, 1, A)
    tick_marks(ax, V, Far, 1, A)
    lab(ax, 1.15, 1.15, "90°")
    lab(ax, Top[0] + 0.35, Top[1] - 0.35, "45°", A)
    lab(ax, Far[0] - 0.55, Far[1] + 0.35, "45°", A)
    lab(ax, 2.5, 0.2, "legs equal · hyp = leg√2", FG, ha="center", fontsize=11)

    # 30-60-90
    ax = axs[1]
    setup(ax, "30°–60°–90°", xl=(-0.8, 7.2), yl=(-0.8, 5.0))
    short = 2.6
    V = np.array([0.8, 0.8])
    Top = np.array([0.8, 0.8 + short])
    Far = np.array([0.8 + short * np.sqrt(3), 0.8])
    ax.add_patch(Polygon([V, Top, Far], fill=False, ec=B, lw=2.5))
    right_square(ax, V, size=0.3, along=0, up=90)
    lab(ax, 1.15, 1.15, "90°")
    p60 = _label_bisector(Top, V, Far, 0.7)
    lab(ax, p60[0], p60[1], "60°", B, ha="center", va="center")
    lab(ax, Far[0] - 0.7, Far[1] + 0.35, "30°", B)
    lab(ax, 3.2, 0.15, "sides 1 : √3 : 2", FG, ha="center", fontsize=11)
    fig.tight_layout()
    return FigSpec("ge-special-triangles", fig)


def fig_ge_similar_scale():
    fig, ax = new_fig(1, 1, figsize=(10.0, 5.5))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Scale factor between similar figures", xl=(-0.5, 12), yl=(-1, 5), aspect="auto")
    ax.add_patch(Rectangle((0.8, 1.0), 2.4, 1.6, fill=False, ec=A, lw=2.4))
    ax.add_patch(Rectangle((5.5, 0.6), 4.8, 3.2, fill=False, ec=B, lw=2.4))
    lab(ax, 2.0, 0.35, "side 2", A, ha="center")
    lab(ax, 7.9, 0.05, "side 4", B, ha="center")
    lab(ax, 5.5, 4.3, "scale factor = 4/2 = 2", FG, ha="center", fontsize=13)
    fig.tight_layout()
    return FigSpec("ge-similar-scale", fig)


def fig_ge_polygon_split():
    fig, ax = new_fig(1, 1, figsize=(9.5, 6.5))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Pentagon split into 3 triangles", xl=(-2.2, 2.2), yl=(-2.4, 2.6))
    n = 5
    ang0 = 90 + 180 / n
    pts = np.array(
        [
            (np.cos(np.radians(ang0 + i * 360 / n)), np.sin(np.radians(ang0 + i * 360 / n)))
            for i in range(n)
        ]
    )
    ax.add_patch(Polygon(pts, fill=False, ec=FG, lw=2.4))
    # diagonals from pts[0]
    ax.plot([pts[0, 0], pts[2, 0]], [pts[0, 1], pts[2, 1]], color=A, lw=1.8)
    ax.plot([pts[0, 0], pts[3, 0]], [pts[0, 1], pts[3, 1]], color=A, lw=1.8)
    lab(ax, 0, -2.15, "n=5 → (n−2)=3 triangles → 3·180°=540°", FG, ha="center", fontsize=11)
    fig.tight_layout()
    return FigSpec("ge-polygon-split", fig)


def fig_ge_polygon_exterior():
    fig, ax = new_fig(1, 1, figsize=(9.5, 6.5))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Exterior angles of a polygon", xl=(-2.4, 2.4), yl=(-2.4, 2.6))
    n = 5
    ang0 = 90 + 180 / n
    pts = np.array(
        [
            (1.5 * np.cos(np.radians(ang0 + i * 360 / n)), 1.5 * np.sin(np.radians(ang0 + i * 360 / n)))
            for i in range(n)
        ]
    )
    ax.add_patch(Polygon(pts, fill=False, ec=FG, lw=2.2))
    # extend one side and show exterior
    V, W = pts[0], pts[1]
    d = W - V
    ext = W + 0.9 * d / (np.linalg.norm(d) or 1)
    ax.plot([W[0], ext[0]], [W[1], ext[1]], color=A, lw=1.8, ls="--")
    U = pts[2]
    interior_wedge(ax, W, ext, U, 0.4, C, 0.5)
    lab(ax, 0, -2.15, "one full turn: exterior angles sum to 360°", FG, ha="center")
    fig.tight_layout()
    return FigSpec("ge-polygon-exterior", fig)


def fig_ge_circle_sector():
    fig, ax = new_fig(1, 1, figsize=(8.5, 7.0))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Sector (slice) of a circle", xl=(-2.4, 2.4), yl=(-2.4, 2.6))
    ax.add_patch(Circle((0, 0), 1.8, fill=False, ec=FG, lw=2.0))
    ax.add_patch(Wedge((0, 0), 1.8, 20, 110, color=A, alpha=0.35))
    ax.plot([0, 1.8 * np.cos(np.radians(20))], [0, 1.8 * np.sin(np.radians(20))], color=A, lw=2)
    ax.plot([0, 1.8 * np.cos(np.radians(110))], [0, 1.8 * np.sin(np.radians(110))], color=A, lw=2)
    lab(ax, 0.85, 0.95, "90°", A)
    lab(ax, 0, -2.15, "sector area = (θ/360°)·πr²", FG, ha="center")
    fig.tight_layout()
    return FigSpec("ge-circle-sector", fig)


def fig_ge_circle_chord60():
    fig, ax = new_fig(1, 1, figsize=(8.5, 7.0))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Central angle and chord", xl=(-2.4, 2.4), yl=(-2.4, 2.6))
    r = 1.8
    ax.add_patch(Circle((0, 0), r, fill=False, ec=FG, lw=2.0))
    t1, t2 = 20, 80
    P = r * np.array([np.cos(np.radians(t1)), np.sin(np.radians(t1))])
    Q = r * np.array([np.cos(np.radians(t2)), np.sin(np.radians(t2))])
    ax.plot([0, P[0]], [0, P[1]], color=A, lw=2)
    ax.plot([0, Q[0]], [0, Q[1]], color=A, lw=2)
    ax.plot([P[0], Q[0]], [P[1], Q[1]], color=B, lw=2.4)
    ax.add_patch(Wedge((0, 0), 0.55, t1, t2, color=C, alpha=0.5))
    lab(ax, 0.7, 0.35, "60°", C)
    lab(ax, (P[0] + Q[0]) / 2 + 0.25, (P[1] + Q[1]) / 2 + 0.15, "chord", B)
    ax.plot(0, 0, "o", color=FG, ms=6)
    fig.tight_layout()
    return FigSpec("ge-circle-chord60", fig)


def fig_cg_quadrants():
    fig, ax = new_fig(1, 1, figsize=(8.5, 7.5))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Coordinate plane quadrants", xl=(-4, 4), yl=(-4, 4), aspect="equal")
    ax.annotate("", xy=(3.7, 0), xytext=(-3.7, 0), arrowprops=dict(arrowstyle="<->", color=FG, lw=1.6))
    ax.annotate("", xy=(0, 3.7), xytext=(0, -3.7), arrowprops=dict(arrowstyle="<->", color=FG, lw=1.6))
    lab(ax, 2.0, 2.0, "I\n(+,+)", A, ha="center", va="center")
    lab(ax, -2.0, 2.0, "II\n(−,+)", B, ha="center", va="center")
    lab(ax, -2.0, -2.0, "III\n(−,−)", C, ha="center", va="center")
    lab(ax, 2.0, -2.0, "IV\n(+,−)", R, ha="center", va="center")
    lab(ax, 3.5, -0.45, "x")
    lab(ax, 0.25, 3.5, "y")
    fig.tight_layout()
    return FigSpec("cg-quadrants", fig)


def fig_cg_midpoint():
    fig, ax = new_fig(1, 1, figsize=(9.5, 6.5))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Midpoint of a segment", xl=(-0.5, 7.5), yl=(-0.5, 6.0), aspect="equal")
    ax.annotate("", xy=(7.2, 0), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=1.3))
    ax.annotate("", xy=(0, 5.5), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=1.3))
    A_ = np.array([1.0, 1.0])
    B_ = np.array([5.0, 4.0])
    M = (A_ + B_) / 2
    ax.plot([A_[0], B_[0]], [A_[1], B_[1]], color=A, lw=2.4)
    ax.plot(*A_, "o", color=FG, ms=8)
    ax.plot(*B_, "o", color=FG, ms=8)
    ax.plot(*M, "o", color=C, ms=9)
    lab(ax, 0.55, 0.55, "A(1,1)")
    lab(ax, 5.2, 4.15, "B(5,4)")
    lab(ax, M[0] + 0.25, M[1] - 0.45, "M(3,2.5)", C)
    lab(ax, 5.5, 1.5, "M = ((x₁+x₂)/2,\n     (y₁+y₂)/2)", FG, fontsize=12)
    fig.tight_layout()
    return FigSpec("cg-midpoint", fig)


def fig_cg_slope_53():
    fig, ax = new_fig(1, 1, figsize=(9.5, 6.5))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Slope example: rise 5, run 3", xl=(-0.5, 8), yl=(-0.5, 8), aspect="equal")
    ax.annotate("", xy=(7.5, 0), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=1.3))
    ax.annotate("", xy=(0, 7.5), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=1.3))
    P = np.array([1.5, 1.5])
    Q = P + np.array([3.0, 5.0])
    ax.plot([P[0], Q[0]], [P[1], Q[1]], color=A, lw=2.5)
    ax.plot([P[0], Q[0]], [P[1], P[1]], color=B, lw=2)
    ax.plot([Q[0], Q[0]], [P[1], Q[1]], color=C, lw=2)
    lab(ax, 3.0, 1.1, "run 3", B, ha="center")
    lab(ax, 4.75, 4.0, "rise 5", C)
    lab(ax, 5.5, 6.5, "m = 5/3", FG, fontsize=14)
    fig.tight_layout()
    return FigSpec("cg-slope-53", fig)


def fig_cg_region():
    fig, ax = new_fig(1, 1, figsize=(9.5, 6.5))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Half-plane region (example: y > x)", xl=(-1, 6), yl=(-1, 6), aspect="equal")
    ax.annotate("", xy=(5.5, 0), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=1.3))
    ax.annotate("", xy=(0, 5.5), xytext=(0, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=1.3))
    xs = np.linspace(0, 5, 50)
    ax.plot(xs, xs, color=FG, lw=2.2, ls="--")
    ax.fill_between(xs, xs, 5.2, color=A, alpha=0.25)
    lab(ax, 3.5, 4.6, "y > x", A, fontsize=13)
    lab(ax, 3.8, 3.2, "boundary y = x\n(dashed → not included)", FG, fontsize=11)
    fig.tight_layout()
    return FigSpec("cg-region", fig)


def fig_ge_area_half():
    fig, ax = new_fig(1, 1, figsize=(9.5, 6.0))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Triangle is half of a rectangle", xl=(-0.5, 8), yl=(-0.8, 5.5))
    ax.add_patch(Rectangle((1, 1), 5.5, 3.5, fill=False, ec=B, lw=2.2))
    ax.add_patch(Polygon([(1, 1), (6.5, 1), (1, 4.5)], color=A, alpha=0.35, ec=A, lw=2.4))
    lab(ax, 3.5, 0.35, "same base and height", FG, ha="center")
    lab(ax, 2.4, 2.4, "½", A, fontsize=16)
    fig.tight_layout()
    return FigSpec("ge-area-half", fig)


def fig_ge_solid_diagonal():
    fig, ax = new_fig(1, 1, figsize=(9.0, 7.0))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "Space diagonal of a rectangular box", xl=(-0.5, 6.5), yl=(-0.5, 6.0))
    o = np.array([1.0, 1.0])
    ex, ey, ez = np.array([3.2, 0]), np.array([1.1, 1.0]), np.array([0, 2.6])
    corners = {
        "o": o,
        "x": o + ex,
        "y": o + ey,
        "z": o + ez,
        "xy": o + ex + ey,
        "xz": o + ex + ez,
        "yz": o + ey + ez,
        "xyz": o + ex + ey + ez,
    }
    edges = [("o", "x"), ("o", "y"), ("o", "z"), ("x", "xy"), ("x", "xz"), ("y", "xy"), ("y", "yz"), ("z", "xz"), ("z", "yz"), ("xy", "xyz"), ("xz", "xyz"), ("yz", "xyz")]
    for a, b in edges:
        ax.plot([corners[a][0], corners[b][0]], [corners[a][1], corners[b][1]], color=FG, lw=1.6)
    ax.plot([corners["o"][0], corners["xyz"][0]], [corners["o"][1], corners["xyz"][1]], color=C, lw=2.8)
    lab(ax, 3.5, 0.25, "d = √(l² + w² + h²)", C, ha="center", fontsize=13)
    fig.tight_layout()
    return FigSpec("ge-solid-diagonal", fig)


def fig_in_abs_distance():
    fig, ax = new_fig(1, 1, figsize=(11.0, 3.4))
    ax = ax if not hasattr(ax, "flatten") else ax
    setup(ax, "|a − b| is the distance between a and b", xl=(-1, 11), yl=(-1.3, 1.8), aspect="auto")
    ax.annotate("", xy=(10.5, 0), xytext=(0.3, 0), arrowprops=dict(arrowstyle="->", color=FG, lw=2))
    ax.plot(3, 0, "o", color=A, ms=9)
    ax.plot(8, 0, "o", color=B, ms=9)
    ax.annotate("", xy=(8, 0.55), xytext=(3, 0.55), arrowprops=dict(arrowstyle="<->", color=C, lw=2.2))
    lab(ax, 3, -0.55, "a", A, ha="center")
    lab(ax, 8, -0.55, "b", B, ha="center")
    lab(ax, 5.5, 1.05, "|a − b|", C, ha="center", fontsize=13)
    fig.tight_layout()
    return FigSpec("in-abs-distance", fig)


REST_FIGS = [
    fig_ge_triangle_angles,
    fig_ge_pythagorean,
    fig_ge_triangle_area,
    fig_ge_similar_triangles,
    fig_ge_quadrilaterals,
    fig_ge_polygon_angles,
    fig_ge_circles,
    fig_ge_solids,
    fig_cg_points_distance,
    fig_cg_lines_slope,
    fig_in_linear,
    fig_in_absolute_value,
    fig_pr_sets_venn,
    fig_st_boxplot_percentiles,
    fig_st_range_quartiles,
    fig_st_normal,
    fig_st_standard_deviation,
    fig_fr_ratios,
    fig_ge_triangle_opposite,
    fig_ge_angles_facts,
    fig_ge_pythag_legs,
    fig_ge_special_triangles,
    fig_ge_similar_scale,
    fig_ge_polygon_split,
    fig_ge_polygon_exterior,
    fig_ge_circle_sector,
    fig_ge_circle_chord60,
    fig_cg_quadrants,
    fig_cg_midpoint,
    fig_cg_slope_53,
    fig_cg_region,
    fig_ge_area_half,
    fig_ge_solid_diagonal,
    fig_in_abs_distance,
]
