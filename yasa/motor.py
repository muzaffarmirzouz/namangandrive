# Porshcha, Bemve va Boy Aka motor tovushlari: haqiqiy Porsche, BMW va Mercedes-AMG yozuvlaridan (manbalari CREDITS.md da) bir xil aylanishli uzluksiz halqalar va
# gaz qo'yilgandagi portlashlar yasab, har mashinaga bitta fayl yig'adi. Ishlatish: python3 motor.py <wav papkasi> <xarita.json> <natija papkasi>
import sys,json,subprocess,wave
import numpy as np
S,XR,O=sys.argv[1:4];SR=48000;M3=json.load(open(XR))['m3']['on']
def rd(n):
    w=wave.open(f'{S}/{n}.wav');return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
def kes(x,past=0,baland=0):
    f=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);k=np.ones_like(q)
    if past:k*=1/np.sqrt(1+(past/np.maximum(q,1))**6)
    if baland:k*=1/np.sqrt(1+(q/baland)**4)
    return np.fft.irfft(f*k,len(x))
# aylanishi o'zgarib turgan yozuvni bir xil aylanishga keltiradi. T - vaqt nuqtalari, A - shu paytdagi aylanish
def tekis(x,T,A,R):
    t=np.arange(len(x))/SR;a=np.interp(t,T,A);ph=np.concatenate([[0],np.cumsum(a)[:-1]])/60/SR;n=int(ph[-1]/(R/60)*SR);return np.interp(np.arange(n)*R/60/SR,ph,x)
# kuchli ohang (f0 atrofida) bo'ylab aylanishni o'lchash: asosiy portlash chastotasi = aylanish/20 (6 silindr)
def olch(x,f0,kn=.14,h=2048,q=256):
    F=[];Tt=[];p=f0;z=16384
    for i in range(0,len(x)-h,q):
        s=np.abs(np.fft.rfft(x[i:i+h]*np.hanning(h),z));fr=np.arange(len(s))*SR/z;m=(fr>p*(1-kn/3))&(fr<p*(1+kn/3));j=np.argmax(s*m);p=.5*p+.5*fr[j];F.append(p);Tt.append((i+h/2)/SR)
    return np.array(Tt),np.convolve(np.pad(F,3,'edge'),np.ones(7)/7,'valid')*20
# bo'laklarni to'lqini mos kelgan joyda ulab, uzun qiladi
def ula(L,R,xf=.05):
    n=int(xf*SR);per=int(40/R*SR)
    y=L[0]
    for b in L[1:]:
        o=y[-n:];b=b[:] ;c=[np.dot(o,b[k:k+n])/(np.linalg.norm(b[k:k+n])+1e-9) for k in range(per)];k=int(np.argmax(c));b=b[k:];w=np.linspace(0,1,n);y=np.concatenate([y[:-n],o*np.cos(w*np.pi/2)**2+b[:n]*np.sin(w*np.pi/2)**2,b[n:]])
    return y
# butun sikl uzunligida, boshi oxiriga silliq ulanadigan halqa
def halqa(y,R,uz,xf=.08):
    n=int(xf*SR);mx=min(int(uz*SR),len(y)-n-1);z0=kes(y,40,1200);A=z0[:n];lo=int(mx*.62);best=(-9,mx)
    for st,rg in((5,range(lo,mx,5)),(1,None)):
        for N in rg or range(max(lo,best[1]-6),min(mx,best[1]+7)):
            b=z0[N:N+n];k=np.dot(A,b)/(np.linalg.norm(A)*np.linalg.norm(b)+1e-9)+.06*N/mx
            if k>best[0]:best=(k,N)
    N=best[1];k=np.corrcoef(y[:n],y[N:N+n])[0,1];w=np.linspace(0,1,n);e=2 if k>.5 else 1;z=y[:N].copy();z[:n]=y[N:N+n]*np.cos(w*np.pi/2)**e+z[:n]*np.sin(w*np.pi/2)**e;return z,k
# balandligi vaqt bo'yicha tekislanadi (yozuvdagi uzoq-yaqinlik eshitilib turmasin)
def teng(y,oy=.12):
    n=int(oy*SR);e=np.sqrt(np.convolve(np.pad(y**2,(n//2,n-n//2-1),'reflect'),np.ones(n)/n,'valid'));return y/np.maximum(e,e.max()*.05)*.2
def eshit(y):# quloqqa eshitiladigan balandlik (telefon karnayi past tovushni chiqarmaydi)
    z=kes(y,180);return np.sqrt((z**2).mean())
def boy(y,k,past=38,yuq=9000):# yo'g'on, to'yingan
    y=kes(y,past,yuq);y=y/np.sqrt((y**2).mean())*.25;return np.tanh(y*k)/np.tanh(k)
out=[];D={}
def qosh(nom,x,r=0):
    p=int(.09*SR)
    if r:out.append(np.tile(x,1+p//len(x))[-p:]if len(x)<p else x[-p:]);D[nom]=[round(sum(map(len,out))/SR,5),round(len(x)/SR,5),r];out.append(x);out.append(x[:p])
    else:D[nom]=[round(sum(map(len,out))/SR,5),round(len(x)/SR,5)];out.append(x)
    out.append(np.zeros(int(.12*SR)))
def m3(R,k,uz):# shu aylanishga yaqin hamma joyi olinadi
    x=rd('m3');L=[]
    for s in M3:
        a=np.array(s['rpm'],float);m=np.where((a>R*(1-k))&(a<R*(1+k)))[0]
        if len(m)<14:continue
        i,j=m[0],m[-1];b=x[int((s['start']+i*.02+.01)*SR):int((s['start']+j*.02-.01)*SR)];L.append(teng(tekis(b,np.arange(j-i+1)*.02,a[i:j+1],R)))
    L.sort(key=len,reverse=True);y=ula(L[:3],R)if len(L)>1 else L[0];return halqa(y,R,uz)
def pops(P):
    for i,(f,a,l,pk,past)in enumerate(P):
        x=rd(f);e=np.abs(x);s=int(np.argmax(e>e.max()*.25)) ;x=x[max(0,s-60+int(a*SR)):][:int(l*SR)].copy();x=kes(np.pad(x,(400,400)),past,6500)[400:-400]
        t=np.arange(len(x))/SR;b=np.sin(2*np.pi*(150*t-140*t*t))*np.exp(-t/.022)*.9 # trubaning past zarbi
        x=x/np.abs(x).max()*np.exp(-t/(l*.42))+b*(pk>.7);n=int(.02*SR);x[-n:]*=np.linspace(1,0,n);x[:30]*=np.linspace(0,1,30);x=np.tanh(x*2.2);x*=pk/np.abs(x).max();qosh('p%d'%i,x)
POP=[('bf1',0,.24,.95,70),('bf2',0,.20,.90,70),('bf3',0,.26,.95,70),('bf4',0,.18,.85,70),('als1',0,.13,.62,90),('als2',0,.12,.60,90),('als3',0,.12,.58,90),('als4',0,.15,.62,90)]
def yoz(nom,izoh):
    y=np.concatenate(out);w=wave.open(f'{O}/{nom}.wav','wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{O}/{nom}.wav','-ar','44100','-b:a','96k','-map_metadata','-1','-metadata','copyright='+izoh,f'{O}/{nom}.mp3'],check=True);print(nom,round(len(y)/SR,2),'s',D)
H={}
def mot(nom,B,P=POP,salt=1):# salt - salt yurish halqasining balandligi
    global out,D;out=[np.zeros(int(.12*SR))];D={};Q=[]
    for i,(r,(z,k),d)in enumerate(B):
        z=boy(z,d);Q.append((i,r,z,k))
    m=max(eshit(z)for _,_,z,_ in Q);
    for i,r,z,k in Q:
        g=min(.95/np.abs(z).max(),.17/eshit(z))*(1 if i else salt);print(nom,r,'ulanish',round(k,2),'uz',round(len(z)/SR,2),'eshit',round(eshit(z)*g,3),'pik',round(np.abs(z*g).max(),2));qosh('h%d'%i,z*g,r)
    pops(P);H[nom]=D
f=rd('flat6');idl=rd('flat6_idle')
g=rd('gt3');gt,ga=olch(g,360);gt3=teng(tekis(g,gt,ga,7200))
f5=rd('f6_hi')
mot('porsh',[(1180,halqa(idl[int(2*SR):int(5.5*SR)],1180,1.6),2.6),(2470,halqa(f[int(2.375*SR):int(3.15*SR)],2470,.66),2.6),(3464,halqa(f[int(3.655*SR):int(4.43*SR)],3464,.66),2.6),(5193,halqa(f5,5193,1.4),2.2),(7200,halqa(gt3,7200,1.7),1.8)])
yoz('porsh','CC BY-SA 3.0, CREDITS.md')
b=rd('i6_idle');v=rd('v10b_idle')
mot('x6',[(757,halqa(b,757,2.2),2.6),(2050,halqa(v,2050,1.4),2.6),(3500,m3(3500,.12,1.1),1.8),(4700,m3(4700,.08,1.4),1.8),(6200,m3(6200,.07,1.6),1.8)])
yoz('x6','CC BY 4.0, CREDITS.md')
# G63 AMG: v8_* - tayyor bir xil aylanishli parchalar, s63_* - AMG V8 ning gaz qo'yilgandagi portlashlari
mot('g900',[(r,halqa(rd(f'v8_{r}'),r,u),d)for r,u,d in((700,2.1,2.4),(1600,1.5,2.4),(2400,1.4,2.2),(3450,1.4,2),(4800,1.4,1.9),(6250,1.4,1.8))],[(f's63_{i}',0,l,k,60)for i,(l,k)in enumerate(((.24,.95),(.20,.9),(.26,.95),(.24,.95),(.13,.66),(.13,.62),(.12,.6),(.14,.62)))],.65)
yoz('g900','CC BY 3.0, CREDITS.md')
open(f'{O}/motor.json','w').write(json.dumps(H,separators=(',',':')))
