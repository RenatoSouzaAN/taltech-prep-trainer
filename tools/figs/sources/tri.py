import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np
from matplotlib.patches import Arc, Wedge, Polygon
BG="#1e2230"; FG="#e6e6e6"; A_="#5aa9ff"; B_="#ffb454"; C_="#7ee081"; R="#ff6b6b"
a,b,c=50,60,70
AB=6; AC=AB*np.sin(np.radians(b))/np.sin(np.radians(c))
A=np.array([0,0]); B=np.array([AB,0]); C=AC*np.array([np.cos(np.radians(a)),np.sin(np.radians(a))])
def ang(p,q): d=q-p; return np.degrees(np.arctan2(d[1],d[0]))
fig,axs=plt.subplots(1,3,figsize=(17,6.2),facecolor=BG)
def setup(ax,t,xl=(-1,8),yl=(-2.2,5.5)):
    ax.set_facecolor(BG); ax.set_xlim(*xl); ax.set_ylim(*yl); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title(t,color=FG,fontsize=14,fontweight="bold")
def lab(ax,x,y,s,c=FG,**k):
    k.setdefault("fontsize",12); ax.text(x,y,s,color=c,**k)
def corners(ax,r=0.9,alpha=0.55):
    for P,q1,q2,col in [(A,B,C,A_),(B,C,A,B_),(C,A,B,C_)]:
        t1,t2=ang(P,q1),ang(P,q2)
        if (t2-t1)%360>180: t1,t2=t2,t1
        ax.add_patch(Wedge(P,r,t1,t2,color=col,alpha=alpha))
# 1 triangle
ax=axs[0]; setup(ax,"1. A triangle with angles 50°, 60°, 70°")
ax.add_patch(Polygon([A,B,C],fill=False,ec=FG,lw=2.5)); corners(ax)
lab(ax,-0.5,-0.5,"A"); lab(ax,B[0]+0.15,-0.5,"B"); lab(ax,C[0]-0.15,C[1]+0.25,"C")
lab(ax,1.0,0.3,"50°",A_); lab(ax,4.55,0.3,"60°",B_); lab(ax,C[0]-0.35,C[1]-1.35,"70°",C_)
lab(ax,-0.8,-1.9,"Tear off the three colored corners...",FG,fontsize=11)
# 2 put together on straight line
ax=axs[1]; setup(ax,"2. Put the corners side by side",xl=(-4.5,4.5))
ax.plot([-4,4],[0,0],color=FG,lw=2.5)
r=2.6
for t1,t2,col,s in [(0,a,A_,"50°"),(a,a+c,C_,"70°"),(a+c,180,B_,"60°")]:
    ax.add_patch(Wedge((0,0),r,t1,t2,color=col,alpha=0.55,ec=BG,lw=2))
    m=np.radians((t1+t2)/2); lab(ax,1.6*np.cos(m)-0.35,1.6*np.sin(m)-0.1,s,BG,fontsize=13,fontweight="bold")
lab(ax,-4.2,-0.7,"they fill a straight line, and a straight line is 180°",FG,fontsize=11)
lab(ax,-4.2,-1.9,"50° + 70° + 60° = 180°",C_,fontsize=13,fontweight="bold")
# 3 exterior angle
ax=axs[2]; setup(ax,"3. Exterior angle at B")
D=np.array([AB+2.2,0])
ax.add_patch(Polygon([A,B,C],fill=False,ec=FG,lw=2.5)); ax.plot([B[0],D[0]],[0,0],color=FG,lw=2.5,ls="--")
ax.add_patch(Wedge(A,0.9,0,a,color=A_,alpha=0.55)); ax.add_patch(Wedge(C,0.9,ang(C,A),ang(C,B),color=C_,alpha=0.55))
ax.add_patch(Wedge(B,0.7,ang(B,C),180,color=FG,alpha=0.25))
ax.add_patch(Wedge(B,1.1,0,ang(B,C),color=R,alpha=0.55))
lab(ax,-0.5,-0.5,"A"); lab(ax,B[0]-0.1,-0.5,"B"); lab(ax,C[0]-0.15,C[1]+0.25,"C"); lab(ax,D[0]-0.1,-0.5,"D")
lab(ax,1.0,0.3,"50°",A_); lab(ax,C[0]-0.35,C[1]-1.35,"70°",C_); lab(ax,4.75,0.25,"60°",FG,fontsize=10)
lab(ax,B[0]+0.9,0.6,"120°",R,fontsize=13,fontweight="bold")
lab(ax,-0.8,-1.2,"Extend AB past B to D. Red angle = 180° − 60° = 120°",FG,fontsize=11)
lab(ax,-0.8,-1.9,"It equals the two far angles: 50° + 70° = 120°",R,fontsize=11)
plt.tight_layout(); plt.savefig("triangle_rule.png",dpi=120,facecolor=BG)
print(C, ang(B,C))
