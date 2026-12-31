#!/usr/bin/env python3
# Hokim kortejidagi qora yo'ltanlamas kuzovi: noldan, o'lchamlar bo'yicha yasaladi (tayyor model ishlatilmaydi).
# Uchta kesim (yon, old, tepa) masofa maydoni sifatida qo'shiladi, yuzasi olinib, soddalashtiriladi. Natija: cars/tahoe.js
# python3 yasa/tahoe.py  (numpy, scikit-image, fast-simplification)
import numpy as np, base64, json, sys
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter, map_coordinates
import fast_simplification as fs
H=.0125; X0,X1,Y0,Y1,Z1=-2.84,2.84,.18,2.06,1.16
WX=(1.687,-1.385)  # g'ildirak o'qlari
xs=np.arange(X0,X1,H);ys=np.arange(Y0,Y1,H);zs=np.arange(-6*H,Z1,H)
def poly(P,a,b,sg):
    "ko'pburchakning ishorali masofasi (a,b to'rda), burchaklari sg metr yumshatilgan"
    A,B=np.meshgrid(a,b,indexing='ij');P=np.array(P,float);n=len(P);d=np.full(A.shape,1e9);s=np.ones(A.shape)
    for i in range(n):
        p,q=P[i],P[i-1];ex,ey=q-p;wx,wy=A-p[0],B-p[1];t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1)
        d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2);c1=B>=p[1];c2=B<q[1];c3=ex*wy>ey*wx
        s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return gaussian_filter(s*np.sqrt(d),sg/(a[1]-a[0]),mode='nearest')
def smax(a,b,k): h=np.clip(.5-.5*(b-a)/k,0,1); return a*h+b*(1-h)+k*h*(1-h)
def smin(a,b,k): return -smax(-a,-b,k)
X,Y,Z=np.meshgrid(xs,ys,zs,indexing='ij');aZ=np.abs(Z)
F=1/H
def at2(G,a,b,a0,b0): return map_coordinates(G,[(a-a0)*F,(b-b0)*F],order=1,mode='nearest')
ax=np.arange(X0-.4,X1+.4,H);ay=np.arange(Y0-.2,Y1+.3,H);az=np.arange(-1.3,1.3,H)
yumsh=lambda v,a,b:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
# yon ko'rinish: pastki kuzov va salon alohida
KUZ=[(-2.30,.33),(-2.56,.42),(-2.665,.50),(-2.685,.70),(-2.672,.80),(-2.640,.835),(-2.632,.98),(-2.655,1.035),(-2.640,1.27),(-2.615,1.46),(-2.0,1.47),(1.05,1.43),(1.46,1.275),(1.90,1.245),(2.25,1.205),(2.46,1.150),(2.56,1.07),(2.625,.93),(2.67,.74),(2.665,.52),(2.58,.37),(2.30,.29),(0,.33)]
SAL=[(-2.612,1.40),(-2.560,1.62),(-2.485,1.805),(-2.30,1.850),(-1.5,1.876),(-.5,1.884),(.15,1.872),(.52,1.826),(.70,1.765),(1.50,1.24),(1.2,1.0),(-2.4,1.0)]
YEL=[(0,.31),(.90,.31),(.955,.37),(.970,.52),(.985,.80),(.995,1.00),(.988,1.15),(.968,1.27),(.945,1.345),(.86,1.41),(.4,1.45),(0,1.46)]
SY=[(0,.9),(.955,.9),(.955,1.28),(.930,1.37),(.800,1.760),(.750,1.838),(.65,1.885),(.40,1.915),(0,1.925)]
TEP=[(-2.70,0),(-2.70,.74),(-2.665,.86),(-2.57,.945),(-2.35,.985),(-1.4,1.0),(1.6,1.0),(2.05,.985),(2.36,.945),(2.52,.87),(2.63,.74),(2.70,.45),(2.70,0)]
sim=lambda P:P+[(-a,b) for a,b in P[::-1] if a>0]
simz=lambda P:P+[(a,-b) for a,b in P[::-1] if b>0]
G1=poly(KUZ,ax,ay,.016);G2=poly(SAL,ax,ay,.03);G3=poly(sim(YEL),az,ay,.022);G4=poly(sim(SY),az,ay,.022);G5=poly(simz(TEP),ax,az,.035)
# old va orqa tomon yoysimon: chetga borgan sari ichkariga
bx=X+aZ**2*(.115*yumsh(X,1.2,2.4)-.050*yumsh(-X,1.6,2.6))+aZ**4*.10*yumsh(X,1.6,2.5)
kz=at2(G1,bx,Y,ax[0],ay[0]);kz=smax(kz,at2(G3,Z,Y,az[0],ay[0]),.045);kz=smax(kz,at2(G5,X,Z,ax[0],az[0]),.05)
sx=X+aZ**2*(.20*yumsh(X,0,.9)-.060*yumsh(-X,1.6,2.5));tor=1+.085*yumsh(X,.1,1.4)+.012*yumsh(-X,1.2,2.6)
sl=at2(G2,sx,Y,ax[0],ay[0]);sl=smax(sl,at2(G4,Z*tor,Y,az[0],ay[0]),.045)
D=smin(kz,sl,.018)
# g'ildirak ustidagi qanot chiqig'i
for w in WX:
    r=np.hypot(X-w,Y-.42);fl=smax(smax(r-.535,aZ-1.018,.03),.72-aZ,.02);fl=smax(fl,.40-Y,.02);D=smin(D,fl,.075)
# yon tomondagi ikki qirra
D+=.005*np.exp(-((Y-1.135)/.022)**2)*yumsh(aZ,.8,.9)*yumsh(2.1-np.abs(X),0,.3)
D+=.016*np.exp(-((Y-.60)/.060)**2)*yumsh(aZ,.8,.9)*yumsh(1.0-np.abs(X-.15),0,.25)
# orqa: tomcha (spoyler), raqam chuqurchasi, qirralar, bamper zinasi
sp=smax(smax(-2.668-X-.07*aZ**2,X+2.25,.01),smax(np.abs(Y-(1.838-.050*aZ**2+(X+2.4)*.10))-.030,aZ-.735,.02),.014);D=smin(D,sp,.035)
orq=yumsh(-X,2.3,2.45)
cr=smax(np.abs(Y-1.135)-(.080+.022*yumsh(aZ,.30,.64)),aZ-(.645+(Y-1.135)*.45),.05);D+=.024*orq*(1-yumsh(cr,-.045,.010))
D+=.013*orq*(1-yumsh(smax(np.abs(Y-1.352)-.028,aZ-(.60+(Y-1.35)*.8),.03),-.026,.006))
D+=.018*orq*(1-yumsh(np.maximum(np.abs(Y-.925)-.030,aZ-.165),-.012,.003))
D-=.010*orq*np.exp(-((Y-1.022)/.013)**2)*yumsh(.80-aZ,0,.1)
D-=.012*orq*(1-yumsh(np.maximum(np.abs(Y-.61)-.085,aZ-(.235+(Y-.6)*.3)),-.012,.006))
# old: panjara chuqurligi va pastki havo teshigi
old=yumsh(X,2.2,2.4)
D+=.045*old*(1-yumsh(np.maximum(np.abs(Y-.905)-.150,aZ-(.62+(Y-.9)*.25)),-.03,.006))
D+=.040*old*(1-yumsh(np.maximum(np.abs(Y-.545)-.062,aZ-(.60-(Y-.55)*.4)),-.02,.006))
D-=.012*old*np.exp(-((Y-.70)/.030)**2)*yumsh(.82-aZ,0,.15)
# g'ildirak uyalari
for w in WX:
    r=np.hypot(X-w,(Y-.417));D=smax(D,-np.maximum(r-.474,.60-aZ),.012)
v,f,_,_=marching_cubes(D,0,spacing=(H,H,H));v+=np.array([X0,Y0,zs[0]])
# faqat o'ng yarmi olinadi, keyin aks ettiriladi: chap va o'ng aynan bir xil
gx,gy,gz=np.gradient(gaussian_filter(D,.7),H)
def nor(p):
    c=[(p[:,0]-X0)*F,(p[:,1]-Y0)*F,(p[:,2]-zs[0])*F];n=np.stack([map_coordinates(g,c,order=1,mode='nearest') for g in(gx,gy,gz)],1);return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6)
n0=len(f);tgt=int(sys.argv[1]) if len(sys.argv)>1 else 11000
def choz(x,k): x=x.copy();e=2.15;x[:,0]=np.where(np.abs(x[:,0])>e,np.sign(x[:,0])*(e+(np.abs(x[:,0])-e)*k),x[:,0]);return x
p,t=choz(v,2.2).astype(np.float32),f.astype(np.int32)
for k in(80000,24000,tgt):p,t=fs.simplify(p,t,target_count=k,agg=5.0)
p=choz(p,1/2.2)
# o'rta chiziqda kesish: z<0 uchlari nolga tortiladi, butunlay manfiy uchburchaklar tashlanadi
k=(p[t][:,:,2]>1e-4).any(1);t=t[k];p=p.copy();p[:,2]=np.maximum(p[:,2],0)
a=p[t];ar=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1);t=t[ar>1e-9]
u,ix=np.unique(t,return_inverse=True);p=p[u];t=ix.reshape(-1,3);n=nor(p);n[p[:,2]<1e-4,2]=0;n/=np.linalg.norm(n,axis=1,keepdims=True)
# uchburchak tomoni normal bilan mos bo'lsin
fn=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]);b=(fn*n[t].mean(1)).sum(1)<0;t[b]=t[b][:,::-1]
# keskin joylarda uch normali uchburchaknikiga yaqinlashtiriladi
print('uch',len(p),'uchburchak (yarmi)',len(t),'xom',n0,p.min(0),p.max(0))
b6=lambda a:base64.b64encode(a.tobytes()).decode()
o={'n':len(p),'p':b6(np.round(p*10000).astype('<i2')),'q':b6(np.round(n*127).astype('i1')),'i':b6(t.astype('<u2'))}
open(__file__.replace('yasa/tahoe.py','cars/tahoe.js'),'w').write('// Qora yo\'ltanlamas kuzovining o\'ng yarmi (chapi aks ettiriladi). yasa/tahoe.py yasaydi\nexport default '+json.dumps(o)+'\n')
