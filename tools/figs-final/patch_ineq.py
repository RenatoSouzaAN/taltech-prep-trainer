p='/workspace/figs-final/figs_tri.py'
s=open(p).read()
i=s.index('# ---------------------------------------------------------------- inequality')
s=s[:i]+'''# ---------------------------------------------------------------- inequality
@figure("ge-triangle-inequality")
def f_inequality():
    F = Fig(6.9, "Two sides 5 and 9: the third side t must satisfy 4 < t < 14")
    k = 0.21  # inches per unit length

    def flat_panel(x0, y, t, title, col, captions, gap=False):
        F.head(x0 + 2.25, y + 2.05, title, col)
        yb = y + 0.95
        F.line((x0, yb), (x0 + 9 * k, yb), FG, lw=3.0)
        F.text(x0 + 4.5 * k, yb - 0.3, "9", FG, weight="bold")
        yt = yb + 0.46
        F.line((x0, yt), (x0 + 5 * k, yt), BLUE, lw=4.0)
        F.text(x0 + 2.5 * k, yt + 0.28, "5", BLUE, weight="bold")
        xs = x0 + 5 * k + (0.55 if gap else 0.0)
        F.line((xs, yt), (xs + t * k, yt), ORANGE, lw=4.0)
        F.text(xs + t * k / 2, yt + 0.28, f"t = {t}", ORANGE, weight="bold")
        if gap:
            F.arrow((x0 + 5 * k + 0.05, yt), (xs - 0.05, yt), RED, lw=1.8, style="<->")
            F.text(x0 + 5 * k + 0.27, yt + 0.3, "gap", RED, size=12)
        else:
            F.dot((x0 + 5 * k, yt), RED, ms=7)
        for j, cap in enumerate(captions):
            F.text(x0 + 2.25, y + 0.32 - j * 0.36, cap, FG, size=12)

    flat_panel(0.3, 3.75, 3, "t = 3: too short, can't close", RED,
               ["5 + 3 = 8, less than 9:", "the sides can't meet."], gap=True)
    flat_panel(5.2, 3.75, 4, "t = 4: the ends just touch, flat", RED,
               ["5 + 4 = 9: flat, height 0.", "Not a triangle."])

    # t = 10 triangle
    x0, y = 0.3, 0.45
    F.head(x0 + 2.25, y + 2.35, "t = 10: a real triangle", GREEN)
    P, Q, R = tri_from_sides(10, 5, 9)
    P, Q, R = shift([P, Q, R], x0 + 1.2, y + 0.95)
    base = P.copy()
    P, Q, R = [base + (p - base) * k for p in (P, Q, R)]
    F.line(P, Q, ORANGE, lw=4.0)
    F.line(P, R, BLUE, lw=4.0)
    F.line(Q, R, FG, lw=3.0)
    F.text((P[0] + Q[0]) / 2, P[1] - 0.3, "t = 10", ORANGE, weight="bold")
    side_label(F, P, R, "5", 0.28, away_from=Q, c=BLUE, weight="bold")
    side_label(F, Q, R, "9", 0.28, away_from=P, c=FG, weight="bold")
    F.text(x0 + 2.25, y + 0.32, "5 + 9 = 14 > 10 and 9 − 5 = 4 < 10,", FG, size=12)
    F.text(x0 + 2.25, y - 0.04, "so it closes with real height.", FG, size=12)

    flat_panel(5.2, 0.45, 14, "t = 14: too long, flat again", RED,
               ["5 + 9 = 14: sides 5 and 9", "lie flat on t."])
    return F
'''
open(p,'w').write(s)
