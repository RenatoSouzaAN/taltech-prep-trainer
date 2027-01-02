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
  // Always draw the smaller (interior) sector unless the caller already ordered a ≤180° sweep.
  let a0 = deg0, a1 = deg1;
  let delta = ((a1 - a0) % 360 + 360) % 360;
  if (delta > 180) {
    const t = a0; a0 = a1; a1 = t;
    delta = 360 - delta;
  }
  const p0 = figPt(vx, vy, a0, r);
  const p1 = figPt(vx, vy, a1, r);
  const large = delta > 180 ? 1 : 0;
  return `M ${figRound(vx)} ${figRound(vy)} L ${figRound(p0.x)} ${figRound(p0.y)} A ${r} ${r} 0 ${large} 0 ${figRound(p1.x)} ${figRound(p1.y)} Z`;
}

/** Exact isosceles A=40° (apex), B=C=70°, equal sides AB=AC (length units). */
function figIso407070(ax, ay, side) {
  // Base BC along +x; from B, interior 70° above the base → BA at 70°.
  const base = side * Math.sin(figRad(40)) / Math.sin(figRad(70));
  const B = { x: ax, y: ay };
  const C = { x: ax + base, y: ay };
  const A = figPt(B.x, B.y, 70, side);
  return { A, B, C, base, side };
}

/** Golden rule: stacked readable panels; card title only (no in-SVG duplicate heading). */
function figsGeTriangleGolden() {
  const { A, B, C } = figTri507060(70, 175, 220);
  const aC0 = Math.atan2(-(A.y - C.y), A.x - C.x) * 180 / Math.PI;
  const aC1 = Math.atan2(-(B.y - C.y), B.x - C.x) * 180 / Math.PI;

  const panel1 = figSvg(420, 230, L("triângulo 50-60-70", "triangle 50-60-70"), `
    <polygon points="${figRound(A.x)},${figRound(A.y)} ${figRound(B.x)},${figRound(B.y)} ${figRound(C.x)},${figRound(C.y)}" fill="none" stroke="${FIG_C.ink}" stroke-width="2.4"/>
    <path d="${figWedgePath(A.x, A.y, 0, 50, 36)}" fill="${FIG_C.a}" opacity=".55"/>
    <path d="${figWedgePath(B.x, B.y, 120, 180, 36)}" fill="${FIG_C.b}" opacity=".55"/>
    <path d="${figWedgePath(C.x, C.y, aC0, aC1, 36)}" fill="${FIG_C.c}" opacity=".55"/>
    ${figTxt(A.x + 32, A.y - 12, "50°", { size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(B.x - 32, B.y - 12, "60°", { anchor: "end", size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(C.x, C.y + 30, "70°", { anchor: "middle", size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(A.x - 14, A.y + 20, "A", { size: 13, w: 700 })}
    ${figTxt(B.x + 12, B.y + 20, "B", { size: 13, w: 700 })}
    ${figTxt(C.x + 14, C.y + 2, "C", { size: 13, w: 700 })}
    ${figTxt(16, 214, L("Rasgue os três cantos coloridos…", "Tear off the three colored corners…"), { size: 12, fill: FIG_C.mut })}`,
  { angles: [
    figAngleMeta(A.x, A.y, 0, 50, 50),
    figAngleMeta(B.x, B.y, 120, 180, 60),
    { v: [figRound(C.x), figRound(C.y)], p1: [figRound(A.x), figRound(A.y)], p2: [figRound(B.x), figRound(B.y)], label: 70 }
  ] });

  // Panel 2: semicircle of wedges — vertex padded so left tip (180°) stays inside viewBox.
  const R = 95, vx = 20 + R, vy = 150;
  const panel2 = figSvg(420, 220, L("cantos numa reta", "corners on a line"), `
    ${figLine(24, vy, 396, vy, FIG_C.ink, 2.2)}
    <path d="${figWedgePath(vx, vy, 0, 60, R)}" fill="${FIG_C.b}" opacity=".6"/>
    <path d="${figWedgePath(vx, vy, 60, 130, R)}" fill="${FIG_C.c}" opacity=".6"/>
    <path d="${figWedgePath(vx, vy, 130, 180, R)}" fill="${FIG_C.a}" opacity=".6"/>
    ${figTxt(figPt(vx, vy, 30, R * 0.55).x, figPt(vx, vy, 30, R * 0.55).y + 4, "60°", { anchor: "middle", size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(figPt(vx, vy, 95, R * 0.55).x, figPt(vx, vy, 95, R * 0.55).y + 4, "70°", { anchor: "middle", size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(figPt(vx, vy, 155, R * 0.55).x, figPt(vx, vy, 155, R * 0.55).y + 4, "50°", { anchor: "middle", size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(210, 178, L("preenchem uma reta, e uma reta é 180°", "they fill a straight line, and a straight line is 180°"), { anchor: "middle", size: 12, fill: FIG_C.mut })}
    ${figTxt(210, 202, "50° + 70° + 60° = 180°", { anchor: "middle", size: 14, fill: FIG_C.c, w: 700 })}`,
  { angles: [
    figAngleMeta(vx, vy, 0, 60, 60),
    figAngleMeta(vx, vy, 60, 130, 70),
    figAngleMeta(vx, vy, 130, 180, 50)
  ] });

  // Panel 3: exterior — captions in a clear band under the figure.
  const D = { x: B.x + 70, y: B.y };
  const degBC = Math.atan2(-(C.y - B.y), C.x - B.x) * 180 / Math.PI;
  const panel3 = figSvg(420, 280, L("ângulo externo em B", "exterior angle at B"), `
    <polygon points="${figRound(A.x)},${figRound(A.y)} ${figRound(B.x)},${figRound(B.y)} ${figRound(C.x)},${figRound(C.y)}" fill="none" stroke="${FIG_C.ink}" stroke-width="2.4"/>
    ${figLine(B.x, B.y, D.x, D.y, FIG_C.ink, 2.2).replace("/>", ` stroke-dasharray="5 4"/>`)}
    <path d="${figWedgePath(A.x, A.y, 0, 50, 28)}" fill="${FIG_C.a}" opacity=".5"/>
    <path d="${figWedgePath(C.x, C.y, aC0, aC1, 28)}" fill="${FIG_C.c}" opacity=".5"/>
    <path d="${figWedgePath(B.x, B.y, 120, 180, 22)}" fill="${FIG_C.mut}" opacity=".35"/>
    <path d="${figWedgePath(B.x, B.y, 0, degBC, 40)}" fill="#e11d48" opacity=".45"/>
    ${figTxt(A.x + 28, A.y - 10, "50°", { size: 12, fill: FIG_C.a, w: 700 })}
    ${figTxt(C.x, C.y + 28, "70°", { anchor: "middle", size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(B.x - 28, B.y - 12, "60°", { anchor: "end", size: 12, fill: FIG_C.mut, w: 700 })}
    ${figTxt(B.x + 42, B.y - 22, "120°", { size: 14, fill: "#e11d48", w: 700 })}
    ${figTxt(A.x - 14, A.y + 20, "A", { size: 13, w: 700 })}
    ${figTxt(B.x - 2, B.y + 20, "B", { anchor: "middle", size: 13, w: 700 })}
    ${figTxt(C.x + 14, C.y + 2, "C", { size: 13, w: 700 })}
    ${figTxt(D.x + 6, D.y + 20, "D", { size: 13, w: 700 })}
    ${figTxt(16, 220, L("Estenda AB além de B até D.", "Extend AB past B to D."), { size: 12, fill: FIG_C.mut })}
    ${figTxt(16, 242, L("Ângulo vermelho: 180° − 60° = 120°.", "Red angle: 180° − 60° = 120°."), { size: 12, fill: FIG_C.mut })}
    ${figTxt(16, 264, L("Iguala os dois ângulos distantes: 50° + 70° = 120°.", "It equals the two far angles: 50° + 70° = 120°."), { size: 12, fill: "#e11d48", w: 700 })}`,
  { angles: [
    figAngleMeta(A.x, A.y, 0, 50, 50),
    figAngleMeta(B.x, B.y, 120, 180, 60),
    figAngleMeta(B.x, B.y, 0, degBC, 120),
    { v: [figRound(C.x), figRound(C.y)], p1: [figRound(A.x), figRound(A.y)], p2: [figRound(B.x), figRound(B.y)], label: 70 }
  ] });

  return figPanelsHTML([
    { title: L("1. Triângulo 50°, 60°, 70°", "1. A triangle with angles 50°, 60°, 70°"), svg: panel1 },
    { title: L("2. Cantos lado a lado", "2. Put the corners side by side"), svg: panel2 },
    { title: L("3. Ângulo externo em B", "3. Exterior angle at B"), svg: panel3 }
  ], 1);
}

function figsGeTriangleOpposite() {
  const { A, B, C } = figTri507060(70, 170, 200);
  const svg = figSvg(400, 210, L("lado oposto", "opposite side"), `
    <polygon points="${figRound(A.x)},${figRound(A.y)} ${figRound(B.x)},${figRound(B.y)} ${figRound(C.x)},${figRound(C.y)}" fill="none" stroke="${FIG_C.ink}" stroke-width="2.4"/>
    <path d="${figWedgePath(A.x, A.y, 0, 50, 32)}" fill="${FIG_C.b}" opacity=".45"/>
    ${figLine(B.x, B.y, C.x, C.y, FIG_C.a, 3.4)}
    ${figTxt(A.x + 28, A.y - 10, "A", { size: 14, fill: FIG_C.b, w: 700 })}
    ${figTxt(B.x + 10, B.y + 18, "B", { size: 13, w: 700 })}
    ${figTxt(C.x + 12, C.y + 2, "C", { size: 13, w: 700 })}
    ${figTxt((B.x + C.x) / 2 + 16, (B.y + C.y) / 2 - 4, L("lado oposto a A", "side opposite A"), { size: 12, fill: FIG_C.a, w: 700 })}
    ${figTxt(16, 28, L("O lado oposto a um ângulo não toca esse vértice", "The side opposite an angle does not touch that vertex"), { size: 12, fill: FIG_C.mut })}`,
  { angles: [figAngleMeta(A.x, A.y, 0, 50, 50)] });
  return figPanelsHTML([{ title: L("Lado oposto", "Opposite side"), svg }], 1);
}

function figsGeTriangleTypesFull() {
  // 2×2 overview: tall isosceles 40-70-70 (not equilateral), equilateral with 3 ticks, scalene, right 30-60-90.
  const eqS = 78, eqCx = 95, eqBy = 118, eqH = eqS * Math.sqrt(3) / 2;
  const eqTop = { x: eqCx, y: eqBy - eqH }, eqL = { x: eqCx - eqS / 2, y: eqBy }, eqR = { x: eqCx + eqS / 2, y: eqBy };
  const equ = `<polygon points="${eqTop.x},${eqTop.y} ${eqL.x},${eqL.y} ${eqR.x},${eqR.y}" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
    ${figSideTicks(eqTop.x, eqTop.y, eqL.x, eqL.y, 3, FIG_C.a)}
    ${figSideTicks(eqTop.x, eqTop.y, eqR.x, eqR.y, 3, FIG_C.a)}
    ${figSideTicks(eqL.x, eqL.y, eqR.x, eqR.y, 3, FIG_C.a)}
    ${figTxt(eqL.x + 22, eqL.y - 12, "60°", { size: 11, fill: FIG_C.a })}
    ${figTxt(eqR.x - 22, eqR.y - 12, "60°", { anchor: "end", size: 11, fill: FIG_C.a })}
    ${figTxt(eqTop.x, eqTop.y + 26, "60°", { anchor: "middle", size: 11, fill: FIG_C.a })}
    ${figTxt(eqCx, eqBy + 20, L("equilátero", "equilateral"), { anchor: "middle", size: 12, fill: FIG_C.a })}`;

  // Tall isosceles: apex 40°, base 70°/70°, two ticks on equal legs (clearly non-equilateral).
  const isoG0 = figIso407070(255, 118, 110);
  const { A: iA, B: iB, C: iC } = isoG0;
  const iso = `<polygon points="${figRound(iA.x)},${figRound(iA.y)} ${figRound(iB.x)},${figRound(iB.y)} ${figRound(iC.x)},${figRound(iC.y)}" fill="none" stroke="${FIG_C.b}" stroke-width="2.2"/>
    ${figSideTicks(iA.x, iA.y, iB.x, iB.y, 2, FIG_C.b)}
    ${figSideTicks(iA.x, iA.y, iC.x, iC.y, 2, FIG_C.b)}
    ${figTxt(iB.x + 18, iB.y - 10, "70°", { size: 11, fill: FIG_C.b })}
    ${figTxt(iC.x - 18, iC.y - 10, "70°", { anchor: "end", size: 11, fill: FIG_C.b })}
    ${figTxt(iA.x, iA.y + 22, "40°", { anchor: "middle", size: 11, fill: FIG_C.b })}
    ${figTxt((iB.x + iC.x) / 2, iB.y + 20, L("isósceles", "isosceles"), { anchor: "middle", size: 12, fill: FIG_C.b })}`;

  const { A, B, C } = figTri507060(55, 240, 100);
  const sca = `<polygon points="${figRound(A.x)},${figRound(A.y)} ${figRound(B.x)},${figRound(B.y)} ${figRound(C.x)},${figRound(C.y)}" fill="none" stroke="${FIG_C.c}" stroke-width="2.2"/>
    ${figTxt((A.x + B.x) / 2, A.y + 20, L("escaleno", "scalene"), { anchor: "middle", size: 12, fill: FIG_C.c })}`;

  const rx = 260, ry = 240, short = 52, long = short * Math.sqrt(3);
  const rt = `${figLine(rx, ry, rx, ry - short, FIG_C.ink, 2.2)}${figLine(rx, ry, rx + long, ry, FIG_C.ink, 2.2)}${figLine(rx, ry - short, rx + long, ry, FIG_C.ink, 2.2)}
    ${figRightSquare(rx, ry, 0, 90, 12, FIG_C.ink)}
    ${figTxt(rx + 16, ry - 8, "90°", { size: 11 })}
    ${figTxt(rx + 14, ry - short + 22, "60°", { size: 11 })}
    ${figTxt(rx + long - 6, ry - 14, "30°", { anchor: "end", size: 11 })}
    ${figTxt(rx + long / 2, ry + 20, L("retângulo", "right"), { anchor: "middle", size: 12 })}`;

  const overview = figSvg(420, 280, L("tipos de triângulo", "triangle types"), `
    ${equ}${iso}${sca}${rt}`,
  { angles: [
    figAngleMeta(iB.x, iB.y, 0, 70, 70),
    figAngleMeta(rx, ry, 0, 90, 90),
    figAngleMeta(rx + long, ry, 150, 180, 30)
  ] });

  // Reference-style isosceles: AB=AC=5, base angles 70°, apex 40°.
  const isoG = figIso407070(90, 185, 150);
  const { A: Ai, B: Bi, C: Ci, base: baseLen } = isoG;
  const baseApprox = (5 * Math.sin(figRad(40)) / Math.sin(figRad(70))).toFixed(2);
  const aA0 = Math.atan2(-(Bi.y - Ai.y), Bi.x - Ai.x) * 180 / Math.PI;
  const aA1 = Math.atan2(-(Ci.y - Ai.y), Ci.x - Ai.x) * 180 / Math.PI;
  const isoEqual = figSvg(440, 270, L("lados iguais", "equal sides"), `
    <polygon points="${figRound(Ai.x)},${figRound(Ai.y)} ${figRound(Bi.x)},${figRound(Bi.y)} ${figRound(Ci.x)},${figRound(Ci.y)}" fill="none" stroke="${FIG_C.ink}" stroke-width="2"/>
    ${figLine(Ai.x, Ai.y, Bi.x, Bi.y, FIG_C.a, 3.2)}
    ${figLine(Ai.x, Ai.y, Ci.x, Ci.y, FIG_C.b, 3.2)}
    ${figSideTicks(Ai.x, Ai.y, Bi.x, Bi.y, 2, "#fff")}
    ${figSideTicks(Ai.x, Ai.y, Ci.x, Ci.y, 2, "#fff")}
    <path d="${figWedgePath(Bi.x, Bi.y, 0, 70, 28)}" fill="${FIG_C.b}" opacity=".5"/>
    <path d="${figWedgePath(Ci.x, Ci.y, 180 - 70, 180, 28)}" fill="${FIG_C.a}" opacity=".5"/>
    ${figTxt((Ai.x + Bi.x) / 2 - 16, (Ai.y + Bi.y) / 2, "5", { size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt((Ai.x + Ci.x) / 2 + 10, (Ai.y + Ci.y) / 2, "5", { size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(Bi.x + 26, Bi.y - 10, "70°", { size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt(Ci.x - 26, Ci.y - 10, "70°", { anchor: "end", size: 12, fill: FIG_C.a, w: 700 })}
    ${figTxt(Ai.x - 12, Ai.y + 4, "A", { size: 13, w: 700 })}
    ${figTxt(Bi.x - 14, Bi.y + 18, "B", { size: 13, w: 700 })}
    ${figTxt(Ci.x + 8, Ci.y + 18, "C", { size: 13, w: 700 })}
    ${figTxt((Bi.x + Ci.x) / 2, Bi.y + 22, L("base ≈ ", "base ≈ ") + baseApprox, { anchor: "middle", size: 12, fill: FIG_C.mut })}
    ${figTxt(16, 242, L("Lado azul AB enfrenta o ângulo azul em C.", "Blue AB faces the blue angle at C."), { size: 11, fill: FIG_C.mut })}
    ${figTxt(16, 260, L("Lados iguais (5=5) → ângulos que enfrentam iguais (70°=70°).", "Equal sides (5=5) → facing angles equal (70°=70°)."), { size: 11, fill: FIG_C.c, w: 700 })}`,
  { angles: [
    figAngleMeta(Bi.x, Bi.y, 0, 70, 70),
    figAngleMeta(Ci.x, Ci.y, 110, 180, 70)
  ] });

  const isoOpp = figSvg(440, 270, L("oposto = do outro lado", "opposite = across"), `
    <polygon points="${figRound(Ai.x)},${figRound(Ai.y)} ${figRound(Bi.x)},${figRound(Bi.y)} ${figRound(Ci.x)},${figRound(Ci.y)}" fill="none" stroke="${FIG_C.ink}" stroke-width="2"/>
    ${figLine(Ai.x, Ai.y, Bi.x, Bi.y, FIG_C.a, 3.2)}
    ${figLine(Bi.x, Bi.y, Ci.x, Ci.y, FIG_C.c, 3.2)}
    <path d="${figWedgePath(Ai.x, Ai.y, aA0, aA1, 30)}" fill="${FIG_C.c}" opacity=".45"/>
    <path d="${figWedgePath(Ci.x, Ci.y, 180 - 70, 180, 28)}" fill="${FIG_C.a}" opacity=".45"/>
    ${figTxt(Ai.x, Ai.y + 28, "40°", { anchor: "middle", size: 12, w: 700 })}
    ${figTxt(Ci.x - 28, Ci.y - 10, "70°", { anchor: "end", size: 12, w: 700 })}
    ${figTxt((Bi.x + Ci.x) / 2, Bi.y + 22, L("base BC", "base BC"), { anchor: "middle", size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(Ai.x - 12, Ai.y + 2, "A", { size: 13, w: 700 })}
    ${figTxt(Bi.x - 14, Bi.y + 18, "B", { size: 13, w: 700 })}
    ${figTxt(Ci.x + 8, Ci.y + 18, "C", { size: 13, w: 700 })}
    ${figTxt(16, 28, L("“Oposto” = do outro lado do triângulo, sem tocar o vértice", "“Opposite” = across the triangle, not touching the vertex"), { size: 12, w: 700 })}
    ${figTxt(16, 242, L("Ângulo C toca CA e CB; enfrenta AB.", "Angle C touches CA and CB; it faces AB."), { size: 11, fill: FIG_C.mut })}
    ${figTxt(16, 260, L("O ímpar em A (40°) enfrenta a base BC. 40+70+70=180", "Odd angle at A (40°) faces base BC. 40+70+70=180"), { size: 11, fill: FIG_C.c, w: 700 })}`,
  { angles: [
    { v: [figRound(Ai.x), figRound(Ai.y)], p1: [figRound(Bi.x), figRound(Bi.y)], p2: [figRound(Ci.x), figRound(Ci.y)], label: 40 },
    figAngleMeta(Ci.x, Ci.y, 110, 180, 70)
  ] });

  return figPanelsHTML([
    { title: L("Tipos", "Types"), svg: overview },
    { title: L("Lados iguais AB = AC = 5", "Equal sides AB = AC = 5"), svg: isoEqual },
    { title: L("Oposto = do outro lado", "Opposite = across the triangle"), svg: isoOpp }
  ], 1);
}

/** Exact A=40° (left), B=60° (right), C=80° (top). Color-match each angle with the side it faces. */
function figTri406080(ax, ay, ab) {
  // Base AB length ab opposite C=80°. Law of sines: ab/sin80 = bc/sin40 = ac/sin60.
  const scale = ab / Math.sin(figRad(80));
  const ac = scale * Math.sin(figRad(60)); // side opposite B (AC)
  const bc = scale * Math.sin(figRad(40)); // side opposite A (BC)
  const A = { x: ax, y: ay };
  const B = { x: ax + ab, y: ay };
  const C = figPt(ax, ay, 40, ac); // from A along 40° from AB
  return { A, B, C, ab, ac, bc, scale };
}

function figsGeTriangleSideAngle() {
  // Reference: A=40°, B=60°, C=80°; AB≈7.0 (longest), CA≈6.2, BC≈4.6 (shortest).
  const abWant = 7;
  const abPx = 248;
  const { A, B, C } = figTri406080(78, 188, abPx);
  const lenAB = abWant;
  const lenCA = abWant * Math.sin(figRad(60)) / Math.sin(figRad(80));
  const lenBC = abWant * Math.sin(figRad(40)) / Math.sin(figRad(80));
  const colC = "#e11d48"; // biggest angle C ↔ longest side AB
  const colB = "#c9a227"; // B ↔ CA
  const colA = "#5b9cf5"; // A ↔ BC (shortest)
  const aC0 = Math.atan2(-(A.y - C.y), A.x - C.x) * 180 / Math.PI;
  const aC1 = Math.atan2(-(B.y - C.y), B.x - C.x) * 180 / Math.PI;
  // Interior wedge only: smaller sweep between CA and CB (=80°, never the 280° reflex).
  let c0 = aC0, c1 = aC1;
  let cDelta = ((c1 - c0) % 360 + 360) % 360;
  if (cDelta > 180) { const t = c0; c0 = c1; c1 = t; cDelta = 360 - cDelta; }
  const mid = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
  const caLab = mid(C, A, 0.48);
  const bcLab = mid(B, C, 0.52);
  const svg = figSvg(420, 290, L("maior ângulo, maior lado", "biggest angle, longest side"), `
    ${figLine(A.x, A.y, B.x, B.y, colC, 3.4)}
    ${figLine(C.x, C.y, A.x, A.y, colB, 3.4)}
    ${figLine(B.x, B.y, C.x, C.y, colA, 3.4)}
    <path d="${figWedgePath(A.x, A.y, 0, 40, 36)}" fill="${colA}" opacity=".55"/>
    <path d="${figWedgePath(B.x, B.y, 120, 180, 36)}" fill="${colB}" opacity=".55"/>
    <path d="${figWedgePath(C.x, C.y, c0, c1, 36)}" fill="${colC}" opacity=".55"/>
    ${figTxt(A.x + 34, A.y - 14, "40°", { size: 14, fill: colA, w: 700 })}
    ${figTxt(B.x - 34, B.y - 14, "60°", { anchor: "end", size: 14, fill: colB, w: 700 })}
    ${figTxt(C.x, C.y + 36, "80°", { anchor: "middle", size: 14, fill: colC, w: 700 })}
    ${figTxt(A.x - 16, A.y + 22, "A", { size: 15, w: 700 })}
    ${figTxt(B.x + 14, B.y + 22, "B", { size: 15, w: 700 })}
    ${figTxt(C.x + 16, C.y + 4, "C", { size: 15, w: 700 })}
    ${figTxt((A.x + B.x) / 2, A.y + 26, "AB ≈ " + lenAB.toFixed(1) + L(" (maior)", " (longest)"), { anchor: "middle", size: 12, fill: colC, w: 700 })}
    ${figTxt(caLab.x - 36, caLab.y + 4, "CA ≈ " + lenCA.toFixed(1), { size: 12, fill: colB, w: 700 })}
    ${figTxt(bcLab.x + 16, bcLab.y + 2, "BC ≈ " + lenBC.toFixed(1) + L(" (menor)", " (shortest)"), { size: 12, fill: colA, w: 700 })}
    ${figTxt(210, 246, L("Mesma cor = um ângulo e o lado do outro lado (que não o toca).", "Same color = an angle and the side across from it (not touching it)."), { anchor: "middle", size: 11, fill: FIG_C.mut })}
    ${figTxt(210, 268, L("80° (maior) enfrenta 7.0 (maior). 40° (menor) enfrenta 4.6 (menor).", "80° (biggest) faces 7.0 (longest). 40° (smallest) faces 4.6 (shortest)."), { anchor: "middle", size: 11, fill: FIG_C.ink, w: 700 })}`,
  { angles: [
    figAngleMeta(A.x, A.y, 0, 40, 40),
    figAngleMeta(B.x, B.y, 120, 180, 60),
    // p1/p2 at A and B so the checker measures the interior 80° (never a reflex).
    { v: [figRound(C.x), figRound(C.y)], p1: [figRound(A.x), figRound(A.y)], p2: [figRound(B.x), figRound(B.y)], label: 80 }
  ], lengths: [
    { name: "AB", value: +lenAB.toFixed(1) },
    { name: "CA", value: +lenCA.toFixed(1) },
    { name: "BC", value: +lenBC.toFixed(1) }
  ] });
  return figPanelsHTML([{ title: L("Maior ângulo enfrenta o maior lado", "Biggest angle faces the longest side"), svg }], 1);
}

function figsGeTriangleInequality() {
  // Worked example sides 5, 9, t — four panels to scale (unit px).
  const u = 14;
  const col5 = FIG_C.a, colT = FIG_C.b, col9 = FIG_C.ink, bad = "#e11d48", good = FIG_C.c;
  const W = 360, H = 210;

  // Panel 1: t=3 too short — base 9, sides 5 and 3 leave a gap of 1.
  const p1 = (() => {
    const y = 110, x0 = 40;
    const L9 = 9 * u, L5 = 5 * u, Lt = 3 * u;
    const gap = 1 * u;
    const yTop = y - 28;
    return figSvg(W, H, L("t=3 curto", "t=3 too short"), `
      ${figLine(x0, y, x0 + L9, y, col9, 2.6)}
      ${figLine(x0, yTop, x0 + L5, yTop, col5, 2.8)}
      ${figLine(x0 + L5 + gap, yTop, x0 + L5 + gap + Lt, yTop, colT, 2.8)}
      ${figLine(x0 + L5 + 1, yTop - 18, x0 + L5 + gap - 1, yTop - 18, bad, 1.6)}
      ${figLine(x0 + L5 + 1, yTop - 22, x0 + L5 + 1, yTop - 14, bad, 1.6)}
      ${figLine(x0 + L5 + gap - 1, yTop - 22, x0 + L5 + gap - 1, yTop - 14, bad, 1.6)}
      ${figTxt(x0 + L5 / 2, yTop - 12, "5", { anchor: "middle", size: 13, fill: col5, w: 700 })}
      ${figTxt(x0 + L5 + gap + Lt / 2, yTop - 12, "t = 3", { anchor: "middle", size: 13, fill: colT, w: 700 })}
      ${figTxt(x0 + L5 + gap / 2, yTop - 32, L("vão", "gap"), { anchor: "middle", size: 12, fill: bad, w: 700 })}
      ${figTxt(x0 + L9 / 2, y + 22, "9", { anchor: "middle", size: 13, fill: col9, w: 700 })}`,
    { lengths: [{ name: "t", value: 3 }, { name: "gap", value: 1 }] });
  })();

  // Panel 2: t=4 flat on 9 — 5+4=9, meet at a point.
  const p2 = (() => {
    const y = 110, x0 = 40;
    const L9 = 9 * u, L5 = 5 * u, Lt = 4 * u;
    const yTop = y - 28;
    const meet = x0 + L5;
    return figSvg(W, H, L("t=4 achatado", "t=4 flat"), `
      ${figLine(x0, y, x0 + L9, y, col9, 2.6)}
      ${figLine(x0, yTop, meet, yTop, col5, 2.8)}
      ${figLine(meet, yTop, meet + Lt, yTop, colT, 2.8)}
      <circle cx="${meet}" cy="${yTop}" r="4.5" fill="${bad}"/>
      ${figTxt(x0 + L5 / 2, yTop - 12, "5", { anchor: "middle", size: 13, fill: col5, w: 700 })}
      ${figTxt(meet + Lt / 2, yTop - 12, "t = 4", { anchor: "middle", size: 13, fill: colT, w: 700 })}
      ${figTxt(x0 + L9 / 2, y + 22, "9", { anchor: "middle", size: 13, fill: col9, w: 700 })}`,
    { lengths: [{ name: "t", value: 4 }] });
  })();

  // Panel 3: t=10 real triangle — sides 5, 9, base 10; apex from law of cosines / placement.
  const p3 = (() => {
    const base = 10 * u, left = 5 * u, right = 9 * u;
    const x0 = 50, y = 150;
    // Distance from left base vertex to foot of apex: (5² + 10² - 9²)/(2·10) = 2.2
    const foot = ((25 + 100 - 81) / 20) * u;
    const h = Math.sqrt(25 - 2.2 * 2.2) * u;
    const A = { x: x0, y }, B = { x: x0 + base, y }, C = { x: x0 + foot, y: y - h };
    return figSvg(W, H, L("t=10 triângulo", "t=10 triangle"), `
      ${figLine(A.x, A.y, B.x, B.y, colT, 2.8)}
      ${figLine(A.x, A.y, C.x, C.y, col5, 2.8)}
      ${figLine(B.x, B.y, C.x, C.y, col9, 2.8)}
      ${figTxt((A.x + C.x) / 2 - 14, (A.y + C.y) / 2, "5", { size: 13, fill: col5, w: 700 })}
      ${figTxt((B.x + C.x) / 2 + 8, (B.y + C.y) / 2, "9", { size: 13, fill: col9, w: 700 })}
      ${figTxt((A.x + B.x) / 2, A.y + 22, "t = 10", { anchor: "middle", size: 13, fill: colT, w: 700 })}`,
    { lengths: [{ name: "t", value: 10 }, { name: "a", value: 5 }, { name: "b", value: 9 }, { name: "height", value: +Math.sqrt(20.16).toFixed(2) }] });
  })();

  // Panel 4: t=14 flat — 5+9=14 lie on t.
  const p4 = (() => {
    const y = 110, x0 = 30;
    const Lt = 14 * u, L5 = 5 * u, L9 = 9 * u;
    const yTop = y - 28;
    const meet = x0 + L5;
    return figSvg(W, H, L("t=14 achatado", "t=14 flat"), `
      ${figLine(x0, y, x0 + Lt, y, colT, 2.6)}
      ${figLine(x0, yTop, meet, yTop, col5, 2.8)}
      ${figLine(meet, yTop, meet + L9, yTop, col9, 2.8)}
      <circle cx="${meet}" cy="${yTop}" r="4.5" fill="${bad}"/>
      ${figTxt(x0 + L5 / 2, yTop - 12, "5", { anchor: "middle", size: 13, fill: col5, w: 700 })}
      ${figTxt(meet + L9 / 2, yTop - 12, "9", { anchor: "middle", size: 13, fill: col9, w: 700 })}
      ${figTxt(x0 + Lt / 2, y + 22, "t = 14", { anchor: "middle", size: 13, fill: colT, w: 700 })}`,
    { lengths: [{ name: "t", value: 14 }] });
  })();

  return figPanelsHTML([
    { title: L("t = 3: curto demais, não fecha", "t = 3: too short, can't close"),
      svg: p1,
      note: L("Mesmo deitados, 5 + 3 = 8 não chega a 9. Os dois lados não se encontram.", "Even lying flat, 5 + 3 = 8 doesn't reach 9. The two sides can't meet.") },
    { title: L("t = 4: as pontas só se tocam, achatado", "t = 4: the ends just touch, flat"),
      svg: p2,
      note: L("5 + 4 = 9: só se encontram deitando no lado 9. Altura 0, sem triângulo.", "5 + 4 = 9: they meet only by lying on the 9 side. Height 0, no triangle.") },
    { title: L("t = 10: triângulo de verdade (4 < t < 14)", "t = 10: a real triangle (4 < t < 14)"),
      svg: p3,
      note: L("5 + 9 = 14 > 10, e 9 − 5 = 4 < 10, então fecha com altura real.", "5 + 9 = 14 > 10, and 9 − 5 = 4 < 10, so it closes with real height.") },
    { title: L("t = 14: longo demais, achatado de novo", "t = 14: too long, flat again"),
      svg: p4,
      note: L("5 + 9 = 14: os outros dois lados deitam em t. Mais longo não se alcança.", "5 + 9 = 14: the other two sides lie flat on t. Anything longer can't be reached.") }
  ], 2);
}

function figsGeAnglesFacts() {
  const s1 = figSvg(360, 130, L("reta 180", "straight 180"), `
    ${figLine(30, 70, 330, 70, FIG_C.ink, 2.4)}
    ${figLine(170, 70, 170, 28, FIG_C.a, 2.4)}
    ${figArc(170, 70, 0, 90, 28, FIG_C.a, 2)}
    ${figArc(170, 70, 90, 180, 28, FIG_C.b, 2)}
    ${figTxt(210, 55, "a", { size: 13, fill: FIG_C.a })}
    ${figTxt(120, 55, "b", { size: 13, fill: FIG_C.b })}
    ${figTxt(16, 112, "a + b = 180°", { size: 13, fill: FIG_C.c, w: 700 })}`,
  { angles: [figAngleMeta(170, 70, 0, 90, 90), figAngleMeta(170, 70, 90, 180, 90)] });
  const s2 = figSvg(360, 150, L("verticais", "vertical angles"), `
    ${figLine(50, 120, 310, 30, FIG_C.ink, 2.4)}
    ${figLine(50, 30, 310, 120, FIG_C.ink, 2.4)}
    ${figTxt(175, 58, "x", { size: 14, fill: FIG_C.a, w: 700 })}
    ${figTxt(175, 108, "x", { size: 14, fill: FIG_C.a, w: 700 })}
    ${figTxt(16, 138, L("Ângulos opostos (verticais) são iguais", "Opposite (vertical) angles are equal"), { size: 12, fill: FIG_C.mut })}`);
  return figPanelsHTML([
    { title: L("Na reta", "On a straight line"), svg: s1 },
    { title: L("Verticais", "Vertical angles"), svg: s2 }
  ], 1);
}

function figsGePythagLegs() {
  const u = 22, ox = 100, oy = 160, a = 3 * u, b = 4 * u;
  const svg = figSvg(400, 210, L("catetos e hipotenusa", "legs and hypotenuse"), `
    <polygon points="${ox},${oy} ${ox},${oy - a} ${ox + b},${oy}" fill="none" stroke="${FIG_C.a}" stroke-width="2.6"/>
    ${figRightSquare(ox, oy, 0, 90, 14, FIG_C.ink)}
    ${figTxt(ox - 40, oy - a / 2, L("cateto", "leg"), { size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt(ox + b / 2, oy + 24, L("cateto", "leg"), { anchor: "middle", size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt(ox + b / 2 + 24, oy - a / 2 - 6, L("hipotenusa", "hypotenuse"), { size: 12, fill: FIG_C.c, w: 700 })}`,
  { angles: [figAngleMeta(ox, oy, 0, 90, 90)] });
  return figPanelsHTML([{ title: L("Só no retângulo", "Only for right triangles"), svg }], 1);
}

function figsGeSpecialTriangles() {
  const s = 80, ox = 50, oy = 160;
  const iso = `<polygon points="${ox},${oy} ${ox + s},${oy} ${ox},${oy - s}" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
    ${figRightSquare(ox, oy, 0, 90, 12, FIG_C.ink)}
    ${figTxt(ox + s / 2, oy + 20, "x", { anchor: "middle", size: 12 })}
    ${figTxt(ox - 18, oy - s / 2, "x", { size: 12 })}
    ${figTxt(ox + s / 2 + 8, oy - s / 2 - 8, "x√2", { size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(ox + 30, oy - 30, "45-45-90", { size: 11, fill: FIG_C.mut })}`;
  const x = 55, ox2 = 220, oy2 = 160;
  const short = x, long = x * Math.sqrt(3), hyp = 2 * x;
  const p30 = { x: ox2 + long, y: oy2 };
  const p60 = { x: ox2, y: oy2 - short };
  // 30-60-90: short opposite 30 is vertical? Place right angle at ox2,oy2; short up; long right.
  const special = figSvg(400, 200, L("especiais", "special triangles"), `
    ${iso}
    <polygon points="${ox2},${oy2} ${ox2},${oy2 - short} ${ox2 + long},${oy2}" fill="none" stroke="${FIG_C.b}" stroke-width="2.2"/>
    ${figRightSquare(ox2, oy2, 0, 90, 12, FIG_C.ink)}
    ${figTxt(ox2 - 22, oy2 - short / 2, "x", { size: 12, fill: FIG_C.b })}
    ${figTxt(ox2 + long / 2, oy2 + 20, "x√3", { anchor: "middle", size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt(ox2 + long / 2 + 8, oy2 - short / 2 - 8, "2x", { size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(ox2 + 40, oy2 - 40, "30-60-90", { size: 11, fill: FIG_C.mut })}`,
  { angles: [figAngleMeta(ox, oy, 0, 90, 90), figAngleMeta(ox2, oy2, 0, 90, 90)] });
  return figPanelsHTML([{ title: L("Triângulos especiais", "Special triangles"), svg: special }], 1);
}

function figsGeSimilarScale() {
  const s = 55, S = 110, sy = 150;
  const sx = 90, sh = s * Math.sqrt(3) / 2;
  const Sx = 280, Sh = S * Math.sqrt(3) / 2;
  const svg = figSvg(400, 200, L("escala semelhante", "similar scale"), `
    <polygon points="${sx},${sy - sh} ${sx - s / 2},${sy} ${sx + s / 2},${sy}" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
    <polygon points="${Sx},${sy - Sh} ${Sx - S / 2},${sy} ${Sx + S / 2},${sy}" fill="none" stroke="${FIG_C.b}" stroke-width="2.2"/>
    ${figTxt(sx, sy + 22, L("pequeno", "small"), { anchor: "middle", size: 12, fill: FIG_C.a })}
    ${figTxt(Sx, sy + 22, L("grande", "large"), { anchor: "middle", size: 12, fill: FIG_C.b })}
    ${figTxt(sx, sy - sh / 2, "2", { anchor: "middle", size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(Sx, sy - Sh / 2, "4", { anchor: "middle", size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(16, 28, L("Mesma forma; lados 1 : 2", "Same shape; sides 1 : 2"), { size: 12, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Semelhança", "Similarity"), svg }], 1);
}

function figsGePolygonSplit() {
  const cx = 200, cy = 110, R = 78;
  const pts = [];
  for (let i = 0; i < 5; i++) pts.push(figPt(cx, cy, 90 + 72 * i, R));
  const poly = pts.map(p => `${figRound(p.x)},${figRound(p.y)}`).join(" ");
  const svg = figSvg(400, 236, L("dividir polígono", "split polygon"), `
    <polygon points="${poly}" fill="none" stroke="${FIG_C.a}" stroke-width="2.4"/>
    ${figLine(pts[0].x, pts[0].y, pts[2].x, pts[2].y, FIG_C.b, 1.6).replace("/>", ` stroke-dasharray="3 3"/>`)}
    ${figLine(pts[0].x, pts[0].y, pts[3].x, pts[3].y, FIG_C.b, 1.6).replace("/>", ` stroke-dasharray="3 3"/>`)}
    ${figTxt(16, 28, L("n = 5 → n−2 = 3 triângulos", "n = 5 → n−2 = 3 triangles"), { size: 13, w: 700 })}
    ${figTxt(16, 208, L("Soma = (n−2)×180°", "Sum = (n−2)×180°"), { size: 12, fill: FIG_C.mut })}
    ${figTxt(16, 226, L("Para n = 5: soma = 540°", "For n = 5: sum = 540°"), { size: 12, fill: FIG_C.c, w: 700 })}`,
  { lengths: [{ name: "n", value: 5 }, { name: "sum", value: 540 }] });
  return figPanelsHTML([{ title: L("De onde vem a fórmula", "Where the formula comes from"), svg }], 1);
}

function figsGePolygonExterior() {
  const svg = figSvg(360, 140, L("exteriores", "exteriors"), `
    ${figTxt(16, 36, L("Exteriores (convexos) somam 360°", "Exterior angles (convex) sum to 360°"), { size: 13, w: 700 })}
    ${figTxt(16, 70, L("Regular: cada um = 360° / n", "Regular: each = 360° / n"), { size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(16, 110, L("Interior + exterior = 180°", "Interior + exterior = 180°"), { size: 12, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Ângulos externos", "Exterior angles"), svg }], 1);
}

function figsGeCircleSector() {
  const cx = 160, cy = 110, r = 70;
  const svg = figSvg(360, 200, L("setor", "sector"), `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${FIG_C.ink}" stroke-width="2"/>
    <path d="${figWedgePath(cx, cy, 0, 90, r)}" fill="${FIG_C.a}" opacity=".35"/>
    ${figLine(cx, cy, cx + r, cy, FIG_C.a, 2)}
    ${figLine(cx, cy, cx, cy - r, FIG_C.a, 2)}
    ${figTxt(cx + 28, cy - 28, "90°", { size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(16, 28, L("90° é 1/4 da volta", "90° is 1/4 of a turn"), { size: 12, w: 700 })}
    ${figTxt(16, 188, "90/360 = 1/4", { size: 13, fill: FIG_C.c, w: 700 })}`,
  { angles: [figAngleMeta(cx, cy, 0, 90, 90)] });
  return figPanelsHTML([{ title: L("Fatia / setor", "Slice / sector"), svg }], 1);
}

function figsGeCircleChord60() {
  const cx = 180, cy = 115, r = 70;
  const A = figPt(cx, cy, 90, r), B = figPt(cx, cy, 210, r), C = figPt(cx, cy, 330, r);
  // Equilateral when central 60° — use two radii 60° apart + chord
  const P = figPt(cx, cy, 20, r), Q = figPt(cx, cy, 80, r);
  const svg = figSvg(360, 210, L("corda 60°", "chord 60°"), `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${FIG_C.ink}" stroke-width="2"/>
    ${figLine(cx, cy, P.x, P.y, FIG_C.a, 2)}
    ${figLine(cx, cy, Q.x, Q.y, FIG_C.a, 2)}
    ${figLine(P.x, P.y, Q.x, Q.y, FIG_C.c, 2.4)}
    <circle cx="${cx}" cy="${cy}" r="3.5" fill="${FIG_C.b}"/>
    ${figTxt(cx + 8, cy + 16, "O", { size: 12, fill: FIG_C.b })}
    ${figTxt(16, 28, L("Ângulo central 60° → triângulo equilátero; corda = r", "Central angle 60° → equilateral; chord = r"), { size: 12, w: 700 })}`,
  { angles: [figAngleMeta(cx, cy, 20, 80, 60)], lengths: [{ name: "chord_eq_r", value: 1 }] });
  return figPanelsHTML([{ title: L("Raios e corda", "Radii and chord"), svg }], 1);
}

function figsCgQuadrants() {
  const ox = 180, oy = 110;
  const svg = figSvg(360, 200, L("quadrantes", "quadrants"), `
    ${figLine(40, oy, 320, oy, FIG_C.ink, 1.6)}
    ${figLine(ox, 30, ox, 180, FIG_C.ink, 1.6)}
    ${figTxt(230, 60, "I (+,+)", { size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(70, 60, "II (−,+)", { size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(70, 150, "III (−,−)", { size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(230, 150, "IV (+,−)", { size: 13, fill: FIG_C.mut, w: 700 })}
    ${figTxt(ox + 6, 24, "y", { size: 12 })}
    ${figTxt(325, oy + 14, "x", { size: 12 })}`);
  return figPanelsHTML([{ title: L("Quadrantes", "Quadrants"), svg }], 1);
}

function figsCgMidpoint() {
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
  const u = 22, ox = 100, oy = 150;
  const P = { x: ox + 5 * u, y: oy - 4 * u };
  const Q = { x: ox + 2 * u, y: oy - (-1) * u };
  const svg = figSvg(400, 210, L("inclinação 5/3", "slope 5/3"), `
    ${figLine(40, oy, 360, oy, FIG_C.ink, 1.4)}
    ${figLine(ox, 30, ox, 185, FIG_C.ink, 1.4)}
    ${figLine(Q.x - 24, Q.y + 24 * (5 / 3), P.x + 24, P.y - 24 * (5 / 3), FIG_C.a, 2.4)}
    <circle cx="${P.x}" cy="${P.y}" r="5" fill="${FIG_C.a}"/>
    <circle cx="${Q.x}" cy="${Q.y}" r="5" fill="${FIG_C.b}"/>
    ${figLine(Q.x, Q.y, P.x, Q.y, FIG_C.b, 2)}
    ${figLine(P.x, Q.y, P.x, P.y, FIG_C.c, 2)}
    ${figTxt((Q.x + P.x) / 2, Q.y + 20, "run = 3", { anchor: "middle", size: 12, fill: FIG_C.b })}
    ${figTxt(P.x + 12, (Q.y + P.y) / 2, "rise = 5", { size: 12, fill: FIG_C.c })}
    ${figTxt(16, 28, "m = 5/3", { size: 14, w: 700 })}`,
  { lengths: [{ name: "rise", value: 5 }, { name: "run", value: 3 }, { name: "m", value: 5 / 3 }] });
  return figPanelsHTML([{ title: L("Exemplo de inclinação", "Slope example"), svg }], 1);
}

function figsCgLineIntercept() {
  const svg = figSvg(360, 160, L("região", "region"), `
    ${figTxt(16, 28, L("y > mx + b sombreia um lado da reta", "y > mx + b shades one side of the line"), { size: 12, fill: FIG_C.mut })}
    ${figLine(40, 120, 320, 40, FIG_C.a, 2.4)}
    <path d="M40 120 L320 40 L320 150 L40 150 Z" fill="${FIG_C.a}" opacity=".15"/>
    ${figTxt(200, 130, L("região", "region"), { size: 12, fill: FIG_C.a })}`);
  return figPanelsHTML([{ title: L("Região (inequação)", "Region (inequality)"), svg }], 1);
}

function figsGeAreaHalfRect() {
  const svg = figSvg(360, 160, L("metade do retângulo", "half of a rectangle"), `
    <rect x="60" y="40" width="200" height="90" fill="none" stroke="${FIG_C.mut}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <polygon points="60,130 260,130 60,40" fill="${FIG_C.a}" opacity=".25" stroke="${FIG_C.a}" stroke-width="2.2"/>
    ${figTxt(16, 28, L("Triângulo = metade do retângulo com mesma base e altura", "Triangle = half a rectangle with the same base and height"), { size: 12, w: 700 })}`);
  return figPanelsHTML([{ title: L("Por que ½", "Why ½"), svg }], 1);
}

function figsGeSolidsDiagonal() {
  const svg = figSvg(360, 180, L("diagonal da caixa", "box diagonal"), `
    <path d="M50 70 L150 70 L150 150 L50 150 Z" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    <path d="M50 70 L85 40 L185 40 L150 70" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    <path d="M150 70 L185 40 L185 120 L150 150" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    ${figLine(50, 150, 185, 40, FIG_C.c, 2.2).replace("/>", ` stroke-dasharray="4 3"/>`)}
    ${figTxt(16, 28, "d = √(l² + w² + h²)", { size: 13, w: 700 })}
    ${figTxt(16, 168, L("Ex.: 2×3×6 → d = 7", "Ex: 2×3×6 → d = 7"), { size: 12, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Diagonal da caixa", "Box diagonal"), svg }], 1);
}

function figsInAbsDistance() {
  const y = 80, x0 = 50, u = 40;
  const at = (n) => x0 + n * u;
  const svg = figSvg(360, 140, L("distância absoluta", "absolute distance"), `
    ${figLine(30, y, 330, y, FIG_C.ink, 2)}
    <circle cx="${at(1)}" cy="${y}" r="5" fill="${FIG_C.a}"/>
    <circle cx="${at(5)}" cy="${y}" r="5" fill="${FIG_C.a}"/>
    ${figTxt(at(1), y + 24, "1", { anchor: "middle", size: 12 })}
    ${figTxt(at(5), y + 24, "5", { anchor: "middle", size: 12 })}
    ${figTxt(16, 28, "|5 − 1| = 4", { size: 13, w: 700 })}`);
  return figPanelsHTML([{ title: L("Distância", "Distance"), svg }], 1);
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
