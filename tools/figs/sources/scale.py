import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt, numpy as np
from matplotlib.patches import Arc, Rectangle
BG="#1e2230"; FG="#e6e6e6"; A="#5aa9ff"; B="#ffb454"; C="#7ee081"; R="#ff6b6b"
fig,axs=plt.subplots(1,3,figsize=(15,6),facecolor=BG)
def setup(ax,t):
    ax.set_facecolor(BG); ax.set_xlim(-0.5,5.5); ax.set_ylim(-1.6,4); ax.set_aspect("equal"); ax.axis("off")
    ax.set_title(t,color=FG,fontsize=14,fontweight="bold")
def lab(ax,x,y,s,c=FG,**k):
    k.setdefault("fontsize",11); ax.text(x,y,s,color=c,**k)
# 1 angle looks 90 but not given
ax=axs[0]; setup(ax,"1. Looks like 90°, but is it?")
P=dict(A=(0,0),B=(4,0),C=(4,3))
ax.plot([0,4,4,0],[0,0,3,0],color=A,lw=2.5)
for k,(x,y) in P.items(): lab(ax,x+(-0.35 if k=="A" else 0.15),y-0.35 if y==0 else y+0.1,k,fontsize=13)
ax.add_patch(Arc((0,0),1.2,1.2,theta1=0,theta2=np.degrees(np.arctan2(3,4)),color=C,lw=2)); lab(ax,0.7,0.12,"50°",C)
lab(ax,3.3,2.3,"?",R,fontsize=14)
lab(ax,4.15,0.3,"looks\nsquare",R,fontsize=9)
lab(ax,-0.4,-1.5,"No square mark at B and no text saying 90°,\nso angle B is NOT known. Angle C can't be found.",FG,fontsize=10)
# 2 lengths lie
ax=axs[1]; setup(ax,"2. Lengths: trust the numbers")
ax.plot([0,5],[1.5,1.5],color=A,lw=2.5); 
for x,n in [(0,"P"),(3.5,"Q"),(5,"R")]: ax.plot(x,1.5,"o",color=B,ms=8); lab(ax,x-0.1,1.0,n,fontsize=13)
lab(ax,1.4,1.75,"PQ = 2",C,fontsize=12); lab(ax,3.75,1.75,"QR = 6",C,fontsize=12)
lab(ax,-0.4,3.0,"PQ is DRAWN longer than QR...",R,fontsize=11)
lab(ax,-0.4,-1.5,"...but the numbers say QR (6) is longer.\nThe numbers win. PR = 2 + 6 = 8.",FG,fontsize=10)
# 3 what you can trust
ax=axs[2]; setup(ax,"3. What you CAN trust")
ax.plot([0,5],[0.5,0.5],color=A,lw=2.5)
ax.plot([2.5,2.5+2.6*np.cos(np.radians(65))],[0.5,0.5+2.6*np.sin(np.radians(65))],color=B,lw=2.5)
for x,n in [(0,"A"),(2.5,"B"),(5,"C")]: ax.plot(x,0.5,"o",color=FG,ms=6); lab(ax,x-0.1,0.0,n,fontsize=13)
ax.add_patch(Arc((2.5,0.5),1.2,1.2,theta1=0,theta2=65,color=C,lw=2)); lab(ax,3.2,0.75,"x°",C,fontsize=12)
ax.add_patch(Arc((2.5,0.5),1.6,1.6,theta1=65,theta2=180,color=B,lw=2)); lab(ax,1.2,1.15,"130°",B,fontsize=12)
lab(ax,-0.4,-1.5,"A–B–C looks straight, so it IS straight (180°).\nx + 130 = 180, so x = 50. B is between A and C.",FG,fontsize=10)
plt.tight_layout(); plt.savefig("not_to_scale.png",dpi=120,facecolor=BG)
