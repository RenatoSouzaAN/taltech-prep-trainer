"""v2.1.20 lesson figures: tri_sq, sharedh, kne, fig34, rect-corners, nofixed."""
from __future__ import annotations

import math

import numpy as np

from figlib import *  # noqa: F403
from figlib import Fig
from figs_coord import clear_grid
from make_figs import figure, outline, vlabel


@figure("ge-tri-sq")
def f_tri_sq():
    """Isosceles right triangle vs square of equal area R=8, to scale."""
    F = Fig(5.5, "Same area R = 8: triangle legs vs square side")
    u = 0.40
    L = 4 * u
    s = math.sqrt(8) * u

    ox, oy = 0.95, 1.95
    A = np.array([ox, oy + L])
    B = np.array([ox, oy])
    C = np.array([ox + L, oy])
    F.filled([A, B, C], BLUE, 0.22)
    outline(F, [A, B, C], BLUE, lw=2.6)
    F.right(B, A, C, 0.18, FG)
    F.text(ox + L * 0.38, oy + L * 0.22, "area 8", BLUE, weight="bold")
    F.text(ox - 0.14, oy + L / 2, "L = 4", BLUE, weight="bold", ha="right", size=12)
    F.text(ox + L / 2, oy - 0.45, "L = 4", BLUE, weight="bold", size=12)
    F.head(ox + L / 2, 4.90, "Triangle, area R = 8", BLUE)
    F.text(ox + L / 2, 1.20, "½ × 4 × 4", FG)
    F.text(ox + L / 2, 0.88, "= 8", FG, weight="bold")

    ox2 = 4.40
    S = [np.array([ox2, oy]), np.array([ox2 + s, oy]),
         np.array([ox2 + s, oy + s]), np.array([ox2, oy + s])]
    F.filled(S, ORANGE, 0.22)
    outline(F, S, ORANGE, lw=2.6)
    F.text(ox2 + s / 2, oy + s / 2, "area 8", ORANGE, weight="bold")
    F.text(ox2 + s + 0.32, oy + s / 2, "s ≈ 2.83", ORANGE, weight="bold", ha="left", size=11.5)
    F.head(ox2 + s / 2 + 0.35, 4.90, "Square, area R = 8", ORANGE)
    F.text(ox2 + s / 2 + 0.35, 1.20, "s² = 8", FG)
    F.text(ox2 + s / 2 + 0.35, 0.88, "so s = √8", FG, weight="bold")

    ox3 = 7.20
    outline(F, [np.array([ox3, oy]), np.array([ox3 + L, oy]),
                np.array([ox3 + L, oy + L]), np.array([ox3, oy + L])], GRID, lw=1.8, ls="--")
    T = [np.array([ox3, oy + L]), np.array([ox3, oy]), np.array([ox3 + L, oy])]
    F.filled(T, BLUE, 0.20)
    outline(F, T, BLUE, lw=2.4)
    O = [np.array([ox3, oy]), np.array([ox3 + s, oy]),
         np.array([ox3 + s, oy + s]), np.array([ox3, oy + s])]
    F.filled(O, ORANGE, 0.35)
    outline(F, O, ORANGE, lw=2.2)
    F.text(ox3 + L + 0.16, oy + L * 0.78, "other half", GRID, size=11, ha="left")
    F.text(ox3 + L / 2, oy - 0.45, "4", BLUE, weight="bold")
    F.text(ox3 + s / 2, oy + s + 0.28, "2.83", ORANGE, weight="bold", size=11.5)
    F.head(ox3 + L / 2, 4.90, "Overlay", FG)
    F.text(5.0, 0.25,
           "Triangle is half of a 4×4 square, so legs 4 > square side ≈ 2.83.",
           FG, size=12)
    return F


@figure("ge-sharedh")
def f_sharedh():
    """General rule: triangles sharing a vertex with bases on one line."""
    F = Fig(5.6, "Same height → area ratio equals base ratio")
    u = 0.36
    B = np.array([1.70, 1.95])
    D = B + np.array([4 * u, 0])
    C = B + np.array([12 * u, 0])
    foot = B + np.array([5.5 * u, 0])
    A = foot + np.array([0, 5 * u])

    F.filled([A, B, D], BLUE, 0.22)
    F.filled([A, D, C], ORANGE, 0.22)
    outline(F, [A, B, D], BLUE, lw=2.5)
    outline(F, [A, D, C], ORANGE, lw=2.5)
    F.line(B, C, FG, lw=2.2)
    F.line(A, foot, GREEN, lw=1.8, ls="--")
    F.right(foot, A, C, 0.16, GREEN)
    F.text(foot[0] + 0.45, (A[1] + foot[1]) / 2, "h = 5", GREEN, weight="bold", ha="left")

    F.text((B[0] + D[0]) / 2, A[1] + 0.35, "ABD", BLUE, weight="bold")
    F.text((D[0] + C[0]) / 2 + 0.1, A[1] + 0.35, "ADC", ORANGE, weight="bold")
    vlabel(F, A, [B, C], "A", dist=0.28)
    F.text(B[0], B[1] - 0.28, "B")
    F.text(D[0], D[1] - 0.28, "D")
    F.text(C[0], C[1] - 0.28, "C")
    F.text((B[0] + D[0]) / 2, B[1] - 0.55, "base 4", BLUE, weight="bold")
    F.text((D[0] + C[0]) / 2, C[1] - 0.55, "base 8", ORANGE, weight="bold")

    F.text(6.90, 4.55, "Both triangles have top corner A.", FG, ha="left", size=12)
    F.text(6.90, 4.20, "Bases sit on the same line,", FG, ha="left", size=12)
    F.text(6.90, 3.85, "so height is the same green h.", FG, ha="left", size=12)

    F.text(5.0, 0.95, "Area ABD: ½ × 4 × 5 = 10", FG)
    F.text(5.0, 0.58, "Area ADC: ½ × 8 × 5 = 20", FG)
    F.text(5.0, 0.22, "Areas 10 : 20 are 1 : 2; bases 4 : 8 are 1 : 2 too.", FG, weight="bold", size=12)
    return F


@figure("ge-kne")
def f_kne():
    """GRE-size example: KM=2, MN=8, KME area 7 → KNE area ?"""
    F = Fig(5.0, "GRE-size example: shared height on KN")
    u = 0.52
    K = np.array([1.5, 1.55])
    M = K + np.array([2 * u, 0])
    N = K + np.array([10 * u, 0])
    foot = K + np.array([3.5 * u, 0])
    E = foot + np.array([0, 3.2 * u])

    F.filled([K, M, E], BLUE, 0.25)
    F.filled([M, N, E], ORANGE, 0.22)
    outline(F, [K, M, E], BLUE, lw=2.5)
    outline(F, [M, N, E], ORANGE, lw=2.5)
    F.line(K, N, FG, lw=2.3)
    F.line(E, M, FG, lw=1.8)
    F.line(E, foot, GREEN, lw=1.8, ls="--")
    F.right(foot, E, N, 0.15, GREEN)
    F.text(foot[0] + 0.40, (E[1] + foot[1]) / 2, "h", GREEN, weight="bold", ha="left")

    F.text((K[0] + M[0]) / 2, E[1] + 0.35, "KME area 7", BLUE, weight="bold", size=12)
    F.text((M[0] + N[0]) / 2 + 0.2, E[1] + 0.35, "KNE area ? (orange+blue)", ORANGE, weight="bold", size=12)

    vlabel(F, E, [K, N], "E", dist=0.28)
    F.text(K[0], K[1] - 0.28, "K")
    F.text(M[0], M[1] - 0.28, "M")
    F.text(N[0], N[1] - 0.28, "N")
    F.text((K[0] + M[0]) / 2, K[1] - 0.55, "KM = 2", BLUE, weight="bold")
    F.text((M[0] + N[0]) / 2, N[1] - 0.55, "MN = 8", FG, weight="bold")
    F.arrow(K + np.array([0, -0.90]), N + np.array([0, -0.90]), ORANGE, lw=1.8, style="<->")
    F.text((K[0] + N[0]) / 2, K[1] - 1.18, "KN = 10", ORANGE, weight="bold")
    return F


@figure("ge-fig34")
def f_fig34():
    """Figure 34 style: nested similar right triangles."""
    F = Fig(4.9, "Figure 34: similar right triangles")
    u = 3.2 / 50
    N = np.array([0.45, 1.15])
    P = N + np.array([50 * u, 0])
    O = N + np.array([0, 30 * u])
    Ps = P
    Ns = P - np.array([40 * u, 0])
    Os = Ns + np.array([0, 24 * u])

    F.filled([O, N, P], BLUE, 0.14)
    outline(F, [O, N, P], BLUE, lw=2.5)
    F.filled([Os, Ns, Ps], ORANGE, 0.35)
    outline(F, [Os, Ns, Ps], ORANGE, lw=2.3)
    F.right(N, O, P, 0.16, FG)
    F.right(Ns, Os, Ps, 0.14, FG)
    F.wedge(P, O, N, 0.42, GREEN, 0.55)
    F.wedge(Ps, Os, Ns, 0.34, GREEN, 0.55)

    F.text((N[0] + O[0]) / 2 - 0.28, (N[1] + O[1]) / 2, "?", BLUE, weight="bold")
    F.text((Ns[0] + Os[0]) / 2 - 0.32, (Ns[1] + Os[1]) / 2, "24", ORANGE, weight="bold")
    F.text((N[0] + Ns[0]) / 2, N[1] - 0.28, "10", FG, weight="bold")
    F.text((Ns[0] + P[0]) / 2, P[1] - 0.28, "40", ORANGE, weight="bold")
    vlabel(F, O, [N, P], "O", dist=0.26)
    F.text(N[0] - 0.18, N[1] - 0.28, "N")
    F.text(P[0] + 0.18, P[1] - 0.28, "P")
    F.text(2.1, 4.35, "Small orange triangle inside the big one", FG, size=12)

    sc = 0.62
    ox = 5.35
    n2 = np.array([ox, 1.15])
    p2 = n2 + np.array([40 * u * sc, 0])
    o2 = n2 + np.array([0, 24 * u * sc])
    F.filled([o2, n2, p2], ORANGE, 0.25)
    outline(F, [o2, n2, p2], ORANGE, lw=2.3)
    F.right(n2, o2, p2, 0.12, FG)
    F.wedge(p2, o2, n2, 0.28, GREEN, 0.55)
    F.text((n2[0] + o2[0]) / 2 - 0.26, (n2[1] + o2[1]) / 2, "24", ORANGE, weight="bold", size=11.5)
    F.text((n2[0] + p2[0]) / 2, n2[1] - 0.28, "40", ORANGE, weight="bold", size=11.5)
    F.text((n2[0] + p2[0]) / 2, 0.55, "small", ORANGE, weight="bold")

    oxb = 7.35
    n3 = np.array([oxb, 1.15])
    p3 = n3 + np.array([50 * u * sc, 0])
    o3 = n3 + np.array([0, 30 * u * sc])
    F.filled([o3, n3, p3], BLUE, 0.16)
    outline(F, [o3, n3, p3], BLUE, lw=2.3)
    F.right(n3, o3, p3, 0.12, FG)
    F.wedge(p3, o3, n3, 0.28, GREEN, 0.55)
    F.text((n3[0] + o3[0]) / 2 - 0.38, (n3[1] + o3[1]) / 2, "ON = ?", BLUE, weight="bold", size=11)
    F.text((n3[0] + p3[0]) / 2, n3[1] - 0.28, "NP = 50", BLUE, weight="bold", size=11)
    F.text((n3[0] + p3[0]) / 2, 0.55, "big", BLUE, weight="bold")
    F.text(7.2, 4.35, "Pulled apart: same 90° and green angle at P", FG, size=11.5)
    return F


@figure("ge-rect-corners")
def f_rect_corners():
    """Triangle ABC inside 8×6 rectangle by subtracting three corner right triangles."""
    F = Fig(5.9, "Triangle = rectangle − three corners")
    u = 0.52
    ox, oy = 1.35, 1.35

    def Pt(x, y):
        return np.array([ox + x * u, oy + y * u])

    for x in range(0, 9):
        ln = F.line(Pt(x, 0), Pt(x, 6), GRID, lw=0.85)
        ln.set_gid("grid")
    for y in range(0, 7):
        ln = F.line(Pt(0, y), Pt(8, y), GRID, lw=0.85)
        ln.set_gid("grid")

    outline(F, [Pt(0, 0), Pt(8, 0), Pt(8, 6), Pt(0, 6)], FG, lw=2.7)
    A, B, C = Pt(0, 2), Pt(8, 0), Pt(5, 6)
    F.filled([Pt(0, 6), C, A], BLUE, 0.38)
    F.filled([Pt(8, 6), C, B], ORANGE, 0.38)
    F.filled([Pt(0, 0), A, B], GREEN, 0.32)
    F.filled([A, B, C], PURPLE, 0.16)
    outline(F, [A, B, C], FG, lw=2.5)
    F.right(Pt(0, 6), A, C, 0.16, FG)
    F.right(Pt(8, 6), C, B, 0.16, FG)
    F.right(Pt(0, 0), B, A, 0.16, FG)

    F.text(Pt(1.6, 4.85)[0], Pt(1.6, 4.85)[1], "1", BLUE, weight="bold", size=18)
    F.text(Pt(6.85, 4.5)[0], Pt(6.85, 4.5)[1], "2", ORANGE, weight="bold", size=18)
    F.text(Pt(2.5, 0.55)[0], Pt(2.5, 0.55)[1], "3", GREEN, weight="bold", size=18)
    F.text(Pt(4, 3.2)[0], Pt(4, 3.2)[1], "ABC", PURPLE, weight="bold", size=12)

    F.text(A[0] - 0.32, A[1], "A (0, 2)", FG, ha="right", size=11)
    F.text(B[0] + 0.22, B[1] + 0.22, "B(8,0)", FG, ha="left", size=11)
    F.text(C[0], C[1] + 0.30, "C(5,6)", FG, size=11)
    F.text(Pt(0, 0)[0] - 0.22, Pt(0, 0)[1] - 0.28, "(0,0)", FG, ha="right", size=10)
    F.text(Pt(8, 6)[0] + 0.18, Pt(8, 6)[1] + 0.18, "(8,6)", FG, ha="left", size=10)
    F.text(Pt(0, 6)[0] - 0.18, Pt(0, 6)[1] + 0.22, "(0,6)", FG, ha="right", size=10)

    F.text(6.95, 5.15, "1 top-left legs 5 and 4", BLUE, ha="left", size=11.5)
    F.text(6.95, 4.80, "area 10", BLUE, ha="left", size=11.5)
    F.text(6.95, 4.35, "2 top-right legs 3 and 6", ORANGE, ha="left", size=11.5)
    F.text(6.95, 4.00, "area 9", ORANGE, ha="left", size=11.5)
    F.text(6.95, 3.55, "3 bottom-left legs 8 and 2", GREEN, ha="left", size=11.5)
    F.text(6.95, 3.20, "area 8", GREEN, ha="left", size=11.5)
    F.text(6.95, 2.65, "Corners 10 + 9 + 8", FG, ha="left", size=12)
    F.text(6.95, 2.30, "total 27", FG, ha="left", size=12)
    F.text(6.95, 1.85, "Rectangle 8 × 6", FG, ha="left", size=12)
    F.text(6.95, 1.50, "area 48", FG, ha="left", size=12)
    F.text(6.95, 1.05, "Triangle 48 − 27", PURPLE, ha="left", size=12, weight="bold")
    F.text(6.95, 0.70, "area 21", PURPLE, ha="left", size=12, weight="bold")
    clear_grid(F)
    return F


@figure("ge-nofixed")
def f_nofixed():
    """Three panels: S on PR at 2, 5, 8 with areas 5 vs 20, 12.5 vs 12.5, 20 vs 5."""
    F = Fig(5.7, "Same triangle PQR (PR = 10, height 5). Only S moves.")
    u = 0.28
    qx = 4  # foot of altitude at x = 4 (Q off-centre; S = 5 is not on the height)
    starts = [0.50, 3.65, 6.80]
    panels = [
        (2, 8, "5", "20", "Left is smaller"),
        (5, 5, "12.5", "12.5", "Equal"),
        (8, 2, "20", "5", "Left is bigger"),
    ]
    for i, (sx, sr, aL, aR, caption) in enumerate(panels):
        ox = starts[i]
        oy = 2.05
        P = np.array([ox, oy])
        R = np.array([ox + 10 * u, oy])
        foot = np.array([ox + qx * u, oy])
        Q = foot + np.array([0, 5 * u])
        S = np.array([ox + sx * u, oy])
        F.filled([P, S, Q], BLUE, 0.28)
        F.filled([S, R, Q], ORANGE, 0.28)
        outline(F, [P, Q, R], FG, lw=2.4)
        F.line(Q, S, FG, lw=1.9)
        F.line(Q, foot, GREEN, lw=1.8, ls="--")
        F.right(foot, Q, R, 0.12, GREEN)
        F.text(P[0], P[1] - 0.26, "P", FG, size=11)
        F.text(R[0], R[1] - 0.26, "R", FG, size=11)
        F.text(Q[0], Q[1] + 0.24, "Q", FG, size=11)
        F.text(S[0], S[1] - 0.30, "S", FG, size=11, weight="bold", ha="center")
        mid = (P[0] + R[0]) / 2
        F.head(mid, 5.05, f"S at {sx}", FG)
        F.text(P[0] + (S[0] - P[0]) / 2, oy - 0.58, f"PS = {sx}", BLUE, weight="bold", size=11, ha="center")
        F.text(S[0] + (R[0] - S[0]) / 2, oy - 0.58, f"SR = {sr}", ORANGE, weight="bold", size=11, ha="center")
        F.text(mid, oy - 0.95, f"Areas {aL} vs {aR}", FG, size=11.5, ha="center")
        F.text(mid, oy - 1.28, caption, FG, size=12, weight="bold", ha="center")
    F.text(2.2, 0.32, "PR = 10", FG, size=11.5)
    F.text(5.0, 0.32, "height = 5", FG, size=11.5)
    F.text(7.6, 0.32, "same △PQR", FG, size=11.5)
    return F
