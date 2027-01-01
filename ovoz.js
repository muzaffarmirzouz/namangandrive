// Ovozli gaplar: tayyor yozuvlarni (ovoz/t*.js to'plamlari) yuklab, navbat bilan o'ynatadi. Ratsiya, telefon va karnay ohanglari shu yerda qo'shiladi.
import D from './ovoz/royxat.js';
import {SIQ} from './siq.js';
import {mos} from './gaplar.js'; // ayol personajda gapning unga mos yozuvi olinadi
// iPhone'da xotira tejaladi: ochilgan gaplardan faqat oxirgilari turadi, to'plamlar matn emas, baytlar holida (2 MB gacha) saqlanadi
const MAX=SIQ?8:70;
export function makeOvoz(snd,ear){
  let xt=0,dk=0,dkT=0;const O={uz:0,now:null,q:[],nq:null},C=new Map(),bus={};let tk=0;
  const flat=(l,o=[])=>{if(!l)return o;if(l.id&&l.t)o.push(l);else if(typeof l=='object')for(const k in l)flat(l[k],o);return o};
  const TP=new Map,toplam=k=>{let p=TP.get(k);if(p){TP.delete(k);TP.set(k,p);return p}p=fetch(`./ovoz/t${k}.js`).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{const s=atob(t.slice(t.indexOf('"')+1,t.lastIndexOf('"'))),b=new Uint8Array(s.length);for(let j=0;j<b.length;j++)b[j]=s.charCodeAt(j);return b});p.catch(()=>TP.delete(k));TP.set(k,p);while(TP.size>8)TP.delete(TP.keys().next().value);return p};
  const bayt=async([k,i,n])=>{if(SIQ)return(await toplam(k)).slice(i,i+n);const m=await import(`./ovoz/t${k}.js`),a=i%3,s=atob(m.default.slice((i-a)/3*4,Math.ceil((i+n)/3)*4)),b=new Uint8Array(n);for(let j=0;j<n;j++)b[j]=s.charCodeAt(a+j);return b};
  const get=o=>{let p=C.get(o.id);if(p){C.delete(o.id);C.set(o.id,p);return p}p=bayt(D[o.id]).then(b=>new Promise((y,x)=>snd.a.decodeAudioData(b.buffer,y,x)));p.catch(()=>{C.delete(o.id);if(++xt>2)O.uz=1});C.set(o.id,p);while(C.size>MAX)C.delete(C.keys().next().value);return p};
  const curve=(()=>{const c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*2.6);return c})();
  // ohang yo'llari: toza ovoz, telefon, ratsiya, karnay
  const path=fx=>{if(bus[fx])return bus[fx];const a=snd.a;if(!bus.out){const k=a.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;k.attack.value=.004;k.release.value=.16;const g=a.createGain();g.gain.value=1.9;g.connect(k);k.connect(snd.m);bus.out=g}
    const i=a.createGain(),f=(t,v,q=.7)=>{const b=a.createBiquadFilter();b.type=t;b.frequency.value=v;b.Q.value=q;return b},ch=(...n)=>{let p=i;for(const x of n){p.connect(x);p=x}p.connect(bus.out)},gn=v=>{const g=a.createGain();g.gain.value=v;return g};
    if(fx=='rat'){const w=a.createWaveShaper();w.curve=curve;ch(f('highpass',520),f('lowpass',2700),f('peaking',1500,1),w,f('lowpass',3100),gn(.46))}
    else if(fx=='tel')ch(f('highpass',380),f('lowpass',3200),gn(.95));
    else if(fx=='kar'){const w=a.createWaveShaper();w.curve=curve;const g=gn(.62),d=a.createDelay(.4),h=gn(.26);d.delayTime.value=.13;ch(f('highpass',420),f('lowpass',3900),w,g);g.connect(d);d.connect(h);h.connect(d);h.connect(bus.out)}
    else if(fx=='xona'){const d=a.createDelay(.3),h=gn(.20),l=f('lowpass',2400);d.delayTime.value=.047;ch();i.connect(d);d.connect(l);l.connect(h);h.connect(d);h.connect(bus.out)}
    else ch();return bus[fx]=i};
  O.ok=()=>!!snd.a&&!snd.mt&&!O.uz;O.has=o=>!!((o=mos(o))&&o.id&&D[o.id])&&O.ok();O.len=o=>{o=mos(o);return D[o.id]?.[3]||1.2+o.t.length*.055};O.pre=l=>{if(O.ok())for(const o of flat(l).map(mos))if(D[o.id])SIQ?toplam(D[o.id][0]).catch(()=>{}):get(o)};
  // gap ketayotganda radio: 1 - musiqa zo'rg'a eshitilib turadi, 2 - radioda ham gapirishyapti, u butunlay jim bo'ladi (ikki kishi baravar gapirmasin)
  const duck=v=>{if(dk==v||!snd.a)return;const t=snd.a.currentTime;snd.eng.gain.setTargetAtTime(v?.5:1,t,.12);snd.sirGap(!!v);snd.mus?.gain.setTargetAtTime([1,.07,0][v],t,v?.06:.4);dk=v};O.radGap=()=>0;
  // to'xtatish: gap ham, uning ratsiya shovqini ham birga o'chadi
  const hush=()=>{const n=O.now;if(!n)return;O.now=null;n.uz=1;if(n.s){const a=snd.a,t=a.state=='running'?a.currentTime+.15:0;n.g.gain.setTargetAtTime(0,a.currentTime,.03);for(const s of[n.s,n.z])try{s?.stop(t)}catch{}}};
  // yuklanmagan gap: ovozi o'rniga matni chiqadi
  const xato=n=>{if(O.now!=n)return;O.now=null;O.matn?.(n.o,n.kind)};
  // yozuv hali yuklanyaptimi (navbat shu paytda kutadi, aks holda gap yarmida uziladi)
  O.kut=()=>!!O.now&&!O.now.s;
  // bitta gap; davomiyligini (soniya) qaytaradi, ovoz bo'lmasa 0
  O.play=(o,{fx='',at=null,vol=1,kind='gap'}={})=>{if(!O.has(o))return 0;o=mos(o);hush();const n=O.now={o,kind,id:++tk,t0:performance.now()/1000,end:0};duck(O.radGap()?2:1);
    get(o).then(b=>{if(O.now!=n)return;n.end=performance.now()/1000+D[o.id][3]+.05;const a=snd.a,s=a.createBufferSource(),g=a.createGain();s.buffer=b;let v=vol,p=0;if(at&&ear){const e=ear(),dx=at[0]-e[0],dz=at[1]-e[1],d=Math.hypot(dx,dz);v*=Math.max(.35,Math.min(1,9/Math.max(6,d)));p=Math.max(-.6,Math.min(.6,(-dx*e[3]+dz*e[2])/Math.max(4,d)*.7))}
      g.gain.value=v;s.connect(g);if(p&&a.createStereoPanner){const q=a.createStereoPanner();q.pan.value=p;g.connect(q);q.connect(path(fx))}else g.connect(path(fx));let w=a.currentTime+.02;
      if(fx=='rat'){snd.burst(2300,.8,.20,.09);w+=.10;n.end+=.1;const z=n.z=a.createBufferSource(),h=a.createGain();z.buffer=snd.nb;z.loop=true;h.gain.value=.018;z.connect(h);h.connect(path('rat'));z.start(w);z.stop(w+b.duration+.08);setTimeout(()=>{if(!n.uz&&(O.now==n||!O.now))snd.burst(1800,.8,.16,.12)},(b.duration+.14)*1000)}
      s.start(w);n.s=s;n.g=g}).catch(()=>xato(n));return D[o.id][3]};
  O.busy=()=>!!O.now||O.q.length>0;O.stop=()=>{O.q=[];O.w=0;hush();dkT=0};
  // navigator: boshqa gap ketayotgan bo'lsa, biroz kutadi
  O.nav=(o,wait=2.5)=>{if(!O.sokin?.()&&O.has(o))O.nq={o,t:wait}};
  O.tick=dt=>{if(!snd.a)return;const t=performance.now()/1000,n=O.now;if(n&&!n.s){if(t-n.t0>4)xato(n)}else if(n&&t>n.end)O.now=null;if(O.now||O.q.length){dkT=.45;duck(O.radGap()?2:1)}else if((dkT-=dt)<=0)duck(0);if(O.nq&&O.sokin?.())O.nq=null;if(O.nq){if(!O.now&&!O.q.length){const o=O.nq.o;O.nq=null;O.play(o,{kind:'nav'})}else if((O.nq.t-=dt)<0)O.nq=null}};
  return O}
