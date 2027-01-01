p='/workspace/figs-final/figs_tri.py'
s=open(p).read()
rep=[
('F = Fig(6.3, "Types of triangles")','F = Fig(7.0, "Types of triangles")'),
('base_y = 3.75','base_y = 4.45'),
('F.head(cx, 3.2,','F.head(cx, 3.9,'),
('F.text(cx, 2.78,','F.text(cx, 3.48,'),
('F.text(cx, 2.4,','F.text(cx, 3.1,'),
('F.line((0.5, 2.0), (9.5, 2.0), GRID, lw=1.4)','F.line((0.5, 2.7), (9.5, 2.7), GRID, lw=1.4)'),
('F.head(5.0, 1.62,','F.head(5.0, 2.3,'),
('alabel(F, A, B, C, "40°", 0.72, FG, size=12)','F.text(A[0], A[1] - 1.02, "40°", FG, size=12, weight="bold")'),
('alabel(F, C, A, B, "35°", 0.62, FG, size=12)','F.text(C[0] - 0.72, C[1] + 0.27, "35°", FG, size=12, weight="bold")'),
('"Equal sides, so angle B = angle C = 70°."','"Equal sides, so angles B and C are both 70°."'),
('oy = 0.35','oy = 0.45'),
('k = 1.25 / h','k = 1.6 / h'),
('F.text(tx, 1.12,','F.text(tx, 1.55,'),
('F.text(tx, 0.68,','F.text(tx, 1.05,'),
('F.text(tx, 0.24,','F.text(tx, 0.55,'),
]
for a,b in rep:
    assert a in s, a
    s=s.replace(a,b)
open(p,'w').write(s)
