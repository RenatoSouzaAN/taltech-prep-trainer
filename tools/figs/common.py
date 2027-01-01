"""Shared matplotlib helpers for TreinoTalTech lesson figures."""
from __future__ import annotations

import io
import re
from dataclasses import dataclass

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from matplotlib.patches import Arc, FancyBboxPatch, Polygon, Rectangle, Wedge  # noqa: E402

# Dark-theme draw palette (FG remapped to currentColor on export for light theme).
BG = "#1e2230"
FG = "#e6e6e6"
A = "#5aa9ff"
B = "#ffb454"
C = "#7ee081"
R = "#ff6b6b"
G = C

plt.rcParams["svg.fonttype"] = "none"
plt.rcParams["font.size"] = 11
plt.rcParams["axes.titlesize"] = 14
plt.rcParams["axes.titleweight"] = "bold"


@dataclass
class FigSpec:
    """One exported figure (may contain multiple axes/panels)."""

    id: str
    fig: plt.Figure
    # Optional bilingual titles used only when wrapping without in-SVG titles.
    title_en: str = ""
    title_pt: str = ""


def setup(ax, title, xl=None, yl=None, aspect="equal"):
    ax.set_facecolor("none")
    if xl:
        ax.set_xlim(*xl)
    if yl:
        ax.set_ylim(*yl)
    if aspect:
        ax.set_aspect(aspect)
    ax.axis("off")
    if title:
        ax.set_title(title, color=FG, fontsize=14, fontweight="bold", pad=10)


def lab(ax, x, y, s, c=FG, **k):
    k.setdefault("fontsize", 11)
    k.setdefault("color", c)
    return ax.text(x, y, s, **k)


def ang(p, q):
    d = np.asarray(q, float) - np.asarray(p, float)
    return float(np.degrees(np.arctan2(d[1], d[0])))


def interior_wedge(ax, P, Q, R, r, color, alpha=0.55):
    """Wedge at P spanning the smaller interior angle between rays PQ and PR."""
    t1, t2 = ang(P, Q), ang(P, R)
    if (t2 - t1) % 360 > 180:
        t1, t2 = t2, t1
    ax.add_patch(Wedge(tuple(P), r, t1, t2, color=color, alpha=alpha))


def tick_marks(ax, P, Q, n, col=FG, span=0.2, spacing=0.08):
    P, Q = np.asarray(P, float), np.asarray(Q, float)
    M = (P + Q) / 2
    d = Q - P
    ln = np.linalg.norm(d) or 1.0
    d = d / ln
    nrm = np.array([-d[1], d[0]]) * span
    for i in range(n):
        s = (i - (n - 1) / 2) * spacing
        ax.plot(
            [M[0] + d[0] * s - nrm[0], M[0] + d[0] * s + nrm[0]],
            [M[1] + d[1] * s - nrm[1], M[1] + d[1] * s + nrm[1]],
            color=col,
            lw=2.2,
            solid_capstyle="round",
        )


def right_square(ax, V, size=0.3, along=0.0, up=90.0, color=FG):
    """Plain GRE-style right-angle mark (no filled dot)."""
    V = np.asarray(V, float)
    a = np.radians(along)
    u = np.radians(up)
    p1 = V + size * np.array([np.cos(a), np.sin(a)])
    p2 = V + size * np.array([np.cos(u), np.sin(u)])
    p3 = p1 + (p2 - V)
    ax.add_patch(Polygon([V, p1, p3, p2], fill=False, ec=color, lw=1.5))


def _pad_bbox(bb, pad=2.0):
    return matplotlib.transforms.Bbox.from_extents(
        bb.x0 - pad, bb.y0 - pad, bb.x1 + pad, bb.y1 + pad
    )


def check_overlaps(fig, pad_px=2.5, line_hit_px=3.5):
    """Fail if texts overlap each other, sit on a stroked line, or leave the figure.

    Angle labels intentionally sit inside wedges/arcs — those patches are not treated as
    hard blockers. Stroked Line2D segments and Rectangle/Polygon *edges* are.
    """
    fig.canvas.draw()
    renderer = fig.canvas.get_renderer()
    fw, fh = fig.canvas.get_width_height()
    texts = []
    for ax in fig.axes:
        if ax.title.get_text():
            texts.append(("title:" + ax.title.get_text()[:48], ax.title.get_window_extent(renderer), ax))
        for t in ax.texts:
            if not (t.get_text() or "").strip():
                continue
            texts.append((t.get_text()[:48], t.get_window_extent(renderer), ax))

    issues = []
    # Titles sit in the reserved top pad; allow a generous margin because savefig(bbox_inches='tight')
    # will expand the canvas around them. Labels must stay inside the axes area more strictly.
    for name, bb, _ax in texts:
        margin = 28 if name.startswith("title:") else 4
        if bb.x0 < -margin or bb.y0 < -margin or bb.x1 > fw + margin or bb.y1 > fh + margin:
            issues.append(
                f"outside:{name!r} bbox=({bb.x0:.0f},{bb.y0:.0f})-({bb.x1:.0f},{bb.y1:.0f}) fig={fw}x{fh}"
            )

    for i in range(len(texts)):
        n1, b1, _ = texts[i]
        p1 = _pad_bbox(b1, pad_px)
        for j in range(i + 1, len(texts)):
            n2, b2, _ = texts[j]
            # Titles live in a different band — still flag real collisions.
            if p1.overlaps(b2):
                inter = matplotlib.transforms.Bbox.intersection(b1, b2)
                if inter is not None and inter.width * inter.height > 12:
                    issues.append(f"text-overlap:{n1!r} vs {n2!r}")

    # Text vs stroked lines: if text bbox center is within line_hit_px of a segment, fail.
    for name, tbb, ax in texts:
        if name.startswith("title:"):
            continue
        cx = (tbb.x0 + tbb.x1) / 2
        cy = (tbb.y0 + tbb.y1) / 2
        for line in ax.lines:
            try:
                trans = line.get_transform()
                xy = line.get_xydata()
                if xy is None or len(xy) < 2:
                    continue
                disp = trans.transform(xy)
            except Exception:
                continue
            for k in range(len(disp) - 1):
                x0, y0 = disp[k]
                x1, y1 = disp[k + 1]
                dx, dy = x1 - x0, y1 - y0
                L2 = dx * dx + dy * dy
                if L2 < 1e-6:
                    continue
                t = max(0.0, min(1.0, ((cx - x0) * dx + (cy - y0) * dy) / L2))
                px, py = x0 + t * dx, y0 + t * dy
                dist = ((cx - px) ** 2 + (cy - py) ** 2) ** 0.5
                if dist < line_hit_px:
                    issues.append(f"line-overlap:{name!r}")
                    break

    uniq, seen = [], set()
    for x in issues:
        if x not in seen:
            seen.add(x)
            uniq.append(x)
    return uniq


def fig_to_svg(fig, check=True) -> str:
    issues = check_overlaps(fig) if check else []
    if issues:
        raise RuntimeError("Figure QA failed:\n  - " + "\n  - ".join(issues[:20]))

    buf = io.BytesIO()
    fig.savefig(buf, format="svg", transparent=True, facecolor="none", bbox_inches="tight", pad_inches=0.15)
    plt.close(fig)
    raw = buf.getvalue().decode("utf-8")
    return postprocess_svg(raw)


def postprocess_svg(svg: str) -> str:
    """Make FG themeable; drop opaque background rects matplotlib may emit."""
    # Map foreground to currentColor so light theme inherits --ink.
    svg = svg.replace(FG.lower(), "currentColor").replace(FG.upper(), "currentColor").replace(FG, "currentColor")
    # Also common near-white variants if any
    svg = re.sub(r'fill:\s*#e6e6e6', "fill:currentColor", svg, flags=re.I)
    svg = re.sub(r'stroke:\s*#e6e6e6', "stroke:currentColor", svg, flags=re.I)
    svg = re.sub(r'fill="#[eE]6[eE]6[eE]6"', 'fill="currentColor"', svg)
    svg = re.sub(r'stroke="#[eE]6[eE]6[eE]6"', 'stroke="currentColor"', svg)
    # Remove full-figure background patches painted with BG
    svg = re.sub(
        r'<rect[^>]*(?:fill:\s*' + re.escape(BG) + '|fill="' + re.escape(BG) + '")[^>]*/>',
        "",
        svg,
        flags=re.I,
    )
    # Ensure root svg has no fixed background
    svg = re.sub(r'(<svg\b[^>]*?)\sstyle="[^"]*"', r"\1", svg, count=1)
    if "class=" not in svg[:200]:
        svg = svg.replace("<svg ", '<svg class="mpl-lesson-fig" ', 1)
    return svg


def new_fig(nrows=1, ncols=1, figsize=(10, 6), **kw):
    fig, axs = plt.subplots(nrows, ncols, figsize=figsize, facecolor="none", **kw)
    fig.patch.set_alpha(0)
    return fig, axs
