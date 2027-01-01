import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np
from matplotlib.patches import Wedge, Polygon
BG="#1e2230"; FG="#e6e6e6"; S="#5aa9ff"; M="#ffb454"; L="#ff6b6b"
a_,b_,c_=40,60,80   # angles at A,B,C
k=7/np.sin(np.radians(c_))
AB=k*np.sin(np.radians(c_)); BC=k*np.sin(np.radians(a_)); CA=k*np.sin(np.radians(b_))
A=np.array([0,0]); B=np.array([AB,0]); C=CA*np.array([np.cos(np.radians(a_)),np.sin(np.radians(a_))])
def ang(p,q): d=q-p; return np.degrees(np.arctan2(d[1],d[0]))
fig,ax=plt.subplots(figsize=(10,6.6),facecolor=BG)
ax.set_facecolor(BG); ax.set_xlim(-1,8); ax.set_ylim(-2.4,4.6); ax.set_aspect("equal"); ax.axis("off")
ax.set_title("Biggest angle faces the longest side",color=FG,fontsize=14,fontweight="bold")
def lab(x,y,s,c=FG,**k):
    k.setdefault("fontsize",12); ax.text(x,y,s,color=c,ha="center",va="center",**k)
ax.plot([A[0],B[0]],[A[1],B[1]],color=L,lw=4)    # opposite C (80)
ax.plot([B[0],C[0]],[B[1],C[1]],color=S,lw=4)    # opposite A (40)
ax.plot([C[0],A[0]],[C[1],A[1]],color=M,lw=4)    # opposite B (60)
ax.add_patch(Wedge(A,0.9,0,a_,color=S,alpha=0.7)); ax.add_patch(Wedge(B,0.8,180-b_,180,color=M,alpha=0.7))
ax.add_patch(Wedge(C,0.7,ang(C,A),ang(C,B),color=L,alpha=0.7))
lab(-0.3,-0.3,"A"); lab(B[0]+0.3,-0.3,"B"); lab(C[0],C[1]+0.3,"C")
lab(1.25,0.4,"40°",S); lab(B[0]-1.15,0.4,"60°",M); lab(C[0]+0.0,C[1]-0.95,"80°",L)
lab(AB/2,-0.45,f"AB ≈ {AB:.1f}  (longest)",L,fontsize=11)
mBC=(B+C)/2; lab(mBC[0]+1.0,mBC[1]+0.2,f"BC ≈ {BC:.1f}\n(shortest)",S,fontsize=11)
mCA=(C+A)/2; lab(mCA[0]-1.1,mCA[1]+0.2,f"CA ≈ {CA:.1f}",M,fontsize=11)
lab(3.5,-1.3,"Same color = an angle and the side across from it (not touching it).",FG,fontsize=11)
lab(3.5,-1.9,"80° (biggest) faces 7.0 (longest).  40° (smallest) faces 4.6 (shortest).",FG,fontsize=11)
plt.tight_layout(); plt.savefig("side_angle.png",dpi=120,facecolor=BG)
print(AB,BC,CA)
