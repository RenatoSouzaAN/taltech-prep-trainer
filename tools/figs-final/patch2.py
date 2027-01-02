p='make_figs.py'
s=open(p).read()
reps = [
('F.text((B[0] + C[0]) / 2, B[1] - 0.45, "side BC", BLUE, weight="bold")',
 'side_label(F, B, C, "side BC", off=0.55, away_from=A, c=BLUE, weight="bold")'),
('A0, B0, C0 = tri_from_angles(a, b, 2.6)','A0, B0, C0 = tri_from_angles(a, b, 2.3)'),
('offs = [(0.6, 1.75), (3.55, 1.75), (6.55, 1.75)]','offs = [(0.55, 1.75), (3.45, 1.75), (6.25, 1.75)]'),
('D = B + np.array([1.05, 0])','D = B + np.array([0.95, 0])'),
('F.text(B[0] + 1.02, B[1] + 0.40, "120°", RED, weight="bold")','F.text(B[0] + 0.98, B[1] + 0.36, "120°", RED, weight="bold")'),
('F.head(8.1, 4.95, "3. Exterior angle at B")','F.head(7.95, 4.95, "3. Exterior angle at B")'),
('''    F.text(8.1, 0.95, "Exterior angle: 180° − 60° = 120°.", FG)\n    F.text(8.1, 0.55, "Far angles: 50° + 70° = 120°.", RED)''',
 '''    F.text(7.95, 0.95, "Exterior angle: 180° − 60° = 120°.", FG)\n    F.text(7.95, 0.55, "Far angles: 50° + 70° = 120°.", RED)'''),
('F.head(1.75, 4.95, "1. Angles 50°, 60°, 70°")','F.head(1.6, 4.95, "1. Angles 50°, 60°, 70°")'),
('''    F.text(1.75, 0.95, "Tear off the three", FG)\n    F.text(1.75, 0.55, "colored corners.", FG)''',
 '''    F.text(1.6, 0.95, "Tear off the three", FG)\n    F.text(1.6, 0.55, "colored corners.", FG)'''),
]
for a,b in reps:
    assert a in s, a[:60]
    s=s.replace(a,b)
open(p,'w').write(s)
print("patched")
