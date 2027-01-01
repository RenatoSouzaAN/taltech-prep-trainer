import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np
from matplotlib.patches import Wedge, Polygon
BG="#1e2230"; FG="#e6e6e6"; A_="#5aa9ff"; B_="#ffb454"; G="#7ee081"
L=5; apex=40; base=70
A=np.array([0,L*np.cos(np.radians(apex/2))]); h=L*np.sin(np.radians(apex/2))
B=np.array([-h,0]); C=np.array([h,0])
def ang(p,q): d=q-p; return np.degrees(np.arctan2(d[1],d[0]))
fig,axs=plt.subplots(1,2,figsize=(14,6.6),facecolor=BG)
def setup(ax,t):
    ax.set_facecolor(BG); ax.set_xlim(-3.6,3.6); ax.set_ylim(-1.9,5.4); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title(t,color=FG,fontsize=14,fontweight="bold")
def lab(ax,x,y,s,c=FG,**k):
    k.setdefault("fontsize",12); ax.text(x,y,s,color=c,ha="center",va="center",**k)
def tick(ax,P,Q,col):
    M=(P+Q)/2; d=(Q-P)/np.linalg.norm(Q-P); n=np.array([-d[1],d[0]])*0.2
    for s in (-0.08,0.08): ax.plot([M[0]+d[0]*s-n[0],M[0]+d[0]*s+n[0]],[M[1]+d[1]*s-n[1],M[1]+d[1]*s+n[1]],color=col,lw=2.5)
def tri(ax):
    ax.add_patch(Polygon([A,B,C],fill=False,ec=FG,lw=2.5))
    lab(ax,A[0],A[1]+0.3,"A"); lab(ax,B[0]-0.25,-0.3,"B"); lab(ax,C[0]+0.25,-0.3,"C")
# panel 1: equal sides opposite equal angles
ax=axs[0]; setup(ax,"Equal sides AB = AC = 5")
tri(ax)
ax.plot([A[0],B[0]],[A[1],B[1]],color=A_,lw=4); ax.plot([A[0],C[0]],[A[1],C[1]],color=B_,lw=4)
tick(ax,A,B,FG); tick(ax,A,C,FG)
lab(ax,-1.35,2.6,"5",A_,fontsize=14); lab(ax,1.35,2.6,"5",B_,fontsize=14); lab(ax,0,-0.3,"base ≈ 3.42",FG,fontsize=10)
ax.add_patch(Wedge(C,0.7,ang(C,A),180,color=A_,alpha=0.7)); ax.add_patch(Wedge(B,0.7,0,ang(B,A),color=B_,alpha=0.7))
lab(ax,C[0]-1.05,0.3,"70°",A_); lab(ax,B[0]+1.05,0.3,"70°",B_)
lab(ax,0,-1.05,"Blue side AB faces the blue angle at C.  Orange side AC faces the orange angle at B.",FG,fontsize=10)
lab(ax,0,-1.6,"Equal sides (5 and 5), so the angles they face are equal (70° and 70°).",G,fontsize=11)
# panel 2: what "opposite" means
ax=axs[1]; setup(ax,"\"Opposite\" = across the triangle, not touching")
tri(ax)
ax.plot([A[0],B[0]],[A[1],B[1]],color=A_,lw=4)
ax.add_patch(Wedge(C,0.7,ang(C,A),180,color=A_,alpha=0.7)); lab(ax,C[0]-1.05,0.3,"70°",A_)
M=(A+B)/2; ax.annotate("",xy=(M[0]+0.15,M[1]-0.1),xytext=(C[0]-0.55,0.45),arrowprops=dict(arrowstyle="->",color=A_,lw=2,ls="--"))
ax.add_patch(Wedge(A,0.7,ang(A,B),ang(A,C),color=G,alpha=0.7)); lab(ax,A[0],A[1]-1.0,"40°",G)
lab(ax,0,-0.3,"base BC",G,fontsize=11); ax.plot([B[0],C[0]],[0,0],color=G,lw=4)
lab(ax,0,-1.05,"Angle C touches sides CA and CB; the side it faces is AB.",FG,fontsize=10)
lab(ax,0,-1.6,"The odd angle at A (40°) faces the odd side, the base BC.  40 + 70 + 70 = 180",G,fontsize=10)
plt.tight_layout(); plt.savefig("isosceles.png",dpi=120,facecolor=BG)
print(B,C,A, np.linalg.norm(C-B))
