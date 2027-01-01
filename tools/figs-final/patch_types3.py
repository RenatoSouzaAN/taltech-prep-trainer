p='/workspace/figs-final/figs_tri.py'
s=open(p).read()
a='F.head(5.0, 2.3,'
assert a in s
s=s.replace(a,'F.head(3.6, 2.3,')
s=s.replace('F.head(3.6, 2.3, "In an isosceles', 'F.head(3.6, 2.3, "In an isosceles')
# ensure ha left
import re
s=s.replace('F.head(3.6, 2.3, "In an isosceles triangle, the equal angles are opposite the equal sides")','F.head(3.6, 2.3, "In an isosceles triangle, the equal angles are opposite the equal sides", ha="left")')
open(p,'w').write(s)
