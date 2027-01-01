import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np
from matplotlib.patches import Arc, Rectangle
BG="#1e2230"; FG="#e6e6e6"; A="#5aa9ff"; B="#ffb454"; C="#7ee081"
fig,axs=plt.subplots(2,3,figsize=(13,8),facecolor=BG)
def setup(ax,t):
    ax.set_facecolor(BG); ax.set_xlim(-0.5,4.5); ax.set_ylim(-0.6,3.4); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title(t,color=FG,fontsize=14,fontweight="bold")
def lab(ax,x,y,s,c=FG,**k):
    k.setdefault("fontsize",11); ax.text(x,y,s,color=c,**k)
# 1 line vs segment
ax=axs[0,0]; setup(ax,"Line vs Line segment")
ax.annotate("",xy=(4.4,2.6),xytext=(-0.4,2.6),arrowprops=dict(arrowstyle="<->",color=A,lw=2.5))
lab(ax,0.2,2.85,"Line: goes on forever both ways (arrows)",A)
ax.plot([0.8,3.2],[1,1],color=B,lw=2.5); ax.plot([0.8,3.2],[1,1],"o",color=B,ms=8)
lab(ax,0.6,0.6,"P"); lab(ax,3.1,0.6,"Q")
lab(ax,0.2,1.35,"Segment PQ: only the piece from P to Q",B)
# 2 angle and vertex
ax=axs[0,1]; setup(ax,"Angle and vertex")
V=np.array([1,0.5]); ax.plot([V[0],4],[V[1],0.5],color=A,lw=2.5); d=np.array([np.cos(np.radians(50)),np.sin(np.radians(50))])*3.2
ax.plot([V[0],V[0]+d[0]],[V[1],V[1]+d[1]],color=A,lw=2.5); ax.plot(*V,"o",color=B,ms=9)
ax.add_patch(Arc(V,1.4,1.4,theta1=0,theta2=50,color=C,lw=2)); lab(ax,1.85,0.85,"50°",C,fontsize=13)
lab(ax,0.1,0.1,"vertex (the shared point)",B); lab(ax,2.4,1.5,"the opening between\nthe two lines = the angle",FG)
# 3 right/acute/obtuse
ax=axs[0,2]; setup(ax,"Right, Acute, Obtuse"); ax.set_xlim(-0.5,6.5)
for x0,deg,name,col in [(0,90,"Right = 90°",C),(2.2,40,"Acute < 90°",A),(4.4,130,"Obtuse 90°–180°",B)]:
    V=np.array([x0+ (0.9 if deg==130 else 0),1]); ax.plot([V[0],V[0]+1.6],[1,1],color=col,lw=2.5)
    d=np.array([np.cos(np.radians(deg)),np.sin(np.radians(deg))])*1.6; ax.plot([V[0],V[0]+d[0]],[1,1+d[1]],color=col,lw=2.5)
    if deg==90: ax.add_patch(Rectangle(V,0.3,0.3,fill=False,ec=FG,lw=1.5))
    else: ax.add_patch(Arc(V,0.8,0.8,theta1=0,theta2=deg,color=FG,lw=1.5))
    lab(ax,x0,0.4,name,col)
lab(ax,0.35,1.35,"small square\n= 90°",FG,fontsize=9)
# 4 perpendicular
ax=axs[1,0]; setup(ax,"Perpendicular (⊥)")
ax.plot([0,4],[1,1],color=A,lw=2.5); ax.plot([2,2],[-0.3,2.6],color=B,lw=2.5)
ax.add_patch(Rectangle((2,1),0.3,0.3,fill=False,ec=FG,lw=1.5)); lab(ax,2.4,1.45,"90°",FG)
lab(ax,2.4,2.2,"They cross making\nsquare corners (90°)",FG,fontsize=10); lab(ax,3.3,0.65,"m",A); lab(ax,1.7,2.4,"n",B); lab(ax,0,0.2,"m ⊥ n",C,fontsize=13)
# 5 parallel
ax=axs[1,1]; setup(ax,"Parallel (∥)")
ax.annotate("",xy=(4.3,2.2),xytext=(-0.3,2.2),arrowprops=dict(arrowstyle="<->",color=A,lw=2.5))
ax.annotate("",xy=(4.3,1.0),xytext=(-0.3,1.0),arrowprops=dict(arrowstyle="<->",color=B,lw=2.5))
for x in [0.5,1.5,2.5,3.5]: ax.plot([x,x],[1.05,2.15],color=FG,lw=1,ls=":")
lab(ax,-0.3,2.75,"same distance apart everywhere,\nso they never cross",FG,fontsize=10)
lab(ax,4.35,2.1,"m",A); lab(ax,4.35,0.9,"n",B); lab(ax,0,0.1,"m ∥ n",C,fontsize=13)
# 6 transversal across parallels
ax=axs[1,2]; setup(ax,"Line crossing two parallels")
ax.plot([-0.3,4.3],[2.4,2.4],color=A,lw=2.5); ax.plot([-0.3,4.3],[0.8,0.8],color=B,lw=2.5)
ax.plot([0.9,3.3],[-0.2,3.2],color=FG,lw=2)
t=np.degrees(np.arctan2(3.4,2.4)); x1=0.9+2.4*(1.0/3.4); x2=0.9+2.4*(2.6/3.4)
for x,y,c in [(x1,0.8,B),(x2,2.4,A)]:
    ax.add_patch(Arc((x,y),0.8,0.8,theta1=0,theta2=t,color=C,lw=2)); lab(ax,x+0.45,y+0.15,f"{t:.0f}°",C)
lab(ax,-0.3,2.9,"Same angle at each crossing:\nthe lines lean the same way",FG,fontsize=10)
plt.tight_layout(); plt.savefig("lines_angles.png",dpi=130,facecolor=BG)
