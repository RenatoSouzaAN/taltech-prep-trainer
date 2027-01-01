p='/workspace/figs-final/figs_tri.py'
s=open(p).read()
a='''    F.text(x0 + 2.25, y + 0.32, "5 + 9 = 14 > 10 and 9 − 5 = 4 < 10,", FG, size=12)
    F.text(x0 + 2.25, y - 0.04, "so it closes with real height.", FG, size=12)'''
assert a in s
s=s.replace(a,'''    F.text(x0 + 2.25, y + 0.32, "Between the ends: more than 4, less than 14,", FG, size=12)
    F.text(x0 + 2.25, y - 0.04, "so it closes with real height.", FG, size=12)''')
open(p,'w').write(s)
