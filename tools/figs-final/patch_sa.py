p='/workspace/figs-final/figs_tri.py'
s=open(p).read()
a='    vlabel(F, C, [A, B], "C", 0.36)\n    # side lengths'
assert a in s
s=s.replace(a,'    F.text(C[0] + 0.32, C[1] + 0.12, "C")\n    # side lengths')
open(p,'w').write(s)
