p='/workspace/figs-final/make_figs.py'
s=open(p).read()
rep = [
 ('F = Fig(8.6, "The three angles of a triangle add to 180°")', 'F = Fig(9.9, "The three angles of a triangle add to 180°")'),
 ('A0, B0, C0 = tri_from_angles(a, b, 3.0)', 'A0, B0, C0 = tri_from_angles(a, b, 2.7)'),
 ('F.head(0.45, 7.95, "1.', 'F.head(0.45, 9.15, "1.'),
 ('shift([A0, B0, C0], 1.25, 5.75)', 'shift([A0, B0, C0], 1.25, 6.75)'),
 ('captions(6.55,', 'captions(7.55,'),
 ('F.head(0.45, 5.15, "2.', 'F.head(0.45, 6.05, "2.'),
 ('O = np.array([2.75, 3.05])', 'O = np.array([2.75, 3.95])'),
 ('captions(3.75,', 'captions(4.65,'),
 ('F.head(0.45, 2.45, "3.', 'F.head(0.45, 2.75, "3.'),
 ('shift([A0, B0, C0], 1.25, 0.55)', 'shift([A0, B0, C0], 1.25, 0.5)'),
 ('captions(1.35,', 'captions(1.3,'),
]
for a,b in rep:
    assert a in s, a
    s=s.replace(a,b)
open(p,'w').write(s)
