p='/workspace/figs-final/figs_tri.py'
s=open(p).read()
s=s.replace('F.head(3.6, 2.3, "In an isosceles triangle, the equal angles are opposite the equal sides", ha="left")','F.head(5.0, 2.42, "In an isosceles triangle, the equal angles are opposite the equal sides")')
s=s.replace('k = 1.45 / h','k = 1.3 / h')
open(p,'w').write(s)
