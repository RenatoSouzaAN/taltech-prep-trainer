"""Figures adapted from the author's matplotlib scripts (geo/tri/iso/sideang/ineq/scale)."""
from __future__ import annotations

import numpy as np
from matplotlib.patches import Arc, Polygon, Rectangle, Wedge

from common import A, B, C, FG, G, R, FigSpec, ang, interior_wedge, lab, new_fig, setup, tick_marks


def fig_ge_angles_lines():
    """geo.py — 6 panels for lines & angles (3×2 to keep ≤2 columns)."""
    fig, axs = new_fig(3, 2, figsize=(11.8, 12.2))
    # 1 line vs segment
    ax = axs[0, 0]
    setup(ax, "Line vs Line segment", xl=(-0.5, 4.5), yl=(-0.6, 3.4))
    ax.annotate("", xy=(4.4, 2.6), xytext=(-0.4, 2.6), arrowprops=dict(arrowstyle="<->", color=A, lw=2.5))
    lab(ax, 0.2, 2.85, "Line: goes on forever both ways (arrows)", A)
    ax.plot([0.8, 3.2], [1, 1], color=B, lw=2.5)
    ax.plot([0.8, 3.2], [1, 1], "o", color=B, ms=8)
    lab(ax, 0.6, 0.55, "P")
    lab(ax, 3.1, 0.55, "Q")
    lab(ax, 0.2, 1.35, "Segment PQ: only the piece from P to Q", B)
    # 2 angle and vertex
    ax = axs[0, 1]
    setup(ax, "Angle and vertex", xl=(-0.5, 4.5), yl=(-0.6, 3.4))
    V = np.array([1.0, 0.5])
    ax.plot([V[0], 4], [V[1], 0.5], color=A, lw=2.5)
    d = np.array([np.cos(np.radians(50)), np.sin(np.radians(50))]) * 3.2
    ax.plot([V[0], V[0] + d[0]], [V[1], V[1] + d[1]], color=A, lw=2.5)
    ax.plot(*V, "o", color=B, ms=9)
    ax.add_patch(Arc(V, 1.4, 1.4, theta1=0, theta2=50, color=C, lw=2))
    lab(ax, 1.85, 0.85, "50°", C, fontsize=13)
    lab(ax, 0.1, 0.05, "vertex (the shared point)", B)
    lab(ax, 2.35, 1.55, "the opening between\nthe two lines = the angle", FG)
    # 3 right/acute/obtuse
    ax = axs[1, 0]
    setup(ax, "Right, Acute, Obtuse", xl=(-0.5, 6.5), yl=(-0.6, 3.4))
    for x0, deg, name, col in [
        (0, 90, "Right = 90°", C),
        (2.2, 40, "Acute < 90°", A),
        (4.4, 130, "Obtuse 90°–180°", B),
    ]:
        V = np.array([x0 + (0.9 if deg == 130 else 0), 1.0])
        ax.plot([V[0], V[0] + 1.6], [1, 1], color=col, lw=2.5)
        d = np.array([np.cos(np.radians(deg)), np.sin(np.radians(deg))]) * 1.6
        ax.plot([V[0], V[0] + d[0]], [1, 1 + d[1]], color=col, lw=2.5)
        if deg == 90:
            ax.add_patch(Rectangle(V, 0.3, 0.3, fill=False, ec=FG, lw=1.5))
        else:
            ax.add_patch(Arc(V, 0.8, 0.8, theta1=0, theta2=deg, color=FG, lw=1.5))
        lab(ax, x0, 0.35, name, col)
    lab(ax, 0.35, 1.4, "small square\n= 90°", FG, fontsize=9)
    # 4 perpendicular
    ax = axs[1, 1]
    setup(ax, "Perpendicular (⊥)", xl=(-0.5, 4.5), yl=(-0.6, 3.4))
    ax.plot([0, 4], [1, 1], color=A, lw=2.5)
    ax.plot([2, 2], [-0.3, 2.6], color=B, lw=2.5)
    ax.add_patch(Rectangle((2, 1), 0.3, 0.3, fill=False, ec=FG, lw=1.5))
    lab(ax, 2.45, 1.5, "90°", FG)
    lab(ax, 2.45, 2.25, "They cross making\nsquare corners (90°)", FG, fontsize=10)
    lab(ax, 3.35, 0.65, "m", A)
    lab(ax, 1.65, 2.45, "n", B)
    lab(ax, 0.05, 0.15, "m ⊥ n", C, fontsize=13)
    # 5 parallel
    ax = axs[2, 0]
    setup(ax, "Parallel (∥)", xl=(-0.5, 4.5), yl=(-0.6, 3.4))
    ax.annotate("", xy=(4.3, 2.2), xytext=(-0.3, 2.2), arrowprops=dict(arrowstyle="<->", color=A, lw=2.5))
    ax.annotate("", xy=(4.3, 1.0), xytext=(-0.3, 1.0), arrowprops=dict(arrowstyle="<->", color=B, lw=2.5))
    for x in [0.5, 1.5, 2.5, 3.5]:
        ax.plot([x, x], [1.05, 2.15], color=FG, lw=1, ls=":")
    lab(ax, -0.25, 2.8, "same distance apart everywhere,\nso they never cross", FG, fontsize=10)
    lab(ax, 4.35, 2.1, "m", A)
    lab(ax, 4.35, 0.85, "n", B)
    lab(ax, 0.05, 0.1, "m ∥ n", C, fontsize=13)
    # 6 transversal
    ax = axs[2, 1]
    setup(ax, "Line crossing two parallels", xl=(-0.5, 4.5), yl=(-0.6, 3.4))
    ax.plot([-0.3, 4.3], [2.4, 2.4], color=A, lw=2.5)
    ax.plot([-0.3, 4.3], [0.8, 0.8], color=B, lw=2.5)
    ax.plot([0.9, 3.3], [-0.2, 3.2], color=FG, lw=2)
    t = np.degrees(np.arctan2(3.4, 2.4))
    x1 = 0.9 + 2.4 * (1.0 / 3.4)
    x2 = 0.9 + 2.4 * (2.6 / 3.4)
    for x, y, col in [(x1, 0.8, B), (x2, 2.4, A)]:
        ax.add_patch(Arc((x, y), 0.8, 0.8, theta1=0, theta2=t, color=C, lw=2))
        lab(ax, x + 0.5, y + 0.2, f"{t:.0f}°", C)
    lab(ax, -0.25, 2.95, "Same angle at each crossing:\nthe lines lean the same way", FG, fontsize=10)
    fig.tight_layout()
    return FigSpec("ge-angles-lines", fig)


def fig_ge_triangle_golden():
    """tri.py — golden rule 3 panels."""
    a, b, c = 50, 60, 70
    AB = 6.0
    AC = AB * np.sin(np.radians(b)) / np.sin(np.radians(c))
    A_ = np.array([0.0, 0.0])
    B_ = np.array([AB, 0.0])
    C_ = AC * np.array([np.cos(np.radians(a)), np.sin(np.radians(a))])
    # Stacked (≤2 columns): one panel per row for readability and clear angle labels.
    fig, axs = new_fig(3, 1, figsize=(10.5, 14.0))

    def corners(ax, r=0.9, alpha=0.55):
        for P, q1, q2, col in [(A_, B_, C_, A), (B_, C_, A_, B), (C_, A_, B_, C)]:
            t1, t2 = ang(P, q1), ang(P, q2)
            if (t2 - t1) % 360 > 180:
                t1, t2 = t2, t1
            ax.add_patch(Wedge(tuple(P), r, t1, t2, color=col, alpha=alpha))

    def bis(P, Q, R, dist):
        v1 = np.asarray(Q, float) - np.asarray(P, float)
        v2 = np.asarray(R, float) - np.asarray(P, float)
        v1 = v1 / (np.linalg.norm(v1) or 1)
        v2 = v2 / (np.linalg.norm(v2) or 1)
        b = v1 + v2
        b = b / (np.linalg.norm(b) or 1)
        return np.asarray(P, float) + dist * b

    ax = axs[0]
    setup(ax, "1. A triangle with angles 50°, 60°, 70°", xl=(-1.0, 7.5), yl=(-2.0, 5.2))
    ax.add_patch(Polygon([A_, B_, C_], fill=False, ec=FG, lw=2.5))
    corners(ax)
    lab(ax, -0.45, -0.55, "A")
    lab(ax, B_[0] + 0.2, -0.55, "B")
    lab(ax, C_[0] + 0.15, C_[1] + 0.2, "C")
    # Labels just outside the wedges so they stay readable against fills/edges.
    lab(ax, 1.35, 0.55, "50°", A, ha="center", va="center")
    lab(ax, 4.85, 0.55, "60°", B, ha="center", va="center")
    lab(ax, C_[0] - 0.85, C_[1] - 0.55, "70°", C, ha="center", va="center")
    lab(ax, -0.7, -1.7, "Tear off the three colored corners...", FG, fontsize=11)

    ax = axs[1]
    setup(ax, "2. Put the corners side by side", xl=(-4.5, 4.5), yl=(-2.0, 5.2))
    ax.plot([-4, 4], [0, 0], color=FG, lw=2.5)
    r = 2.6
    for t1, t2, col, s in [(0, a, A, "50°"), (a, a + c, C, "70°"), (a + c, 180, B, "60°")]:
        ax.add_patch(Wedge((0, 0), r, t1, t2, color=col, alpha=0.55, ec="none", lw=0))
        m = np.radians((t1 + t2) / 2)
        lab(ax, 1.55 * np.cos(m), 1.55 * np.sin(m), s, FG, fontsize=13, fontweight="bold", ha="center", va="center")
    lab(ax, -4.2, -0.65, "they fill a straight line, and a straight line is 180°", FG, fontsize=11)
    lab(ax, -4.2, -1.55, "50° + 70° + 60° = 180°", C, fontsize=13, fontweight="bold")

    ax = axs[2]
    setup(ax, "3. Exterior angle at B", xl=(-1.0, 9.2), yl=(-2.0, 5.2))
    D = np.array([AB + 2.2, 0.0])
    ax.add_patch(Polygon([A_, B_, C_], fill=False, ec=FG, lw=2.5))
    ax.plot([B_[0], D[0]], [0, 0], color=FG, lw=2.5, ls="--")
    ax.add_patch(Wedge(tuple(A_), 0.9, 0, a, color=A, alpha=0.55))
    t1, t2 = ang(C_, A_), ang(C_, B_)
    if (t2 - t1) % 360 > 180:
        t1, t2 = t2, t1
    ax.add_patch(Wedge(tuple(C_), 0.9, t1, t2, color=C, alpha=0.55))
    ax.add_patch(Wedge(tuple(B_), 0.7, ang(B_, C_), 180, color=FG, alpha=0.25))
    ax.add_patch(Wedge(tuple(B_), 1.1, 0, ang(B_, C_), color=R, alpha=0.55))
    lab(ax, -0.45, -0.55, "A")
    lab(ax, B_[0] - 0.05, -0.55, "B")
    lab(ax, C_[0] + 0.15, C_[1] + 0.2, "C")
    lab(ax, D[0] - 0.05, -0.55, "D")
    lab(ax, 1.35, 0.55, "50°", A, ha="center", va="center")
    lab(ax, C_[0] - 0.85, C_[1] - 0.55, "70°", C, ha="center", va="center")
    lab(ax, B_[0] - 0.65, 0.65, "60°", FG, fontsize=10, ha="center")
    lab(ax, B_[0] + 1.25, 0.85, "120°", R, fontsize=13, fontweight="bold", ha="center")
    lab(ax, -0.7, -1.15, "Extend AB past B to D. Red angle = 180° − 60° = 120°", FG, fontsize=11)
    lab(ax, -0.7, -1.7, "It equals the two far angles: 50° + 70° = 120°", R, fontsize=11)
    fig.tight_layout()
    return FigSpec("ge-triangle-golden", fig)


def fig_ge_triangle_types():
    """iso.py — isosceles equal-sides + opposite panels (used as ge-triangle-types detail)."""
    L = 5.0
    apex = 40
    A_ = np.array([0.0, L * np.cos(np.radians(apex / 2))])
    h = L * np.sin(np.radians(apex / 2))
    B_ = np.array([-h, 0.0])
    C_ = np.array([h, 0.0])
    fig, axs = new_fig(1, 2, figsize=(13.5, 6.2))

    def tri(ax):
        ax.add_patch(Polygon([A_, B_, C_], fill=False, ec=FG, lw=2.5))
        lab(ax, A_[0], A_[1] + 0.35, "A", ha="center")
        lab(ax, B_[0] - 0.3, -0.35, "B", ha="center")
        lab(ax, C_[0] + 0.3, -0.35, "C", ha="center")

    ax = axs[0]
    setup(ax, "Equal sides AB = AC = 5", xl=(-3.8, 3.8), yl=(-2.0, 5.5))
    tri(ax)
    ax.plot([A_[0], B_[0]], [A_[1], B_[1]], color=A, lw=4)
    ax.plot([A_[0], C_[0]], [A_[1], C_[1]], color=B, lw=4)
    tick_marks(ax, A_, B_, 2)
    tick_marks(ax, A_, C_, 2)
    lab(ax, -1.45, 2.55, "5", A, fontsize=14, ha="center")
    lab(ax, 1.45, 2.55, "5", B, fontsize=14, ha="center")
    lab(ax, 0, -0.45, "base ≈ 3.42", FG, fontsize=10, ha="center")
    ax.add_patch(Wedge(tuple(C_), 0.7, ang(C_, A_), 180, color=A, alpha=0.7))
    ax.add_patch(Wedge(tuple(B_), 0.7, 0, ang(B_, A_), color=B, alpha=0.7))
    lab(ax, C_[0] - 1.15, 0.35, "70°", A, ha="center")
    lab(ax, B_[0] + 1.15, 0.35, "70°", B, ha="center")
    lab(ax, 0, -1.15, "Blue side AB faces the blue angle at C.  Orange side AC faces the orange angle at B.", FG, fontsize=10, ha="center")
    lab(ax, 0, -1.65, "Equal sides (5 and 5), so the angles they face are equal (70° and 70°).", G, fontsize=11, ha="center")

    ax = axs[1]
    setup(ax, '"Opposite" = across the triangle, not touching', xl=(-3.8, 3.8), yl=(-2.0, 5.5))
    tri(ax)
    ax.plot([A_[0], B_[0]], [A_[1], B_[1]], color=A, lw=4)
    ax.add_patch(Wedge(tuple(C_), 0.7, ang(C_, A_), 180, color=A, alpha=0.7))
    lab(ax, C_[0] - 1.15, 0.35, "70°", A, ha="center")
    M = (A_ + B_) / 2
    ax.annotate("", xy=(M[0] + 0.15, M[1] - 0.1), xytext=(C_[0] - 0.55, 0.45), arrowprops=dict(arrowstyle="->", color=A, lw=2, ls="--"))
    t1, t2 = ang(A_, B_), ang(A_, C_)
    if (t2 - t1) % 360 > 180:
        t1, t2 = t2, t1
    ax.add_patch(Wedge(tuple(A_), 0.7, t1, t2, color=G, alpha=0.7))
    # Place 40° along the angle bisector, clear of the apex edges/ticks.
    v1 = B_ - A_; v2 = C_ - A_
    v1 = v1 / (np.linalg.norm(v1) or 1); v2 = v2 / (np.linalg.norm(v2) or 1)
    mid = A_ + 1.15 * (v1 + v2) / (np.linalg.norm(v1 + v2) or 1)
    lab(ax, mid[0], mid[1], "40°", G, ha="center", va="center")
    lab(ax, 0, -0.45, "base BC", G, fontsize=11, ha="center")
    ax.plot([B_[0], C_[0]], [0, 0], color=G, lw=4)
    lab(ax, 0, -1.15, "Angle C touches sides CA and CB; the side it faces is AB.", FG, fontsize=10, ha="center")
    lab(ax, 0, -1.65, "The odd angle at A (40°) faces the odd side, the base BC.  40 + 70 + 70 = 180", G, fontsize=10, ha="center")
    fig.tight_layout()
    return FigSpec("ge-triangle-types", fig)


def fig_ge_triangle_side_angle():
    """sideang.py"""
    a_, b_, c_ = 40, 60, 80
    k = 7 / np.sin(np.radians(c_))
    AB = k * np.sin(np.radians(c_))
    BC = k * np.sin(np.radians(a_))
    CA = k * np.sin(np.radians(b_))
    A_ = np.array([0.0, 0.0])
    B_ = np.array([AB, 0.0])
    C_ = CA * np.array([np.cos(np.radians(a_)), np.sin(np.radians(a_))])
    fig, ax = new_fig(1, 1, figsize=(9.5, 6.2))
    ax = ax if not hasattr(ax, "__len__") else ax
    setup(ax, "Biggest angle faces the longest side", xl=(-1.2, 8.2), yl=(-2.5, 4.8))
    ax.plot([A_[0], B_[0]], [A_[1], B_[1]], color=R, lw=4)
    ax.plot([B_[0], C_[0]], [B_[1], C_[1]], color=A, lw=4)
    ax.plot([C_[0], A_[0]], [C_[1], A_[1]], color=B, lw=4)
    ax.add_patch(Wedge(tuple(A_), 0.9, 0, a_, color=A, alpha=0.7))
    ax.add_patch(Wedge(tuple(B_), 0.8, 180 - b_, 180, color=B, alpha=0.7))
    t1, t2 = ang(C_, A_), ang(C_, B_)
    if (t2 - t1) % 360 > 180:
        t1, t2 = t2, t1
    ax.add_patch(Wedge(tuple(C_), 0.7, t1, t2, color=R, alpha=0.7))
    lab(ax, -0.35, -0.35, "A", ha="center")
    lab(ax, B_[0] + 0.35, -0.35, "B", ha="center")
    lab(ax, C_[0], C_[1] + 0.35, "C", ha="center")
    lab(ax, 1.3, 0.45, "40°", A, ha="center")
    lab(ax, B_[0] - 1.2, 0.45, "60°", B, ha="center")
    lab(ax, C_[0], C_[1] - 1.0, "80°", R, ha="center")
    lab(ax, AB / 2, -0.55, f"AB ≈ {AB:.1f}  (longest)", R, fontsize=11, ha="center")
    mBC = (B_ + C_) / 2
    lab(ax, mBC[0] + 1.05, mBC[1] + 0.15, f"BC ≈ {BC:.1f}\n(shortest)", A, fontsize=11, ha="center")
    mCA = (C_ + A_) / 2
    lab(ax, mCA[0] - 1.15, mCA[1] + 0.15, f"CA ≈ {CA:.1f}", B, fontsize=11, ha="center")
    lab(ax, 3.5, -1.4, "Same color = an angle and the side across from it (not touching it).", FG, fontsize=11, ha="center")
    lab(ax, 3.5, -1.95, "80° (biggest) faces 7.0 (longest).  40° (smallest) faces 4.6 (shortest).", FG, fontsize=11, ha="center")
    fig.tight_layout()
    return FigSpec("ge-triangle-side-angle", fig)


def fig_ge_triangle_inequality():
    """ineq.py — 4 panels."""
    fig, axs = new_fig(2, 2, figsize=(13.5, 8.6))

    def apex(base, l, r):
        x = (l * l - r * r + base * base) / (2 * base)
        y = np.sqrt(max(l * l - x * x, 0))
        return np.array([x, y])

    def seg(ax, P, Q, col, lw=4):
        ax.plot([P[0], Q[0]], [P[1], Q[1]], color=col, lw=lw, solid_capstyle="round")

    ax = axs[0, 0]
    setup(ax, "t = 3: too short, can't close", xl=(-1, 15), yl=(-3, 5.5))
    ax.title.set_color(R)
    seg(ax, (0, 0), (9, 0), FG)
    seg(ax, (0, 0.35), (5, 0.35), A)
    seg(ax, (9, 0.7), (6, 0.7), B)
    lab(ax, 2.5, 1.05, "5", A, ha="center")
    lab(ax, 7.5, 1.35, "t = 3", B, ha="center")
    lab(ax, 4.5, -0.65, "9", FG, ha="center")
    ax.annotate("", xy=(5, 1.65), xytext=(6, 1.65), arrowprops=dict(arrowstyle="<->", color=R, lw=2))
    lab(ax, 5.5, 2.15, "gap", R, fontsize=11, ha="center")
    lab(ax, 7.2, -1.9, "Even lying flat, 5 + 3 = 8 doesn't reach 9. The two sides can't meet.", FG, fontsize=11, ha="center")

    ax = axs[0, 1]
    setup(ax, "t = 4: the ends just touch, flat", xl=(-1, 15), yl=(-3, 5.5))
    ax.title.set_color(R)
    seg(ax, (0, 0), (9, 0), FG)
    seg(ax, (0, 0.35), (5, 0.35), A)
    seg(ax, (5, 0.35), (9, 0.35), B)
    ax.plot(5, 0.35, "o", color=R, ms=9)
    lab(ax, 2.5, 1.05, "5", A, ha="center")
    lab(ax, 7, 1.05, "t = 4", B, ha="center")
    lab(ax, 4.5, -0.65, "9", FG, ha="center")
    lab(ax, 7.2, -1.9, "5 + 4 = 9: they meet only by lying on the 9 side. Height 0, no triangle.", FG, fontsize=11, ha="center")

    ax = axs[1, 0]
    setup(ax, "t = 10: a real triangle (4 < t < 14)", xl=(-1, 15), yl=(-3, 5.5))
    ax.title.set_color(G)
    P = apex(10, 5, 9)
    seg(ax, (0, 0), (10, 0), B)
    seg(ax, (0, 0), P, A)
    seg(ax, P, (10, 0), FG)
    lab(ax, 5, -0.65, "t = 10", B, ha="center")
    lab(ax, P[0] / 2 - 0.7, P[1] / 2 + 0.35, "5", A, ha="center")
    lab(ax, (P[0] + 10) / 2 + 0.6, P[1] / 2 + 0.35, "9", FG, ha="center")
    lab(ax, 7.2, -1.9, "5 + 9 = 14 > 10, and 9 − 5 = 4 < 10, so it closes with real height.", FG, fontsize=11, ha="center")

    ax = axs[1, 1]
    setup(ax, "t = 14: too long, flat again", xl=(-1, 15), yl=(-3, 5.5))
    ax.title.set_color(R)
    seg(ax, (0, 0), (14, 0), B)
    seg(ax, (0, 0.35), (5, 0.35), A)
    seg(ax, (5, 0.35), (14, 0.35), FG)
    ax.plot(5, 0.35, "o", color=R, ms=9)
    lab(ax, 2.5, 1.05, "5", A, ha="center")
    lab(ax, 9.5, 1.05, "9", FG, ha="center")
    lab(ax, 7, -0.65, "t = 14", B, ha="center")
    lab(ax, 7.2, -1.9, "5 + 9 = 14: the other two sides lie flat on t. Anything longer can't be reached.", FG, fontsize=11, ha="center")
    fig.tight_layout()
    return FigSpec("ge-triangle-inequality", fig)


def fig_ge_reading_figure():
    """scale.py — not-to-scale / reading the figure."""
    fig, axs = new_fig(1, 3, figsize=(14.5, 5.6))
    ax = axs[0]
    setup(ax, "1. Looks like 90°, but is it?", xl=(-0.5, 5.5), yl=(-1.8, 4.0))
    ax.plot([0, 4, 4, 0], [0, 0, 3, 0], color=A, lw=2.5)
    lab(ax, -0.3, -0.4, "A", fontsize=13)
    lab(ax, 4.15, -0.4, "B", fontsize=13)
    lab(ax, 4.15, 3.1, "C", fontsize=13)
    ax.add_patch(Arc((0, 0), 1.2, 1.2, theta1=0, theta2=np.degrees(np.arctan2(3, 4)), color=C, lw=2))
    lab(ax, 0.75, 0.15, "50°", C)
    lab(ax, 3.35, 2.35, "?", R, fontsize=14)
    lab(ax, 4.2, 0.35, "looks\nsquare", R, fontsize=9)
    lab(ax, -0.35, -1.45, "No square mark at B and no text saying 90°,\nso angle B is NOT known. Angle C can't be found.", FG, fontsize=10)

    ax = axs[1]
    setup(ax, "2. Lengths: trust the numbers", xl=(-0.5, 5.5), yl=(-1.8, 4.0))
    ax.plot([0, 5], [1.5, 1.5], color=A, lw=2.5)
    for x, n in [(0, "P"), (3.5, "Q"), (5, "R")]:
        ax.plot(x, 1.5, "o", color=B, ms=8)
        lab(ax, x - 0.05, 0.95, n, fontsize=13)
    lab(ax, 1.5, 1.85, "PQ = 2", C, fontsize=12, ha="center")
    lab(ax, 4.2, 1.85, "QR = 6", C, fontsize=12, ha="center")
    lab(ax, -0.3, 3.1, "PQ is DRAWN longer than QR...", R, fontsize=11)
    lab(ax, -0.35, -1.45, "...but the numbers say QR (6) is longer.\nThe numbers win. PR = 2 + 6 = 8.", FG, fontsize=10)

    ax = axs[2]
    setup(ax, "3. What you CAN trust", xl=(-0.5, 5.5), yl=(-1.8, 4.0))
    ax.plot([0, 5], [0.5, 0.5], color=A, lw=2.5)
    ax.plot([2.5, 2.5 + 2.6 * np.cos(np.radians(65))], [0.5, 0.5 + 2.6 * np.sin(np.radians(65))], color=B, lw=2.5)
    for x, n in [(0, "A"), (2.5, "B"), (5, "C")]:
        ax.plot(x, 0.5, "o", color=FG, ms=6)
        lab(ax, x - 0.05, 0.05, n, fontsize=13)
    ax.add_patch(Arc((2.5, 0.5), 1.2, 1.2, theta1=0, theta2=65, color=C, lw=2))
    lab(ax, 3.25, 0.8, "x°", C, fontsize=12)
    ax.add_patch(Arc((2.5, 0.5), 1.6, 1.6, theta1=65, theta2=180, color=B, lw=2))
    lab(ax, 1.25, 1.2, "130°", B, fontsize=12)
    lab(ax, -0.35, -1.45, "A–B–C looks straight, so it IS straight (180°).\nx + 130 = 180, so x = 50. B is between A and C.", FG, fontsize=10)
    fig.tight_layout()
    return FigSpec("ge-reading-figure", fig)


USER_FIGS = [
    fig_ge_angles_lines,
    fig_ge_triangle_golden,
    fig_ge_triangle_types,
    fig_ge_triangle_side_angle,
    fig_ge_triangle_inequality,
    fig_ge_reading_figure,
]
