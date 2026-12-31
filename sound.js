// Dvigatel, shamol va yo'l tovushi brauzerning o'zida hosil qilinadi. Qadam, eshik, sirena, signal kabi maxsus tovushlar - tovush/tovush.mp3 dagi yozuvlar;
// ular hali yuklanmagan yoki ochilmagan bo'lsa, o'rniga hosil qilingani eshitiladi
import J from './tovush/royxat.js';
// mashina eshigi tovushlari (tovush/eshik.mp3, yasa/eshik_tovush.py yozadi): ochilish, yengil va og'ir eshik yopilishi, damas eshigining surilishi
const ESH={eoch:[.12,.46],eyop:[.71,.52],eyop2:[1.36,.52],esur:[2.01,1.12],esuy:[3.26,1.12]};
export class Sound{
  start(){if(this.a){this.a.resume();this.eng.gain.value=1;return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const a=this.a=new A();this.m=a.createGain();this.m.gain.value=this.mt?0:.55;// duk: mikrofon yoniq paytda o'yin tovushini pasaytiradi; mikrofon filtri ham shu nuqtadan namuna oladi
    this.duk=a.createGain();this.duk.gain.value=[1,.4,.18][this.mk||0];this.m.connect(this.duk);this.duk.connect(a.destination);this.mus=a.createGain();this.mus.connect(this.m);
    const nb=this.nb=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const G=(v,to)=>{const g=a.createGain();g.gain.value=v;g.connect(to);return g},O=(t,f,to)=>{const o=a.createOscillator();o.type=t;o.frequency.value=f;o.connect(to);o.start();return o},N=(f,q,to,ty='bandpass')=>{const s=a.createBufferSource();s.buffer=nb;s.loop=true;const b=a.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(to);s.start();return b};this.G=G;this.O=O;this.N=N;
    this.pan=()=>{const p=a.createStereoPanner?a.createStereoPanner():a.createGain();return p};
    // dvigatel: har xil aylanishdagi yozuvlar (silindr portlashlari + chiqarish quvuri rezonansi) o'zaro qo'shilib turadi
    this.eng=G(1,this.m);this.ef=a.createBiquadFilter();this.ef.type='lowpass';this.ef.Q.value=.5;this.ef.frequency.value=900;this.eg=G(.0,this.eng);const hs=a.createBiquadFilter();hs.type='lowshelf';hs.frequency.value=140;hs.gain.value=3;this.ef.connect(hs);hs.connect(this.eg);
    const L=(b,to)=>{const q=a.createBufferSource();q.buffer=b;q.loop=true;q.connect(to);q.start(0,Math.random()*b.duration);return q};this.lp=[850,1700,3000,4800].map((r,i)=>{const b=loop(a,r,i),g=G(0,this.ef);return{r,b,g,s:L(b,g)}});
    this.ev=G(0,this.eng);this.e1=O('sine',200,this.ev);this.e2=O('triangle',600,G(.22,this.ev));this.e3=O('sine',1500,G(.10,this.ev));
    this.wg=G(0,this.eng);this.wf=N(420,.4,this.wg,'lowpass');this.rg=G(0,this.eng);this.rf=N(130,.7,this.rg,'lowpass');
    this.sg=G(0,this.eng);const sf=a.createBiquadFilter();sf.type='peaking';sf.frequency.value=1100;sf.Q.value=1;sf.gain.value=4;sf.connect(this.sg);this.sq=L(squeal(a),sf);this.sn=G(0,this.eng);N(620,.6,this.sn);
    // yonidan o'tayotgan mashina
    this.np=this.pan();this.np.connect(this.m);this.ng=G(0,this.np);const nf=a.createBiquadFilter();nf.type='lowpass';nf.frequency.value=700;nf.connect(this.ng);this.ns=L(this.lp[1].b,nf);this.nn=G(0,this.np);N(900,.4,this.nn);
    this.cg=G(.02,this.m);N(210,.5,this.cg,'lowpass');this.yozuv(sf)}
  // yozuvlar bitta faylda; xotirani tejash uchun 32 kHz da ochiladi (taxminan 4 MB)
  async yozuv(sf){const yech=async(f,J)=>{const r=await fetch('./tovush/'+f);if(!r.ok)return;const d=await r.arrayBuffer(),O=window.OfflineAudioContext||window.webkitOfflineAudioContext,b=await new Promise((y,x)=>{let c=this.a;try{c=new O(1,1,32000)}catch{}c.decodeAudioData(d,y,x)}),D=b.getChannelData(0),R=b.sampleRate;
      // brauzerlar mp3 boshini turlicha suradi: har bir tovushning haqiqiy boshi topiladi
      const B={};for(const k in J){let[t,l,h]=J[k];if(!h){let i=Math.max(0,(t-.06)*R|0),m=0;const e=Math.min(D.length,(t+l)*R|0);for(let j=i;j<e;j++)m=Math.max(m,Math.abs(D[j]));while(i<e&&Math.abs(D[i])<m*.05)i++;t=Math.max(0,i/R-.002)}B[k]=[t,l,h,b]}return[b,B]};
    try{const q=await yech('tovush.mp3',J);if(q){[this.yb,this.J]=q;if(this.sq){const g=this.G(1.1,sf),q=this.hal('shina',g);this.sq.stop();this.sq=q}}}catch{}
    try{const q=await yech('eshik.mp3',ESH);if(q)this.J={...this.J,...q[1]}}catch{}}
  ol(k,vol,{rate=1,pan=0}={}){const j=this.J?.[k];if(!j)return false;if(this.a.state!='running')return true;/* to'xtab turganda yig'ilib, keyin birdan chalinmasin */const a=this.a,s=a.createBufferSource(),g=this.G(vol,this.m);s.buffer=j[3];s.playbackRate.value=rate;s.connect(g);if(pan&&a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=pan;g.disconnect();g.connect(p);p.connect(this.m);s.onended=()=>p.disconnect()}else s.onended=()=>g.disconnect();s.start(0,j[0],j[1]);return true}
  hal(k,to,bosh=0){const j=this.J?.[k];if(!j)return null;const s=this.a.createBufferSource();s.buffer=this.yb;s.loop=true;s.loopStart=j[0];s.loopEnd=j[0]+j[1];s.connect(to);s.start(0,j[0]+bosh*j[1]);return s}
  // mikrofon: 0 - o'chiq, 1 - yoniq, 2 - o'yinchi gapiryapti
  mikDuk(v){if(this.mk===v)return;this.mk=v;if(this.a)this.duk.gain.setTargetAtTime([1,.4,.18][v],this.a.currentTime,v==2?.05:.25)}
  // qadam: yumshoq - o't va tuproqda
  qadam(yum,run,vol=1,pan=0){if(!this.a)return;const n=yum?5:7;let i;do i=Math.random()*n|0;while(i===this.qi);this.qi=i;if(!this.ol((yum?'m':'q')+i,(run?.42:.24)*vol*(.85+Math.random()*.3),{rate:(run?1.06:1)*(.94+Math.random()*.12),pan}))this.burst(yum?900:320,.8,(run?.12:.07)*vol,.06,yum?'bandpass':'lowpass')}
  stop(){if(this.a)this.eng.gain.value=0;this.siren(0);this.sirk('men',0);this.sirk('dost',0)}
  mute(v){this.mt=v;if(this.a)this.m.gain.setTargetAtTime(v?0:.55,this.a.currentTime,.05)}
  engine(r,g,v,sk,ev,k=1){if(!this.a)return;const t=this.a.currentTime;if(t-(this.et_||0)<.036)return;this.et_=t;const s=(p,x,q=.045)=>p.setTargetAtTime(x,t,q),R=r*k;
    this.th=(this.th||0)+((g||0)-(this.th||0))*.34;const h=this.th;for(let i=0;i<4;i++){const l=this.lp[i],a=this.lp[i-1],b=this.lp[i+1];let w=0;if(R<=l.r)w=a?Math.max(0,(R-a.r)/(l.r-a.r)):1;else w=b?Math.max(0,1-(R-l.r)/(b.r-l.r)):1;s(l.g.gain,ev?0:Math.sin(w*Math.PI/2));s(l.s.playbackRate,Math.max(.4,R/l.r),.03)}
    s(this.ef.frequency,420+R*.28+h*(900+R*.42));s(this.eg.gain,ev||this.mq?0:.21+h*.27+R/6500*.08);
    const f=90+v*34;s(this.e1.frequency,f);s(this.e2.frequency,f*3.02);s(this.e3.frequency,f*6.1);s(this.ev.gain,ev?Math.min(.05,.004+v*.0016)+h*.022*Math.min(1,v/3+.2):0);
    s(this.wg.gain,Math.min(.22,v*v*.00036));s(this.wf.frequency,260+v*26);s(this.rg.gain,Math.min(.22,v*.0105));s(this.rf.frequency,90+v*7);
    s(this.sg.gain,sk*.30,sk>this.lk0?.03:.10);s(this.sn.gain,sk*.16,.06);s(this.sq.playbackRate,.80+.22*sk+Math.min(.25,v*.008));this.lk0=sk}
  // xona ichiga kirildi: ko'chadagi dvigatel, yo'l va o'tayotgan mashina tovushi eshitilib qolmaydi
  ichki(){if(!this.a)return;const t=this.a.currentTime;for(const g of[this.eg,this.ev,this.wg,this.rg,this.sg,this.sn])g.gain.setTargetAtTime(0,t,.08);this.et_=0;this.pass(99,0,0);this.mot?.jim()}
  pass(d,p,v){if(!this.a)return;const t=this.a.currentTime,g=d<45?(1-d/45)**2:0;this.ng.gain.setTargetAtTime(g*(.05+v*.008),t,.08);this.nn.gain.setTargetAtTime(g*v*.006,t,.08);this.np.pan?.setTargetAtTime(Math.max(-.9,Math.min(.9,p)),t,.08);this.ns.playbackRate.setTargetAtTime(.65+v*.055,t,.1)}
  horn(v){if(!this.a)return;if(v&&!this.h){const q=this.G(.34,this.m),s=this.hal('signal',q);if(s){this.h=[s];return}const g=this.G(.10,this.m);this.h=[this.O('sawtooth',415,g),this.O('sawtooth',523,g)]}else if(!v&&this.h){this.h.forEach(o=>o.stop());this.h=null}}
  burst(f,q,vol,len,ty){if(this.a?.state!='running')return;const a=this.a,g=this.G(0,this.m),s=a.createBufferSource(),b=a.createBiquadFilter();s.buffer=this.nb;b.type=ty||'bandpass';b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(g);g.gain.setValueAtTime(vol,a.currentTime);g.gain.exponentialRampToValueAtTime(.0008,a.currentTime+len);s.start(0,Math.random());s.stop(a.currentTime+len)}
  tone(f,t0,len,vol=.12,ty='sine'){if(this.a?.state!='running')return;const a=this.a,g=this.G(0,this.m),o=this.O(ty,f,g),t=a.currentTime+t0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.stop(t+len+.03)}
  crash(k){if(this.ol(k>.3?'zarba':'turt',k>.3?.45+.5*k:.25+k,{rate:1.08-.16*k}))return;this.burst(150,.6,.55*k,.30,'lowpass');this.burst(480,1.1,.34*k,.20);if(k>.3)this.burst(2600,.9,.16*k,.16)}
  water(v){if(!this.a)return;if(!this.wa){if(!v)return;this.wa=this.G(0,this.m);if(!this.hal('suv',this.G(1.8,this.wa))){this.N(3400,.5,this.wa);this.N(900,.6,this.G(.4,this.wa))}}this.wa.gain.setTargetAtTime(v*.16,this.a.currentTime,.12)}
  sakra(k){if(k?this.ol('tushish',.5):this.ol('q0',.2,{rate:1.15}))return;this.burst(k?120:240,.8,k?.34:.10,k?.11:.06,'lowpass')}
  // mashina eshigi: t - och, yop (og: og'ir mashina), sur va suy - damasning suriladigan eshigi
  eshik(t,{vol=1,pan=0,rate=1,og=0}={}){if(!this.a||vol<.02)return;if(this.ol('e'+t+(og&&t=='yop'?2:''),.62*vol,{pan,rate:rate*(.97+Math.random()*.06)}))return;this.burst(t=='och'||t=='sur'?900:210,.8,.5*vol,t=='och'?.05:.14,t=='och'?'bandpass':'lowpass')}
  door(o){if(this.ol(o?'och':'yop',.6))return;this.burst(170,.7,.6,.17,'lowpass')}
  whistle(){if(this.ol('hushtak',.4)){setTimeout(()=>this.ol('hushtak',.4,{rate:1.03}),560);return}for(let i=0;i<14;i++)this.tone(i%2?2350:2550,i*.045,.06,.09,'square')}
  cash(){if(this.ol('tanga',.5))return;this.tone(1320,0,.2);this.tone(1760,.09,.4)}
  tick(v){if(this.ol(v?'chiq':'chiq2',.22))return;this.burst(v?1900:1500,3,.10,.03)}
  shutter(){if(this.ol('rasm',.5))return;this.burst(3200,1.2,.35,.05);setTimeout(()=>this.burst(2400,1.2,.3,.07),70)}
  pump(){if(this.ol('benzin',.6))return;for(let i=0;i<9;i++)setTimeout(()=>this.burst(300+i*20,2,.22,.16),i*150)}
  winch(){if(this.ol('chigir',.4))return;for(let i=0;i<16;i++)setTimeout(()=>this.burst(520,4,.16,.12),i*140)}
  bolgacha(){this.burst(320,1.6,.8,.09,'lowpass');this.burst(1150,2.2,.34,.05);this.burst(140,.8,.5,.16,'lowpass')}
  stamp(){if(this.ol('muhr',.6))return;this.burst(140,.8,.7,.15,'lowpass')}
  pen(){if(this.ol('ruchka',.3))return;for(let i=0;i<13;i++)setTimeout(()=>this.burst(3800,1.4,.07,.10),i*240)}
  siren(v){if(!this.a)return;if(v&&!this.s){this.s=[this.srn(.42,0)];this.sgn=this.s[0].g}else if(!v&&this.s){this.s.forEach(q=>q.k());this.s=null}}
  // uzun va qisqa ohang navbat bilan almashadi
  srn(sp,off){const a=this.a,p=this.pan(),g=this.G(0,p),y=this.hal('sirena',this.G(2,g),off/11);if(y){p.connect(this.m);y.playbackRate.value=off?.95:1;return{g,p,k(){g.gain.setTargetAtTime(0,a.currentTime,.08);y.stop(a.currentTime+.4);y.onended=()=>p.disconnect()}}}const f=a.createBiquadFilter(),t=a.currentTime;p.connect(this.m);f.type='bandpass';f.frequency.value=1250;f.Q.value=.6;f.connect(g);const o=this.O('sawtooth',900,f),o2=this.O('square',903,this.G(.35,f));let T=t+.02;const go=()=>{while(T<a.currentTime+3){const w=((T-t+off)%11)<7;const P=w?2.6:.34;for(const q of[o,o2]){q.frequency.setValueAtTime(w?620:700,T);q.frequency.linearRampToValueAtTime(w?1380:1420,T+P*.45);q.frequency.linearRampToValueAtTime(w?620:700,T+P)}T+=P}};go();const iv=setInterval(go,900);return{g,p,k(){clearInterval(iv);g.gain.setTargetAtTime(0,a.currentTime,.08);o.stop(a.currentTime+.4);o2.stop(a.currentTime+.4)}}}
  sirenVol(v,p=0){if(this.s){const t=this.a.currentTime;this.sgn.gain.setTargetAtTime(.13*v,t,.1);this.s[0].p.pan?.setTargetAtTime(p,t,.1)}}
  // o'yinchilar mashinasidagi sirena: k - 'men' yoki 'dost', tur - 1 uzun, 2 qisqa, 3 ikki ohangli (0 - jim), vol 0..1, p - chap/o'ng
  sirk(k,tur,vol=1,p=0){if(!this.a)return;const Z=this.sk_??={},a=this.a,t=a.currentTime;let o=Z[k];if(o&&o.tur!=tur){const q=o;q.g.gain.setTargetAtTime(0,t,.05);for(const n of q.n)n.stop(t+.3);q.n[0].onended=()=>q.p.disconnect();o=Z[k]=null}if(!tur)return;
    if(!o){const pn=this.pan(),g=this.G(0,pn),f=a.createBiquadFilter(),f2=a.createBiquadFilter();pn.connect(this.m);f.type='bandpass';f.frequency.value=1300;f.Q.value=.55;f2.type='lowpass';f2.frequency.value=4200;f.connect(f2);f2.connect(g);const o1=this.O('sawtooth',tur==3?760:1000,f),o2=this.O('square',tur==3?763:1004,this.G(.32,f)),l=a.createOscillator(),d=a.createGain();l.type=tur==3?'square':tur==2?'triangle':'sine';l.frequency.value=tur==3?.95:tur==2?3.1:.36;d.gain.value=tur==3?165:tur==2?390:400;l.connect(d);d.connect(o1.frequency);d.connect(o2.frequency);l.start();o=Z[k]={tur,g,p:pn,n:[o1,o2,l]}}
    o.g.gain.setTargetAtTime(.15*vol,t,.05);o.p.pan?.setTargetAtTime(p,t,.1)}
  siren2(v){if(!this.s)return;if(!this.s[1]&&v>0)this.s[1]=this.srn(.5,4.3);if(this.s[1])this.s[1].g.gain.setTargetAtTime(.08*v,this.a.currentTime,.12)}
}
// bitta aylanish oralig'i uchun uzluksiz halqa
function loop(a,rpm,ix){const sr=a.sampleRate,cy=120/rpm,n=Math.max(4,Math.round(1.1/cy)),N=Math.round(n*cy*sr),x=new Float32Array(N),A=[1,.86,1.06,.92];let s=ix*77+5;const rn=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let c=0;c<n;c++)for(let k=0;k<4;k++){const t=(c+k/4+(rn()-.5)*.006)*cy*sr|0,am=A[k]*(.93+rn()*.14),D=Math.min(.010,cy*.13)*sr;for(let j=0;j<D*4;j++){const e=Math.exp(-j/D);x[(t+j)%N]+=am*(e*Math.sin(Math.min(Math.PI,j/D*2.2))*1.2+e*(rn()-.5)*.5)}}
  for(let i=0;i<N;i++)x[i]+=(rn()-.5)*.05*(1+ix*.4);
  const y=new Float32Array(N);for(const[f,q,g]of[[74,3,1.1],[128,3.5,1],[232,3,.75],[410,2.6,.5],[760,2.4,.30],[1350,2.2,.17],[2500,2,.09],[4200,1.6,.045]]){const w=6.28318*f/sr,al=Math.sin(w)/(2*q),b0=al/(1+al),a1=-2*Math.cos(w)/(1+al),a2=(1-al)/(1+al);let x1=0,x2=0,y1=0,y2=0;for(let p=0;p<2;p++)for(let i=0;i<N;i++){const v=b0*(x[i]-x2)-a1*y1-a2*y2;x2=x1;x1=x[i];y2=y1;y1=v;if(p)y[i]+=v*g*3}}
  let m=0;for(let i=0;i<N;i++){y[i]=Math.tanh(y[i]*1.5);m=Math.max(m,Math.abs(y[i]))}const b=a.createBuffer(1,N,sr),d=b.getChannelData(0);for(let i=0;i<N;i++)d[i]=y[i]/m*.8;return b}
// shina chiyillashi: bir-biriga yaqin, titroq ohanglar
function squeal(a){const sr=a.sampleRate,N=sr*2,b=a.createBuffer(1,N,sr),d=b.getChannelData(0),F=[[830,5,1],[985,7,.8],[1235,3,.55],[1660,5,.3],[2470,9,.16]];for(const[f,w,g]of F){let p=Math.random()*6;const f0=Math.round(f/ .5)*.5;for(let i=0;i<N;i++){const t=i/N*6.28318,m=1+.018*Math.sin(t*w)+.012*Math.sin(t*(w*3+1)+f);p+=6.28318*f0*m/sr;d[i]+=Math.sin(p)*g*(.72+.28*Math.sin(t*(w+2)+f))}}
  let lp=0;for(let i=0;i<N;i++){lp+=((Math.random()*2-1)-lp)*.35;d[i]=Math.tanh(d[i]*.7+lp*.55)*.5}for(let i=0;i<800;i++){const k=i/800;d[i]=d[i]*k+d[N-800+i]*(1-k)}return b}
