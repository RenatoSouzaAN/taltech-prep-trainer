/* Rule-level SVG figures placed beside lesson paragraphs. Injected after lesson_figs.js. */

function figTri507060(ax, ay, ab) {
  // Exact A=50° (left), B=60° (right), C=70° (top). Base AB horizontal.
  const ac = ab * Math.sin(figRad(60)) / Math.sin(figRad(70));
  const A = { x: ax, y: ay };
  const B = { x: ax + ab, y: ay };
  const C = figPt(ax, ay, 50, ac);
  return { A, B, C, ab, ac };
}

function figWedgePath(vx, vy, deg0, deg1, r) {
  const p0 = figPt(vx, vy, deg0, r);
  const p1 = figPt(vx, vy, deg1, r);
  let delta = ((deg1 - deg0) % 360 + 360) % 360;
  const large = delta > 180 ? 1 : 0;
  return `M ${figRound(vx)} ${figRound(vy)} L ${figRound(p0.x)} ${figRound(p0.y)} A ${r} ${r} 0 ${large} 0 ${figRound(p1.x)} ${figRound(p1.y)} Z`;
}

/** Golden rule: 50/60/70 triangle, corners on a line, exterior angle at B. */
function figsGeTriangleGolden() {
  // Keep apex padded below y≈28 so the "C" label stays inside the viewBox.
  const { A, B, C } = figTri507060(50, 158, 155);
  const aA0 = 0, aA1 = 50;
  const aB0 = 120, aB1 = 180; // interior at B
  const aC0 = Math.atan2(-(A.y - C.y), A.x - C.x) * 180 / Math.PI;
  const aC1 = Math.atan2(-(B.y - C.y), B.x - C.x) * 180 / Math.PI;
  const panel1 = figSvg(360, 200, L("triângulo 50-60-70", "triangle 50-60-70"), `
    ${figTxt(16, 24, L("1. Triângulo com ângulos 50°, 60°, 70°", "1. A triangle with angles 50°, 60°, 70°"), { size: 12, w: 700 })}
    <polygon points="${figRound(A.x)},${figRound(A.y)} ${figRound(B.x)},${figRound(B.y)} ${figRound(C.x)},${figRound(C.y)}" fill="none" stroke="${FIG_C.ink}" stroke-width="2.4"/>
    <path d="${figWedgePath(A.x, A.y, 0, 50, 28)}" fill="${FIG_C.a}" opacity=".55"/>
    <path d="${figWedgePath(B.x, B.y, 120, 180, 28)}" fill="${FIG_C.b}" opacity=".55"/>
    <path d="${figWedgePath(C.x, C.y, aC0, aC1, 28)}" fill="${FIG_C.c}" opacity=".55"/>
    ${figTxt(A.x + 24, A.y - 10, "50°", { size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(B.x - 24, B.y - 10, "60°", { anchor: "end", size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(C.x, C.y + 26, "70°", { anchor: "middle", size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(A.x - 12, A.y + 18, "A", { size: 13, w: 700 })}
    ${figTxt(B.x + 10, B.y + 18, "B", { size: 13, w: 700 })}
    ${figTxt(C.x + 12, C.y + 4, "C", { size: 13, w: 700 })}
    ${figTxt(16, 188, L("Rasgue os três cantos coloridos…", "Tear off the three colored corners…"), { size: 11, fill: FIG_C.mut })}`,
  { angles: [
    figAngleMeta(A.x, A.y, 0, 50, 50),
    figAngleMeta(B.x, B.y, 120, 180, 60),
    { v: [figRound(C.x), figRound(C.y)], p1: [figRound(A.x), figRound(A.y)], p2: [figRound(B.x), figRound(B.y)], label: 70 }
  ] });

  // Panel 2: wedges on a straight line — 60° + 70° + 50° = 180°
  const ly = 110, lx = 40, R = 70;
  // Place wedges with vertices on the line, arcs above: from 0° to 180° total
  // First wedge 60° (orange) from 0 to 60, vertex at lx
  // Actually reference: wedges side by side sharing the straight line as diameter/base.
  // Put all vertices at same point? No — "side by side" means adjacent along the line.
  // Each wedge sits with its vertex on the line and rays: one along the line, one at the angle.
  // Better: one common vertex at left, three wedges spanning 0→60, 60→130, 130→180.
  const vx = 50, vy = 130;
  const panel2 = figSvg(360, 190, L("cantos numa reta", "corners on a line"), `
    ${figTxt(16, 24, L("2. Coloque os cantos lado a lado", "2. Put the corners side by side"), { size: 12, w: 700 })}
    ${figLine(30, vy, 330, vy, FIG_C.ink, 2.2)}
    <path d="${figWedgePath(vx, vy, 0, 60, R)}" fill="${FIG_C.b}" opacity=".6"/>
    <path d="${figWedgePath(vx, vy, 60, 130, R)}" fill="${FIG_C.c}" opacity=".6"/>
    <path d="${figWedgePath(vx, vy, 130, 180, R)}" fill="${FIG_C.a}" opacity=".6"/>
    ${figTxt(figPt(vx, vy, 30, R * 0.55).x, figPt(vx, vy, 30, R * 0.55).y + 5, "60°", { anchor: "middle", size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(figPt(vx, vy, 95, R * 0.55).x, figPt(vx, vy, 95, R * 0.55).y + 5, "70°", { anchor: "middle", size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(figPt(vx, vy, 155, R * 0.55).x, figPt(vx, vy, 155, R * 0.55).y + 5, "50°", { anchor: "middle", size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(180, 155, L("preenchem uma reta = 180°", "they fill a straight line = 180°"), { anchor: "middle", size: 12, fill: FIG_C.mut })}
    ${figTxt(180, 178, "50° + 70° + 60° = 180°", { anchor: "middle", size: 14, fill: FIG_C.c, w: 700 })}`,
  { angles: [
    figAngleMeta(vx, vy, 0, 60, 60),
    figAngleMeta(vx, vy, 60, 130, 70),
    figAngleMeta(vx, vy, 130, 180, 50)
  ] });

  // Panel 3: exterior at B — extend AB past B to D; exterior = 120° = 50+70
  const D = { x: B.x + 55, y: B.y };
  // Exterior angle between CB and BD (BD along 0°). Direction BC from B: angle of vector C-B
  const degBC = Math.atan2(-(C.y - B.y), C.x - B.x) * 180 / Math.PI;
  // Interior at B is between BA (180°) and BC (degBC≈120°). Exterior is between BC and BD (0°).
  const panel3 = figSvg(360, 210, L("ângulo externo em B", "exterior angle at B"), `
    ${figTxt(16, 24, L("3. Ângulo externo em B", "3. Exterior angle at B"), { size: 12, w: 700 })}
    <polygon points="${figRound(A.x)},${figRound(A.y)} ${figRound(B.x)},${figRound(B.y)} ${figRound(C.x)},${figRound(C.y)}" fill="none" stroke="${FIG_C.ink}" stroke-width="2.4"/>
    ${figLine(B.x, B.y, D.x, D.y, FIG_C.ink, 2.2).replace("/>", ` stroke-dasharray="5 4"/>`)}
    <path d="${figWedgePath(A.x, A.y, 0, 50, 24)}" fill="${FIG_C.a}" opacity=".5"/>
    <path d="${figWedgePath(C.x, C.y, aC0, aC1, 24)}" fill="${FIG_C.c}" opacity=".5"/>
    <path d="${figWedgePath(B.x, B.y, 120, 180, 20)}" fill="${FIG_C.mut}" opacity=".35"/>
    <path d="${figWedgePath(B.x, B.y, 0, degBC, 36)}" fill="#e11d48" opacity=".45"/>
    ${figTxt(A.x + 22, A.y - 8, "50°", { size: 12, fill: FIG_C.a, w: 700 })}
    ${figTxt(C.x, C.y + 24, "70°", { anchor: "middle", size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(B.x - 22, B.y - 8, "60°", { anchor: "end", size: 12, fill: FIG_C.mut, w: 700 })}
    ${figTxt(B.x + 28, B.y - 16, "120°", { size: 14, fill: "#e11d48", w: 700 })}
    ${figTxt(A.x - 12, A.y + 18, "A", { size: 13, w: 700 })}
    ${figTxt(B.x - 2, B.y + 18, "B", { anchor: "middle", size: 13, w: 700 })}
    ${figTxt(C.x + 12, C.y + 4, "C", { size: 13, w: 700 })}
    ${figTxt(D.x + 4, D.y + 18, "D", { size: 13, w: 700 })}
    ${figTxt(16, 175, L("Estenda AB além de B até D. Vermelho = 180°−60° = 120°", "Extend AB past B to D. Red = 180°−60° = 120°"), { size: 11, fill: FIG_C.mut })}
    ${figTxt(16, 195, L("Iguala os dois ângulos distantes: 50°+70°=120°", "It equals the two far angles: 50°+70°=120°"), { size: 12, fill: "#e11d48", w: 700 })}`,
  { angles: [
    figAngleMeta(A.x, A.y, 0, 50, 50),
    figAngleMeta(B.x, B.y, 120, 180, 60),
    figAngleMeta(B.x, B.y, 0, degBC, 120),
    { v: [figRound(C.x), figRound(C.y)], p1: [figRound(A.x), figRound(A.y)], p2: [figRound(B.x), figRound(B.y)], label: 70 }
  ] });

  return figPanelsHTML([
    { title: L("Soma 180°", "Sum 180°"), svg: panel1 },
    { title: L("Cantos na reta", "Corners on a line"), svg: panel2 },
    { title: L("Ângulo externo", "Exterior angle"), svg: panel3 }
  ], 1);
}

function figsGeTriangleOpposite() {
  const { A, B, C } = figTri507060(55, 155, 150);
  const svg = figSvg(360, 185, L("lado oposto", "opposite side"), `
    <polygon points="${figRound(A.x)},${figRound(A.y)} ${figRound(B.x)},${figRound(B.y)} ${figRound(C.x)},${figRound(C.y)}" fill="none" stroke="${FIG_C.ink}" stroke-width="2.4"/>
    ${figLine(B.x, B.y, C.x, C.y, FIG_C.a, 3.2)}
    ${figTxt(A.x - 14, A.y + 4, "A", { size: 14, fill: FIG_C.b, w: 700 })}
    ${figTxt(B.x + 8, B.y + 16, "B", { size: 13, w: 700 })}
    ${figTxt(C.x + 12, C.y + 4, "C", { size: 13, w: 700 })}
    ${figTxt((B.x + C.x) / 2 + 14, (B.y + C.y) / 2, L("lado oposto a A", "side opposite A"), { size: 12, fill: FIG_C.a, w: 700 })}
    ${figTxt(16, 28, L("O lado oposto a um ângulo não toca o vértice", "The side opposite an angle does not touch that vertex"), { size: 12, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Lado oposto", "Opposite side"), svg }], 1);
}

function figsGeTriangleTypesFull() {
  // Four types exact: equilateral 60-60-60, isosceles with base angles equal, scalene 50-60-70, right 90
  const eqS = 70, eqCx = 55, eqBy = 120, eqH = eqS * Math.sqrt(3) / 2;
  const equ = `<polygon points="${eqCx},${eqBy - eqH} ${eqCx - eqS / 2},${eqBy} ${eqCx + eqS / 2},${eqBy}" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
    ${figTxt(eqCx, eqBy - eqH / 2, "60°", { anchor: "middle", size: 11, fill: FIG_C.a })}
    ${figTxt(eqCx, eqBy + 18, L("equilátero", "equilateral"), { anchor: "middle", size: 11, fill: FIG_C.a })}`;

  const iso = (() => {
    const mid = 160, top = 40, by = 120, half = 50;
    return `<polygon points="${mid},${top} ${mid - half},${by} ${mid + half},${by}" fill="none" stroke="${FIG_C.b}" stroke-width="2.2"/>
      ${figTxt(mid - half + 18, by - 12, "α", { size: 12, fill: FIG_C.b })}
      ${figTxt(mid + half - 18, by - 12, "α", { anchor: "end", size: 12, fill: FIG_C.b })}
      ${figTxt(mid, by + 18, L("isósceles", "isosceles"), { anchor: "middle", size: 11, fill: FIG_C.b })}`;
  })();

  const { A, B, C } = figTri507060(220, 120, 90);
  const sca = `<polygon points="${figRound(A.x)},${figRound(A.y)} ${figRound(B.x)},${figRound(B.y)} ${figRound(C.x)},${figRound(C.y)}" fill="none" stroke="${FIG_C.c}" stroke-width="2"/>
    ${figTxt((A.x + B.x) / 2, 138, L("escaleno", "scalene"), { anchor: "middle", size: 11, fill: FIG_C.c })}`;

  const rx = 330, ry = 120;
  const rt = `${figLine(rx, ry, rx, ry - 55, FIG_C.ink, 2.2)}${figLine(rx, ry, rx + 70, ry, FIG_C.ink, 2.2)}${figLine(rx, ry - 55, rx + 70, ry, FIG_C.ink, 2.2)}
    ${figRightSquare(rx, ry, 0, 90, 10, FIG_C.ink)}
    ${figTxt(rx + 35, ry + 18, L("retângulo", "right"), { anchor: "middle", size: 11 })}`;

  // Wider canvas for 4 types — use 2x2 grid in one svg? Better two rows.
  const svg = figSvg(420, 175, L("tipos de triângulo", "triangle types"), `
    ${equ}${iso}
    <g transform="translate(-10,0)">${sca}</g>
    <g transform="translate(-20,0)">${rt}</g>`,
  { angles: [figAngleMeta(rx, ry, 0, 90, 90)] });

  const isoOpp = figSvg(360, 160, L("isósceles ângulos iguais", "isosceles equal angles"), `
    ${figTxt(16, 24, L("Ângulos iguais opostos aos lados iguais", "Equal angles opposite the equal sides"), { size: 12, fill: FIG_C.mut })}
    <polygon points="180,35 90,140 270,140" fill="none" stroke="${FIG_C.b}" stroke-width="2.4"/>
    ${figLine(180, 35, 90, 140, FIG_C.a, 3)}
    ${figLine(180, 35, 270, 140, FIG_C.a, 3)}
    ${figTxt(120, 130, "α", { size: 14, fill: FIG_C.b, w: 700 })}
    ${figTxt(230, 130, "α", { size: 14, fill: FIG_C.b, w: 700 })}
    ${figTxt(180, 155, L("lados iguais (azul)", "equal sides (blue)"), { anchor: "middle", size: 12, fill: FIG_C.a })}`);

  return figPanelsHTML([
    { title: L("Tipos", "Types"), svg },
    { title: L("Isósceles", "Isosceles"), svg: isoOpp }
  ], 2);
}

function figsGeTriangleSideAngle() {
  const { A, B, C } = figTri507060(50, 155, 160);
  // Longest side opposite largest angle: side AB opposite C(70°) is longest
  const svg = figSvg(360, 185, L("maior lado, maior ângulo", "bigger side, bigger angle"), `
    <polygon points="${figRound(A.x)},${figRound(A.y)} ${figRound(B.x)},${figRound(B.y)} ${figRound(C.x)},${figRound(C.y)}" fill="none" stroke="${FIG_C.ink}" stroke-width="2"/>
    ${figLine(A.x, A.y, B.x, B.y, FIG_C.a, 3.4)}
    ${figTxt(C.x, C.y + 22, "70°", { anchor: "middle", size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(A.x + 24, A.y - 8, "50°", { size: 12, fill: FIG_C.mut })}
    ${figTxt(B.x - 24, B.y - 8, "60°", { anchor: "end", size: 12, fill: FIG_C.mut })}
    ${figTxt((A.x + B.x) / 2, A.y + 22, L("maior lado (oposto a 70°)", "longest side (opposite 70°)"), { anchor: "middle", size: 12, fill: FIG_C.a, w: 700 })}`);
  return figPanelsHTML([{ title: L("Maior lado ↔ maior ângulo", "Bigger side ↔ bigger angle"), svg }], 1);
}

function figsGeTriangleInequality() {
  // Show 5, 9, and valid t between 4 and 14 — number line style for allowed t
  const y = 80, x0 = 40, scale = (t) => x0 + (t - 2) * 22;
  const svg = figSvg(360, 140, L("desigualdade triangular", "triangle inequality"), `
    ${figTxt(16, 26, "4 < t < 14  (lados 5 e 9)", { size: 13, w: 700 })}
    ${figLine(x0, y, scale(16), y, FIG_C.ink, 2)}
    <circle cx="${scale(4)}" cy="${y}" r="6" fill="${FIG_C.card}" stroke="${FIG_C.b}" stroke-width="2"/>
    <circle cx="${scale(14)}" cy="${y}" r="6" fill="${FIG_C.card}" stroke="${FIG_C.b}" stroke-width="2"/>
    ${figLine(scale(4) + 6, y, scale(14) - 6, y, FIG_C.a, 5)}
    ${figTxt(scale(4), y + 24, "4", { anchor: "middle", size: 12, fill: FIG_C.b })}
    ${figTxt(scale(14), y + 24, "14", { anchor: "middle", size: 12, fill: FIG_C.b })}
    ${figTxt(scale(9), y - 16, "t", { anchor: "middle", size: 14, fill: FIG_C.a, w: 700 })}
    ${figTxt(16, 125, L("Extremos excluídos (triângulo achatado)", "Endpoints excluded (flat “triangle”)"), { size: 11, fill: FIG_C.mut })}`,
  { lengths: [{ name: "lo", value: 4 }, { name: "hi", value: 14 }] });
  return figPanelsHTML([{ title: L("Desigualdade triangular", "Triangle inequality"), svg }], 1);
}

function figsGeAnglesFacts() {
  // straight 180, around point 360, vertical angles
  const s1 = figSvg(340, 120, L("reta 180", "straight 180"), `
    ${figLine(30, 70, 310, 70, FIG_C.ink, 2.4)}
    ${figLine(160, 70, 160, 25, FIG_C.a, 2.4)}
    ${figArc(160, 70, 0, 90, 28, FIG_C.a, 2)}
    ${figArc(160, 70, 90, 180, 28, FIG_C.b, 2)}
    ${figTxt(200, 55, "a", { size: 13, fill: FIG_C.a })}
    ${figTxt(110, 55, "b", { size: 13, fill: FIG_C.b })}
    ${figTxt(16, 105, "a + b = 180°", { size: 13, fill: FIG_C.c, w: 700 })}`,
  { angles: [figAngleMeta(160, 70, 0, 90, 90), figAngleMeta(160, 70, 90, 180, 90)] });
  const s2 = figSvg(340, 140, L("verticais", "vertical angles"), `
    ${figLine(60, 110, 280, 30, FIG_C.ink, 2.4)}
    ${figLine(60, 30, 280, 110, FIG_C.ink, 2.4)}
    ${figTxt(170, 55, "x", { size: 14, fill: FIG_C.a, w: 700 })}
    ${figTxt(170, 95, "x", { size: 14, fill: FIG_C.a, w: 700 })}
    ${figTxt(16, 128, L("ângulos opostos iguais", "opposite (vertical) angles equal"), { size: 12, fill: FIG_C.mut })}`);
  return figPanelsHTML([
    { title: L("Numa reta", "On a straight line"), svg: s1 },
    { title: L("Verticais", "Vertical angles"), svg: s2 }
  ], 2);
}

function figsGePythagLegs() {
  const u = 18, ox = 80, oy = 145, a = 3 * u, b = 4 * u;
  const svg = figSvg(360, 185, L("catetos e hipotenusa", "legs and hypotenuse"), `
    <polygon points="${ox},${oy} ${ox},${oy - a} ${ox + b},${oy}" fill="none" stroke="${FIG_C.a}" stroke-width="2.6"/>
    ${figRightSquare(ox, oy, 0, 90, 12, FIG_C.ink)}
    ${figTxt(ox - 40, oy - a / 2, L("cateto", "leg"), { size: 12, fill: FIG_C.b })}
    ${figTxt(ox + b / 2, oy + 24, L("cateto", "leg"), { anchor: "middle", size: 12, fill: FIG_C.b })}
    ${figTxt(ox + b / 2 + 20, oy - a / 2 - 6, L("hipotenusa", "hypotenuse"), { size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(16, 28, L("90° entre os catetos; hipotenusa oposta ao 90°", "90° between the legs; hypotenuse opposite 90°"), { size: 12, fill: FIG_C.mut })}`,
  { angles: [figAngleMeta(ox, oy, 0, 90, 90)] });
  return figPanelsHTML([{ title: L("Só em retângulos", "Only for right triangles"), svg }], 1);
}

function figsGeSpecialTriangles() {
  // 45-45-90 and 30-60-90 exact
  const s = 70, ox = 40, oy = 140;
  const p45 = figSvg(340, 170, "45-45-90", `
    ${figTxt(16, 24, "45°-45°-90°", { size: 13, w: 700 })}
    ${figLine(ox, oy, ox + s, oy, FIG_C.a, 2.4)}
    ${figLine(ox, oy, ox, oy - s, FIG_C.a, 2.4)}
    ${figLine(ox, oy - s, ox + s, oy, FIG_C.c, 2.4)}
    ${figRightSquare(ox, oy, 0, 90, 10, FIG_C.ink)}
    ${figTxt(ox + s / 2, oy + 18, "x", { anchor: "middle", size: 13, fill: FIG_C.a })}
    ${figTxt(ox - 16, oy - s / 2, "x", { size: 13, fill: FIG_C.a })}
    ${figTxt(ox + s / 2 + 16, oy - s / 2 - 8, "x√2", { size: 13, fill: FIG_C.c, w: 700 })}`,
  { angles: [figAngleMeta(ox, oy, 0, 90, 90)] });
  const x = 55, ox2 = 50, oy2 = 145;
  const p30 = figSvg(340, 175, "30-60-90", `
    ${figTxt(16, 24, "30°-60°-90°", { size: 13, w: 700 })}
    ${figLine(ox2, oy2, ox2 + x * Math.sqrt(3), oy2, FIG_C.b, 2.4)}
    ${figLine(ox2, oy2, ox2, oy2 - x, FIG_C.a, 2.4)}
    ${figLine(ox2, oy2 - x, ox2 + x * Math.sqrt(3), oy2, FIG_C.c, 2.4)}
    ${figRightSquare(ox2, oy2, 0, 90, 10, FIG_C.ink)}
    ${figTxt(ox2 - 18, oy2 - x / 2, "x", { size: 13, fill: FIG_C.a })}
    ${figTxt(ox2 + x, oy2 + 18, "x√3", { anchor: "middle", size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(ox2 + x * 0.7, oy2 - x * 0.55, "2x", { size: 13, fill: FIG_C.c, w: 700 })}`,
  { angles: [figAngleMeta(ox2, oy2, 0, 90, 90)] });
  return figPanelsHTML([
    { title: "45-45-90", svg: p45 },
    { title: "30-60-90", svg: p30 }
  ], 2);
}

function figsGeSimilarScale() {
  const s = 50, S = 100, sy = 135;
  const sh = s * Math.sqrt(3) / 2, Sh = S * Math.sqrt(3) / 2;
  const svg = figSvg(360, 175, L("semelhança escala", "similarity scale"), `
    ${figTxt(16, 24, L("Mesmos ângulos · razão de lados k = 2", "Same angles · side ratio k = 2"), { size: 12, fill: FIG_C.mut })}
    <polygon points="80,${sy - sh} ${80 - s / 2},${sy} ${80 + s / 2},${sy}" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
    <polygon points="240,${sy - Sh} ${240 - S / 2},${sy} ${240 + S / 2},${sy}" fill="none" stroke="${FIG_C.b}" stroke-width="2.2"/>
    ${figTxt(80, sy + 20, "k·sides", { anchor: "middle", size: 12, fill: FIG_C.a })}
    ${figTxt(240, sy + 20, "2k·sides", { anchor: "middle", size: 12, fill: FIG_C.b })}`);
  return figPanelsHTML([{ title: L("Semelhantes", "Similar"), svg }], 1);
}

function figsGePolygonSplit() {
  // Pentagon split into 3 triangles from one vertex
  const cx = 180, cy = 100, R = 70;
  const pts = [];
  for (let i = 0; i < 5; i++) pts.push(figPt(cx, cy, 90 + 72 * i, R));
  const poly = pts.map(p => `${figRound(p.x)},${figRound(p.y)}`).join(" ");
  const svg = figSvg(360, 185, L("polígono em triângulos", "polygon into triangles"), `
    ${figTxt(16, 24, L("n=5 → n−2 = 3 triângulos → 540°", "n=5 → n−2 = 3 triangles → 540°"), { size: 12, w: 700 })}
    <polygon points="${poly}" fill="none" stroke="${FIG_C.ink}" stroke-width="2.2"/>
    ${figLine(pts[0].x, pts[0].y, pts[2].x, pts[2].y, FIG_C.a, 1.8).replace("/>", ` stroke-dasharray="3 3"/>`)}
    ${figLine(pts[0].x, pts[0].y, pts[3].x, pts[3].y, FIG_C.a, 1.8).replace("/>", ` stroke-dasharray="3 3"/>`)}
    ${figTxt(16, 170, "S = (n−2)×180°", { size: 13, fill: FIG_C.c, w: 700 })}`,
  { lengths: [{ name: "n", value: 5 }, { name: "sum", value: 540 }] });
  return figPanelsHTML([{ title: L("De onde vem a fórmula", "Where the formula comes from"), svg }], 1);
}

function figsGePolygonExterior() {
  const svg = figSvg(340, 150, L("ângulos externos", "exterior angles"), `
    ${figTxt(16, 24, L("Soma dos externos (convexos) = 360°", "Exterior angles (convex) sum to 360°"), { size: 12, w: 700 })}
    <polygon points="120,40 220,70 200,140 90,140 60,80" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
    ${figTxt(16, 130, L("Regular: cada externo = 360°/n", "Regular: each exterior = 360°/n"), { size: 12, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Externos", "Exterior angles"), svg }], 1);
}

function figsGeCircleSector() {
  const cx = 140, cy = 105, r = 70;
  // 90° sector
  const p0 = figPt(cx, cy, 0, r), p1 = figPt(cx, cy, 90, r);
  const svg = figSvg(360, 185, L("setor 90", "90 sector"), `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${FIG_C.ink}" stroke-width="2"/>
    <path d="M ${cx} ${cy} L ${p0.x} ${p0.y} A ${r} ${r} 0 0 0 ${p1.x} ${p1.y} Z" fill="${FIG_C.a}" opacity=".35"/>
    ${figLine(cx, cy, p0.x, p0.y, FIG_C.a, 2.2)}
    ${figLine(cx, cy, p1.x, p1.y, FIG_C.a, 2.2)}
    ${figTxt(cx + 28, cy - 20, "90°", { size: 14, fill: FIG_C.a, w: 700 })}
    ${figTxt(200, 60, L("arco = ¼ C", "arc = ¼ C"), { size: 13, fill: FIG_C.c })}
    ${figTxt(200, 85, L("setor = ¼ A", "sector = ¼ A"), { size: 13, fill: FIG_C.b })}
    ${figTxt(16, 28, "90°/360° = 1/4", { size: 13, w: 700 })}`,
  { angles: [figAngleMeta(cx, cy, 0, 90, 90)] });
  return figPanelsHTML([{ title: L("Fatias", "Slices"), svg }], 1);
}

function figsGeCircleChord60() {
  const cx = 150, cy = 105, r = 70;
  const p1 = figPt(cx, cy, 90, r), p2 = figPt(cx, cy, 30, r); // 60° central
  const svg = figSvg(360, 185, L("corda 60", "chord 60"), `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${FIG_C.ink}" stroke-width="2"/>
    ${figLine(cx, cy, p1.x, p1.y, FIG_C.a, 2.2)}
    ${figLine(cx, cy, p2.x, p2.y, FIG_C.a, 2.2)}
    ${figLine(p1.x, p1.y, p2.x, p2.y, FIG_C.b, 2.6)}
    ${figTxt(cx + 8, cy - 8, "60°", { size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt((p1.x + p2.x) / 2 + 12, (p1.y + p2.y) / 2, L("corda = r", "chord = r"), { size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt(16, 28, L("Ângulo central 60° → equilátero", "Central angle 60° → equilateral"), { size: 12, fill: FIG_C.mut })}`,
  { angles: [figAngleMeta(cx, cy, 30, 90, 60)] });
  return figPanelsHTML([{ title: L("Raios e corda", "Radii and chord"), svg }], 1);
}

function figsCgQuadrants() {
  const ox = 180, oy = 100;
  const svg = figSvg(360, 185, L("quadrantes", "quadrants"), `
    ${figLine(40, oy, 320, oy, FIG_C.ink, 1.6)}
    ${figLine(ox, 30, ox, 170, FIG_C.ink, 1.6)}
    ${figTxt(250, 60, "I (+,+)", { size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(70, 60, "II (−,+)", { size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(70, 140, "III (−,−)", { size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(250, 140, "IV (+,−)", { size: 13, fill: FIG_C.mut, w: 700 })}
    ${figTxt(ox + 6, 24, "y", { size: 12 })}
    ${figTxt(325, oy + 14, "x", { size: 12 })}`);
  return figPanelsHTML([{ title: L("Quadrantes", "Quadrants"), svg }], 1);
}

function figsCgMidpoint() {
  // (-2,1) to (4,-7): mid (1,-3). Keep all labels inside the viewBox.
  const u = 12, ox = 140, oy = 100;
  const A = { x: ox + (-2) * u, y: oy - 1 * u };
  const B = { x: ox + 4 * u, y: oy - (-7) * u };
  const M = { x: ox + 1 * u, y: oy - (-3) * u };
  const svg = figSvg(360, 220, L("ponto médio", "midpoint"), `
    ${figLine(40, oy, 320, oy, FIG_C.ink, 1.4)}
    ${figLine(ox, 24, ox, 200, FIG_C.ink, 1.4)}
    ${figLine(A.x, A.y, B.x, B.y, FIG_C.a, 2)}
    <circle cx="${A.x}" cy="${A.y}" r="5" fill="${FIG_C.a}"/>
    <circle cx="${B.x}" cy="${B.y}" r="5" fill="${FIG_C.b}"/>
    <circle cx="${M.x}" cy="${M.y}" r="5" fill="${FIG_C.c}"/>
    ${figTxt(A.x - 36, A.y - 8, "(-2,1)", { size: 11, fill: FIG_C.a })}
    ${figTxt(B.x + 8, B.y + 14, "(4,-7)", { size: 11, fill: FIG_C.b })}
    ${figTxt(M.x + 10, M.y - 6, "(1,-3)", { size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(16, 28, L("Ponto médio = médias das coordenadas", "Midpoint = averages of the coordinates"), { size: 12, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Ponto médio", "Midpoint"), svg }], 1);
}

function figsCgSlopeExample() {
  // Through (5,4) and (2,-1): rise 5, run 3
  const u = 18, ox = 100, oy = 140;
  const P = { x: ox + 5 * u, y: oy - 4 * u };
  const Q = { x: ox + 2 * u, y: oy - (-1) * u };
  const svg = figSvg(360, 195, L("inclinação 5/3", "slope 5/3"), `
    ${figLine(40, oy, 330, oy, FIG_C.ink, 1.4)}
    ${figLine(ox, 25, ox, 175, FIG_C.ink, 1.4)}
    ${figLine(Q.x - 20, Q.y + 20 * (5 / 3), P.x + 20, P.y - 20 * (5 / 3), FIG_C.a, 2.4)}
    <circle cx="${P.x}" cy="${P.y}" r="5" fill="${FIG_C.a}"/>
    <circle cx="${Q.x}" cy="${Q.y}" r="5" fill="${FIG_C.b}"/>
    ${figLine(Q.x, Q.y, P.x, Q.y, FIG_C.b, 2)}
    ${figLine(P.x, Q.y, P.x, P.y, FIG_C.c, 2)}
    ${figTxt((Q.x + P.x) / 2, Q.y + 18, "run = 3", { anchor: "middle", size: 12, fill: FIG_C.b })}
    ${figTxt(P.x + 10, (Q.y + P.y) / 2, "rise = 5", { size: 12, fill: FIG_C.c })}
    ${figTxt(16, 28, "m = 5/3", { size: 14, w: 700 })}`,
  { lengths: [{ name: "rise", value: 5 }, { name: "run", value: 3 }, { name: "m", value: 5 / 3 }] });
  return figPanelsHTML([{ title: L("Exemplo de inclinação", "Slope example"), svg }], 1);
}

function figsCgLineIntercept() {
  // y = 3x + 7 conceptually - show intercepts of a simple line y=x/2+2 or the region triangle
  const svg = figSvg(360, 185, L("região triangular", "triangular region"), `
    ${figTxt(16, 24, "x=0, y=0, 2x+5y=40", { size: 12, w: 700 })}
    ${figLine(40, 150, 300, 150, FIG_C.ink, 1.4)}
    ${figLine(50, 160, 50, 30, FIG_C.ink, 1.4)}
    ${figLine(50, 150, 50 + 20 * 10, 150, FIG_C.a, 2.2)}
    ${figLine(50, 150, 50, 150 - 8 * 12, FIG_C.b, 2.2)}
    ${figLine(50 + 20 * 10, 150, 50, 150 - 8 * 12, FIG_C.c, 2.2)}
    ${figTxt(50 + 100, 165, "(20,0)", { anchor: "middle", size: 11, fill: FIG_C.a })}
    ${figTxt(58, 150 - 96, "(0,8)", { size: 11, fill: FIG_C.b })}
    ${figTxt(120, 100, L("interior", "inside"), { size: 12, fill: FIG_C.mut })}`,
  { lengths: [{ name: "xint", value: 20 }, { name: "yint", value: 8 }] });
  return figPanelsHTML([{ title: L("Região", "Region"), svg }], 1);
}

function figsGeAreaHalfRect() {
  const svg = figSvg(340, 160, L("metade do retângulo", "half rectangle"), `
    <rect x="50" y="40" width="200" height="90" fill="none" stroke="${FIG_C.mut}" stroke-width="1.8" stroke-dasharray="4 3"/>
    <polygon points="50,130 250,130 250,40" fill="${FIG_C.a}" opacity=".25" stroke="${FIG_C.a}" stroke-width="2.2"/>
    ${figTxt(150, 145, L("base b", "base b"), { anchor: "middle", size: 12, fill: FIG_C.c })}
    ${figTxt(262, 90, L("altura h", "height h"), { size: 12, fill: FIG_C.b })}
    ${figTxt(16, 28, L("Área do triângulo = ½ · retângulo", "Triangle area = ½ · rectangle"), { size: 12, w: 700 })}`);
  return figPanelsHTML([{ title: L("Por que ½", "Why ½"), svg }], 1);
}

function figsGeSolidsDiagonal() {
  // 2×3×6 box diagonal 7
  const svg = figSvg(340, 175, L("diagonal da caixa", "box diagonal"), `
    ${figTxt(16, 24, "2 × 3 × 6 → d = √(4+9+36) = 7", { size: 13, w: 700 })}
    <path d="M60 120 L160 120 L160 60 L60 60 Z" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    <path d="M60 60 L95 35 L195 35 L160 60" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    <path d="M160 60 L195 35 L195 95 L160 120" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    ${figLine(60, 120, 195, 35, FIG_C.c, 2.4)}
    ${figTxt(140, 70, "d=7", { size: 14, fill: FIG_C.c, w: 700 })}`);
  return figPanelsHTML([{ title: L("Diagonal espacial", "Space diagonal"), svg }], 1);
}

function figsInAbsDistance() {
  return figsInAbsoluteValue();
}

Object.assign(LESSON_FIGS, {
  "ge-triangle-golden": figsGeTriangleGolden,
  "ge-triangle-opposite": figsGeTriangleOpposite,
  "ge-triangle-types": figsGeTriangleTypesFull,
  "ge-triangle-side-angle": figsGeTriangleSideAngle,
  "ge-triangle-inequality": figsGeTriangleInequality,
  "ge-angles-facts": figsGeAnglesFacts,
  "ge-pythag-legs": figsGePythagLegs,
  "ge-special-triangles": figsGeSpecialTriangles,
  "ge-similar-scale": figsGeSimilarScale,
  "ge-polygon-split": figsGePolygonSplit,
  "ge-polygon-exterior": figsGePolygonExterior,
  "ge-circle-sector": figsGeCircleSector,
  "ge-circle-chord60": figsGeCircleChord60,
  "cg-quadrants": figsCgQuadrants,
  "cg-midpoint": figsCgMidpoint,
  "cg-slope-53": figsCgSlopeExample,
  "cg-region": figsCgLineIntercept,
  "ge-area-half": figsGeAreaHalfRect,
  "ge-solid-diagonal": figsGeSolidsDiagonal,
  "in-abs-distance": figsInAbsDistance
});
