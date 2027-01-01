/* Lesson inline SVG figures (injected into index.html). Relies on L, esc, fmtText. */
const FIG_C = { a: "#3b82f6", b: "#e07a3a", c: "#22a06b", ink: "var(--ink)", mut: "var(--mut)", card: "var(--card)", line: "var(--line)", acc: "var(--acc)" };
function figSvg(w, h, aria, inner) {
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(aria || "")}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
  <rect width="${w}" height="${h}" fill="${FIG_C.card}"/>${inner}</svg>`;
}
function figTxt(x, y, t, opt) {
  opt = opt || {};
  return `<text x="${x}" y="${y}" text-anchor="${opt.anchor || "start"}" font-size="${opt.size || 11}" font-family="Segoe UI,system-ui,sans-serif" fill="${opt.fill || FIG_C.ink}" font-weight="${opt.w || 500}">${esc(t)}</text>`;
}
function figArrowH(x1, x2, y, color, sw) {
  sw = sw || 2.5;
  const left = Math.min(x1, x2), right = Math.max(x1, x2);
  return `<line x1="${left + 8}" y1="${y}" x2="${right - 8}" y2="${y}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>
    <polygon points="${left},${y} ${left + 10},${y - 4.5} ${left + 10},${y + 4.5}" fill="${color}"/>
    <polygon points="${right},${y} ${right - 10},${y - 4.5} ${right - 10},${y + 4.5}" fill="${color}"/>`;
}
function figPanelsHTML(panels, cols) {
  if (!panels || !panels.length) return "";
  const colCls = cols === 2 ? " cols-2" : cols === 3 ? " cols-3" : "";
  return `<div class="mdgraphs${colCls}" data-lessonfigs="1">${panels.map(p =>
    `<figure class="mdgraph">
      <div class="mdgraph-h">${fmtText(p.title)}</div>
      ${p.svg}
      ${p.cap ? `<figcaption>${fmtText(p.cap)}</figcaption>` : ""}
    </figure>`).join("")}</div>`;
}

function figsGeAnglesLines() {
  const lineSeg = figSvg(320, 150, L("reta e segmento", "line and segment"), `
    ${figTxt(12, 18, L("Reta vs segmento", "Line vs Line segment"), { size: 13, w: 700 })}
    ${figTxt(12, 42, L("Reta: segue sem fim dos dois lados (setas)", "Line: goes on forever both ways (arrows)"), { size: 10.5, fill: FIG_C.a })}
    ${figArrowH(24, 296, 62, FIG_C.a, 2.8)}
    ${figTxt(12, 96, L("Segmento PQ: só o pedaço de P a Q", "Segment PQ: only the piece from P to Q"), { size: 10.5, fill: FIG_C.b })}
    <line x1="48" y1="118" x2="272" y2="118" stroke="${FIG_C.b}" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="48" cy="118" r="5" fill="${FIG_C.b}"/><circle cx="272" cy="118" r="5" fill="${FIG_C.b}"/>
    ${figTxt(48, 138, "P", { anchor: "middle", size: 12, fill: FIG_C.ink, w: 700 })}
    ${figTxt(272, 138, "Q", { anchor: "middle", size: 12, fill: FIG_C.ink, w: 700 })}`);
  const angle = figSvg(320, 160, L("ângulo e vértice", "angle and vertex"), `
    ${figTxt(12, 18, L("Ângulo e vértice", "Angle and vertex"), { size: 13, w: 700 })}
    <line x1="40" y1="110" x2="280" y2="110" stroke="${FIG_C.a}" stroke-width="2.6" stroke-linecap="round"/>
    <line x1="40" y1="110" x2="200" y2="40" stroke="${FIG_C.a}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M 78 110 A 38 38 0 0 1 70 82" fill="none" stroke="${FIG_C.c}" stroke-width="2.4"/>
    ${figTxt(92, 88, "50°", { size: 13, fill: FIG_C.c, w: 700 })}
    <circle cx="40" cy="110" r="5.5" fill="${FIG_C.b}"/>
    ${figTxt(40, 132, L("vértice (ponto comum)", "vertex (the shared point)"), { anchor: "middle", size: 10.5, fill: FIG_C.b })}
    ${figTxt(150, 70, L("abertura = ângulo", "the opening = the angle"), { size: 11 })}`);
  const types = figSvg(320, 150, L("reto, agudo, obtuso", "right, acute, obtuse"), `
    ${figTxt(12, 18, L("Reto, agudo, obtuso", "Right, Acute, Obtuse"), { size: 13, w: 700 })}
    <line x1="28" y1="100" x2="100" y2="100" stroke="${FIG_C.ink}" stroke-width="2.2"/>
    <line x1="28" y1="100" x2="28" y2="40" stroke="${FIG_C.c}" stroke-width="2.2"/>
    <rect x="28" y="88" width="12" height="12" fill="none" stroke="${FIG_C.ink}" stroke-width="1.6"/>
    ${figTxt(64, 118, L("Reto = 90°", "Right = 90°"), { anchor: "middle", size: 11, fill: FIG_C.c, w: 700 })}
    ${figTxt(64, 132, L("quadradinho = 90°", "small square = 90°"), { anchor: "middle", size: 9.5, fill: FIG_C.mut })}
    <line x1="130" y1="100" x2="200" y2="100" stroke="${FIG_C.a}" stroke-width="2.2"/>
    <line x1="130" y1="100" x2="185" y2="55" stroke="${FIG_C.a}" stroke-width="2.2"/>
    <path d="M 152 100 A 22 22 0 0 1 145 82" fill="none" stroke="${FIG_C.ink}" stroke-width="1.5"/>
    ${figTxt(165, 118, L("Agudo < 90°", "Acute < 90°"), { anchor: "middle", size: 11, fill: FIG_C.a, w: 700 })}
    <line x1="230" y1="100" x2="300" y2="100" stroke="${FIG_C.ink}" stroke-width="2.2"/>
    <line x1="230" y1="100" x2="255" y2="45" stroke="${FIG_C.b}" stroke-width="2.2"/>
    <path d="M 255 100 A 25 25 0 0 1 242 78" fill="none" stroke="${FIG_C.ink}" stroke-width="1.5"/>
    ${figTxt(265, 118, L("Obtuso 90°–180°", "Obtuse 90°–180°"), { anchor: "middle", size: 10.5, fill: FIG_C.b, w: 700 })}`);
  const perp = figSvg(320, 150, L("perpendicular", "perpendicular"), `
    ${figTxt(12, 18, L("Perpendicular (⊥)", "Perpendicular (⊥)"), { size: 13, w: 700 })}
    <line x1="40" y1="95" x2="260" y2="95" stroke="${FIG_C.a}" stroke-width="2.6"/>
    <line x1="150" y1="30" x2="150" y2="140" stroke="${FIG_C.b}" stroke-width="2.6"/>
    <rect x="150" y="83" width="12" height="12" fill="none" stroke="${FIG_C.ink}" stroke-width="1.6"/>
    ${figTxt(268, 98, "m", { size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(150, 24, "n", { anchor: "middle", size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(168, 78, "90°", { size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(12, 140, "m ⊥ n", { size: 13, fill: FIG_C.c, w: 700 })}
    ${figTxt(160, 140, L("cruzam em cantos de 90°", "They cross making square corners (90°)"), { size: 10.5, fill: FIG_C.mut })}`);
  const para = figSvg(320, 150, L("paralelas", "parallel"), `
    ${figTxt(12, 18, L("Paralelas (∥)", "Parallel (∥)"), { size: 13, w: 700 })}
    ${figTxt(12, 40, L("mesma distância em todo lugar — nunca se cruzam", "same distance apart everywhere, so they never cross"), { size: 10.5, fill: FIG_C.mut })}
    ${figArrowH(36, 270, 70, FIG_C.a, 2.6)}
    ${figArrowH(36, 270, 110, FIG_C.b, 2.6)}
    <line x1="90" y1="70" x2="90" y2="110" stroke="${FIG_C.ink}" stroke-width="1.4" stroke-dasharray="2 3"/>
    <line x1="150" y1="70" x2="150" y2="110" stroke="${FIG_C.ink}" stroke-width="1.4" stroke-dasharray="2 3"/>
    <line x1="210" y1="70" x2="210" y2="110" stroke="${FIG_C.ink}" stroke-width="1.4" stroke-dasharray="2 3"/>
    ${figTxt(278, 74, "m", { size: 13, fill: FIG_C.a, w: 700 })}
    ${figTxt(278, 114, "n", { size: 13, fill: FIG_C.b, w: 700 })}
    ${figTxt(12, 140, "m ∥ n", { size: 13, fill: FIG_C.c, w: 700 })}`);
  const trans = figSvg(320, 160, L("transversal em paralelas", "transversal on parallels"), `
    ${figTxt(12, 18, L("Reta cortando duas paralelas", "Line crossing two parallels"), { size: 12.5, w: 700 })}
    ${figTxt(12, 36, L("Mesmo ângulo em cada cruzamento: a inclinação é a mesma", "Same angle at each crossing: the lines lean the same way"), { size: 10.5, fill: FIG_C.mut })}
    ${figArrowH(30, 250, 70, FIG_C.a, 2.4)}
    ${figArrowH(30, 250, 120, FIG_C.b, 2.4)}
    <line x1="70" y1="145" x2="230" y2="40" stroke="${FIG_C.ink}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M 168 70 A 18 18 0 0 1 182 58" fill="none" stroke="${FIG_C.c}" stroke-width="2.2"/>
    <path d="M 140 120 A 18 18 0 0 1 154 108" fill="none" stroke="${FIG_C.c}" stroke-width="2.2"/>
    ${figTxt(188, 58, "55°", { size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(160, 108, "55°", { size: 12, fill: FIG_C.c, w: 700 })}`);
  return figPanelsHTML([
    { title: L("Reta vs segmento", "Line vs Line segment"), svg: lineSeg, cap: L("Setas = continua; pontos = termina.", "Arrows = goes on; dots = ends.") },
    { title: L("Ângulo e vértice", "Angle and vertex"), svg: angle, cap: L("O vértice é o ponto compartilhado.", "The vertex is the shared point.") },
    { title: L("Reto, agudo, obtuso", "Right, Acute, Obtuse"), svg: types, cap: L("O quadradinho marca 90°.", "The small square marks 90°.") },
    { title: L("Perpendicular", "Perpendicular"), svg: perp, cap: "$m \\perp n$" },
    { title: L("Paralelas", "Parallel"), svg: para, cap: "$m \\parallel n$" },
    { title: L("Transversal", "Transversal"), svg: trans, cap: L("Ângulos correspondentes iguais nas paralelas.", "Matching angles are equal on parallels.") }
  ], 2);
}

function figsGeTriangleAngles() {
  const sum = figSvg(300, 160, L("soma dos ângulos", "angle sum"), `
    ${figTxt(12, 18, L("Soma = 180°", "Sum = 180°"), { size: 13, w: 700 })}
    <polygon points="40,140 150,30 260,140" fill="none" stroke="${FIG_C.a}" stroke-width="2.4" stroke-linejoin="round"/>
    ${figTxt(150, 128, "A", { anchor: "middle", size: 12, w: 700 })}
    ${figTxt(55, 148, "B", { anchor: "middle", size: 12, w: 700 })}
    ${figTxt(245, 148, "C", { anchor: "middle", size: 12, w: 700 })}
    ${figTxt(150, 85, "∠A+∠B+∠C=180°", { anchor: "middle", size: 12, fill: FIG_C.c, w: 700 })}`);
  const types = figSvg(300, 150, L("tipos de triângulo", "triangle types"), `
    ${figTxt(12, 16, L("Isósceles · Equilátero · Retângulo", "Isosceles · Equilateral · Right"), { size: 11.5, w: 700 })}
    <polygon points="30,120 70,40 110,120" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    ${figTxt(70, 138, L("2 lados iguais", "2 equal sides"), { anchor: "middle", size: 9.5, fill: FIG_C.a })}
    <polygon points="130,120 170,40 210,120" fill="none" stroke="${FIG_C.b}" stroke-width="2"/>
    ${figTxt(170, 138, L("3 iguais", "3 equal"), { anchor: "middle", size: 9.5, fill: FIG_C.b })}
    <polygon points="230,120 230,45 290,120" fill="none" stroke="${FIG_C.c}" stroke-width="2"/>
    <rect x="230" y="108" width="12" height="12" fill="none" stroke="${FIG_C.ink}" stroke-width="1.4"/>
    ${figTxt(255, 138, L("ângulo reto", "right angle"), { anchor: "middle", size: 9.5, fill: FIG_C.c })}`);
  return figPanelsHTML([
    { title: L("Todo triângulo", "Every triangle"), svg: sum, cap: L("Os três ângulos somam 180°.", "The three angles add to 180°.") },
    { title: L("Tipos", "Types"), svg: types, cap: L("Isósceles, equilátero, retângulo.", "Isosceles, equilateral, right.") }
  ], 2);
}

function figsGePythagorean() {
  const svg = figSvg(300, 180, L("teorema de Pitágoras", "Pythagorean theorem"), `
    ${figTxt(12, 18, L("a² + b² = c²", "a² + b² = c²"), { size: 14, w: 700 })}
    <polygon points="50,150 50,50 200,150" fill="none" stroke="${FIG_C.a}" stroke-width="2.6" stroke-linejoin="round"/>
    <rect x="50" y="138" width="12" height="12" fill="none" stroke="${FIG_C.ink}" stroke-width="1.6"/>
    ${figTxt(30, 100, "a", { size: 14, fill: FIG_C.b, w: 700 })}
    ${figTxt(120, 168, "b", { size: 14, fill: FIG_C.b, w: 700 })}
    ${figTxt(140, 90, "c", { size: 14, fill: FIG_C.c, w: 700 })}
    ${figTxt(12, 175, L("c = hipotenusa (oposta ao 90°)", "c = hypotenuse (opposite the 90°)"), { size: 11, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Triângulo retângulo", "Right triangle"), svg, cap: "$a^2+b^2=c^2$" }], 1);
}

function figsGeTriangleArea() {
  const svg = figSvg(300, 160, L("área do triângulo", "triangle area"), `
    ${figTxt(12, 18, L("Área = ½ × base × altura", "Area = ½ × base × height"), { size: 12.5, w: 700 })}
    <polygon points="40,130 160,35 260,130" fill="none" stroke="${FIG_C.a}" stroke-width="2.4"/>
    <line x1="160" y1="35" x2="160" y2="130" stroke="${FIG_C.b}" stroke-width="2" stroke-dasharray="4 3"/>
    <line x1="40" y1="130" x2="260" y2="130" stroke="${FIG_C.c}" stroke-width="2.4"/>
    ${figTxt(150, 148, L("base b", "base b"), { anchor: "middle", size: 12, fill: FIG_C.c, w: 700 })}
    ${figTxt(172, 90, L("altura h", "height h"), { size: 12, fill: FIG_C.b, w: 700 })}`);
  return figPanelsHTML([{ title: L("Base e altura", "Base and height"), svg, cap: "$A=\\frac12 bh$" }], 1);
}

function figsGeSimilarTriangles() {
  const svg = figSvg(320, 160, L("triângulos semelhantes", "similar triangles"), `
    ${figTxt(12, 18, L("Mesmos ângulos → lados proporcionais", "Same angles → proportional sides"), { size: 11.5, w: 700 })}
    <polygon points="30,130 70,50 120,130" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
    <polygon points="160,130 230,30 300,130" fill="none" stroke="${FIG_C.b}" stroke-width="2.2"/>
    ${figTxt(70, 148, L("pequeno", "small"), { anchor: "middle", size: 11, fill: FIG_C.a })}
    ${figTxt(230, 148, L("grande (mesma forma)", "large (same shape)"), { anchor: "middle", size: 11, fill: FIG_C.b })}`);
  return figPanelsHTML([{ title: L("Semelhança", "Similarity"), svg, cap: L("Razão dos lados correspondentes é constante.", "Corresponding side ratios match.") }], 1);
}

function figsGeQuadrilaterals() {
  const svg = figSvg(320, 150, L("quadriláteros", "quadrilaterals"), `
    ${figTxt(12, 16, L("Paralelogramo · Retângulo · Trapézio", "Parallelogram · Rectangle · Trapezoid"), { size: 11, w: 700 })}
    <polygon points="20,110 50,50 120,50 90,110" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    <rect x="140" y="50" width="70" height="60" fill="none" stroke="${FIG_C.b}" stroke-width="2"/>
    <polygon points="230,110 250,50 310,50 290,110" fill="none" stroke="${FIG_C.c}" stroke-width="2"/>
    ${figTxt(70, 138, L("∥ lados", "∥ sides"), { anchor: "middle", size: 10, fill: FIG_C.a })}
    ${figTxt(175, 138, "90°", { anchor: "middle", size: 10, fill: FIG_C.b })}
    ${figTxt(270, 138, L("1 par ∥", "1 pair ∥"), { anchor: "middle", size: 10, fill: FIG_C.c })}`);
  return figPanelsHTML([{ title: L("Quatro lados", "Four sides"), svg, cap: L("Soma dos ângulos interiores = 360°.", "Interior angles sum to 360°.") }], 1);
}

function figsGePolygonAngles() {
  const svg = figSvg(280, 160, L("ângulos de polígono", "polygon angles"), `
    ${figTxt(12, 18, L("Soma = (n−2)×180°", "Sum = (n−2)×180°"), { size: 13, w: 700 })}
    <polygon points="140,30 220,70 190,140 90,140 60,70" fill="none" stroke="${FIG_C.a}" stroke-width="2.4" stroke-linejoin="round"/>
    ${figTxt(140, 95, "n=5", { anchor: "middle", size: 14, fill: FIG_C.c, w: 700 })}
    ${figTxt(12, 155, L("Pentágono: (5−2)×180° = 540°", "Pentagon: (5−2)×180° = 540°"), { size: 11, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Polígono de n lados", "n-sided polygon"), svg, cap: "$(n-2)\\times180^\\circ$" }], 1);
}

function figsGeCircles() {
  const svg = figSvg(320, 180, L("círculo", "circle"), `
    ${figTxt(12, 18, L("Raio, diâmetro, corda, arco", "Radius, diameter, chord, arc"), { size: 12, w: 700 })}
    <circle cx="120" cy="100" r="70" fill="none" stroke="${FIG_C.ink}" stroke-width="2.2"/>
    <circle cx="120" cy="100" r="3.5" fill="${FIG_C.b}"/>
    <line x1="120" y1="100" x2="190" y2="100" stroke="${FIG_C.a}" stroke-width="2.4"/>
    <line x1="50" y1="100" x2="190" y2="100" stroke="${FIG_C.c}" stroke-width="1.8" stroke-dasharray="4 3"/>
    <line x1="70" y1="50" x2="170" y2="50" stroke="${FIG_C.b}" stroke-width="2.2"/>
    <path d="M 70 50 A 70 70 0 0 1 170 50" fill="none" stroke="${FIG_C.acc}" stroke-width="2.5"/>
    ${figTxt(145, 94, "r", { size: 12, fill: FIG_C.a, w: 700 })}
    ${figTxt(100, 118, "d=2r", { size: 11, fill: FIG_C.c, w: 700 })}
    ${figTxt(110, 44, L("corda", "chord"), { size: 11, fill: FIG_C.b, w: 700 })}
    ${figTxt(200, 70, L("arco", "arc"), { size: 11, fill: FIG_C.acc, w: 700 })}
    ${figTxt(220, 110, L("centro", "center"), { size: 11, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Partes do círculo", "Circle parts"), svg, cap: "$d=2r$; $C=2\\pi r$; $A=\\pi r^2$" }], 1);
}

function figsGeSolids() {
  const cube = figSvg(200, 150, L("cubo", "cube"), `
    ${figTxt(12, 16, L("Cubo", "Cube"), { size: 12, w: 700 })}
    <path d="M40 50 L120 50 L120 120 L40 120 Z" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    <path d="M40 50 L70 30 L150 30 L120 50" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    <path d="M120 50 L150 30 L150 100 L120 120" fill="none" stroke="${FIG_C.a}" stroke-width="2"/>
    ${figTxt(12, 142, "V=s³", { size: 12, fill: FIG_C.c, w: 700 })}`);
  const cyl = figSvg(200, 150, L("cilindro", "cylinder"), `
    ${figTxt(12, 16, L("Cilindro", "Cylinder"), { size: 12, w: 700 })}
    <ellipse cx="100" cy="40" rx="50" ry="14" fill="none" stroke="${FIG_C.b}" stroke-width="2"/>
    <line x1="50" y1="40" x2="50" y2="110" stroke="${FIG_C.b}" stroke-width="2"/>
    <line x1="150" y1="40" x2="150" y2="110" stroke="${FIG_C.b}" stroke-width="2"/>
    <ellipse cx="100" cy="110" rx="50" ry="14" fill="none" stroke="${FIG_C.b}" stroke-width="2"/>
    ${figTxt(160, 80, "h", { size: 12, fill: FIG_C.ink, w: 700 })}
    ${figTxt(12, 142, "V=πr²h", { size: 12, fill: FIG_C.c, w: 700 })}`);
  return figPanelsHTML([
    { title: L("Cubo", "Cube"), svg: cube, cap: "$V=s^3$" },
    { title: L("Cilindro", "Cylinder"), svg: cyl, cap: "$V=\\pi r^2 h$" }
  ], 2);
}

function figsCgPointsDistance() {
  const svg = figSvg(300, 180, L("plano cartesiano", "coordinate plane"), `
    <line x1="30" y1="150" x2="280" y2="150" stroke="${FIG_C.ink}" stroke-width="1.6"/>
    <line x1="40" y1="160" x2="40" y2="20" stroke="${FIG_C.ink}" stroke-width="1.6"/>
    <circle cx="100" cy="120" r="5" fill="${FIG_C.a}"/>
    <circle cx="220" cy="50" r="5" fill="${FIG_C.b}"/>
    <line x1="100" y1="120" x2="220" y2="120" stroke="${FIG_C.c}" stroke-width="1.8" stroke-dasharray="3 3"/>
    <line x1="220" y1="120" x2="220" y2="50" stroke="${FIG_C.c}" stroke-width="1.8" stroke-dasharray="3 3"/>
    <line x1="100" y1="120" x2="220" y2="50" stroke="${FIG_C.acc}" stroke-width="2.2"/>
    ${figTxt(100, 138, "A", { anchor: "middle", size: 12, fill: FIG_C.a, w: 700 })}
    ${figTxt(232, 48, "B", { size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt(150, 112, "Δx", { size: 11, fill: FIG_C.c, w: 700 })}
    ${figTxt(228, 90, "Δy", { size: 11, fill: FIG_C.c, w: 700 })}
    ${figTxt(12, 18, L("Distância = √(Δx²+Δy²)", "Distance = √(Δx²+Δy²)"), { size: 12, w: 700 })}`);
  return figPanelsHTML([{ title: L("Pontos e distância", "Points and distance"), svg, cap: "$d=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$" }], 1);
}

function figsCgLinesSlope() {
  const svg = figSvg(300, 170, L("inclinação", "slope"), `
    ${figTxt(12, 18, L("Inclinação = subida / corrida", "Slope = rise / run"), { size: 12, w: 700 })}
    <line x1="30" y1="140" x2="280" y2="140" stroke="${FIG_C.ink}" stroke-width="1.5"/>
    <line x1="50" y1="150" x2="50" y2="25" stroke="${FIG_C.ink}" stroke-width="1.5"/>
    <line x1="70" y1="120" x2="230" y2="45" stroke="${FIG_C.a}" stroke-width="2.4"/>
    <line x1="70" y1="120" x2="180" y2="120" stroke="${FIG_C.b}" stroke-width="2"/>
    <line x1="180" y1="120" x2="180" y2="68" stroke="${FIG_C.c}" stroke-width="2"/>
    ${figTxt(120, 135, L("corrida", "run"), { size: 11, fill: FIG_C.b, w: 700 })}
    ${figTxt(188, 100, L("subida", "rise"), { size: 11, fill: FIG_C.c, w: 700 })}
    ${figTxt(12, 160, "m = Δy/Δx", { size: 12, fill: FIG_C.acc, w: 700 })}`);
  return figPanelsHTML([{ title: L("Reta e inclinação", "Line and slope"), svg, cap: "$y=mx+b$" }], 1);
}

function figsInLinear() {
  const svg = figSvg(320, 100, L("reta numérica — inequação", "number line inequality"), `
    ${figTxt(12, 18, L("x > 2 (aberto à esquerda de 2)", "x > 2 (open at 2, shade to the right)"), { size: 11.5, w: 700 })}
    <line x1="20" y1="60" x2="300" y2="60" stroke="${FIG_C.ink}" stroke-width="2"/>
    <circle cx="160" cy="60" r="7" fill="${FIG_C.card}" stroke="${FIG_C.a}" stroke-width="2.4"/>
    <line x1="167" y1="60" x2="295" y2="60" stroke="${FIG_C.a}" stroke-width="4" stroke-linecap="round"/>
    <polygon points="300,60 288,54 288,66" fill="${FIG_C.a}"/>
    ${figTxt(160, 88, "2", { anchor: "middle", size: 12, w: 700 })}`);
  return figPanelsHTML([{ title: L("Inequação na reta", "Inequality on a number line"), svg, cap: L("Círculo aberto = não inclui; preenchido = inclui.", "Open circle = excluded; filled = included.") }], 1);
}

function figsInAbsoluteValue() {
  const svg = figSvg(320, 110, L("valor absoluto", "absolute value"), `
    ${figTxt(12, 18, L("|x − 3| = 2 → x = 1 ou x = 5", "|x − 3| = 2 → x = 1 or x = 5"), { size: 12, w: 700 })}
    <line x1="20" y1="65" x2="300" y2="65" stroke="${FIG_C.ink}" stroke-width="2"/>
    <circle cx="100" cy="65" r="5" fill="${FIG_C.a}"/>
    <circle cx="180" cy="65" r="5" fill="${FIG_C.b}"/>
    <circle cx="260" cy="65" r="5" fill="${FIG_C.a}"/>
    <line x1="100" y1="65" x2="260" y2="65" stroke="${FIG_C.c}" stroke-width="3" opacity=".5"/>
    ${figTxt(100, 90, "1", { anchor: "middle", size: 12, w: 700 })}
    ${figTxt(180, 90, "3", { anchor: "middle", size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt(260, 90, "5", { anchor: "middle", size: 12, w: 700 })}
    ${figTxt(140, 52, "2", { size: 11, fill: FIG_C.c, w: 700 })}
    ${figTxt(210, 52, "2", { size: 11, fill: FIG_C.c, w: 700 })}`);
  return figPanelsHTML([{ title: L("Distância no número", "Distance on the number line"), svg, cap: L("Centro = valor que zera o interior.", "Center = the value that makes the inside zero.") }], 1);
}

function figsPrSetsVenn() {
  const svg = figSvg(300, 170, L("diagrama de Venn", "Venn diagram"), `
    ${figTxt(12, 18, L("A ou B = |A|+|B|−|A e B|", "A or B = |A|+|B|−|A and B|"), { size: 12, w: 700 })}
    <circle cx="120" cy="95" r="55" fill="none" stroke="${FIG_C.a}" stroke-width="2.4"/>
    <circle cx="180" cy="95" r="55" fill="none" stroke="${FIG_C.b}" stroke-width="2.4"/>
    ${figTxt(85, 95, L("só A", "only A"), { anchor: "middle", size: 11, fill: FIG_C.a, w: 700 })}
    ${figTxt(215, 95, L("só B", "only B"), { anchor: "middle", size: 11, fill: FIG_C.b, w: 700 })}
    ${figTxt(150, 95, L("ambos", "both"), { anchor: "middle", size: 11, fill: FIG_C.c, w: 700 })}
    ${figTxt(70, 40, "A", { size: 14, fill: FIG_C.a, w: 700 })}
    ${figTxt(220, 40, "B", { size: 14, fill: FIG_C.b, w: 700 })}`);
  return figPanelsHTML([{ title: L("Conjuntos que se sobrepõem", "Overlapping sets"), svg, cap: L("Subtraia a interseção contada duas vezes.", "Subtract the overlap counted twice.") }], 1);
}

function figsStBoxplot() {
  const svg = figSvg(320, 120, L("boxplot", "boxplot"), `
    ${figTxt(12, 16, L("Mín · Q1 · Mediana · Q3 · Máx", "Min · Q1 · Median · Q3 · Max"), { size: 11.5, w: 700 })}
    <line x1="40" y1="65" x2="280" y2="65" stroke="${FIG_C.ink}" stroke-width="1.5"/>
    <line x1="40" y1="50" x2="40" y2="80" stroke="${FIG_C.a}" stroke-width="2"/>
    <line x1="280" y1="50" x2="280" y2="80" stroke="${FIG_C.a}" stroke-width="2"/>
    <line x1="40" y1="65" x2="90" y2="65" stroke="${FIG_C.a}" stroke-width="2"/>
    <line x1="220" y1="65" x2="280" y2="65" stroke="${FIG_C.a}" stroke-width="2"/>
    <rect x="90" y="45" width="130" height="40" fill="none" stroke="${FIG_C.b}" stroke-width="2.2"/>
    <line x1="155" y1="45" x2="155" y2="85" stroke="${FIG_C.c}" stroke-width="2.4"/>
    ${figTxt(40, 100, "min", { anchor: "middle", size: 10, fill: FIG_C.mut })}
    ${figTxt(90, 100, "Q1", { anchor: "middle", size: 10, fill: FIG_C.b })}
    ${figTxt(155, 100, "M", { anchor: "middle", size: 10, fill: FIG_C.c })}
    ${figTxt(220, 100, "Q3", { anchor: "middle", size: 10, fill: FIG_C.b })}
    ${figTxt(280, 100, "max", { anchor: "middle", size: 10, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Boxplot", "Boxplot"), svg, cap: L("A caixa vai de Q1 a Q3; a linha do meio é a mediana.", "The box runs Q1 to Q3; the middle line is the median.") }], 1);
}

function figsStQuartiles() {
  const svg = figSvg(320, 100, L("quartis", "quartiles"), `
    ${figTxt(12, 18, L("Dados ordenados divididos em 4 partes", "Ordered data split into 4 parts"), { size: 11.5, w: 700 })}
    <line x1="30" y1="55" x2="290" y2="55" stroke="${FIG_C.ink}" stroke-width="2"/>
    <circle cx="30" cy="55" r="4" fill="${FIG_C.mut}"/><circle cx="95" cy="55" r="4" fill="${FIG_C.a}"/>
    <circle cx="160" cy="55" r="4" fill="${FIG_C.c}"/><circle cx="225" cy="55" r="4" fill="${FIG_C.a}"/>
    <circle cx="290" cy="55" r="4" fill="${FIG_C.mut}"/>
    ${figTxt(95, 78, "Q1", { anchor: "middle", size: 11, fill: FIG_C.a, w: 700 })}
    ${figTxt(160, 78, "Q2/M", { anchor: "middle", size: 11, fill: FIG_C.c, w: 700 })}
    ${figTxt(225, 78, "Q3", { anchor: "middle", size: 11, fill: FIG_C.a, w: 700 })}
    ${figTxt(12, 95, "IQR = Q3 − Q1", { size: 11, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Quartis", "Quartiles"), svg, cap: "$\\mathrm{IQR}=Q_3-Q_1$" }], 1);
}

function figsStNormal() {
  const W = 320, H = 150;
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const x = -3 + 6 * (i / 60);
    const y = Math.exp(-0.5 * x * x);
    pts.push([30 + (i / 60) * 260, 120 - y * 90]);
  }
  let d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const svg = figSvg(W, H, L("distribuição normal", "normal distribution"), `
    ${figTxt(12, 16, L("Regra empírica ≈ 68% / 95% / 99.7%", "Empirical rule ≈ 68% / 95% / 99.7%"), { size: 11.5, w: 700 })}
    <path d="${d}" fill="none" stroke="${FIG_C.a}" stroke-width="2.2"/>
    <line x1="160" y1="30" x2="160" y2="125" stroke="${FIG_C.b}" stroke-width="1.6" stroke-dasharray="3 2"/>
    <line x1="116" y1="50" x2="116" y2="125" stroke="${FIG_C.c}" stroke-width="1.2" stroke-dasharray="2 2"/>
    <line x1="204" y1="50" x2="204" y2="125" stroke="${FIG_C.c}" stroke-width="1.2" stroke-dasharray="2 2"/>
    ${figTxt(160, 140, "μ", { anchor: "middle", size: 12, fill: FIG_C.b, w: 700 })}
    ${figTxt(116, 140, "μ−σ", { anchor: "middle", size: 10, fill: FIG_C.c })}
    ${figTxt(204, 140, "μ+σ", { anchor: "middle", size: 10, fill: FIG_C.c })}`);
  return figPanelsHTML([{ title: L("Curva normal", "Normal curve"), svg, cap: L("~68% dentro de 1σ; ~95% dentro de 2σ.", "~68% within 1σ; ~95% within 2σ.") }], 1);
}

function figsStSD() {
  const svg = figSvg(300, 110, L("desvio padrão", "standard deviation"), `
    ${figTxt(12, 18, L("σ mede o espalhamento em torno da média", "σ measures spread around the mean"), { size: 11.5, w: 700 })}
    <line x1="30" y1="60" x2="270" y2="60" stroke="${FIG_C.ink}" stroke-width="2"/>
    <circle cx="80" cy="60" r="4" fill="${FIG_C.a}"/><circle cx="120" cy="60" r="4" fill="${FIG_C.a}"/>
    <circle cx="150" cy="60" r="5" fill="${FIG_C.b}"/>
    <circle cx="190" cy="60" r="4" fill="${FIG_C.a}"/><circle cx="230" cy="60" r="4" fill="${FIG_C.a}"/>
    ${figTxt(150, 82, "μ", { anchor: "middle", size: 12, fill: FIG_C.b, w: 700 })}
    <line x1="100" y1="45" x2="200" y2="45" stroke="${FIG_C.c}" stroke-width="2"/>
    ${figTxt(150, 40, "≈ 2σ", { anchor: "middle", size: 11, fill: FIG_C.c, w: 700 })}`);
  return figPanelsHTML([{ title: L("Espalhamento", "Spread"), svg, cap: L("Valores longe de μ aumentam σ.", "Values far from μ increase σ.") }], 1);
}

function figsFrRatios() {
  const svg = figSvg(300, 100, L("razão em barra", "ratio bar"), `
    ${figTxt(12, 16, L("Razão 2 : 3", "Ratio 2 : 3"), { size: 12, w: 700 })}
    <rect x="30" y="40" width="80" height="28" fill="${FIG_C.a}" opacity=".85"/>
    <rect x="110" y="40" width="120" height="28" fill="${FIG_C.b}" opacity=".85"/>
    ${figTxt(70, 58, "2", { anchor: "middle", size: 13, fill: "#fff", w: 700 })}
    ${figTxt(170, 58, "3", { anchor: "middle", size: 13, fill: "#fff", w: 700 })}
    ${figTxt(12, 90, L("Total = 5 partes", "Total = 5 parts"), { size: 11, fill: FIG_C.mut })}`);
  return figPanelsHTML([{ title: L("Modelo de barra", "Bar model"), svg, cap: L("Cada bloco é uma parte igual da razão.", "Each block is one equal part of the ratio.") }], 1);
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
