// Porshcha, Bemve va Boy Aka motori: haqiqiy Porsche, BMW va Mercedes-AMG (G63) yozuvlaridan yasalgan halqalar (yasa/motor.py, manbalari CREDITS.md da).
// Fayl faqat shu mashina minilganda yoki yaqinda boshqa o'yinchi shunday mashinada yurganda yuklanadi (har biri 140 KB gacha, ochilganda taxminan 1 MB).
// h - halqalar: [boshi, uzunligi, aylanishi], p - gaz qo'yilgandagi portlashlar: [boshi, uzunligi], birinchi to'rttasi kattasi
const J={
 porsh:{h:[[0.21,1.26235,1180],[1.77235,0.43152,2470],[2.50387,0.45629,3464],[3.26017,1.34029,5193],[4.90046,1.28692,7200]],
  p:[[6.39738,0.24],[6.75737,0.2],[7.07737,0.26],[7.45737,0.18],[7.75737,0.13],[8.00737,0.12],[8.24737,0.12],[8.48738,0.15]]},
 x6:{h:[[0.21,2.06083,757],[2.57083,1.36596,2050],[4.23679,0.6719,3500],[5.20869,1.07796,4700],[6.58665,1.37281,6200]],
  p:[[8.16946,0.24],[8.52946,0.2],[8.84946,0.26],[9.22946,0.18],[9.52946,0.13],[9.77946,0.12],[10.01946,0.12],[10.25946,0.15]]},
 g900:{h:[[0.21,1.54333,700],[2.05333,1.27638,1600],[3.62971,1.13219,2400],[5.0619,0.8689,3450],[6.23079,1.07504,4800],[7.60583,1.3826,6250]],
  p:[[9.19844,0.24],[9.55844,0.2],[9.87844,0.26],[10.25844,0.24],[10.61844,0.13],[10.86844,0.13],[11.11844,0.12],[11.35844,0.14]]}};
// i - salt yurish, k - o'yindagi aylanishni haqiqiysiga o'tkazish, c - eng yuqorisi, f - tiniqligi, v - balandligi, p - portlashlar balandligi
const S={porsh:{i:1180,k:1.72,c:8100,f:1.15,v:1},x6:{i:757,k:1.40,c:6600,f:1.05,v:1.22},g900:{i:700,k:1.14,c:6400,f:1.05,v:1.2,p:1.4}};
export const OVOZ=t=>!!S[t];// haqiqiy motor yozuvi bor mashina
const chek=(x,a,b)=>x<a?a:x>b?b:x;
export class Motor{
  constructor(snd){this.s=snd;this.B={};this.V=new Map()}
  yukla(t){const o=this.B[t]??={};if(o.b||o.y||performance.now()<(o.t||0))return o.b;o.y=1;(async()=>{const r=await fetch(`./tovush/${t}.mp3`);if(!r.ok)throw 0;const d=await r.arrayBuffer(),O=window.OfflineAudioContext||window.webkitOfflineAudioContext;let c=this.s.a;try{c=new O(1,1,32000)}catch{}const b=await new Promise((y,x)=>c.decodeAudioData(d,y,x)),D=b.getChannelData(0);let i=0;while(i<9600&&Math.abs(D[i])<.03)i++;/* brauzerlar mp3 boshini turlicha suradi */o.d=i<9600?chek(i/b.sampleRate-.121,-.06,.06):0;o.b=b})().catch(()=>{o.t=performance.now()+20000}).finally(()=>{o.y=0});return null}
  // kim - 'men' yoki boshqa o'yinchi. Ovozi hali yuklanmagan bo'lsa null
  ovoz(kim,t){let v=this.V.get(kim);if(v&&v.t==t)return v;if(v)this.yop(kim);const a=this.s.a;if(!a||!this.yukla(t))return null;
    if(!this.lim){const l=this.lim=a.createDynamicsCompressor();l.threshold.value=-9;l.knee.value=8;l.ratio.value=9;l.attack.value=.004;l.release.value=.14;l.connect(this.s.eng)}
    const g=a.createGain(),p=this.s.pan(),f=a.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.Q.value=.6;f.frequency.value=1500;f.connect(g);g.connect(p);p.connect(this.lim);const po=a.createGain();po.connect(p);
    v={t,g,p,f,po,h:0,q:0,n:0,te:0,L:J[t].h.map(([b,l,r])=>{const s=a.createBufferSource(),w=a.createGain();w.gain.value=0;s.buffer=this.B[t].b;b+=this.B[t].d;s.loop=true;s.loopStart=b;s.loopEnd=b+l;s.connect(w);w.connect(f);s.start(0,b+Math.random()*l);return{r,s,w}})};this.V.set(kim,v);return v}
  yop(kim){const v=this.V.get(kim);if(!v)return;this.V.delete(kim);for(const l of v.L)l.s.stop();v.p.disconnect();for(const t in this.B)if(this.B[t].b&&![...this.V.values()].some(q=>q.t==t))delete this.B[t]}
  jim(){const a=this.s.a;for(const v of this.V.values()){v.g.gain.setTargetAtTime(0,a.currentTime,.06);v.te=v.n=v.q=0}}
  // rpm - o'yindagi aylanish, gaz 0..1, sir - g'ildirak bo'sh aylanishi 0..1, bal - balandlik, sh - uzatma almashdi
  yur(v,dt,{rpm,gaz,sir=0,bal=1,pan=0,sh=0}){const a=this.s.a,t=a.currentTime;if(a.state!='running'){v.n=0;return}const k=S[v.t];let R=k.i+Math.max(0,rpm-850)*k.k+sir*k.c*.22;if(R>k.c)R=k.c+(R-k.c)*.2;v.h+=(gaz-v.h)*(1-Math.exp(-dt*(gaz>v.h?14:9)));const h=v.h;v.R=R;
    // gaz bosib kelinib, birdan qo'yib yuborilsa: trubadan paqir-puqur
    if(gaz>.5){v.q=Math.min(1,v.q+dt*(R>k.c*.45?1.5:.35));v.n=0}else if(gaz<.15){if(v.q>.3&&R>k.c*.3){v.n=.75+v.q*1.15;v.kc=v.q;v.nt=t+.07}v.q=0}
    if(sh&&gaz>.6&&R>k.c*.5)this.pop(v,t+.05,bal*.55,.6);
    if(v.n>0){v.n-=dt;while(v.nt<t+.09&&v.n>0){const u=chek(v.n/1.4,.25,1);this.pop(v,Math.max(t,v.nt),bal*v.kc*(.35+.65*u)*(.55+Math.random()*.45),u);v.nt+=(.035+Math.random()*Math.random()*.19)/(.45+.55*u)}}
    if(t-v.te<.034)return;v.te=t;const s=(p,x,q=.04)=>p.setTargetAtTime(x,t,q),L=v.L;
    for(let i=0;i<L.length;i++){const l=L[i],o=L[i-1],n=L[i+1];let w;if(R<=l.r)w=o?Math.max(0,(R-o.r)/(l.r-o.r)):1;else w=n?Math.max(0,1-(R-l.r)/(n.r-l.r)):1;s(l.w.gain,Math.sin(w*Math.PI/2));s(l.s.playbackRate,chek(R/l.r,.45,1.9),.03)}
    s(v.f.frequency,Math.min(12000,(520+R*.34+h*(1500+R*1.05))*k.f));s(v.g.gain,bal*k.v*(.42+.50*h+.14*R/k.c)*(sh?.8:1));if(v.p.pan)s(v.p.pan,pan,.08)}
  pop(v,at,bal,kat){const P=J[v.t].p,i=Math.random()<.18+.34*kat?Math.random()*4|0:4+(Math.random()*4|0),[b,l]=P[i],a=this.s.a,s=a.createBufferSource(),g=a.createGain();s.buffer=this.B[v.t]?.b;if(!s.buffer)return;s.playbackRate.value=.82+Math.random()*.5;g.gain.value=bal*(i<4?1.15:1.0)*(S[v.t].p||1);s.connect(g);g.connect(v.po);s.onended=()=>g.disconnect();s.start(at,Math.max(0,b+this.B[v.t].d),l)}
}
