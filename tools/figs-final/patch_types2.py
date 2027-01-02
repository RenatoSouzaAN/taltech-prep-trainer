p='/workspace/figs-final/figs_tri.py'
s=open(p).read()
rep=[
('''        alabel(F, V, P, Q, t, 0.6, FG, size=12)
    F.head(cx, 3.9, "Scalene"''','''        if t == "40°":
            F.text(V[0] + 0.66, V[1] + 0.27, t, FG, size=12, weight="bold")
        else:
            alabel(F, V, P, Q, t, 0.6, FG, size=12)
    F.head(cx, 3.9, "Scalene"'''),
('F.text(C[0] - 0.78, C[1] + 0.24, "35°"','F.text(C[0] - 0.78, C[1] + 0.24, "35°"'),
('F.text(C[0] - 0.72, C[1] + 0.27, "35°"','F.text(C[0] - 0.80, C[1] + 0.24, "35°"'),
('k = 1.6 / h','k = 1.45 / h'),
('oy = 0.45','oy = 0.4'),
]
for a,b in rep:
    if a not in s: print('missing', a); continue
    s=s.replace(a,b)
open(p,'w').write(s)
