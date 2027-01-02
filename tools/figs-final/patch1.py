p='make_figs.py'
s=open(p).read()
reps = [
('''    A, B, C = tri_from_angles(58, 52, 6.4)\n    A, B, C = shift([A, B, C], 1.8, 1.55)''','''    A, B, C = tri_from_angles(58, 52, 4.6)\n    A, B, C = shift([A, B, C], 0.75, 1.05)'''),
('''    tx = 6.55\n    F.text(tx, 3.75,''','''    tx = 6.05\n    F.text(tx, 3.75,'''),
('''    F.text(tx, 3.25, "The side it faces, across the triangle,", FG, ha="left")\n    F.text(tx, 2.80, "is BC: the side opposite angle A.", BLUE, ha="left", weight="bold")\n    F.text(tx, 2.05, "In the same way:", FG, ha="left")\n    F.text(tx, 1.60, "side AC is opposite angle B,", FG, ha="left")\n    F.text(tx, 1.15, "side AB is opposite angle C.", FG, ha="left")''','''    F.text(tx, 3.25, "The side it faces, across the", FG, ha="left")\n    F.text(tx, 2.80, "triangle, is BC: the side", FG, ha="left")\n    F.text(tx, 2.35, "opposite angle A.", BLUE, ha="left", weight="bold")\n    F.text(tx, 1.65, "In the same way:", FG, ha="left")\n    F.text(tx, 1.20, "AC is opposite angle B,", FG, ha="left")\n    F.text(tx, 0.75, "AB is opposite angle C.", FG, ha="left")'''),
('A0, B0, C0 = tri_from_angles(a, b, 3.3)','A0, B0, C0 = tri_from_angles(a, b, 2.6)'),
('offs = [(0.55, 1.75), (3.75, 1.75), (6.75, 1.75)]','offs = [(0.6, 1.75), (3.55, 1.75), (6.55, 1.75)]'),
('''    F.head(1.95, 4.95, "1. Angles 50°, 60°, 70°")\n    F.head(5.0, 4.95, "2. Corners side by side")\n    F.head(8.35, 4.95, "3. Exterior angle at B")''','''    F.head(1.75, 4.95, "1. Angles 50°, 60°, 70°")\n    F.head(5.0, 4.95, "2. Corners side by side")\n    F.head(8.1, 4.95, "3. Exterior angle at B")'''),
('''    F.text(1.95, 0.95, "Tear off the three", FG)\n    F.text(1.95, 0.55, "colored corners.", FG)''','''    F.text(1.75, 0.95, "Tear off the three", FG)\n    F.text(1.75, 0.55, "colored corners.", FG)'''),
('D = B + np.array([1.35, 0])','D = B + np.array([1.05, 0])'),
('F.text(B[0] + 1.12, B[1] + 0.42, "120°", RED, weight="bold")','F.text(B[0] + 1.02, B[1] + 0.40, "120°", RED, weight="bold")'),
('''    F.text(8.35, 0.95, "Exterior angle = 180° − 60° = 120°.", FG)\n    F.text(8.35, 0.55, "Far angles: 50° + 70° = 120°.", RED)''','''    F.text(8.1, 0.95, "Exterior angle: 180° − 60° = 120°.", FG)\n    F.text(8.1, 0.55, "Far angles: 50° + 70° = 120°.", RED)'''),
('    F.text(5.0, 0.15 + 0.0, "", FG)\n',''),
]
for a,b in reps:
    assert a in s, a[:60]
    s=s.replace(a,b)
open(p,'w').write(s)
print("patched")
