// Ovozli gaplar: tayyor yozuvlarni (ovoz/t*.js to'plamlari) yuklab, navbat bilan o'ynatadi. Ratsiya, telefon va karnay ohanglari shu yerda qo'shiladi.
import D from './ovoz/royxat.js';
const MAX=70;
export function makeOvoz(snd,ear){
  let xt=0;const O={uz:0,now:null,q:[],nq:null},C=new Map(),bus={};let tk=0;
  const flat=(l,o=[])=>{if(!l)return o;if(l.id&&l.t)o.push(l);else if(typeof l=='object')for(const k in l)flat(l[k],o);return o};
  const get=o=>{let p=C.get(o.id);if(p){C.delete(o.id);C.set(o.id,p);return p}const[k,i,n]=D[o.id];p=import(`./ovoz/t${k}.js`).then(m=>{const a=i%3,s=atob(m.default.slice((i-a)/3*4,Math.ceil((i+n)/3)*4)),b=new Uint8Array(n);for(let j=0;j<n;j++)b[j]=s.charCodeAt(a+j);return new Promise((y,x)=>snd.a.decodeAudioData(b.buffer,y,x))});p.catch(()=>{C.delete(o.id);if(++xt>2)O.uz=1});C.set(o.id,p);while(C.size>MAX)C.delete(C.keys().next().value);return p};
  const curve=(()=>{const c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*2.6);return c})();
  // ohang yo'llari: toza ovoz, telefon, ratsiya, karnay
  const path=fx=>{if(bus[fx])return bus[fx];const a=snd.a;if(!bus.out){const k=a.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;k.attack.value=.004;k.release.value=.16;const g=a.createGain();g.gain.value=1.9;g.connect(k);k.connect(snd.m);bus.out=g}
    const i=a.createGain(),f=(t,v,q=.7)=>{const b=a.createBiquadFilter();b.type=t;b.frequency.value=v;b.Q.value=q;return b},ch=(...n)=>{let p=i;for(const x of n){p.connect(x);p=x}p.connect(bus.out)},gn=v=>{const g=a.createGain();g.gain.value=v;return g};
    if(fx=='rat'){const w=a.createWaveShaper();w.curve=curve;ch(f('highpass',520),f('lowpass',2700),f('peaking',1500,1),w,f('lowpass',3100),gn(.46))}
    else if(fx=='tel')ch(f('highpass',380),f('lowpass',3200),gn(.95));
    else if(fx=='kar'){const w=a.createWaveShaper();w.curve=curve;const g=gn(.62),d=a.createDelay(.4),h=gn(.26);d.delayTime.value=.13;ch(f('highpass',420),f('lowpass',3900),w,g);g.connect(d);d.connect(h);h.connect(d);h.connect(bus.out)}
    else if(fx=='xona'){const d=a.createDelay(.3),h=gn(.20),l=f('lowpass',2400);d.delayTime.value=.047;ch();i.connect(d);d.connect(l);l.connect(h);h.connect(d);h.connect(bus.out)}
    else ch();return bus[fx]=i};
  O.ok=()=>!!snd.a&&!snd.mt&&!O.uz;O.has=o=>!!(o&&o.id&&D[o.id])&&O.ok();O.len=o=>D[o.id]?.[3]||1.2+o.t.length*.055;O.pre=l=>{if(O.ok())for(const o of flat(l))if(D[o.id])get(o)};
  const duck=v=>{if(!snd.a)return;const t=snd.a.currentTime;snd.eng.gain.setTargetAtTime(v?.5:1,t,.12);snd.mus?.gain.setTargetAtTime(v?.28:1,t,.15)};
  const hush=(w)=>{const n=O.now;if(!n)return;O.now=null;if(n.s){const t=snd.a.currentTime;n.g.gain.setTargetAtTime(0,t,.03);try{n.s.stop(t+.15)}catch{}}};
  // bitta gap; davomiyligini (soniya) qaytaradi, ovoz bo'lmasa 0
  O.play=(o,{fx='',at=null,vol=1,kind='gap'}={})=>{if(!O.has(o))return 0;hush();const n=O.now={o,kind,id:++tk,end:performance.now()/1000+D[o.id][3]+.05};duck(1);const t0=performance.now();
    get(o).then(b=>{if(O.now!=n)return;const late=(performance.now()-t0)/1000;if(late>4){O.now=null;return}n.end+=late;const a=snd.a,s=a.createBufferSource(),g=a.createGain();s.buffer=b;let v=vol,p=0;if(at&&ear){const e=ear(),dx=at[0]-e[0],dz=at[1]-e[1],d=Math.hypot(dx,dz);v*=Math.max(.35,Math.min(1,9/Math.max(6,d)));p=Math.max(-.6,Math.min(.6,(-dx*e[3]+dz*e[2])/Math.max(4,d)*.7))}
      g.gain.value=v;s.connect(g);if(p&&a.createStereoPanner){const q=a.createStereoPanner();q.pan.value=p;g.connect(q);q.connect(path(fx))}else g.connect(path(fx));let w=a.currentTime+.02;
      if(fx=='rat'){snd.burst(2300,.8,.20,.09);w+=.10;const z=a.createBufferSource(),h=a.createGain();z.buffer=snd.nb;z.loop=true;h.gain.value=.018;z.connect(h);h.connect(path('rat'));z.start(w);z.stop(w+b.duration+.08);setTimeout(()=>{if(O.now==n||!O.now)snd.burst(1800,.8,.16,.12)},(b.duration+.14)*1000)}
      s.start(w);n.s=s;n.g=g}).catch(()=>{if(O.now==n)O.now=null});return D[o.id][3]};
  O.busy=()=>!!O.now||O.q.length>0;O.stop=()=>{O.q=[];O.w=0;hush();duck(0)};
  // navigator: boshqa gap ketayotgan bo'lsa, biroz kutadi
  O.nav=(o,wait=2.5)=>{if(O.has(o))O.nq={o,t:wait}};
  O.tick=dt=>{if(!snd.a)return;if(O.now&&performance.now()/1000>O.now.end){O.now=null;if(!O.q.length)duck(0)}if(O.nq){if(!O.now&&!O.q.length){const o=O.nq.o;O.nq=null;O.play(o,{kind:'nav'})}else if((O.nq.t-=dt)<0)O.nq=null}};
  return O}
