"""Shared helpers for the TreinoTalTech lesson figures (final set).

Every figure is drawn on a canvas FIG_W inches wide. 1 data unit = 1 inch, with
equal aspect, so font sizes in points are directly comparable across figures.
"""
from __future__ import annotations

import io
import math
import re

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from matplotlib.patches import Arc, Circle, FancyArrowPatch, Polygon, Rectangle, Wedge  # noqa: E402
from matplotlib.path import Path as MPath  # noqa: E402
from matplotlib.transforms import Bbox  # noqa: E402

BG = "#0f172a"      # app dark background (PNG previews only)
FG = "#e6e6e6"      # default foreground -> currentColor on export
BLUE = "#5aa9ff"
ORANGE = "#ffb454"
GREEN = "#7ee081"
RED = "#ff6b6b"
PURPLE = "#c792ea"
GRID = "#3b4663"    # faint grid lines

FIG_W = 10.0
LABEL = 12.5
HEAD = 13.5
TITLE = 15

plt.rcParams["svg.fonttype"] = "none"
plt.rcParams["svg.hashsalt"] = "treinotaltech"
plt.rcParams["font.family"] = "DejaVu Sans"
plt.rcParams["lines.solid_capstyle"] = "round"


class Fig:
    def __init__(self, height: float, title: str | None = None):
        self.H = height
        self.fig = plt.figure(figsize=(FIG_W, height), facecolor="none")
        self.fig.patch.set_alpha(0)
        self.ax = self.fig.add_axes([0, 0, 1, 1])
        self.ax.set_xlim(0, FIG_W)
        self.ax.set_ylim(0, height)
        self.ax.set_aspect("equal")
        self.ax.axis("off")
        self.ax.set_facecolor("none")
        self.title_artist = None
        if title:
            self.title_artist = self.ax.text(FIG_W / 2, height - 0.16, title, ha="center", va="top",
                                             fontsize=TITLE, fontweight="bold", color=FG)

    # ---------- text ----------
    def text(self, x, y, s, c=FG, size=LABEL, ha="center", va="center", weight="normal", **k):
        return self.ax.text(x, y, s, color=c, fontsize=size, ha=ha, va=va, fontweight=weight, **k)

    def head(self, x, y, s, c=FG, **k):
        return self.text(x, y, s, c, size=HEAD, weight="bold", **k)

    # ---------- strokes ----------
    def line(self, p, q, c=FG, lw=2.4, ls="-", z=2, **k):
        return self.ax.plot([p[0], q[0]], [p[1], q[1]], color=c, lw=lw, ls=ls, zorder=z,
                            solid_capstyle="round", **k)[0]

    def poly(self, pts, c=FG, lw=2.4, fill=None, alpha=1.0, ls="-", z=2, close=True):
        p = Polygon([tuple(q) for q in pts], closed=close, fill=fill is not None,
                    fc=fill if fill is not None else "none", ec=c, lw=lw, alpha=alpha,
                    ls=ls, zorder=z, joinstyle="round")
        self.ax.add_patch(p)
        return p

    def filled(self, pts, color, alpha=0.25, z=1):
        p = Polygon([tuple(q) for q in pts], closed=True, fc=color, ec="none", alpha=alpha, zorder=z)
        self.ax.add_patch(p)
        return p

    def dot(self, p, c=FG, ms=8, z=4, fill=True):
        return self.ax.plot([p[0]], [p[1]], "o", color=c, ms=ms, zorder=z,
                            mfc=c if fill else BG_NONE, mec=c, mew=2)[0]

    def arrow(self, p, q, c=FG, lw=2.0, style="<->", z=3, ls="-"):
        a = FancyArrowPatch(tuple(p), tuple(q), arrowstyle=style, mutation_scale=16, color=c,
                            lw=lw, zorder=z, linestyle=ls, shrinkA=0, shrinkB=0)
        self.ax.add_patch(a)
        return a

    def circle(self, ctr, r, c=FG, lw=2.4, fill=None, alpha=1.0, z=2):
        p = Circle(tuple(ctr), r, fill=fill is not None, fc=fill if fill is not None else "none",
                   ec=c, lw=lw, alpha=alpha, zorder=z)
        self.ax.add_patch(p)
        return p

    def arc(self, ctr, r, t1, t2, c=FG, lw=2.4, z=3):
        a = Arc(tuple(ctr), 2 * r, 2 * r, theta1=t1, theta2=t2, color=c, lw=lw, zorder=z)
        self.ax.add_patch(a)
        return a

    # ---------- geometry marks ----------
    def wedge(self, V, P, Q, r, color, alpha=0.55, z=1.5):
        """Filled interior angle wedge at V between rays VP and VQ (always the <=180 side)."""
        t1, t2 = ang(V, P), ang(V, Q)
        if (t2 - t1) % 360 > 180:
            t1, t2 = t2, t1
        w = Wedge(tuple(V), r, t1, t2 % 360 if t2 >= 360 else t2, color=color, alpha=alpha, zorder=z)
        # matplotlib Wedge draws CCW from t1 to t2; t2 may be < t1, which is fine (wraps).
        self.ax.add_patch(w)
        return w

    def wedge_deg(self, V, t1, t2, r, color, alpha=0.55, z=1.5):
        w = Wedge(tuple(V), r, t1, t2, color=color, alpha=alpha, zorder=z)
        self.ax.add_patch(w)
        return w

    def angle_arc(self, V, P, Q, r, c=FG, lw=2.0):
        t1, t2 = ang(V, P), ang(V, Q)
        if (t2 - t1) % 360 > 180:
            t1, t2 = t2, t1
        return self.arc(V, r, t1, t2, c=c, lw=lw)

    def right(self, V, P, Q, size=0.26, color=FG, lw=1.6):
        """ETS-style right-angle mark: plain square inside the corner at V, between VP and VQ."""
        V = np.asarray(V, float)
        u = unit(np.asarray(P, float) - V)
        v = unit(np.asarray(Q, float) - V)
        pts = [V + size * u, V + size * u + size * v, V + size * v]
        self.ax.plot([pts[0][0], pts[1][0], pts[2][0]], [pts[0][1], pts[1][1], pts[2][1]],
                     color=color, lw=lw, zorder=3, solid_capstyle="butt")

    def ticks(self, P, Q, n=1, c=FG, span=0.11, spacing=0.09, lw=2.2, at=0.5):
        P, Q = np.asarray(P, float), np.asarray(Q, float)
        M = P + (Q - P) * at
        d = unit(Q - P)
        nrm = np.array([-d[1], d[0]]) * span
        for i in range(n):
            s = (i - (n - 1) / 2) * spacing
            a = M + d * s - nrm
            b = M + d * s + nrm
            self.ax.plot([a[0], b[0]], [a[1], b[1]], color=c, lw=lw, zorder=3.5, solid_capstyle="round")

    def parallel_mark(self, P, Q, c=FG, at=0.5, size=0.13):
        """Small arrow chevron on a line, to mark parallel lines."""
        P, Q = np.asarray(P, float), np.asarray(Q, float)
        M = P + (Q - P) * at
        d = unit(Q - P)
        n = np.array([-d[1], d[0]])
        a = M - d * size + n * size
        b = M + d * size * 0.6
        e = M - d * size - n * size
        self.ax.plot([a[0], b[0], e[0]], [a[1], b[1], e[1]], color=c, lw=2.0, zorder=3.5)


BG_NONE = "none"


def ang(p, q):
    d = np.asarray(q, float) - np.asarray(p, float)
    return float(np.degrees(np.arctan2(d[1], d[0])))


def unit(v):
    v = np.asarray(v, float)
    n = np.linalg.norm(v)
    return v / n if n else v


def pol(ctr, deg, r):
    a = math.radians(deg)
    return np.array([ctr[0] + r * math.cos(a), ctr[1] + r * math.sin(a)])


def bisector_dir(V, P, Q):
    """Unit vector from V along the bisector of the interior angle PVQ."""
    u = unit(np.asarray(P, float) - np.asarray(V, float))
    v = unit(np.asarray(Q, float) - np.asarray(V, float))
    s = u + v
    if np.linalg.norm(s) < 1e-9:
        return np.array([-u[1], u[0]])
    return unit(s)


def angle_label_pos(V, P, Q, dist):
    return np.asarray(V, float) + bisector_dir(V, P, Q) * dist


def tri_from_angles(aA, aB, base):
    """Triangle with base AB horizontal, angle A left, angle B right. Returns A, B, C."""
    aC = 180 - aA - aB
    A = np.array([0.0, 0.0])
    B = np.array([float(base), 0.0])
    AC = base * math.sin(math.radians(aB)) / math.sin(math.radians(aC))
    C = np.array([AC * math.cos(math.radians(aA)), AC * math.sin(math.radians(aA))])
    return A, B, C


def tri_from_sides(base, left, right):
    """Base from (0,0) to (base,0); 'left' side from left end, 'right' from right end."""
    x = (left * left - right * right + base * base) / (2 * base)
    y2 = left * left - x * x
    return np.array([0.0, 0.0]), np.array([float(base), 0.0]), np.array([x, math.sqrt(max(y2, 0.0))])


def interior_angle(V, P, Q):
    u = np.asarray(P, float) - np.asarray(V, float)
    v = np.asarray(Q, float) - np.asarray(V, float)
    c = np.dot(u, v) / np.linalg.norm(u) / np.linalg.norm(v)
    return math.degrees(math.acos(max(-1, min(1, c))))


# ---------------------------------------------------------------- QA
def _texts(fig):
    out = []
    for ax in fig.axes:
        for t in ax.texts:
            if t.get_visible() and (t.get_text() or "").strip():
                out.append(t)
        leg = ax.get_legend()
        if leg is not None and leg.get_visible():
            out.extend([t for t in leg.get_texts() if (t.get_text() or "").strip()])
    out.extend([t for t in fig.texts if t.get_visible() and (t.get_text() or "").strip()])
    return out


def _seg_hits_box(p, q, box: Bbox) -> bool:
    """Liang-Barsky segment/box test."""
    x0, y0 = p
    x1, y1 = q
    dx, dy = x1 - x0, y1 - y0
    t0, t1 = 0.0, 1.0
    for pp, qq in ((-dx, x0 - box.x0), (dx, box.x1 - x0), (-dy, y0 - box.y0), (dy, box.y1 - y0)):
        if abs(pp) < 1e-12:
            if qq < 0:
                return False
        else:
            r = qq / pp
            if pp < 0:
                if r > t1:
                    return False
                t0 = max(t0, r)
            else:
                if r < t0:
                    return False
                t1 = min(t1, r)
    return True


def _poly_hits_box(pts, box):
    for k in range(len(pts) - 1):
        if _seg_hits_box(pts[k], pts[k + 1], box):
            return True
    return False


def _grow(bb, px):
    return Bbox.from_extents(bb.x0 - px, bb.y0 - px, bb.x1 + px, bb.y1 + px)


def _shrink(bb, px):
    return Bbox.from_extents(bb.x0 + px, bb.y0 + px, bb.x1 - px, bb.y1 - px)


def _visible_color(c):
    if c is None:
        return False
    if isinstance(c, str) and c.lower() in ("none", ""):
        return False
    try:
        rgba = matplotlib.colors.to_rgba(c)
    except Exception:
        return True
    return rgba[3] > 0.05


def _path_polylines(path, transform, tol_px=0.6):
    """Flatten a path (curves included) into polylines in display coords."""
    tp = path.transformed(transform)
    out = []
    try:
        polys = tp.to_polygons(closed_only=False, width=0, height=0)
    except Exception:
        polys = []
    for pp in polys:
        if len(pp) >= 2:
            out.append([tuple(q) for q in pp])
        elif len(pp) == 1:
            out.append([tuple(pp[0]), tuple(pp[0])])
    return out


def _strokes(fig):
    """All visible strokes (lines, markers, patch outlines, wedge outlines) in display px."""
    strokes = []
    dpi = fig.dpi
    for ax in fig.axes:
        arts = list(ax.lines) + list(ax.patches) + list(ax.collections)
        for a in arts:
            if not a.get_visible():
                continue
            if isinstance(a, matplotlib.lines.Line2D):
                ls = a.get_linestyle()
                mk = a.get_marker()
                has_line = ls not in ("None", "none", "", " ") and _visible_color(a.get_color())
                has_marker = mk not in (None, "None", "none", "", " ")
                xy = a.get_xydata()
                if xy is None or len(xy) == 0:
                    continue
                disp = a.get_transform().transform(xy)
                if has_line and len(disp) >= 2:
                    # densify so curved? lines are straight segments; fine
                    strokes.append(("line", [tuple(p) for p in disp]))
                if has_marker:
                    ms = a.get_markersize() * dpi / 72.0
                    mew = a.get_markeredgewidth() * dpi / 72.0
                    rad = ms / 2 + mew / 2
                    for (cx, cy) in disp:
                        ring = [(cx + rad * math.cos(t), cy + rad * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 32)]
                        strokes.append(("marker", ring))
                continue
            if isinstance(a, matplotlib.collections.Collection):
                continue
            # patches
            lw = a.get_linewidth() or 0
            stroked = lw > 0 and _visible_color(a.get_edgecolor())
            if isinstance(a, FancyArrowPatch):
                stroked = stroked or _visible_color(a.get_facecolor())
            if not stroked:
                continue
            for pp in _path_polylines(a.get_path(), a.get_transform()):
                strokes.append((type(a).__name__, pp))
    return strokes


def check(fig, line_tol_px=2.5, text_gap_px=3.0):
    """Return a list of layout problems. Empty list = pass.

    Everything is measured in display pixels after fig.canvas.draw(), using the
    canvas renderer, so text extents and path coordinates share one system.
    """
    fig.canvas.draw()
    r = fig.canvas.get_renderer()
    fw, fh = fig.canvas.get_width_height()
    issues = []
    texts = _texts(fig)
    boxes = []
    for t in texts:
        bb = t.get_window_extent(r)
        if t.get_bbox_patch() is not None:
            bb = t.get_bbox_patch().get_window_extent(r)
        boxes.append((t.get_text().replace("\n", " / ")[:48], bb))

    for name, bb in boxes:
        if bb.x0 < 2 or bb.y0 < 2 or bb.x1 > fw - 2 or bb.y1 > fh - 2:
            issues.append(f"outside: {name!r}")
    for i in range(len(boxes)):
        for j in range(i + 1, len(boxes)):
            if _grow(boxes[i][1], text_gap_px / 2).overlaps(_grow(boxes[j][1], text_gap_px / 2)): 
                issues.append(f"text-overlap: {boxes[i][0]!r} vs {boxes[j][0]!r}")

    strokes = _strokes(fig)
    for name, bb in boxes:
        probe = _grow(bb, line_tol_px)
        hit = None
        for kind, pts in strokes:
            if _poly_hits_box(pts, probe):
                hit = kind
                break
        if hit:
            issues.append(f"line-overlap: {name!r} on {hit}")

    for name, _ in boxes:
        if name.count("=") >= 2:
            issues.append(f"chained-equality: {name!r}")

    seen, uniq = set(), []
    for x in issues:
        if x not in seen:
            seen.add(x)
            uniq.append(x)
    return uniq


def postprocess_svg(svg: str) -> str:
    svg = svg.replace(FG.lower(), "currentColor").replace(FG.upper(), "currentColor").replace(FG, "currentColor")
    svg = re.sub(r"<metadata>.*?</metadata>\s*", "", svg, flags=re.S)
    svg = re.sub(r'(<svg\b[^>]*?)\sstyle="[^"]*"', r"\1", svg, count=1)
    if "class=" not in svg[:300]:
        svg = svg.replace("<svg ", '<svg class="mpl-lesson-fig" ', 1)
    return svg


def export(F: Fig, fid: str, out_svg: str, out_png: str, do_check=True):
    issues = check(F.fig) if do_check else []
    buf = io.BytesIO()
    F.fig.savefig(buf, format="svg", transparent=True, facecolor="none", metadata={"Date": None})
    svg = postprocess_svg(buf.getvalue().decode("utf-8"))
    with open(out_svg, "w", encoding="utf-8") as f:
        f.write(svg)
    F.fig.savefig(out_png, dpi=110, facecolor=BG)
    plt.close(F.fig)
    return issues
