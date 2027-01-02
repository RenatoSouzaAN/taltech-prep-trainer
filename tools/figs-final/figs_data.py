#!/usr/bin/env python3
"""Ratio, set and statistics lesson figures."""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from figlib import *  # noqa: E402,F403
from figlib import Fig, export  # noqa: E402
from make_figs import figure  # noqa: E402

IDS = ["fr-ratios", "pr-sets-venn", "st-boxplot-percentiles",
       "st-normal", "st-range-quartiles", "st-standard-deviation"]


def fmt(v):
    return f"{v:g}"


def rect(F, x0, y0, x1, y1, c=FG, alpha=0.18, lw=2.0):
    F.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], c=c, lw=lw)


def shade(F, x0, y0, x1, y1, c, alpha=0.2, z=1):
    F.filled([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], c, alpha=alpha, z=z)


def box(F, x0, y0, x1, y1, c=FG, alpha=0.2, lw=2.0):
    if alpha:
        shade(F, x0, y0, x1, y1, c, alpha)
    rect(F, x0, y0, x1, y1, c=c, lw=lw)


def bracket(F, x0, x1, y, c=FG, depth=0.14, lw=2.0):
    """Horizontal bracket; positive depth puts the end ticks below, negative above."""
    F.ax.plot([x0, x0, x1, x1], [y - depth, y, y, y - depth], color=c, lw=lw, zorder=3)


def divider(F, y):
    F.line((0.3, y), (9.7, y), GRID, lw=1.4)


# ---------------------------------------------------------------- ratios
@figure("fr-ratios")
def f_ratios():
    F = Fig(4.85, "Dogs to cats 3 : 2, with 20 animals")
    rd, rc, total = 3, 2, 20
    parts = rd + rc
    per = total // parts
    dogs, cats = rd * per, rc * per

    F.text(2.55, 4.08, f"Total parts: {rd} + {rc} = {parts}", FG)
    F.text(7.45, 4.08, f"Each part: {total} ÷ {parts} = {per} animals", FG)

    x0, w = 0.35, 9.3 / parts
    edges = [x0 + i * w for i in range(parts + 1)]
    mid_d = (edges[0] + edges[rd]) / 2
    mid_c = (edges[rd] + edges[-1]) / 2
    F.head(mid_d, 3.58, f"Dogs: {rd} parts", BLUE)
    F.head(mid_c, 3.58, f"Cats: {rc} parts", ORANGE)
    bracket(F, edges[0], edges[rd] - 0.06, 3.34, BLUE, depth=0.15)
    bracket(F, edges[rd] + 0.06, edges[-1], 3.34, ORANGE, depth=0.15)

    for i in range(parts):
        c = BLUE if i < rd else ORANGE
        box(F, edges[i], 1.95, edges[i + 1], 3.05, c, alpha=0.24)
        F.text((edges[i] + edges[i + 1]) / 2, 2.65, str(per), FG)
        F.text((edges[i] + edges[i + 1]) / 2, 2.30, "dogs" if i < rd else "cats", FG)

    bracket(F, edges[0], edges[-1], 1.62, FG, depth=-0.15)
    F.head(5, 1.30, f"Total: {total} animals")

    divider(F, 1.03)
    F.text(mid_d, 0.70, f"Dogs: {rd} × {per} = {dogs} dogs", BLUE, weight="bold")
    F.text(mid_c, 0.70, f"Cats: {rc} × {per} = {cats} cats", ORANGE, weight="bold")
    F.text(mid_d, 0.28, f"Check: {dogs} + {cats} = {dogs + cats}")
    F.text(mid_c, 0.28, f"Dogs:cats  {dogs}:{cats}, the same as {rd}:{rc}")
    return F


# ---------------------------------------------------------------- venn
@figure("pr-sets-venn")
def f_venn():
    F = Fig(6.0, "Magazine subscribers: A or B")
    A, B, union = 500, 450, 800
    both = A + B - union
    only_a, only_b = A - both, B - both

    cx1, cx2, cy, r = 3.65, 6.35, 3.27, 1.96
    # Universe rectangle; every subscriber in this example takes at least one magazine.
    rect(F, 0.3, 1.12, 9.7, 5.42, "#8b95ad", lw=1.2)
    for cx, c in ((cx1, BLUE), (cx2, ORANGE)):
        shade_circle = Circle((cx, cy), r, fc=c, ec="none", alpha=0.20, zorder=1)
        F.ax.add_patch(shade_circle)

    # Intersection lens
    d = (cx2 - cx1) / 2
    half = np.degrees(np.arccos(d / r))
    ang_r = np.radians(np.linspace(-half, half, 120))
    right = np.column_stack([cx1 + r * np.cos(ang_r), cy + r * np.sin(ang_r)])
    ang_l = np.radians(np.linspace(180 - half, 180 + half, 120))
    left = np.column_stack([cx2 + r * np.cos(ang_l), cy + r * np.sin(ang_l)])
    F.filled(np.vstack([right, left]), PURPLE, alpha=0.28, z=1.2)

    F.circle((cx1, cy), r, BLUE, lw=2.4, z=3)
    F.circle((cx2, cy), r, ORANGE, lw=2.4, z=3)

    xa, xb = 2.78, 7.22
    F.head(xa, cy + 0.42, "Only A", BLUE)
    F.text(xa, cy - 0.02, str(only_a), FG, weight="bold")
    F.text(xa, cy - 0.43, f"{A} − {both}", FG)

    F.head(5, cy + 0.55, "Both", PURPLE)
    F.text(5, cy + 0.02, str(both), FG, weight="bold")
    F.text(5, cy - 0.50, "A ∩ B", PURPLE)

    F.head(xb, cy + 0.42, "Only B", ORANGE)
    F.text(xb, cy - 0.02, str(only_b), FG, weight="bold")
    F.text(xb, cy - 0.43, f"{B} − {both}", FG)

    F.head(1.30, 5.02, "Magazine A", BLUE)
    F.text(1.30, 4.60, f"{A} in all", BLUE)
    F.head(8.70, 5.02, "Magazine B", ORANGE)
    F.text(8.70, 4.60, f"{B} in all", ORANGE)
    F.text(1.35, 1.65, "Neither", FG)
    F.text(1.35, 1.32, "0", FG)
    F.text(8.60, 1.65, "Total", FG)
    F.text(8.60, 1.32, str(union), FG)

    F.head(5, 0.77, f"A or B: {only_a} + {both} + {only_b} = {only_a + both + only_b}", GREEN)
    F.text(5, 0.30, f"Whole groups, remove the double count: {A} + {B} − {both} = {A + B - both}")
    return F


# ---------------------------------------------------------------- boxplot
@figure("st-boxplot-percentiles")
def f_boxplot():
    F = Fig(5.9, "Reading a boxplot with five numbers")
    mn, q1, med, q3, mx = 40, 52, 61, 70, 95
    X = lambda v: 0.65 + (v - 40) * (8.70 / 60)
    y = 3.95
    h = 0.45
    axis = 2.85

    F.line((X(mn), y), (X(q1), y), FG, lw=2.4)
    F.line((X(q3), y), (X(mx), y), FG, lw=2.4)
    box(F, X(q1), y - h, X(q3), y + h, BLUE, alpha=0.22, lw=2.4)
    F.line((X(med), y - h), (X(med), y + h), ORANGE, lw=3.2, z=3)
    for v in (mn, mx):
        F.line((X(v), y - 0.28), (X(v), y + 0.28), FG, lw=2.4)

    F.text((X(q1) + X(med)) / 2, y, "≈25%", FG)
    F.text((X(med) + X(q3)) / 2, y, "≈25%", FG)
    F.text((X(mn) + X(q1)) / 2, y + 0.25, "≈25%", FG)
    F.text((X(q3) + X(mx)) / 2, y + 0.25, "≈25%", FG)

    # Upper and lower tiers keep neighboring labels apart.
    for v, s, c, upper in [
        (mn, f"Minimum: {mn}", FG, True),
        (q1, f"Q₁: {q1}", BLUE, False),
        (med, f"Median: {med}", ORANGE, True),
        (q3, f"Q₃: {q3}", BLUE, False),
        (mx, f"Maximum: {mx}", FG, True),
    ]:
        x = X(v)
        top = y + (h if v in (q1, med, q3) else 0.28)
        bottom = y - (h if v in (q1, med, q3) else 0.28)
        label_y = 5.15 if upper else 4.76
        F.line((x, top + 0.09), (x, label_y - 0.17), c, lw=1.1)
        cx = x
        if v == mn:
            cx = 1.02
        F.head(cx, label_y, s, c)
        F.line((x, bottom - 0.09), (x, axis + 0.09), c, lw=1.1, ls=(0, (3, 3)), alpha=0.8)

    F.line((X(40) - 0.15, axis), (X(100) + 0.15, axis), FG, lw=1.6)
    for v in range(40, 101, 10):
        F.line((X(v), axis), (X(v), axis - 0.09), FG, lw=1.4)
        F.text(X(v), axis - 0.29, str(v), FG)

    bracket(F, X(q1), X(q3), 2.30, BLUE, depth=-0.12)
    F.text((X(q1) + X(q3)) / 2, 2.04,
           "IQR: middle 50% (25th to 75th percentile)", BLUE)

    divider(F, 1.76)
    F.text(0.55, 1.43, "IQR = Q₃ − Q₁", BLUE, ha="left")
    F.text(0.55, 1.04, f"IQR = {q3} − {q1}", BLUE, ha="left")
    F.head(0.55, 0.65, f"IQR = {q3 - q1}", BLUE, ha="left")

    F.text(5.30, 1.43, "Range = maximum − minimum", ORANGE, ha="left")
    F.text(5.30, 1.04, f"Range = {mx} − {mn}", ORANGE, ha="left")
    F.head(5.30, 0.65, f"Range = {mx - mn}", ORANGE, ha="left")

    F.text(5, 0.23, "Each of the four stretches holds about 25% of the data; the median is the 50th percentile.")
    return F


# ---------------------------------------------------------------- normal
@figure("st-normal")
def f_normal():
    F = Fig(6.1, "Normal distribution: 68% and 95% bands")
    mu, sd = 40, 5
    center, unit_w, base, peak = 5.0, 1.48, 2.25, 3.05
    X = lambda z: center + z * unit_w
    Y = lambda z: base + peak * np.exp(-0.5 * np.asarray(z) ** 2)

    def band(a, b, c, alpha):
        zs = np.linspace(a, b, 180)
        pts = [(X(a), base)] + [(X(z), float(Y(z))) for z in zs] + [(X(b), base)]
        F.filled(pts, c, alpha=alpha, z=1)

    band(-2, -1, ORANGE, 0.40)
    band(1, 2, ORANGE, 0.40)
    band(-1, 1, BLUE, 0.48)

    zs = np.linspace(-3.2, 3.2, 500)
    F.ax.plot(X(zs), Y(zs), color=FG, lw=2.5, zorder=3)
    F.line((0.2, base), (9.8, base), FG, lw=1.8)

    for k in (-2, -1, 1, 2):
        F.line((X(k), base), (X(k), float(Y(k))), FG if abs(k) == 1 else ORANGE,
               lw=1.3, ls=(0, (4, 3)), z=2.5)

    # Inner bracket sits inside the central shaded band.
    bracket(F, X(-1) + 0.16, X(1) - 0.16, base + 0.85, FG, depth=-0.17)
    F.head(center, base + 1.15, "68%", FG)
    for side in (-1, 1):
        F.text(X(side * 0.5), base + 0.40, "34%", FG)

    names = ["μ−2σ", "μ−σ", "μ", "μ+σ", "μ+2σ"]
    for k, name in zip(range(-2, 3), names):
        x = X(k)
        F.line((x, base), (x, base - 0.10), FG, lw=1.5)
        F.text(x, base - 0.34, name, FG, weight="bold")
        F.text(x, base - 0.71, str(mu + k * sd), FG)

    bracket(F, X(-2), X(2), 1.15, ORANGE, depth=-0.13)
    F.head(center, 0.85, "95%", ORANGE)

    F.text(5, 0.35, f"Example: mean μ is {mu}, standard deviation σ is {sd}. The lesson calls them m and d.")
    return F


def labeled_bracket(F, x0, x1, y, label, c=FG):
    """Bracket below an axis, with its label in a gap at the center."""
    t = F.text((x0 + x1) / 2, y, label, c, weight="bold")
    F.fig.canvas.draw()
    width = t.get_window_extent(F.fig.canvas.get_renderer()).width / F.fig.dpi
    mid = (x0 + x1) / 2
    a, b = mid - width / 2 - 0.16, mid + width / 2 + 0.16
    F.ax.plot([x0, x0, a], [y + 0.13, y, y], color=c, lw=2.0, zorder=3)
    F.ax.plot([b, x1, x1], [y, y, y + 0.13], color=c, lw=2.0, zorder=3)


# ---------------------------------------------------------------- quartiles
@figure("st-range-quartiles")
def f_quartiles():
    original = [22, 12, 41, 15, 25, 11, 36, 20, 14]
    data = sorted(original)
    n = len(data)
    half = n // 2
    lower, upper = data[:half], data[half + 1:]
    med = data[half]
    l1, l2 = lower[1], lower[2]
    u1, u2 = upper[1], upper[2]
    q1 = (l1 + l2) / 2
    q3 = (u1 + u2) / 2
    mn, mx = data[0], data[-1]

    F = Fig(6.95, "Range and quartiles of a sorted list")
    F.text(5, 6.23, "Original list: " + ", ".join(map(str, original)))

    x0, gap = 0.35, 0.10
    w = (9.3 - 8 * gap) / 9
    C = lambda i: x0 + i * (w + gap) + w / 2
    left = lambda i: x0 + i * (w + gap)
    right = lambda i: left(i) + w

    F.text((left(0) + right(3)) / 2, 5.77, "Lower half", BLUE)
    F.text(C(half), 5.49, "Median", ORANGE)
    F.text((left(5) + right(8)) / 2, 5.77, "Upper half", PURPLE)
    bracket(F, left(0), right(3), 5.56, BLUE, depth=0.12)
    bracket(F, left(5), right(8), 5.56, PURPLE, depth=0.12)

    for i, v in enumerate(data):
        c = BLUE if i < half else (ORANGE if i == half else PURPLE)
        middle = i in (1, 2, 6, 7)
        box(F, left(i), 4.74, right(i), 5.30, c, alpha=0.42 if middle else 0.14,
            lw=2.5 if middle or i == half else 1.4)
        F.text(C(i), 5.02, str(v), FG, weight="bold")

    F.text(5, 4.45, "Sorted from smallest to largest. Brighter boxes are the pairs averaged for Q₁ and Q₃.")

    X = lambda v: 0.70 + (v - 11) * (8.60 / 30)
    axis = 3.43
    F.line((0.35, axis), (9.65, axis), FG, lw=1.6)
    shade(F, X(q1), axis - 0.10, X(q3), axis + 0.36, GREEN, alpha=0.16)

    for v, c, label in [(q1, BLUE, f"Q₁: {fmt(q1)}"),
                        (med, ORANGE, f"Q₂: {med}"),
                        (q3, PURPLE, f"Q₃: {fmt(q3)}")]:
        F.line((X(v), axis), (X(v), axis + 0.43), c, lw=2.0, z=3)
        F.text(X(v), axis + 0.62, label, c, weight="bold")

    for v in data:
        c = BLUE if v < med else (ORANGE if v == med else PURPLE)
        F.dot((X(v), axis), c, ms=6.5, z=5)

    labeled_bracket(F, X(q1), X(q3), axis - 0.37,
                    f"IQR: from {fmt(q1)} to {fmt(q3)}", GREEN)
    labeled_bracket(F, X(mn), X(mx), axis - 0.79,
                    f"Range: from {mn} to {mx}", FG)

    divider(F, 2.35)

    cols = [0.40, 3.65, 6.90]
    content = [
        (ORANGE, ["Median (Q₂)", "Middle position:",
                  f"({n} + 1) ÷ 2 = {(n + 1) // 2}",
                  f"Q₂ = {med}"]),
        (BLUE, ["Q₁: lower half", f"Q₁ = ({l1} + {l2}) ÷ 2",
                f"Q₁ = {l1 + l2} ÷ 2", f"Q₁ = {fmt(q1)}"]),
        (PURPLE, ["Q₃: upper half", f"Q₃ = ({u1} + {u2}) ÷ 2",
                  f"Q₃ = {u1 + u2} ÷ 2", f"Q₃ = {fmt(q3)}"]),
    ]
    for x, (c, lines) in zip(cols, content):
        for j, (yy, line_) in enumerate(zip([2.07, 1.71, 1.36, 1.01], lines)):
            if j in (0, 3):
                F.head(x, yy, line_, c, ha="left")
            else:
                F.text(x, yy, line_, FG, ha="left")

    divider(F, 0.78)
    # Read each row from left to right.
    for yy, c, parts_ in [
        (0.54, GREEN, ["IQR = Q₃ − Q₁", f"IQR = {fmt(q3)} − {fmt(q1)}", f"IQR = {fmt(q3-q1)}"]),
        (0.20, FG, ["Range = maximum − minimum", f"Range = {mx} − {mn}", f"Range = {mx-mn}"]),
    ]:
        for j, (x, line_) in enumerate(zip([0.40, 4.05, 7.30], parts_)):
            if j == 2:
                F.head(x, yy, line_, c, ha="left")
            else:
                F.text(x, yy, line_, c, ha="left")
    return F


# ---------------------------------------------------------------- SD
@figure("st-standard-deviation")
def f_sd():
    F = Fig(5.80, "Same mean, different standard deviations")
    sets = [
        ("Spread out", [0, 1, 5, 9, 10], ORANGE),
        ("Bunched together", [3, 4, 5, 6, 7], BLUE),
    ]
    X = lambda v: 0.65 + v * 0.87
    plt.rcParams["mathtext.fontset"] = "dejavusans"

    for idx, (name, data, c) in enumerate(sets):
        a = np.asarray(data, float)
        mean = float(a.mean())
        dev = a - mean
        sq = float(np.sum(dev ** 2))
        sd = float(np.sqrt(np.mean(dev ** 2)))
        top = 5.13 - idx * 2.45
        axis = top - 1.17
        dot_y = axis + 0.35

        F.head(0.40, top, f"{name}: " + ", ".join(map(str, data)), c, ha="left")
        F.head(9.60, top, f"SD ≈ {sd:.2f}", c, ha="right")
        F.line((0.35, axis), (9.65, axis), FG, lw=1.6)

        for v, d in zip(data, dev):
            is_mean = d == 0
            color = GREEN if is_mean else c
            F.line((X(v), axis + 0.06), (X(v), dot_y - 0.13),
                   GREEN if is_mean else c, lw=1.8 if is_mean else 1.2)
            F.dot((X(v), dot_y), color, ms=9 if is_mean else 8, z=5)
            if is_mean:
                F.text(X(v), dot_y + 0.32, f"Mean: {fmt(mean)}", GREEN, weight="bold")
            else:
                sign = "+" if d > 0 else "−"
                F.text(X(v), dot_y + 0.32, f"{sign}{fmt(abs(float(d)))}", c)

        for v in range(11):
            F.line((X(v), axis), (X(v), axis - 0.09), FG, lw=1.3)
            F.text(X(v), axis - 0.29, str(v), GREEN if v == mean else FG,
                   weight="bold" if v == mean else "normal")

        squares = " + ".join(fmt(float(d * d)) for d in dev)
        F.text(0.40, axis - 0.72, f"Squared deviations: {squares}", FG, ha="left")
        F.text(7.05, axis - 0.72, f"Total: {fmt(sq)}", FG, ha="left")
        # Unicode radical at HEAD size — mathtext \sqrt ships ~7px and reads tiny in-app.
        F.text(9.60, axis - 0.72, f"SD = √({fmt(sq)} ÷ {len(data)})", c, ha="right", size=HEAD, weight="bold")
        if idx == 0:
            divider(F, top - 2.20)

    F.text(5, 0.25, "Both means are 5. Values above the dots are deviations from the mean.")
    return F


if __name__ == "__main__":
    os.makedirs(os.path.join(HERE, "svg"), exist_ok=True)
    os.makedirs(os.path.join(HERE, "png"), exist_ok=True)
    from make_figs import FIGS
    ids = sys.argv[1:] or IDS
    bad = 0
    for fid in ids:
        if fid not in IDS:
            raise SystemExit(f"Unknown data figure: {fid}")
        F = FIGS[fid]()
        png_path = os.path.join(HERE, "png", fid + ".png")
        issues = export(F, fid, os.path.join(HERE, "svg", fid + ".svg"), png_path)
        # The shared exporter leaves PNG backgrounds transparent; flatten the preview.
        from PIL import Image
        with Image.open(png_path) as im:
            rgba = im.convert("RGBA")
            bg = Image.new("RGBA", rgba.size, BG)
            Image.alpha_composite(bg, rgba).convert("RGB").save(png_path)
        print(("FAIL " if issues else "ok   ") + fid + ("  " + " | ".join(issues) if issues else ""))
        bad += bool(issues)
    print(f"{len(ids)} figures, {bad} with issues")
    raise SystemExit(1 if bad else 0)
