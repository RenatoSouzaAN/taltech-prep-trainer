p='/workspace/figs-final/make_figs.py'
s=open(p).read()
i=s.index('def _golden_panels')
s=s[:i]
s=s.replace('''    end = np.array([(B[0] + C[0]) / 2, B[1] + 0.12])''','''    Mbc = (B + C) / 2
    end = Mbc + unit(A - Mbc) * 0.12''')
s+='''@figure("ge-triangle-golden")
def f_triangle_golden():
    """Three steps stacked, one per row: triangle | explanation."""
    F = Fig(8.6, "The three angles of a triangle add to 180°")
    a, b, c = 50, 60, 70
    A0, B0, C0 = tri_from_angles(a, b, 3.0)

    def captions(y_mid, lines):
        n = len(lines)
        for k, (s_, col, w) in enumerate(lines):
            y = y_mid + (n - 1) * 0.24 - k * 0.48
            F.text(6.15, y, s_, col, ha="left", weight=w)

    # ---- row 1
    F.head(0.45, 7.95, "1. A triangle with angles 50°, 60°, 70°", ha="left")
    A, B, C = shift([A0, B0, C0], 1.25, 5.75)
    outline(F, [A, B, C])
    F.wedge(A, B, C, 0.62, BLUE)
    F.wedge(B, C, A, 0.62, ORANGE)
    F.wedge(C, A, B, 0.62, GREEN)
    p = angle_label_pos(A, B, C, 0.98); F.text(p[0], p[1], "50°", BLUE, weight="bold")
    p = angle_label_pos(B, C, A, 0.98); F.text(p[0], p[1], "60°", ORANGE, weight="bold")
    p = angle_label_pos(C, A, B, 0.95); F.text(p[0], p[1], "70°", GREEN, weight="bold")
    vlabel(F, A, [B, C], "A")
    vlabel(F, B, [A, C], "B")
    vlabel(F, C, [A, B], "C")
    captions(6.55, [("Tear off the three colored corners", FG, "normal"),
                    ("and put them side by side.", FG, "normal")])

    # ---- row 2
    F.head(0.45, 5.15, "2. Put the corners side by side", ha="left")
    O = np.array([2.75, 3.05])
    r = 1.55
    F.line((O[0] - 1.95, O[1]), (O[0] + 1.95, O[1]), FG, lw=2.6)
    for t1, t2, col in [(0, a, BLUE), (a, a + c, GREEN), (a + c, 180, ORANGE)]:
        F.wedge_deg(O, t1, t2, r, col, 0.6)
        F.line(O, pol(O, t2, r), FG, lw=1.4)
    for t1, t2, col, s_ in [(0, a, BLUE, "50°"), (a, a + c, GREEN, "70°"), (a + c, 180, ORANGE, "60°")]:
        q = pol(O, (t1 + t2) / 2, 0.95)
        F.text(q[0], q[1], s_, FG, weight="bold")
    captions(3.75, [("The three corners fill a straight line,", FG, "normal"),
                    ("and a straight line is 180°.", FG, "normal"),
                    ("50° + 70° + 60° = 180°", GREEN, "bold")])

    # ---- row 3
    F.head(0.45, 2.45, "3. Exterior angle at B", ha="left")
    A, B, C = shift([A0, B0, C0], 1.25, 0.55)
    D = B + np.array([1.25, 0])
    outline(F, [A, B, C])
    F.line(B, D, FG, lw=2.4, ls=(0, (5, 3)))
    F.wedge(A, B, C, 0.62, BLUE)
    F.wedge(C, A, B, 0.62, GREEN)
    F.wedge(B, C, A, 0.5, FG, 0.22)
    ext = ang(B, C)
    F.wedge_deg(B, 0, ext, 0.8, RED, 0.55)
    p = angle_label_pos(A, B, C, 0.98); F.text(p[0], p[1], "50°", BLUE, weight="bold")
    p = angle_label_pos(C, A, B, 0.95); F.text(p[0], p[1], "70°", GREEN, weight="bold")
    p = angle_label_pos(B, C, A, 0.86); F.text(p[0], p[1], "60°", FG)
    q = pol(B, ext / 2, 1.2)
    F.text(q[0] + 0.12, q[1], "120°", RED, weight="bold")
    vlabel(F, A, [B, C], "A")
    F.text(B[0] - 0.05, B[1] - 0.34, "B")
    vlabel(F, C, [A, B], "C")
    F.text(D[0] + 0.05, D[1] - 0.34, "D")
    captions(1.35, [("Side AB is extended past B to D.", FG, "normal"),
                    ("Exterior angle: 180° − 60° = 120°", RED, "bold"),
                    ("Two far angles: 50° + 70° = 120°", RED, "bold")])
    return F
'''
open(p,'w').write(s)
