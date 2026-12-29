# Maxsus tovushlar: Mirelo SFX 2.0 (Higgsfield) yozuvlaridan bo'laklarni kesib, bitta faylga yig'adi.
# Ishlatish: python3 tovush.py <wav papkasi> <natija papkasi>. Papkada 1.wav, 2.wav ... va ikkinchi urinishlar n6.wav ... turadi.
import sys,json,subprocess,wave
import numpy as np
S,O=sys.argv[1:3];SR=48000
def rd(n):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{S}/{n}.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    x=np.frombuffer(r,'<f4').astype(float);f=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(f*np.clip((q-35)/35,0,1),len(x))
out=[np.zeros(int(.2*SR))];D={};pos=lambda:sum(map(len,out))/SR
def bir(nom,f,a,b,pk=.8,fo=.06):
    x=rd(f)[int(a*SR):int(b*SR)].copy();k=np.argmax(np.abs(x)>np.abs(x).max()*.06);x=x[max(0,k-48):];n=int(fo*SR);x[-n:]*=np.linspace(1,0,n)**2;x[:48]*=np.linspace(0,1,48);x*=pk/np.abs(x).max()
    D[nom]=[round(pos(),4),round(len(x)/SR,4)];out.append(x);out.append(np.zeros(int(.14*SR)))
def halqa(nom,f,a,b,rms=.2,xf=.12):
    X=rd(f);i,j,n=int(a*SR),int(b*SR),int(xf*SR);x=X[i:j].copy();w=np.linspace(0,1,n);x[-n:]=x[-n:]*np.cos(w*np.pi/2)+X[i-n:i]*np.sin(w*np.pi/2);x*=rms/np.sqrt((x**2).mean());m=np.abs(x).max();x=x*min(1,.9/m)
    p=int(.08*SR);out.append(x[-p:]);D[nom]=[round(pos(),4),round(len(x)/SR,4),1];out.append(x);out.append(x[:p]);out.append(np.zeros(int(.14*SR)))
x=rd('1');e=np.abs(x);T=[];i=0
while i<len(x):
    if e[i]>.09:T.append(i/SR);i+=int(.55*SR)
    else:i+=1
print('qadamlar',T)
for k,t in enumerate([t for t in T if t<7.6][:7]):bir(f'q{k}','1',max(0,t-.02),t+.30,.75)
for k,t in enumerate([.75,2.2,3.5,4.7,7.35]):bir(f'm{k}','2',t,t+.42,.6,.16)
bir('och','3',.72,1.2);bir('yop','3',2.92,3.6,.85);bir('zarba','4',0,2.6,.95,.6);bir('turt','5',.27,1.0,.9,.2)
bir('tanga','n8',.8,1.48,.6,.1);bir('hushtak','9',1.5,1.99,.6);bir('benzin','n13',0,3.7,.6,.3);bir('chigir','14',.33,2.75,.6,.2)
bir('muhr','15',.5,.9);bir('rasm','16',0,.17,.7,.03);bir('ruchka','n17',.25,3.45,.5,.1);bir('tushish','18',.7,1.15,.85,.12);bir('chiq','19',.05,.25,.6);bir('chiq2','19',1.8,2.0,.5)
halqa('signal','n6',.4,2.2,.25);halqa('sirena','7',5.52,9.90,.25,.04);halqa('shina','n10',1.1,2.6,.2,.3);halqa('suv','12',1,4,.18,.3)
y=np.concatenate(out);w=wave.open(f'{O}/t.wav','wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes());w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{O}/t.wav','-ar','44100','-b:a','112k','-map_metadata','-1',f'{O}/tovush.mp3'],check=True)
open(f'{O}/royxat.js','w').write("// Maxsus tovushlar joyi (yasa/tovush.py yozadi): nomi: [boshi, uzunligi, 1 - uzluksiz halqa]\nexport default "+json.dumps(D,separators=(',',':'))+';\n');print(json.dumps(D),len(y)/SR)
