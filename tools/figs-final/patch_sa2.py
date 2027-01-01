p='/workspace/figs-final/figs_tri.py'
s=open(p).read()
s=s.replace('F = Fig(5.4, "Longest side faces the largest angle")','F = Fig(5.8, "Longest side faces the largest angle")')
open(p,'w').write(s)
