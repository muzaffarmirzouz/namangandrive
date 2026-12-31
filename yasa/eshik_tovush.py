# Mashina eshigi tovushlari: dasturda hosil qilinadi (metall va havo tebranishlari yig'indisi), begona yozuv ishlatilmagan.
# Ishlatish: python3 eshik_tovush.py <natija papkasi>. tovush/eshik.mp3 ni yozadi va sound.js dagi ESH jadvalini chiqaradi.
import sys,json,subprocess,wave,os
import numpy as np
O=sys.argv[1];SR=44100;R=np.random.default_rng(102)
T=lambda l:np.arange(int(l*SR))/SR
def filt(x,a,b,k=2):
    f=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(f/np.sqrt(1+(a/np.maximum(q,1))**(2*k))/np.sqrt(1+(q/b)**(2*k)),len(x))
def modal(l,M,at=.0015):# M: [chastota, so'nish vaqti, kuchi]
    t=T(l);y=sum(g*np.exp(-t/d)*np.sin(2*np.pi*f*t*(1+.05*np.exp(-t/.02))+R.random()*.8) for f,d,g in M);return y*np.minimum(1,t/at)
def shov(l,a,b,d,at=.001):# qisqa shovqin
    t=T(l);return filt(R.standard_normal(len(t)),a,b)*np.exp(-t/d)*np.minimum(1,t/at)
def qo(y,x,s,g=1):i=int(s*SR);n=min(len(x),len(y)-i);y[i:i+n]+=x[:n]*g
def qulf(g=1,k=1):# qulf tili: ikki mayda metall chertish
    y=np.zeros(int(.09*SR));m=[[f*k,d,a] for f,d,a in[(1180,.014,.5),(1840,.011,.7),(2630,.008,.6),(3480,.006,.4),(4900,.004,.22)]]
    for s,a in((0,.8),(.017,1)):qo(y,modal(.06,m,.0003),s,a*.55);qo(y,shov(.03,1500,7500,.0028,.0002),s,a*.5)
    return y*g
def yop(og,k=1,tn=1):# og: og'irlik
    y=np.zeros(int(.52*SR));z=.014
    qo(y,qulf(1.1,k),0)# til ilgakka tegadi, keyin eshik ramkaga uriladi
    qo(y,modal(.5,[(66/og,.06,.45),(94/og,.055,.62),(131/og,.05,.72),(178/og,.045,.66)]),z,.52*og)
    qo(y,modal(.4,[(243*k,.042,.62),(318*k,.038,.55),(427*k,.032,.50),(560*k,.026,.40),(742*k,.021,.31),(985*k,.016,.22),(1320*k,.012,.14)]),z,1.25*tn)
    qo(y,shov(.12,260,3200,.014),z,1.5);qo(y,shov(.3,120,900,.05,.004),z+.004,.5)# rezina va salondagi havo
    qo(y,qulf(1.0,k*.93),z+.021)
    qo(y,shov(.34,500,2600,.05,.012)*(1+.8*np.sin(2*np.pi*47*T(.34))),z+.03,.10)# oyna titrashi
    return y
def och(k=1):
    y=np.zeros(int(.46*SR));qo(y,qulf(.34,1.12*k),0);qo(y,modal(.05,[(620*k,.010,.3),(910*k,.008,.2)]),0,.5)# tutqich
    s=.062;qo(y,qulf(.95,.92*k),s);qo(y,modal(.25,[(118,.030,.55),(205*k,.026,.6),(334*k,.022,.5),(505*k,.017,.34),(790*k,.012,.2)]),s,.85)# qulf bo'shadi, eshik qo'zg'aldi
    qo(y,shov(.26,420,2600,.07,.03),s+.012,.12)# rezina ajraladi
    qo(y,modal(.12,[(172,.020,.4),(288,.016,.3),(640,.010,.14)]),.36,.30)# oshiq-moshiq tishi
    return y
def sur(yopilish):# damasning suriladigan eshigi
    l=.62;t=T(l);v=np.sin(np.pi*np.clip(t/l,0,1))**.7;g=filt(R.standard_normal(len(t)),160,1500)*(1+.55*np.sin(2*np.pi*(31*t+6*t*t)))*v*.42
    y=np.zeros(int(1.12*SR));qo(y,qulf(.8),0);qo(y,g,.05)
    qo(y,yop(1.05,.9)*(1 if yopilish else .38),.05+l-.03);return y
out=[np.zeros(int(.12*SR))];D={}
for n,x in(('eoch',och()),('eyop',yop(1)),('eyop2',yop(1.16,.90,.92)),('esur',sur(0)),('esuy',sur(1))):
    e=int(.03*SR);x=x.copy();x[-e:]*=np.linspace(1,0,e)**2;x=np.tanh(x/np.abs(x).max()*1.5);x*=.86/np.abs(x).max()
    D[n]=[round(sum(map(len,out))/SR,4),round(len(x)/SR,4)];out+=[x,np.zeros(int(.13*SR))]
y=np.concatenate(out);p=os.path.join(O,'eshik.wav');w=wave.open(p,'wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes((y*32767).astype('<i2').tobytes());w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-ar','44100','-b:a','64k','-map_metadata','-1',os.path.join(O,'eshik.mp3')],check=True)
print(json.dumps(D,separators=(',',':')),round(len(y)/SR,2),'s')
