# Bosh sahifadagi tungi Namangan manzarasi (rasm/bosh/tepa.*): o'yin xaritasidagi binolar va ko'chalar (OpenStreetMap asosida) perspektivada chiroqlar bilan chiziladi.
# bino.json - node yasa/bosh_tepa.mjs . > bino.json
# oyin.json - localhost da #test bilan ochilgan o'yin konsolidan: JSON.stringify({R:Object.values(__g.R).map(r=>({hw:r.hw,lk:!!r.lk,p:r.pts.filter((_,i)=>i%Math.max(1,Math.round(12/r.step))==0||i==r.pts.length-1).map(p=>[Math.round(p.x),Math.round(p.z)])}))})
# Ishlatish: python3 yasa/bosh_tepa.py 2 -> tepa.png (2400x880), keyin avif va webp qilinadi. Kamera sonlari bosh.js dagi PX bilan bir xil bo'lishi shart. Tog'lar va derazalar yorug'ligi shartli
import json,numpy as np,sys
from PIL import Image,ImageFilter
rng=np.random.default_rng(50)
B=json.load(open('bino.json'));G=json.load(open('oyin.json'))
SS=int(sys.argv[1]) if len(sys.argv)>1 else 1
W,H=2400*SS,880*SS
# kamera: janubdan, 3.1 km balanddan; xuddi shu sonlar bosh.js dagi KAM da
CX,CY,CZ,FK,HY=-250.,3400.,11000.,.74,70/880; F=FK*W
def proj(x,z,y=0.):
    d=CZ-np.asarray(z,float);return W/2+F*(np.asarray(x,float)-CX)/d, HY*H+F*(CY-y)/d, d
if __name__=='__main__':
    L=np.zeros((H,W,3),np.float32)
    ZN=1660
    nz=np.random.default_rng(4).random((64,64))
    def chet(x,z):
        u=(x+8000)/420;v=(z+5000)/420;i=u.astype(int)%63;j=v.astype(int)%63;f=u%1;g=v%1;n=(nz[j,i]*(1-f)+nz[j,i+1]*f)*(1-g)+(nz[j+1,i]*(1-f)+nz[j+1,i+1]*f)*g
        e=np.minimum(z+ZN,np.minimum(x+6950,5480-x));return np.clip((e-60-n*900)/260,0,1)
    def spl(x,y,col,I):
        ok=(x>=0)&(x<W-1)&(y>=0)&(y<H-1);x=x[ok];y=y[ok];I=I[ok];col=np.broadcast_to(col,(len(ok),3))[ok]
        i=x.astype(int);j=y.astype(int);fx=x-i;fy=y-j
        for a,b,w in((0,0,(1-fx)*(1-fy)),(1,0,fx*(1-fy)),(0,1,(1-fx)*fy),(1,1,fx*fy)):
            np.add.at(L,(j+b,i+a),col*(I*w)[:,None])
    att=lambda d:(9500/d)**1.1*SS*SS
    am=np.array([1.,.62,.24]);wm=np.array([1.,.80,.52]);cw=np.array([.78,.88,1.])
    # binolar: derazalar
    A=np.array([[a[0],-a[1],a[2],a[3],a[6]] for a in B['A']]+[[a[0],-a[1],a[2],a[3],2] for a in B['O']])
    n=len(A);k=np.minimum(4,np.maximum(1,(A[:,2]*A[:,3]/120).astype(int)));idx=np.repeat(np.arange(n),k);a=A[idx]
    x=a[:,0]+(rng.random(len(a))-.5)*a[:,2];z=a[:,1]+(rng.random(len(a))-.5)*a[:,3];y=rng.random(len(a))*a[:,4]*3
    px,py,d=proj(x,z,y);I=.36*rng.pareto(2.2,len(a)).clip(0,7)*(rng.random(len(a))<.62)*att(d)*chet(x,z)
    t=rng.random(len(a));col=np.where((t<.16)[:,None],cw,np.where((t<.6)[:,None],wm,am));spl(px,py,col,I)
    # mahalla ko'chalari: siyrak chiroqlar
    X=[];Z=[];T=[]
    for q in B['KOC']:
        kk=q[0]&7;st=[24,30,24,52,40][kk];xx=[q[2]/2];zz=[-q[3]/2]
        for i in range(4,len(q),2):xx.append(xx[-1]+q[i]/2);zz.append(zz[-1]-q[i+1]/2)
        xx=np.array(xx);zz=np.array(zz);s=np.r_[0,np.cumsum(np.hypot(np.diff(xx),np.diff(zz)))]
        u=np.arange(rng.random()*st,s[-1],st);X.append(np.interp(u,s,xx));Z.append(np.interp(u,s,zz));T.append(np.full(len(u),[.95,.75,.9,.42,.5][kk]))
    X=np.concatenate(X);Z=np.concatenate(Z);T=np.concatenate(T);px,py,d=proj(X,Z,7.);spl(px,py,am,T*(.5+rng.random(len(X)))*att(d)*chet(X,Z))
    # katta ko'chalar
    for r in G['R']:
        if r['lk']:continue
        p=np.array(r['p'],float)
        if len(p)<2:continue
        s=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];big=min(1.,r['hw']/7)
        u=np.arange(0,s[-1],3.);x=np.interp(u,s,p[:,0]);z=np.interp(u,s,p[:,1]);px,py,d=proj(x,z);ch=np.clip((z+ZN+250)/500,0,1);spl(px,py,np.array([1.,.55,.2]),.20*big*att(d)*ch)
        u=np.arange(0,s[-1],22.);x=np.interp(u,s,p[:,0]);z=np.interp(u,s,p[:,1]);dx=np.gradient(x) if len(u)>1 else np.zeros(len(u));dz=np.gradient(z) if len(u)>1 else np.ones(len(u));m=np.hypot(dx,dz)+1e-6
        for sd in(-1,1):
            px,py,d=proj(x-dz/m*sd*(r['hw']+1),z+dx/m*sd*(r['hw']+1),10.);spl(px,py,np.array([1.,.70,.32]),2.5*big*att(d)*np.clip((z+ZN+250)/500,0,1))
    # aeroport chiroqlari
    a0,a1=(-6350,2150),(-4700,2950)
    fx_=np.fft.rfftfreq(W*1)[None,:];fy_=np.fft.fftfreq(H)[:,None]
    Fq=[np.fft.rfft2(L[...,c]) for c in range(3)]
    def bl(im,r):
        g=np.exp(-2*np.pi**2*r*r*(fx_**2+fy_**2));return np.stack([np.fft.irfft2(f*g,s=(H,W)) for f in Fq],-1).clip(0)
    g=L*.95+bl(L,1.1*SS)*1.25+bl(L,4*SS)*1.0+bl(L,15*SS)*.75+bl(L,60*SS)*.55
    yy=np.arange(H)[:,None]/H;
    # yer va osmon
    sky=np.array([13,12,30.])/255;hz=np.array([92,54,62.])/255;gr=np.array([11,11,24.])/255
    hy=HY
    tt=np.clip(yy/hy,0,1)**3.2;bg=np.where(yy[...,None]<hy,sky*(1-tt[...,None])+hz*tt[...,None],gr)
    bg=np.broadcast_to(bg,(H,W,3)).copy()
    # tog'lar: shimoldagi adirlar va uzoq tizmalar
    xs=np.arange(W)/W
    def tiz(amp,b,sd,fr):
        q=np.random.default_rng(sd);h=np.zeros(W)
        for o in range(7):h+=np.sin(xs*fr*2**o*6.28+q.random()*6.28)*amp*.52**o
        return b+h
    m=yy>=hy;bg=np.where(m[...,None],np.array([66,42,62])/255.,bg)
    for amp,b,sd,fr,c0,c1 in((.034,hy-.032,3,1.3,(70,44,64),(50,34,56)),(.036,hy+.10,8,2.1,(50,34,56),(33,26,46)),(.036,hy+.21,5,1.7,(35,28,48),(23,21,38)),(.030,hy+.33,12,2.9,(25,23,40),(15,14,28)),(.020,hy+.45,31,3.7,(17,16,31),(12,12,25))):
        top=tiz(amp,b,sd,fr)[None,:];m=yy>top;u=np.clip((yy-top)/.11,0,1)[...,None];cc=(np.array(c0)*(1-u)+np.array(c1)*u)/255;bg=np.where(m[...,None],cc,bg)
    q=rng.random((700,3));
    for a,b,c in q:
        j=int(b*hy*H);i=int(a*(W-1))
        if j<(hy-.06)*H:bg[j,i]+=.16+.5*c**4
    fd=np.clip((1.0-yy)/.10,0,1)[...,None]**.8;o=bg+(1-np.exp(-g*.95*fd))*(1-bg*.3)
    lst=np.array([17,16,29.])/255;o=o*np.clip((1-yy)/.10,0,1)[...,None]+lst*(1-np.clip((1-yy)/.10,0,1)[...,None])
    o=np.clip(o,0,1);Image.fromarray((o*255).astype(np.uint8)).resize((2400,880),Image.LANCZOS).save('tepa.png')
