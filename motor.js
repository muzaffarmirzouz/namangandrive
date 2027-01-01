// Porshcha, Bemve va Boy Aka motori: haqiqiy Porsche, BMW va Mercedes-AMG (G63) yozuvlaridan yasalgan halqalar (yasa/motor.py, manbalari CREDITS.md da).
// Fayl faqat shu mashina minilganda yoki yaqinda boshqa o'yinchi shunday mashinada yurganda yuklanadi (har biri 110 KB gacha, ochilganda taxminan 1 MB).
// h - halqalar: [boshi, uzunligi, aylanishi]
const J={
 porsh:{h:[[0.21,1.26235,1180],[1.77235,0.43152,2470],[2.50387,0.45629,3464],[3.26017,1.34029,5193],[4.90046,1.28692,7200]]},
 x6:{h:[[0.21,2.06083,757],[2.57083,1.36596,2050],[4.23679,0.6719,3500],[5.20869,1.07796,4700],[6.58665,1.37281,6200]]},
 g900:{h:[[0.21,1.54333,700],[2.05333,1.27638,1600],[3.62971,1.13219,2400],[5.0619,0.8689,3450],[6.23079,1.07504,4800],[7.60583,1.3826,6250]]}};
// i - salt yurish, k - o'yindagi aylanishni haqiqiysiga o'tkazish, c - eng yuqorisi, f - tiniqligi, v - balandligi
const S={porsh:{i:1180,k:1.72,c:8100,f:1.15,v:1},x6:{i:757,k:1.40,c:6600,f:1.05,v:1.22},g900:{i:700,k:1.14,c:6400,f:1.05,v:1.2}};
export const OVOZ=t=>!!S[t];// haqiqiy motor yozuvi bor mashina
const chek=(x,a,b)=>x<a?a:x>b?b:x;
export class Motor{
  constructor(snd){this.s=snd;this.B={};this.V=new Map()}
  yukla(t){const o=this.B[t]??={};if(o.b||o.y||performance.now()<(o.t||0))return o.b;o.y=1;(async()=>{const r=await fetch(`./tovush/${t}.mp3`);if(!r.ok)throw 0;const d=await r.arrayBuffer(),O=window.OfflineAudioContext||window.webkitOfflineAudioContext;let c=this.s.a;try{c=new O(1,1,32000)}catch{}const b=await new Promise((y,x)=>c.decodeAudioData(d,y,x)),D=b.getChannelData(0);let i=0;while(i<9600&&Math.abs(D[i])<.03)i++;/* brauzerlar mp3 boshini turlicha suradi */o.d=i<9600?chek(i/b.sampleRate-.121,-.06,.06):0;o.b=b})().catch(()=>{o.t=performance.now()+20000}).finally(()=>{o.y=0});return null}
  // kim - 'men' yoki boshqa o'yinchi. Ovozi hali yuklanmagan bo'lsa null
  ovoz(kim,t){let v=this.V.get(kim);if(v&&v.t==t)return v;if(v)this.yop(kim);const a=this.s.a;if(!a||!this.yukla(t))return null;
    if(!this.lim){const l=this.lim=a.createDynamicsCompressor();l.threshold.value=-9;l.knee.value=8;l.ratio.value=9;l.attack.value=.004;l.release.value=.14;l.connect(this.s.eng)}
    const g=a.createGain(),p=this.s.pan(),f=a.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.Q.value=.6;f.frequency.value=1500;f.connect(g);g.connect(p);p.connect(this.lim);
    v={t,g,p,f,h:0,te:0,L:J[t].h.map(([b,l,r])=>{const s=a.createBufferSource(),w=a.createGain();w.gain.value=0;s.buffer=this.B[t].b;b+=this.B[t].d;s.loop=true;s.loopStart=b;s.loopEnd=b+l;s.connect(w);w.connect(f);s.start(0,b+Math.random()*l);return{r,s,w}})};this.V.set(kim,v);return v}
  yop(kim){const v=this.V.get(kim);if(!v)return;this.V.delete(kim);for(const l of v.L)l.s.stop();v.p.disconnect();for(const t in this.B)if(this.B[t].b&&![...this.V.values()].some(q=>q.t==t))delete this.B[t]}
  jim(){const a=this.s.a;for(const v of this.V.values()){v.g.gain.setTargetAtTime(0,a.currentTime,.06);v.te=0}}
  // rpm - o'yindagi aylanish, gaz 0..1, sir - g'ildirak bo'sh aylanishi 0..1, bal - balandlik, sh - uzatma almashdi
  yur(v,dt,{rpm,gaz,sir=0,bal=1,pan=0,sh=0}){const a=this.s.a,t=a.currentTime;if(a.state!='running')return;const k=S[v.t];let R=k.i+Math.max(0,rpm-850)*k.k+sir*k.c*.22;if(R>k.c)R=k.c+(R-k.c)*.2;v.h+=(gaz-v.h)*(1-Math.exp(-dt*(gaz>v.h?14:9)));const h=v.h;v.R=R;
    if(t-v.te<.034)return;v.te=t;const s=(p,x,q=.04)=>p.setTargetAtTime(x,t,q),L=v.L;
    for(let i=0;i<L.length;i++){const l=L[i],o=L[i-1],n=L[i+1];let w;if(R<=l.r)w=o?Math.max(0,(R-o.r)/(l.r-o.r)):1;else w=n?Math.max(0,1-(R-l.r)/(n.r-l.r)):1;s(l.w.gain,Math.sin(w*Math.PI/2));s(l.s.playbackRate,chek(R/l.r,.45,1.9),.03)}
    s(v.f.frequency,Math.min(12000,(520+R*.34+h*(1500+R*1.05))*k.f));s(v.g.gain,bal*k.v*(.42+.50*h+.14*R/k.c)*(sh?.8:1));if(v.p.pan)s(v.p.pan,pan,.08)}
}
