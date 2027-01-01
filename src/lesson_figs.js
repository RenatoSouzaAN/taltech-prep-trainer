/* Lesson inline SVG figures (injected into index.html). Relies on L, esc, fmtText.
   Geometry: SVG y grows downward; math angles are CCW from +x with y-up via (cos θ, −sin θ). */
const FIG_C = { a: "#3b82f6", b: "#e07a3a", c: "#22a06b", ink: "var(--ink)", mut: "var(--mut)", card: "var(--card)", line: "var(--line)" };
const FIG_FONT = "Segoe UI, system-ui, sans-serif";

function figRad(deg) { return deg * Math.PI / 180; }
function figPt(vx, vy, deg, len) {
  const r = figRad(deg);
  return { x: vx + len * Math.cos(r), y: vy - len * Math.sin(r) };
}
function figRound(n, d) {
  const p = Math.pow(10, d == null ? 2 : d);
  return Math.round(n * p) / p;
}
function figSvg(w, h, aria, inner, meta) {
  const metaAttr = meta ? ` data-fig-check="${esc(JSON.stringify(meta))}"` : "";
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(aria || "")}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"${metaAttr}>
  <rect width="${w}" height="${h}" fill="${FIG_C.card}"/>${inner}</svg>`;
}
function figTxt(x, y, t, opt) {
  opt = opt || {};
  const dy = opt.dy != null ? ` dy="${opt.dy}"` : "";
  return `<text x="${figRound(x)}" y="${figRound(y)}"${dy} text-anchor="${opt.anchor || "start"}" font-size="${opt.size || 12}" font-family="${FIG_FONT}" fill="${opt.fill || FIG_C.ink}" font-weight="${opt.w || 500}">${esc(t)}</text>`;
}
function figLine(x1, y1, x2, y2, color, sw) {
  return `<line x1="${figRound(x1)}" y1="${figRound(y1)}" x2="${figRound(x2)}" y2="${figRound(y2)}" stroke="${color}" stroke-width="${sw || 2.4}" stroke-linecap="round"/>`;
}
function figArrowH(x1, x2, y, color, sw) {
  sw = sw || 2.5;
  const left = Math.min(x1, x2), right = Math.max(x1, x2);
  return `${figLine(left + 10, y, right - 10, y, color, sw)}
    <polygon points="${left},${y} ${left + 10},${y - 4.5} ${left + 10},${y + 4.5}" fill="${color}"/>
    <polygon points="${right},${y} ${right - 10},${y - 4.5} ${right - 10},${y + 4.5}" fill="${color}"/>`;
}
/** Arc from startDeg→endDeg (math CCW). Prefer the smaller sweep unless forceLarge. */
function figArc(vx, vy, startDeg, endDeg, radius, color, sw, forceLarge) {
  let a0 = startDeg, a1 = endDeg;
  let delta = ((a1 - a0) % 360 + 360) % 360;
  if (!forceLarge && delta > 180) {
    const t = a0; a0 = a1; a1 = t;
    delta = 360 - delta;
  }
  const p0 = figPt(vx, vy, a0, radius);
  const p1 = figPt(vx, vy, a1, radius);
  const large = delta > 180 ? 1 : 0;
  // SVG sweep-flag 0 = CCW in math (because y is flipped)
  return `<path d="M ${figRound(p0.x)} ${figRound(p0.y)} A ${radius} ${radius} 0 ${large} 0 ${figRound(p1.x)} ${figRound(p1.y)}" fill="none" stroke="${color}" stroke-width="${sw || 2.2}"/>`;
}
function figRightSquare(vx, vy, degAlong, degUp, size, color) {
  // Place a square marker inside the corner from ray degAlong toward degUp (90° turn).
  const a = figPt(vx, vy, degAlong, size);
  const b = figPt(vx, vy, degUp, size);
  const c = { x: a.x + (b.x - vx), y: a.y + (b.y - vy) };
  return `<polygon points="${figRound(vx)},${figRound(vy)} ${figRound(a.x)},${figRound(a.y)} ${figRound(c.x)},${figRound(c.y)} ${figRound(b.x)},${figRound(b.y)}" fill="none" stroke="${color || FIG_C.ink}" stroke-width="1.6"/>`;
}
function figRayPair(vx, vy, deg1, deg2, len, color, sw) {
  const p1 = figPt(vx, vy, deg1, len);
  const p2 = figPt(vx, vy, deg2, len);
  return figLine(vx, vy, p1.x, p1.y, color, sw) + figLine(vx, vy, p2.x, p2.y, color, sw);
}
function figAngleMeta(vx, vy, deg1, deg2, label) {
  const p1 = figPt(vx, vy, deg1, 100);
  const p2 = figPt(vx, vy, deg2, 100);
  return { v: [figRound(vx), figRound(vy)], p1: [figRound(p1.x), figRound(p1.y)], p2: [figRound(p2.x), figRound(p2.y)], label: Number(label) };
}
function figPanelsHTML(panels, cols) {
  if (!panels || !panels.length) return "";
  // cols=1 (or omitted for a single stacked strip) must not auto-fit into a squeezed row.
  const n = cols == null ? (panels.length === 1 ? 1 : 0) : cols;
  const colCls = n === 1 ? " cols-1" : n === 2 ? " cols-2" : n === 3 ? " cols-3" : "";
  return `<div class="mdgraphs${colCls}" data-lessonfigs="1">${panels.map(p =>
    `<figure class="mdgraph">
      <div class="mdgraph-h">${fmtText(p.title)}</div>
      ${p.svg}
      ${p.note ? `<figcaption class="mdgraph-note">${esc(p.note)}</figcaption>` : ""}
    </figure>`).join("")}</div>`;
}
/** Short tick marks across a segment (equal-side marks). */
function figSideTicks(x1, y1, x2, y2, n, color) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len, py = dx / len;
  const t = 7;
  const parts = [];
  for (let i = 0; i < n; i++) {
    const ox = (i - (n - 1) / 2) * 5 * (dx / len);
    const oy = (i - (n - 1) / 2) * 5 * (dy / len);
    const cx = mx + ox, cy = my + oy;
    parts.push(figLine(cx - px * t, cy - py * t, cx + px * t, cy + py * t, color || FIG_C.ink, 1.8));
  }
  return parts.join("");
}

/* ---------- ge-angles-lines ---------- */
function figsGeAnglesLines() {
  const lineSeg = figSvg(340, 140, L("reta e segmento", "line and segment"), `
    ${figTxt(16, 28, L("Reta: segue sem fim dos dois lados (setas)", "Line: goes on forever both ways (arrows)"), { size: 11, fill: FIG_C.a })}
    ${figArrowH(28, 312, 52, FIG_C.a, 2.8)}
    ${figTxt(16, 86, L("Segmento PQ: só o pedaço de P a Q", "Segment PQ: only the piece from P to Q"), { size: 11, fill: FIG_C.b })}
    ${figLine(56, 110, 284, 110, FIG_C.b, 2.8)}
    <circle cx="56" cy="110" r="5" fill="${FIG_C.b}"/><circle cx="284" cy="110" r="5" fill="${FIG_C.b}"/>
    ${figTxt(56, 130, "P", { anchor: "middle", size: 13, w: 700 })}
    ${figTxt(284, 130, "Q", { anchor: "middle", size: 13, w: 700 })}`);

  // 50° exact: horizontal ray at 0°, upper ray at 50°
  const avx = 70, avy = 118, aLen = 200, aDeg = 50;
  const aEnd = figPt(avx, avy, aDeg, aLen);
  const aHoriz = figPt(avx, avy, 0, aLen);
  const aBis = figPt(avx, avy, aDeg / 2, 70);
  // Offset the degree label perpendicular to the bisector so it does not sit on a ray.
  const aLab = figPt(avx, avy, aDeg / 2 + 90, 16);
  const angle = figSvg(360, 168, L("ângulo e vértice", "angle and vertex"), `
    ${figLine(avx, avy, aHoriz.x, aHoriz.y, FIG_C.a, 2.6)}
    ${figLine(avx, avy, aEnd.x, aEnd.y, FIG_C.a, 2.6)}
    ${figArc(avx, avy, 0, aDeg, 42, FIG_C.c, 2.4)}
    ${figTxt(aBis.x + (aLab.x - avx), aBis.y + (aLab.y - avy), "50°", { size: 14, fill: FIG_C.c, w: 700 })}
    <circle cx="${avx}" cy="${avy}" r="5.5" fill="${FIG_C.b}"/>
    ${figTxt(avx + 12, avy + 24, L("vértice (ponto comum)", "vertex (the shared point)"), { anchor: "start", size: 11, fill: FIG_C.b })}
    ${figTxt(200, 36, L("abertura = ângulo", "the opening = the angle"), { size: 12 })}`,
  { angles: [figAngleMeta(avx, avy, 0, aDeg, 50)] });

  // Right 90°, acute 40°, obtuse 120° — each computed
  const types = (() => {
    const panels = [];
    // Right at (48, 100): 0° and 90°
    const rx = 48, ry = 105;
    panels.push(figRayPair(rx, ry, 0, 90, 55, FIG_C.c, 2.2));
    panels.push(figRightSquare(rx, ry, 0, 90, 12, FIG_C.ink));
    panels.push(figTxt(rx + 28, ry + 22, L("Reto = 90°", "Right = 90°"), { anchor: "middle", size: 11, fill: FIG_C.c, w: 700 }));
    panels.push(figTxt(rx + 28, ry + 36, L("quadradinho = 90°", "small square = 90°"), { anchor: "middle", size: 10, fill: FIG_C.mut }));
    // Acute 40° at (155, 105)
    const ax = 155, ay = 105, aA = 40;
    panels.push(figRayPair(ax, ay, 0, aA, 55, FIG_C.a, 2.2));
    panels.push(figArc(ax, ay, 0, aA, 22, FIG_C.ink, 1.5));
    panels.push(figTxt(ax + 32, ay + 22, L("Agudo < 90°", "Acute < 90°"), { anchor: "middle", size: 11, fill: FIG_C.a, w: 700 }));
    panels.push(figTxt(ax + 32, ay + 36, "40°", { anchor: "middle", size: 10, fill: FIG_C.mut }));
    // Obtuse 120° at (268, 105)
    const ox = 268, oy = 105, oA = 120;
    panels.push(figRayPair(ox, oy, 0, oA, 55, FIG_C.b, 2.2));
    panels.push(figArc(ox, oy, 0, oA, 24, FIG_C.ink, 1.5));
    panels.push(figTxt(ox + 8, oy + 22, L("Obtuso 90°–180°", "Obtuse 90°–180°"), { anchor: "middle", size: 11, fill: FIG_C.b, w: 700 }));
    panels.push(figTxt(ox + 8, oy + 36, "120°", { anchor: "middle", size: 10, fill: FIG_C.mut }));
    return figSvg(360, 160, L("reto, agudo, obtuso", "right, acute, obtuse"), panels.join(""),
      { angles: [figAngleMeta(rx, ry, 0, 90, 90), figAngleMeta(ax, ay, 0, aA, 40), figAngleMeta(ox, oy, 0, oA, 120)] });
  })();

  const px = 160, py = 82;
  const perp = figSvg(360, 168, L("perpendicular", "perpendicular"), `
    ${figLine(40, py, 280, py, FIG_C.a, 2.6)}
    ${figLine(px, 24, px, 130, FIG_C.b, 2.6)}
    ${figRightSquare(px, py, 0, 90, 12, FIG_C.ink)}
    ${figTxt(292, py + 5, "m", { size: 14, fill: FIG_C.a, w: 700 })}
    ${figTxt(px, 18, "n", { anchor: "middle", size: 14, fill: FIG_C.b, w: 700 })}
    ${figTxt(px + 18, py - 10, "90°", { size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(16, 150, "m ⊥ n", { size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(100, 150, L("cruzam em cantos de 90°", "They cross making square corners (90°)"), { size: 11, fill: FIG_C.mut })}`,
  { angles: [figAngleMeta(px, py, 0, 90, 90)] });

  const para = figSvg(360, 150, L("paralelas", "parallel"), `
    ${figTxt(16, 26, L("mesma distância em todo lugar — nunca se cruzam", "same distance apart everywhere, so they never cross"), { size: 11, fill: FIG_C.mut })}
    ${figArrowH(36, 300, 58, FIG_C.a, 2.6)}
    ${figArrowH(36, 300, 108, FIG_C.b, 2.6)}
    ${figLine(90, 58, 90, 108, FIG_C.ink, 1.3).replace("/>", ` stroke-dasharray="2 3"/>`)}
    ${figLine(160, 58, 160, 108, FIG_C.ink, 1.3).replace("/>", ` stroke-dasharray="2 3"/>`)}
    ${figLine(230, 58, 230, 108, FIG_C.ink, 1.3).replace("/>", ` stroke-dasharray="2 3"/>`)}
    ${figTxt(312, 62, "m", { size: 14, fill: FIG_C.a, w: 700 })}
    ${figTxt(312, 112, "n", { size: 14, fill: FIG_C.b, w: 700 })}
    ${figTxt(16, 140, "m ∥ n", { size: 13, fill: FIG_C.c, w: 700 })}`);

  // Transversal at 55° to horizontal: line through intersections with angle 55°
  const tDeg = 55;
  const ty1 = 68, ty2 = 118;
  // Intersection with top parallel: pick x=200; transversal direction deg = tDeg from +x
  // Parametric: point = I + t * (cos 55, -sin 55)
  const ix1 = 200, iy1 = ty1;
  const ix2 = ix1 + (ty2 - ty1) / Math.tan(figRad(tDeg)); // wait: dy = -len*sin, for going down (positive y) we need negative sin direction...
  // Direction vector for 55° math: (cos55, -sin55). To go downward (increase y), we travel negative parameter.
  // dy = -t*sin55; want dy = +(ty2-ty1)=50 → t = -50/sin55
  const tParam = -(ty2 - ty1) / Math.sin(figRad(tDeg));
  const ix2c = ix1 + tParam * Math.cos(figRad(tDeg));
  const pTop = figPt(ix1, iy1, tDeg, 90);
  const pBot = { x: ix1 + tParam * Math.cos(figRad(tDeg)) * 1.35, y: iy1 + tParam * (-Math.sin(figRad(tDeg))) * 1.35 };
  // Extend both ways from mid
  const dirx = Math.cos(figRad(tDeg)), diry = -Math.sin(figRad(tDeg));
  const midX = (ix1 + ix2c) / 2, midY = (ty1 + ty2) / 2;
  const ext = 95;
  const tA = { x: midX - ext * dirx, y: midY - ext * diry };
  const tB = { x: midX + ext * dirx, y: midY + ext * diry };
  const bis1 = figPt(ix1, iy1, tDeg / 2, 42);
  const bis2 = figPt(ix2c, ty2, tDeg / 2, 42);
  // Nudge labels toward the horizontal so they sit in the angle wedge, not on the transversal.
  const lab1 = figPt(ix1, iy1, tDeg / 2 - 12, 52);
  const lab2 = figPt(ix2c, ty2, tDeg / 2 - 12, 52);
  const trans = figSvg(360, 175, L("transversal em paralelas", "transversal on parallels"), `
    ${figTxt(16, 24, L("Mesmo ângulo em cada cruzamento", "Same angle at each crossing"), { size: 12, fill: FIG_C.mut })}
    ${figArrowH(28, 330, ty1, FIG_C.a, 2.4)}
    ${figArrowH(28, 330, ty2, FIG_C.b, 2.4)}
    ${figLine(tA.x, tA.y, tB.x, tB.y, FIG_C.ink, 2.4)}
    ${figArc(ix1, iy1, 0, tDeg, 28, FIG_C.c, 2.2)}
    ${figArc(ix2c, ty2, 0, tDeg, 28, FIG_C.c, 2.2)}
    ${figTxt(lab1.x, lab1.y + 4, "55°", { size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(lab2.x, lab2.y + 4, "55°", { size: 13, fill: FIG_C.c, w: 700 })}`,
  { angles: [figAngleMeta(ix1, iy1, 0, tDeg, 55), figAngleMeta(ix2c, ty2, 0, tDeg, 55)] });

  return figPanelsHTML([
    { title: L("Reta vs segmento", "Line vs Line segment"), svg: lineSeg, note: L("Setas = continua; pontos = termina.", "Arrows = goes on; dots = ends.") },
    { title: L("Ângulo e vértice", "Angle and vertex"), svg: angle, note: L("O vértice é o ponto compartilhado.", "The vertex is the shared point.") },
    { title: L("Reto, agudo, obtuso", "Right, Acute, Obtuse"), svg: types, note: L("O quadradinho marca 90°.", "The small square marks 90°.") },
    { title: L("Perpendicular", "Perpendicular"), svg: perp },
    { title: L("Paralelas", "Parallel"), svg: para },
    { title: L("Transversal", "Transversal"), svg: trans, note: L("Ângulos correspondentes iguais nas paralelas.", "Matching angles are equal on parallels.") }
  ], 2);
}

/* ---------- triangles ---------- */
function figsGeTriangleAngles() {
  // Equilateral-ish for sum: angles labelled 70°, 60°, 50° at vertices
  const A = { x: 170, y: 36 }, B = { x: 48, y: 148 }, C = { x: 292, y: 148 };
  function angAt(P, Q, R) {
    const v1 = { x: Q.x - P.x, y: Q.y - P.y }, v2 = { x: R.x - P.x, y: R.y - P.y };
    const a1 = Math.atan2(-v1.y, v1.x) * 180 / Math.PI;
    const a2 = Math.atan2(-v2.y, v2.x) * 180 / Math.PI;
    return { a1, a2, deg: Math.abs(((a2 - a1 + 540) % 360) - 180) }; // not used for drawing labels
  }
  // Build triangle with exact angles 50° at B, 60° at C, 70° at A using law of sines later — place B at origin style:
  // Put B at (60,150), side BC along horizontal length 240; angle B=50°, C=60°, A=70°.
  // Compact 50°-60°-70° triangle with padding above A for the 70° label.
  const Bx = 80, By = 165, side = 180;
  const Cx = Bx + side, Cy = By;
  const BA = side * Math.sin(figRad(60)) / Math.sin(figRad(70));
  const Ap = figPt(Bx, By, 50, BA);
  const aA0 = Math.atan2(-(By - Ap.y), Bx - Ap.x) * 180 / Math.PI;
  const aA1 = Math.atan2(-(Cy - Ap.y), Cx - Ap.x) * 180 / Math.PI;
  const sum = figSvg(360, 200, L("soma dos ângulos", "angle sum"), `
    <polygon points="${figRound(Ap.x)},${figRound(Ap.y)} ${Bx},${By} ${Cx},${Cy}" fill="none" stroke="${FIG_C.a}" stroke-width="2.4" stroke-linejoin="round"/>
    ${figArc(Ap.x, Ap.y, aA0, aA1, 26, FIG_C.c, 1.8)}
    ${figArc(Bx, By, 0, 50, 28, FIG_C.c, 1.8)}
    ${figArc(Cx, Cy, 180 - 60, 180, 28, FIG_C.c, 1.8)}
    ${figTxt(Ap.x, Math.max(18, Ap.y - 8), "70°", { anchor: "middle", size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(Bx + 34, By - 14, "50°", { size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(Cx - 34, Cy - 14, "60°", { anchor: "end", size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(180, 188, "50°+60°+70°=180°", { anchor: "middle", size: 13, fill: FIG_C.ink, w: 700 })}`,
  { angles: [
    figAngleMeta(Bx, By, 0, 50, 50),
    figAngleMeta(Cx, Cy, 120, 180, 60),
    { v: [figRound(Ap.x), figRound(Ap.y)],
      p1: [Bx, By], p2: [Cx, Cy], label: 70 }
  ] });

  // Types: tall isosceles 40-70-70 (clearly not equilateral), equilateral 60-60-60, right 30-60-90.
  // Card title only — no in-SVG heading and no duplicate caption note.
  const iso = (() => {
    // Apex 40° at top; base angles 70°. Legs longer than base → tall non-equilateral.
    const side = 100;
    const base = side * Math.sin(figRad(40)) / Math.sin(figRad(70));
    const B = { x: 36, y: 122 };
    const C = { x: B.x + base, y: B.y };
    const A = figPt(B.x, B.y, 70, side);
    const aA0 = Math.atan2(-(B.y - A.y), B.x - A.x) * 180 / Math.PI;
    const aA1 = Math.atan2(-(C.y - A.y), C.x - A.x) * 180 / Math.PI;
    return `<polygon points="${figRound(A.x)},${figRound(A.y)} ${figRound(B.x)},${figRound(B.y)} ${figRound(C.x)},${figRound(C.y)}" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
      ${figSideTicks(A.x, A.y, B.x, B.y, 2, FIG_C.a)}
      ${figSideTicks(A.x, A.y, C.x, C.y, 2, FIG_C.a)}
      ${figArc(B.x, B.y, 0, 70, 16, FIG_C.a, 1.5)}
      ${figArc(C.x, C.y, 110, 180, 16, FIG_C.a, 1.5)}
      ${figArc(A.x, A.y, aA0, aA1, 14, FIG_C.a, 1.5)}
      ${figTxt(B.x - 2, B.y - 14, "70°", { size: 11, fill: FIG_C.a, w: 700 })}
      ${figTxt(C.x + 2, C.y - 14, "70°", { size: 11, fill: FIG_C.a, w: 700 })}
      ${figTxt(A.x + 14, A.y + 18, "40°", { size: 11, fill: FIG_C.a, w: 700 })}
      ${figTxt((B.x + C.x) / 2, B.y + 20, L("isósceles", "isosceles"), { anchor: "middle", size: 11, fill: FIG_C.a })}`;
  })();
  const equ = (() => {
    const s = 72, cx = 196, by = 122;
    const h = s * Math.sqrt(3) / 2;
    const top = { x: cx, y: by - h }, Lpt = { x: cx - s / 2, y: by }, Rpt = { x: cx + s / 2, y: by };
    return `<polygon points="${figRound(top.x)},${figRound(top.y)} ${figRound(Lpt.x)},${figRound(Lpt.y)} ${figRound(Rpt.x)},${figRound(Rpt.y)}" fill="none" stroke="${FIG_C.b}" stroke-width="2.2"/>
      ${figSideTicks(top.x, top.y, Lpt.x, Lpt.y, 3, FIG_C.b)}
      ${figSideTicks(top.x, top.y, Rpt.x, Rpt.y, 3, FIG_C.b)}
      ${figSideTicks(Lpt.x, Lpt.y, Rpt.x, Rpt.y, 3, FIG_C.b)}
      ${figTxt(Lpt.x - 4, Lpt.y - 12, "60°", { size: 11, fill: FIG_C.b, w: 700 })}
      ${figTxt(Rpt.x + 4, Rpt.y - 12, "60°", { size: 11, fill: FIG_C.b, w: 700 })}
      ${figTxt(top.x + 12, top.y + 20, "60°", { size: 11, fill: FIG_C.b, w: 700 })}
      ${figTxt(cx, by + 20, L("equilátero", "equilateral"), { anchor: "middle", size: 11, fill: FIG_C.b })}`;
  })();
  const rt = (() => {
    // 30-60-90: right at (ox,oy); short leg up (opp. 30° at far right); long leg right (opp. 60° at top).
    const short = 48, long = short * Math.sqrt(3);
    const ox = 278, oy = 122;
    const top = { x: ox, y: oy - short }, far = { x: ox + long, y: oy };
    return `${figLine(ox, oy, top.x, top.y, FIG_C.c, 2.2)}${figLine(ox, oy, far.x, far.y, FIG_C.c, 2.2)}${figLine(top.x, top.y, far.x, far.y, FIG_C.c, 2.2)}
      ${figRightSquare(ox, oy, 0, 90, 10, FIG_C.ink)}
      ${figTxt(ox + 16, oy - 8, "90°", { size: 11, fill: FIG_C.c, w: 700 })}
      ${figTxt(top.x + 14, top.y + 22, "60°", { size: 11, fill: FIG_C.c, w: 700 })}
      ${figTxt(far.x - 4, far.y - 14, "30°", { anchor: "end", size: 11, fill: FIG_C.c, w: 700 })}
      ${figTxt((ox + far.x) / 2, oy + 20, L("retângulo", "right"), { anchor: "middle", size: 11, fill: FIG_C.c })}`;
  })();
  const types = figSvg(420, 168, L("tipos de triângulo", "triangle types"), `
    ${iso}${equ}${rt}`,
  { angles: [
    figAngleMeta(36, 122, 0, 70, 70),
    figAngleMeta(278, 122, 0, 90, 90),
    figAngleMeta(278 + 48 * Math.sqrt(3), 122, 150, 180, 30)
  ] });

  return figPanelsHTML([
    { title: L("Todo triângulo", "Every triangle"), svg: sum, note: L("Os três ângulos somam 180°.", "The three angles add to 180°.") },
    { title: L("Tipos", "Types"), svg: types }
  ], 1);
}

function figsGePythagorean() {
  // Exact 3-4-5 — drawing fills the panel; no chained equalities.
  const u = 28, ox = 110, oy = 175;
  const a = 3 * u, b = 4 * u;
  const svg = figSvg(400, 240, L("teorema de Pitágoras", "Pythagorean theorem"), `
    <polygon points="${ox},${oy} ${ox},${oy - a} ${ox + b},${oy}" fill="none" stroke="${FIG_C.a}" stroke-width="2.8" stroke-linejoin="round"/>
    ${figRightSquare(ox, oy, 0, 90, 14, FIG_C.ink)}
    ${figTxt(ox - 40, oy - a / 2 + 5, "a = 3", { size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(ox + b / 2, oy + 26, "b = 4", { anchor: "middle", size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(ox + b / 2 + 26, oy - a / 2 - 4, "c = 5", { size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(16, 28, "a² + b² = c²", { size: 14, w: 700 })}
    ${figTxt(16, 200, "3² + 4² = 9 + 16", { size: 12, fill: FIG_C.mut })}
    ${figTxt(16, 218, "9 + 16 = 25", { size: 12, fill: FIG_C.mut })}
    ${figTxt(16, 236, "25 = 5², so c = 5", { size: 12, fill: FIG_C.c, w: 700 })}`,
  { angles: [figAngleMeta(ox, oy, 0, 90, 90)], lengths: [{ name: "a", value: 3 }, { name: "b", value: 4 }, { name: "c", value: 5 }] });
  return figPanelsHTML([{ title: L("Triângulo retângulo 3-4-5", "Right triangle 3-4-5"), svg, note: L("c é a hipotenusa (oposta ao 90°).", "c is the hypotenuse (opposite the 90°).") }], 1);
}

function figsGeTriangleArea() {
  const base = 220, height = 95, ox = 50, oy = 140;
  const apexX = ox + 130; // height foot not at midpoint — still exact height
  const svg = figSvg(340, 175, L("área do triângulo", "triangle area"), `
    <polygon points="${ox},${oy} ${apexX},${oy - height} ${ox + base},${oy}" fill="none" stroke="${FIG_C.a}" stroke-width="2.4"/>
    ${figLine(apexX, oy - height, apexX, oy, FIG_C.b, 2).replace("/>", ` stroke-dasharray="4 3"/>`)}
    ${figLine(ox, oy, ox + base, oy, FIG_C.c, 2.4)}
    ${figRightSquare(apexX, oy, 180, 90, 10, FIG_C.ink)}
    ${figTxt(ox + base / 2, oy + 22, L("base b = 10", "base b = 10"), { anchor: "middle", size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(apexX + 10, oy - height / 2, L("altura h = 6", "height h = 6"), { size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(16, 28, L("Área = ½ × 10 × 6 = 30", "Area = ½ × 10 × 6 = 30"), { size: 14, w: 700 })}`,
  { lengths: [{ name: "b", value: 10 }, { name: "h", value: 6 }, { name: "area", value: 30 }] });
  return figPanelsHTML([{ title: L("Base e altura", "Base and height"), svg }], 1);
}

function figsGeSimilarTriangles() {
  // Same angles; side ratio 1:2 — small sides 40, large 80
  const s = 50, S = 100;
  const sy = 130;
  const sx = 70;
  const sh = s * Math.sqrt(3) / 2;
  const Sx = 230, Sh = S * Math.sqrt(3) / 2;
  const svg = figSvg(360, 175, L("triângulos semelhantes", "similar triangles"), `
    ${figTxt(16, 26, L("Mesmos ângulos → lados proporcionais 1 : 2", "Same angles → proportional sides 1 : 2"), { size: 12, fill: FIG_C.mut })}
    <polygon points="${sx},${sy - sh} ${sx - s / 2},${sy} ${sx + s / 2},${sy}" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
    <polygon points="${Sx},${sy - Sh} ${Sx - S / 2},${sy} ${Sx + S / 2},${sy}" fill="none" stroke="${FIG_C.b}" stroke-width="2.2"/>
    ${figTxt(sx, sy + 22, L("pequeno", "small"), { anchor: "middle", size: 12, fill: FIG_C.a })}
    ${figTxt(Sx, sy + 22, L("grande (mesma forma)", "large (same shape)"), { anchor: "middle", size: 12, fill: FIG_C.b })}
    ${figTxt(sx, sy - sh / 2, "2", { anchor: "middle", size: 12, fill: FIG_C.a, w: 700 })}
    ${figTxt(Sx, sy - Sh / 2, "4", { anchor: "middle", size: 12, fill: FIG_C.b, w: 700 })}`);
  return figPanelsHTML([{ title: L("Semelhança", "Similarity"), svg, note: L("Razão dos lados correspondentes é constante.", "Corresponding side ratios match.") }], 1);
}

function figsGeQuadrilaterals() {
  const svg = figSvg(360, 165, L("quadriláteros", "quadrilaterals"), `
    <polygon points="30,120 55,50 125,50 100,120" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
    <rect x="150" y="50" width="80" height="70" fill="none" stroke="${FIG_C.b}" stroke-width="2.2"/>
    ${figRightSquare(150, 120, 0, 90, 10, FIG_C.ink)}
    <polygon points="260,120 275,50 340,50 310,120" fill="none" stroke="${FIG_C.c}" stroke-width="2.2"/>
    ${figTxt(75, 142, L("∥ lados", "∥ sides"), { anchor: "middle", size: 12, fill: FIG_C.a })}
    ${figTxt(190, 142, "90°", { anchor: "middle", size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt(300, 142, L("1 par ∥", "1 pair ∥"), { anchor: "middle", size: 12, fill: FIG_C.c })}`,
  { angles: [figAngleMeta(150, 120, 0, 90, 90)] });
  return figPanelsHTML([{ title: L("Quatro lados", "Four sides"), svg, note: L("Soma dos ângulos interiores = 360°.", "Interior angles sum to 360°.") }], 1);
}

function figsGePolygonAngles() {
  // Regular pentagon: interior angle = ((5-2)*180)/5 = 108°
  const cx = 180, cy = 95, R = 62;
  const pts = [];
  for (let i = 0; i < 5; i++) {
    const deg = 90 + 72 * i; // flat-bottom-ish start from top
    pts.push(figPt(cx, cy, deg, R));
  }
  const poly = pts.map(p => `${figRound(p.x)},${figRound(p.y)}`).join(" ");
  // Interior at vertex 0: between verts 4-0-1
  const v = pts[0], prev = pts[4], next = pts[1];
  const svg = figSvg(360, 185, L("ângulos de polígono", "polygon angles"), `
    <polygon points="${poly}" fill="none" stroke="${FIG_C.a}" stroke-width="2.4" stroke-linejoin="round"/>
    ${figTxt(cx, cy + 6, "n = 5", { anchor: "middle", size: 14, fill: FIG_C.c, w: 700 })}
    ${figTxt(16, 28, L("Soma = (n−2)×180°", "Sum = (n−2)×180°"), { size: 13, w: 700 })}
    ${figTxt(16, 154, L("Para n = 5: soma = 540°", "For n = 5: sum = 540°"), { size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(16, 174, L("Cada ângulo interior (regular) = 108°", "Each interior angle (regular) = 108°"), { size: 12, fill: FIG_C.mut })}`,
  { lengths: [{ name: "n", value: 5 }, { name: "sum", value: 540 }, { name: "interior", value: 108 }],
    angles: [{ v: [figRound(v.x), figRound(v.y)], p1: [figRound(prev.x), figRound(prev.y)], p2: [figRound(next.x), figRound(next.y)], label: 108 }] });
  return figPanelsHTML([{ title: L("Polígono de n lados", "n-sided polygon"), svg }], 1);
}

function figsGeCircles() {
  const cx = 150, cy = 115, r = 78;
  // Full diameter on a different direction from the radius (diameter ~120°, radius along 0°).
  const d0 = figPt(cx, cy, 120, r), d1 = figPt(cx, cy, 120 + 180, r);
  const rEnd = figPt(cx, cy, 0, r);
  // Chord / arc near the top
  const chY = cy - 42;
  const half = Math.sqrt(r * r - 42 * 42);
  const arcMid = figPt(cx, cy, 90, r);
  const svg = figSvg(400, 230, L("círculo", "circle"), `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${FIG_C.ink}" stroke-width="2.2"/>
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="${FIG_C.b}"/>
    ${figLine(d0.x, d0.y, d1.x, d1.y, FIG_C.c, 2)}
    ${figLine(cx, cy, rEnd.x, rEnd.y, FIG_C.a, 2.6)}
    ${figLine(cx - half, chY, cx + half, chY, FIG_C.b, 2.2)}
    <path d="M ${figRound(cx - half)} ${chY} A ${r} ${r} 0 0 1 ${figRound(cx + half)} ${chY}" fill="none" stroke="${FIG_C.c}" stroke-width="2.6"/>
    ${figTxt((cx + rEnd.x) / 2, cy - 14, "r", { size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt((d0.x + d1.x) / 2 + 16, (d0.y + d1.y) / 2 + 4, "d = 2r", { size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(cx, chY - 12, L("corda", "chord"), { anchor: "middle", size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt(arcMid.x + 10, arcMid.y - 8, L("arco", "arc"), { size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(cx - 36, cy + 4, L("centro", "center"), { size: 12, fill: FIG_C.mut })}
    ${figTxt(16, 28, L("Raio, diâmetro, corda, arco", "Radius, diameter, chord, arc"), { size: 13, w: 700 })}`,
  { lengths: [{ name: "d_over_r", value: 2 }] });
  return figPanelsHTML([{ title: L("Partes do círculo", "Circle parts"), svg, note: "d = 2r · C = 2πr · A = πr²" }], 1);
}

function figsGeSolids() {
  const cube = figSvg(220, 165, L("cubo", "cube"), `
    <path d="M40 55 L130 55 L130 135 L40 135 Z" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    <path d="M40 55 L70 30 L160 30 L130 55" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    <path d="M130 55 L160 30 L160 110 L130 135" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    ${figTxt(85, 148, "s", { anchor: "middle", size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(16, 28, "V = s³", { size: 14, fill: FIG_C.c, w: 700 })}`);
  const cyl = figSvg(220, 165, L("cilindro", "cylinder"), `
    <ellipse cx="110" cy="42" rx="55" ry="15" fill="none" stroke="${FIG_C.b}" stroke-width="2"/>
    ${figLine(55, 42, 55, 120, FIG_C.b, 2)}
    ${figLine(165, 42, 165, 120, FIG_C.b, 2)}
    <ellipse cx="110" cy="120" rx="55" ry="15" fill="none" stroke="${FIG_C.b}" stroke-width="2"/>
    ${figTxt(178, 85, "h", { size: 14, w: 700 })}
    ${figTxt(110, 148, "r", { anchor: "middle", size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(16, 28, "V = πr²h", { size: 14, fill: FIG_C.c, w: 700 })}`);
  return figPanelsHTML([
    { title: L("Cubo", "Cube"), svg: cube },
    { title: L("Cilindro", "Cylinder"), svg: cyl }
  ], 2);
}

function figsCgPointsDistance() {
  // A(1,1), B(4,5) → Δx=3, Δy=4, d=5. Scale: origin at (50,160), unit=28
  const u = 28, ox = 50, oy = 160;
  const Ax = ox + 1 * u, Ay = oy - 1 * u;
  const Bx = ox + 4 * u, By = oy - 5 * u;
  const svg = figSvg(360, 195, L("plano cartesiano", "coordinate plane"), `
    ${figLine(30, oy, 330, oy, FIG_C.ink, 1.5)}
    ${figLine(ox, 175, ox, 20, FIG_C.ink, 1.5)}
    <circle cx="${Ax}" cy="${Ay}" r="5" fill="${FIG_C.a}"/>
    <circle cx="${Bx}" cy="${By}" r="5" fill="${FIG_C.b}"/>
    ${figLine(Ax, Ay, Bx, Ay, FIG_C.c, 1.8).replace("/>", ` stroke-dasharray="3 3"/>`)}
    ${figLine(Bx, Ay, Bx, By, FIG_C.c, 1.8).replace("/>", ` stroke-dasharray="3 3"/>`)}
    ${figLine(Ax, Ay, Bx, By, FIG_C.a, 2.2)}
    ${figTxt(Ax, Ay + 20, "A(1,1)", { anchor: "middle", size: 12, fill: FIG_C.a, w: 700 })}
    ${figTxt(Bx + 8, By - 6, "B(4,5)", { size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt((Ax + Bx) / 2, Ay + 16, "Δx = 3", { anchor: "middle", size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(Bx + 8, (Ay + By) / 2, "Δy = 4", { size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(16, 28, "d = √(3² + 4²)", { size: 13, w: 700 })}
    ${figTxt(16, 172, "3² + 4² = 9 + 16", { size: 12, fill: FIG_C.mut })}
    ${figTxt(16, 188, "9 + 16 = 25", { size: 12, fill: FIG_C.mut })}
    ${figTxt(200, 188, "d = 5", { size: 12, fill: FIG_C.c, w: 700 })}`,
  { lengths: [{ name: "dx", value: 3 }, { name: "dy", value: 4 }, { name: "d", value: 5 }] });
  return figPanelsHTML([{ title: L("Pontos e distância", "Points and distance"), svg }], 1);
}

function figsCgLinesSlope() {
  // rise 3, run 4 → m = 3/4. Keep the run segment above the x-axis so its label is free.
  const u = 24, x0 = 90, y0 = 130;
  const run = 4 * u, rise = 3 * u;
  const x1 = x0 + run, y1 = y0 - rise;
  const deg = Math.atan2(3, 4) * 180 / Math.PI;
  const svg = figSvg(360, 200, L("inclinação", "slope"), `
    ${figLine(40, 170, 330, 170, FIG_C.ink, 1.4)}
    ${figLine(55, 185, 55, 36, FIG_C.ink, 1.4)}
    ${figLine(x0 - 24, y0 + 24 * (3 / 4), x1 + 36, y1 - 36 * (3 / 4), FIG_C.a, 2.4)}
    ${figLine(x0, y0, x1, y0, FIG_C.b, 2)}
    ${figLine(x1, y0, x1, y1, FIG_C.c, 2)}
    ${figTxt((x0 + x1) / 2, y0 + 20, L("corrida = 4", "run = 4"), { anchor: "middle", size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt(x1 + 14, (y0 + y1) / 2 + 4, L("subida = 3", "rise = 3"), { size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(70, 28, "m = rise/run = 3/4", { size: 14, w: 700 })}
    ${figTxt(70, 190, "y = mx + b", { size: 13, fill: FIG_C.mut })}`,
  { lengths: [{ name: "rise", value: 3 }, { name: "run", value: 4 }, { name: "m", value: 0.75 }],
    angles: [figAngleMeta(x0, y0, 0, deg, figRound(deg, 1))] });
  return figPanelsHTML([{ title: L("Reta e inclinação", "Line and slope"), svg }], 1);
}

function figsInLinear() {
  // Number line: marks at 0,1,2,3,4; open circle at 2, shade right
  const y = 70, x0 = 40, u = 55;
  const at = (n) => x0 + n * u;
  const svg = figSvg(360, 120, L("reta numérica — inequação", "number line inequality"), `
    ${figTxt(16, 28, "x > 2", { size: 14, w: 700 })}
    ${figLine(24, y, 340, y, FIG_C.ink, 2)}
    ${[0, 1, 2, 3, 4].map(n => `${figLine(at(n), y - 6, at(n), y + 6, FIG_C.ink, 1.5)}${figTxt(at(n), y + 24, String(n), { anchor: "middle", size: 12 })}`).join("")}
    <circle cx="${at(2)}" cy="${y}" r="7" fill="${FIG_C.card}" stroke="${FIG_C.a}" stroke-width="2.4"/>
    ${figLine(at(2) + 7, y, 335, y, FIG_C.a, 4)}
    <polygon points="340,${y} 328,${y - 6} 328,${y + 6}" fill="${FIG_C.a}"/>`,
  { lengths: [{ name: "endpoint", value: 2 }] });
  return figPanelsHTML([{ title: L("Inequação na reta", "Inequality on a number line"), svg, note: L("Círculo aberto = não inclui; preenchido = inclui.", "Open circle = excluded; filled = included.") }], 1);
}

function figsInAbsoluteValue() {
  // |x−3|=2 → x=1 or x=5. Scale: 0 at 40, unit 40 → 1→80, 3→160, 5→240
  const y = 72, x0 = 40, u = 40;
  const at = (n) => x0 + n * u;
  const svg = figSvg(360, 130, L("valor absoluto", "absolute value"), `
    ${figTxt(16, 26, L("|x − 3| = 2  →  x = 1 ou x = 5", "|x − 3| = 2  →  x = 1 or x = 5"), { size: 13, w: 700 })}
    ${figLine(24, y, 340, y, FIG_C.ink, 2)}
    ${[0, 1, 2, 3, 4, 5, 6].map(n => `${figLine(at(n), y - 5, at(n), y + 5, FIG_C.mut, 1.2)}${figTxt(at(n), y + 22, String(n), { anchor: "middle", size: 11, fill: FIG_C.mut })}`).join("")}
    <circle cx="${at(1)}" cy="${y}" r="5.5" fill="${FIG_C.a}"/>
    <circle cx="${at(3)}" cy="${y}" r="5.5" fill="${FIG_C.b}"/>
    <circle cx="${at(5)}" cy="${y}" r="5.5" fill="${FIG_C.a}"/>
    ${figLine(at(1), y - 18, at(3), y - 18, FIG_C.c, 2)}
    ${figLine(at(3), y - 18, at(5), y - 18, FIG_C.c, 2)}
    ${figTxt((at(1) + at(3)) / 2, y - 24, "2", { anchor: "middle", size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt((at(3) + at(5)) / 2, y - 24, "2", { anchor: "middle", size: 12, fill: FIG_C.c, w: 700 })}`,
  { lengths: [{ name: "center", value: 3 }, { name: "dist", value: 2 }, { name: "left", value: 1 }, { name: "right", value: 5 }] });
  return figPanelsHTML([{ title: L("Distância no número", "Distance on the number line"), svg }], 1);
}

function figsPrSetsVenn() {
  // Counts: only A=12, both=13, only B=7 (from lesson example vibe)
  const svg = figSvg(360, 195, L("diagrama de Venn", "Venn diagram"), `
    ${figTxt(16, 26, L("A ou B = 12+7+13 = 32", "A or B = 12+7+13 = 32"), { size: 13, w: 700 })}
    <circle cx="140" cy="100" r="58" fill="none" stroke="${FIG_C.a}" stroke-width="2.4"/>
    <circle cx="220" cy="100" r="58" fill="none" stroke="${FIG_C.b}" stroke-width="2.4"/>
    ${figTxt(108, 104, "12", { anchor: "middle", size: 16, fill: FIG_C.a, w: 700 })}
    ${figTxt(180, 104, "13", { anchor: "middle", size: 16, fill: FIG_C.c, w: 700 })}
    ${figTxt(252, 104, "7", { anchor: "middle", size: 16, fill: FIG_C.b, w: 700 })}
    ${figTxt(90, 42, "A", { size: 15, fill: FIG_C.a, w: 700 })}
    ${figTxt(260, 42, "B", { size: 15, fill: FIG_C.b, w: 700 })}
    ${figTxt(100, 175, L("só A", "only A"), { anchor: "middle", size: 12, fill: FIG_C.mut })}
    ${figTxt(180, 175, L("ambos", "both"), { anchor: "middle", size: 12, fill: FIG_C.mut })}
    ${figTxt(260, 175, L("só B", "only B"), { anchor: "middle", size: 12, fill: FIG_C.mut })}`,
  { lengths: [{ name: "onlyA", value: 12 }, { name: "both", value: 13 }, { name: "onlyB", value: 7 }, { name: "union", value: 32 }] });
  return figPanelsHTML([{ title: L("Conjuntos que se sobrepõem", "Overlapping sets"), svg, note: L("Subtraia a interseção contada duas vezes.", "Subtract the overlap counted twice.") }], 1);
}

function figsStBoxplot() {
  // Five-number: 2, 5, 8, 12, 15 — scale x = 30 + v*16
  const y = 70, scale = (v) => 30 + v * 16;
  const min = 2, q1 = 5, med = 8, q3 = 12, max = 15;
  const svg = figSvg(360, 135, L("boxplot", "boxplot"), `
    ${figTxt(16, 24, "min=2 · Q1=5 · M=8 · Q3=12 · max=15", { size: 12, w: 700 })}
    ${figLine(scale(min), y, scale(q1), y, FIG_C.a, 2)}
    ${figLine(scale(q3), y, scale(max), y, FIG_C.a, 2)}
    ${figLine(scale(min), y - 14, scale(min), y + 14, FIG_C.a, 2)}
    ${figLine(scale(max), y - 14, scale(max), y + 14, FIG_C.a, 2)}
    <rect x="${scale(q1)}" y="${y - 20}" width="${scale(q3) - scale(q1)}" height="40" fill="none" stroke="${FIG_C.b}" stroke-width="2.2"/>
    ${figLine(scale(med), y - 20, scale(med), y + 20, FIG_C.c, 2.4)}
    ${figTxt(scale(min), y + 36, "2", { anchor: "middle", size: 12, fill: FIG_C.mut })}
    ${figTxt(scale(q1), y + 36, "Q1", { anchor: "middle", size: 12, fill: FIG_C.b })}
    ${figTxt(scale(med), y + 36, "M", { anchor: "middle", size: 12, fill: FIG_C.c })}
    ${figTxt(scale(q3), y + 36, "Q3", { anchor: "middle", size: 12, fill: FIG_C.b })}
    ${figTxt(scale(max), y + 36, "15", { anchor: "middle", size: 12, fill: FIG_C.mut })}`,
  { lengths: [{ name: "min", value: 2 }, { name: "q1", value: 5 }, { name: "med", value: 8 }, { name: "q3", value: 12 }, { name: "max", value: 15 }] });
  return figPanelsHTML([{ title: L("Boxplot", "Boxplot"), svg, note: L("A caixa vai de Q1 a Q3; a linha do meio é a mediana.", "The box runs Q1 to Q3; the middle line is the median.") }], 1);
}

function figsStQuartiles() {
  const y = 62, x0 = 40, step = 55;
  const svg = figSvg(360, 120, L("quartis", "quartiles"), `
    ${figTxt(16, 24, L("Dados ordenados → 4 partes iguais", "Ordered data → 4 equal parts"), { size: 12, w: 700 })}
    ${figLine(x0, y, x0 + 4 * step, y, FIG_C.ink, 2)}
    ${[0, 1, 2, 3, 4].map(i => `<circle cx="${x0 + i * step}" cy="${y}" r="5" fill="${i === 0 || i === 4 ? FIG_C.mut : i === 2 ? FIG_C.c : FIG_C.a}"/>`).join("")}
    ${figTxt(x0 + step, y + 26, "Q1", { anchor: "middle", size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(x0 + 2 * step, y + 26, "Q2/M", { anchor: "middle", size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(x0 + 3 * step, y + 26, "Q3", { anchor: "middle", size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(16, 108, "IQR = Q3 − Q1", { size: 13, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Quartis", "Quartiles"), svg }], 1);
}

function figsStNormal() {
  const W = 400, H = 210, left = 40, right = 360, base = 155, amp = 110;
  const pts = [];
  for (let i = 0; i <= 100; i++) {
    const z = -3.2 + 6.4 * (i / 100);
    const y = Math.exp(-0.5 * z * z);
    pts.push([left + (i / 100) * (right - left), base - y * amp]);
  }
  const d = pts.map((p, i) => (i ? "L" : "M") + figRound(p[0], 1) + " " + figRound(p[1], 1)).join(" ");
  const xAt = (z) => left + ((z + 3.2) / 6.4) * (right - left);
  const yOn = (z) => base - Math.exp(-0.5 * z * z) * amp;
  // Shaded μ±σ band under the curve
  const band1 = [];
  for (let i = 0; i <= 40; i++) {
    const z = -1 + 2 * (i / 40);
    band1.push([xAt(z), yOn(z)]);
  }
  const shade1 = `M ${figRound(xAt(-1), 1)} ${figRound(base, 1)} `
    + band1.map(p => `L ${figRound(p[0], 1)} ${figRound(p[1], 1)}`).join(" ")
    + ` L ${figRound(xAt(1), 1)} ${figRound(base, 1)} Z`;
  const band2 = [];
  for (let i = 0; i <= 50; i++) {
    const z = -2 + 4 * (i / 50);
    band2.push([xAt(z), yOn(z)]);
  }
  const shade2 = `M ${figRound(xAt(-2), 1)} ${figRound(base, 1)} `
    + band2.map(p => `L ${figRound(p[0], 1)} ${figRound(p[1], 1)}`).join(" ")
    + ` L ${figRound(xAt(2), 1)} ${figRound(base, 1)} Z`;
  const svg = figSvg(W, H, L("distribuição normal", "normal distribution"), `
    ${figTxt(16, 24, L("≈ 68% em μ±σ · 95% em μ±2σ", "≈ 68% within μ±σ · 95% within μ±2σ"), { size: 12, w: 700 })}
    <path d="${shade2}" fill="${FIG_C.b}" opacity=".12"/>
    <path d="${shade1}" fill="${FIG_C.c}" opacity=".28"/>
    <path d="${d}" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
    ${figLine(xAt(0), yOn(0), xAt(0), base + 4, FIG_C.b, 1.6)}
    ${figLine(xAt(-1), yOn(-1), xAt(-1), base + 4, FIG_C.c, 1.2).replace("/>", ` stroke-dasharray="3 2"/>`)}
    ${figLine(xAt(1), yOn(1), xAt(1), base + 4, FIG_C.c, 1.2).replace("/>", ` stroke-dasharray="3 2"/>`)}
    ${figLine(xAt(-2), yOn(-2), xAt(-2), base + 4, FIG_C.mut, 1.1).replace("/>", ` stroke-dasharray="2 2"/>`)}
    ${figLine(xAt(2), yOn(2), xAt(2), base + 4, FIG_C.mut, 1.1).replace("/>", ` stroke-dasharray="2 2"/>`)}
    ${figTxt(xAt(0), base + 22, "μ", { anchor: "middle", size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(xAt(-1), base + 22, "μ−σ", { anchor: "middle", size: 11, fill: FIG_C.c })}
    ${figTxt(xAt(1), base + 22, "μ+σ", { anchor: "middle", size: 11, fill: FIG_C.c })}
    ${figTxt(xAt(-2), base + 38, "μ−2σ", { anchor: "middle", size: 11, fill: FIG_C.mut })}
    ${figTxt(xAt(2), base + 38, "μ+2σ", { anchor: "middle", size: 11, fill: FIG_C.mut })}
    ${figTxt(xAt(0), 48, "68%", { anchor: "middle", size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(xAt(-1.6), 70, "95%", { size: 11, fill: FIG_C.mut })}`,
  { lengths: [{ name: "sigma_band", value: 1 }, { name: "two_sigma", value: 2 }] });
  return figPanelsHTML([{ title: L("Curva normal", "Normal curve"), svg }], 1);
}

function figsStSD() {
  // Points at μ-2, μ-1, μ, μ+1, μ+2 relative; label ≈2σ span between ±1 visually shown as range covering outer points? Better: show μ and mark ±σ distance equal.
  const y = 75, mu = 180, u = 40;
  const svg = figSvg(360, 130, L("desvio padrão", "standard deviation"), `
    ${figTxt(16, 26, L("σ = espalhamento em torno de μ", "σ = spread around μ"), { size: 13, w: 700 })}
    ${figLine(40, y, 320, y, FIG_C.ink, 2)}
    ${[-2, -1, 0, 1, 2].map(k => `<circle cx="${mu + k * u}" cy="${y}" r="${k === 0 ? 6 : 4.5}" fill="${k === 0 ? FIG_C.b : FIG_C.a}"/>`).join("")}
    ${figTxt(mu, y + 24, "μ", { anchor: "middle", size: 14, fill: FIG_C.b, w: 700 })}
    ${figLine(mu - u, y - 22, mu + u, y - 22, FIG_C.c, 2)}
    ${figLine(mu - u, y - 26, mu - u, y - 18, FIG_C.c, 2)}
    ${figLine(mu + u, y - 26, mu + u, y - 18, FIG_C.c, 2)}
    ${figTxt(mu, y - 30, "2σ", { anchor: "middle", size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(mu - u, y + 24, "μ−σ", { anchor: "middle", size: 11, fill: FIG_C.mut })}
    ${figTxt(mu + u, y + 24, "μ+σ", { anchor: "middle", size: 11, fill: FIG_C.mut })}`,
  { lengths: [{ name: "sigma_units", value: 1 }] });
  return figPanelsHTML([{ title: L("Espalhamento", "Spread"), svg, note: L("Valores longe de μ aumentam σ.", "Values far from μ increase σ.") }], 1);
}

function figsFrRatios() {
  // 2:3 with equal part width 36 → 72 and 108
  const part = 36, x0 = 50, y = 55, h = 36;
  const svg = figSvg(360, 130, L("razão em barra", "ratio bar"), `
    ${figTxt(16, 26, L("Razão 2 : 3  (total = 5 partes)", "Ratio 2 : 3  (total = 5 parts)"), { size: 13, w: 700 })}
    <rect x="${x0}" y="${y}" width="${2 * part}" height="${h}" fill="${FIG_C.a}" opacity=".9"/>
    <rect x="${x0 + 2 * part}" y="${y}" width="${3 * part}" height="${h}" fill="${FIG_C.b}" opacity=".9"/>
    ${[1, 2, 3, 4].map(i => figLine(x0 + i * part, y + 4, x0 + i * part, y + h - 4, "#ffffff55", 1)).join("")}
    ${figTxt(x0 + part, y - 10, "2", { anchor: "middle", size: 16, fill: FIG_C.a, w: 700 })}
    ${figTxt(x0 + 2 * part + 1.5 * part, y - 10, "3", { anchor: "middle", size: 16, fill: FIG_C.b, w: 700 })}
    ${figTxt(16, 115, L("Cada bloco é uma parte igual", "Each block is one equal part"), { size: 12, fill: FIG_C.mut })}`,
  { lengths: [{ name: "left", value: 2 }, { name: "right", value: 3 }, { name: "total", value: 5 }] });
  return figPanelsHTML([{ title: L("Modelo de barra", "Bar model"), svg }], 1);
}

const LESSON_FIGS = {
  "ge-angles-lines": figsGeAnglesLines,
  "ge-triangle-angles": figsGeTriangleAngles,
  "ge-pythagorean": figsGePythagorean,
  "ge-triangle-area": figsGeTriangleArea,
  "ge-similar-triangles": figsGeSimilarTriangles,
  "ge-quadrilaterals": figsGeQuadrilaterals,
  "ge-polygon-angles": figsGePolygonAngles,
  "ge-circles": figsGeCircles,
  "ge-solids": figsGeSolids,
  "cg-points-distance": figsCgPointsDistance,
  "cg-lines-slope": figsCgLinesSlope,
  "in-linear": figsInLinear,
  "in-absolute-value": figsInAbsoluteValue,
  "pr-sets-venn": figsPrSetsVenn,
  "st-boxplot-percentiles": figsStBoxplot,
  "st-range-quartiles": figsStQuartiles,
  "st-normal": figsStNormal,
  "st-standard-deviation": figsStSD,
  "fr-ratios": figsFrRatios
};

function lessonFigsHTML(id) {
  const fn = LESSON_FIGS[String(id || "")];
  if (!fn) return "";
  try { return fn(); } catch (e) { return ""; }
}

/** Geometry helpers exported for tests (angle between two vectors from v toward p1 and p2), degrees. */
function figAngleBetween(v, p1, p2) {
  const a1 = Math.atan2(-(p1[1] - v[1]), p1[0] - v[0]);
  const a2 = Math.atan2(-(p2[1] - v[1]), p2[0] - v[0]);
  let d = Math.abs(a2 - a1) * 180 / Math.PI;
  if (d > 180) d = 360 - d;
  return d;
}
