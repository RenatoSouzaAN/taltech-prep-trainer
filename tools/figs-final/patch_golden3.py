p='/workspace/figs-final/make_figs.py'
s=open(p).read()
old='    vlabel(F, C, [A, B], "C")\n'
n=s.count(old)
print('count',n)
s=s.replace(old,'    F.text(C[0] + 0.3, C[1] + 0.2, "C")\n')
open(p,'w').write(s)
