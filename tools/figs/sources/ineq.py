import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np
BG="#1e2230"; FG="#e6e6e6"; A_="#5aa9ff"; B_="#ffb454"; G="#7ee081"; R="#ff6b6b"
fig,axs=plt.subplots(2,2,figsize=(14,9),facecolor=BG)
def setup(ax,t,col):
    ax.set_facecolor(BG); ax.set_xlim(-1,15); ax.set_ylim(-3,5.5); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title(t,color=col,fontsize=14,fontweight="bold")
def lab(ax,x,y,s,c=FG,**k):
    k.setdefault("fontsize",12); ax.text(x,y,s,color=c,ha="center",va="center",**k)
def seg(ax,P,Q,col,lw=4,**k): ax.plot([P[0],Q[0]],[P[1],Q[1]],color=col,lw=lw,solid_capstyle="round",**k)
def apex(base,l,r):  # left side l, right side r, base from (0,0) to (base,0)
    x=(l*l-r*r+base*base)/(2*base); y=np.sqrt(max(l*l-x*x,0)); return np.array([x,y])
# t=3: cannot close
ax=axs[0,0]; setup(ax,"t = 3: too short, can't close",R)
seg(ax,(0,0),(9,0),FG); seg(ax,(0,0.35),(5,0.35),A_); seg(ax,(9,0.7),(6,0.7),B_)
lab(ax,2.5,1.0,"5",A_); lab(ax,7.5,1.3,"t = 3",B_); lab(ax,4.5,-0.6,"9",FG)
ax.annotate("",xy=(5,1.6),xytext=(6,1.6),arrowprops=dict(arrowstyle="<->",color=R,lw=2)); lab(ax,5.5,2.1,"gap",R,fontsize=11)
lab(ax,7,-1.8,"Even lying flat, 5 + 3 = 8 doesn't reach 9. The two sides can't meet.",FG,fontsize=11)
# t=4: flat
ax=axs[0,1]; setup(ax,"t = 4: the ends just touch, flat",R)
seg(ax,(0,0),(9,0),FG); seg(ax,(0,0.35),(5,0.35),A_); seg(ax,(5,0.35),(9,0.35),B_)
ax.plot(5,0.35,"o",color=R,ms=9)
lab(ax,2.5,1.0,"5",A_); lab(ax,7,1.0,"t = 4",B_); lab(ax,4.5,-0.6,"9",FG)
lab(ax,7,-1.8,"5 + 4 = 9: they meet only by lying on the 9 side. Height 0, no triangle.",FG,fontsize=11)
# t=10: real triangle
ax=axs[1,0]; setup(ax,"t = 10: a real triangle (4 < t < 14)",G)
P=apex(10,5,9)
seg(ax,(0,0),(10,0),B_); seg(ax,(0,0),P,A_); seg(ax,P,(10,0),FG)
lab(ax,5,-0.6,"t = 10",B_); lab(ax,P[0]/2-0.6,P[1]/2+0.3,"5",A_); lab(ax,(P[0]+10)/2+0.5,P[1]/2+0.3,"9",FG)
lab(ax,7,-1.8,"5 + 9 = 14 > 10, and 9 − 5 = 4 < 10, so it closes with real height.",FG,fontsize=11)
# t=14: flat
ax=axs[1,1]; setup(ax,"t = 14: too long, flat again",R)
seg(ax,(0,0),(14,0),B_); seg(ax,(0,0.35),(5,0.35),A_); seg(ax,(5,0.35),(14,0.35),FG)
ax.plot(5,0.35,"o",color=R,ms=9)
lab(ax,2.5,1.0,"5",A_); lab(ax,9.5,1.0,"9",FG); lab(ax,7,-0.6,"t = 14",B_)
lab(ax,7,-1.8,"5 + 9 = 14: the other two sides lie flat on t. Anything longer can't be reached.",FG,fontsize=11)
plt.tight_layout(); plt.savefig("triangle_inequality.png",dpi=115,facecolor=BG)
print(P)
