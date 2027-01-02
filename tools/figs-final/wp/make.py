import sys, os
sys.dont_write_bytecode = True
sys.path.insert(0, "/workspace/tpt-read/tools/figs-final")
from figlib import *

OUT = os.path.dirname(os.path.abspath(__file__))

def rect(F, x, y, w, h, c):
    from matplotlib.colors import to_rgba
    F.ax.add_patch(Rectangle((x,y),w,h,facecolor=to_rgba(c,.20),edgecolor="none",zorder=1))
    F.ax.add_patch(Rectangle((x,y),w,h,fill=False,facecolor="none",edgecolor=FG,lw=1.3,zorder=2))

def taxi(lang):
    t = lambda en, pt: en if lang=="en" else pt
    num = lambda en, pt: en if lang=="en" else pt
    F=Fig(4.7)
    x0=1.2; u=.26
    F.head(5,4.35,t("Total cost: 29.00", "Custo total: 29,00"))
    y=2.95
    rect(F,x0,y,5*u,.85,BLUE)
    F.text(x0+2.5*u,y+.425,"5",weight="bold",c=FG)
    for i in range(10):
        rect(F,x0+(5+2.4*i)*u,y,2.4*u,.85,ORANGE)
    # combine? individual labels would be too small, use brackets below
    F.text(x0+2.5*u,2.55,t("Fixed","Taxa fixa"),c=BLUE)
    end=x0+29*u
    mid=x0+17*u
    F.text(mid+.3,2.55,t("10 km, each costing 2.40","10 km, cada um custando 2,40"),c=ORANGE)
    F.line((x0,3.99),(end,3.99),FG,lw=1.2)
    F.line((x0,3.91),(x0,3.99),FG,lw=1.2)
    F.line((end,3.91),(end,3.99),FG,lw=1.2)

    F.text(5,1.95,t("Fixed charge + cost of the distance = total cost",
                    "Taxa fixa + custo da distância = custo total"))
    F.text(5,1.57,num("5 + 2.40 × k = 29","5 + 2,40 × k = 29"),weight="bold",size=15)
    F.text(5,1.12,t("Remove the fixed charge: 29 − 5 = 24",
                    "Retire a taxa fixa: 29 − 5 = 24"))
    F.text(5,.72,num("Divide the remaining cost: 24 ÷ 2.40 = 10 km",
                     "Divida o custo restante: 24 ÷ 2,40 = 10 km"))
    F.text(5,.32,t("k is the number of kilometers.","k é o número de quilômetros."),size=12)
    return F

def split2(lang):
    t=lambda en,pt: en if lang=="en" else pt
    F=Fig(5.9)
    F.head(5,5.55,t("The same total cost T, split equally","O mesmo custo total T, dividido igualmente"))
    x0=1.65; total=7.9
    for n,y,c in [(6,4.5,BLUE),(8,3.4,ORANGE)]:
        w=total/n
        for i in range(n):
            rect(F,x0+i*w,y,w,.65,c)
            F.text(x0+(i+.5)*w,y+.325,"T/"+str(n),size=11.5)
        F.text(1.4,y+.325,t(f"{n} people",f"{n} pessoas"),ha="right",c=c,weight="bold")

    F.head(5,2.85,t("One person's share, after finding T = 1200",
                   "Parte de uma pessoa, depois de encontrar T = 1200"))
    u=.035
    y6=1.99; y8=1.22
    rect(F,x0,y6,150*u,.5,ORANGE)
    rect(F,x0+150*u,y6,50*u,.5,BLUE)
    rect(F,x0,y8,150*u,.5,ORANGE)
    F.text(x0+75*u,y6+.25,"150",size=13)
    F.text(x0+75*u,y8+.25,"150",size=13)
    F.text(x0+175*u,y6+.25,"+ 50",size=13,weight="bold",c=FG)
    F.text(x0+200*u+.45,y6+.25,"200",ha="left",weight="bold")
    F.text(1.4,y6+.25,t("6 people","6 pessoas"),ha="right",c=BLUE,weight="bold")
    F.text(1.4,y8+.25,t("8 people","8 pessoas"),ha="right",c=ORANGE,weight="bold")
    F.text(5,.77,"T/6 − T/8 = 50",size=15,weight="bold",c=GREEN)
    F.text(5,.34,t("The difference between the two shares is 50.",
                   "A diferença entre as duas partes é 50."),size=12.5)
    return F

def books(lang):
    t=lambda en,pt: en if lang=="en" else pt
    F=Fig(5.35)
    F.head(5,5.0,t("Number of books: four equal groups","Número de livros: quatro grupos iguais"))
    x0=.8; w=2.1
    for i in range(4):
        c=BLUE if i==0 else ORANGE
        rect(F,x0+i*w,3.9,w,.75,c)
        F.text(x0+(i+.5)*w,4.275,"¼",size=17,c=FG)
    F.text(x0+w/2,3.52,t("Thin books","Livros finos"),c=BLUE)
    F.text(x0+2.5*w,3.52,t("Thick books: 30","Livros grossos: 30"),c=ORANGE)
    F.text(5,3.02,t("Three groups have 30 books, so each group has 30 ÷ 3 = 10 books.",
                    "Três grupos têm 30 livros, então cada grupo tem 30 ÷ 3 = 10 livros."),size=12)

    F.head(5,2.45,t("Width on the shelf (drawn to scale)","Largura na prateleira (em escala)"))
    u=8.4/110
    rect(F,x0,1.35,20*u,.7,BLUE)
    rect(F,x0+20*u,1.35,90*u,.7,ORANGE)
    F.text(x0+10*u,1.7,"20 cm",size=11)
    F.text(x0+65*u,1.7,"90 cm",size=14)
    F.text(5,.95,t("Thin: 10 × 2 cm, which is 20 cm     Thick: 30 × 3 cm, which is 90 cm",
                   "Finos: 10 × 2 cm, que dá 20 cm     Grossos: 30 × 3 cm, que dá 90 cm"),size=12)
    F.text(5,.43,t("Total width: 20 + 90 = 110 cm","Largura total: 20 + 90 = 110 cm"),size=15,weight="bold",c=GREEN)
    return F

def export_preview(F,fid):
    from PIL import Image
    issues=export(F,fid,f"{OUT}/{fid}.svg",f"{OUT}/{fid}.png")
    im=Image.open(f"{OUT}/{fid}.png").convert("RGBA")
    for suffix,color in [("",BG),("-light","#ffffff")]:
        src=im.copy()
        if suffix:
            import numpy as np
            arr=np.array(src)
            mask=(arr[:,:,0]==230)&(arr[:,:,1]==230)&(arr[:,:,2]==230)
            # Text antialiasing makes exact recoloring incomplete; only dark preview is exact.
            continue
        bg=Image.new("RGBA",src.size,color)
        Image.alpha_composite(bg,src).convert("RGB").save(f"{OUT}/{fid}{suffix}.png")
    return issues

if __name__=="__main__":
  plt.rcParams["text.parse_math"]=False
  for lang in ["en","pt"]:
    for name,fn in [("wp-taxi",taxi),("wp-split-cost",split2),("wp-books",books)]:
      fid=f"{name}-{lang}"
      issues=export_preview(fn(lang),fid)
      print(fid,issues)
