/* Namanganliklar radiosi: jonli efir. Qayerda ekaningiz soatdan hisoblanadi, shuning uchun hamma o'yinchi bir vaqtda bir xil narsani eshitadi.
   Qo'shiqlar va boshlovchilar radio/*.mp3 da. O'yinchi qo'shgan qo'shiqlar faqat uning qurilmasida (IndexedDB) turadi va efir orasiga tushadi. */
import D from './radio/royxat.js';
export const NOM='Namanganliklar radiosi';
const OV=.35,S='radio/';
// q: qo'shiq, s: uning e'loni, n: Namangan haqida, y: yangiliklar, x: reklama
const EFIR='n0 n8 s1 q1 n1 s5 q5 y1 s2 q2 n2 x6 s6 q6 y2 sa q9 s3 q3 n3 s7 q7 n7 y3 s4 q4 n5 sb q10 x5 s8 q8 n6 y4 n4'.split(' ');
export const QOSHIQ={q1:'Gullar shahri',q2:'Tungi Namangan',q3:'Chorsu bozori',q4:'Afsonalar bog‘ida',q5:'Raqsga tush',q6:'Onlayn',q7:'Qaytib kel',q8:'Yozgi yo‘l',q9:'Namangan (Dadaxon Hasanov)',q10:'Namangan (Muzaffar)'};
const TUR={n:'Namangan haqida',s:'Navbatdagi qo‘shiq',y:'Yangiliklar',x:'Reklama',z:'Tezkor xabar'};
const SIL='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQgAAAAAAAAAAAAAAA==';
/* ---- O'z qo'shiqlari ombori ---- */
const ombor=()=>new Promise((y,x)=>{const r=indexedDB.open('namangandrive-radio',1);r.onupgradeneeded=()=>r.result.createObjectStore('fayl',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>y(r.result);r.onerror=()=>x(r.error)});
const ish=async(m,f)=>{const db=await ombor();try{return await new Promise((y,x)=>{const t=db.transaction('fayl',m),q=f(t.objectStore('fayl'));t.oncomplete=()=>y(q&&q.result);t.onerror=t.onabort=()=>x(t.error)})}finally{db.close()}};
export class Radio{
  constructor(s){this.s=s;this.i=0;this.v=0;this.oz=[];this.sh=0;this.k=-1;this.jim=0;this.nav=null;this.oxir=0;this.onUI=()=>{};this.band=()=>false;
    this.hozir=()=>Date.now()/1000;document.addEventListener('visibilitychange',()=>{if(document.hidden){this.sust();if(this.qo?.on){this.hofiz(-1);this.qo.el.pause()}}});ish('readonly',o=>o.getAll()).then(l=>{this.oz=l.map(f=>({id:f.id,nom:f.nom,b:f.b}));this.onUI()},()=>{})}
  royx(){if(!this.L){this.L=EFIR.filter(i=>D.d[i]);this.T=[];let t=0;for(const i of this.L){this.T.push(t);t+=D.d[i]-OV}this.U=t}return this.L}
  // hozir nima ketyapti: [tartib, ichidagi soniya]
  joy(){const L=this.royx(),p=((this.hozir()-this.sh)%this.U+this.U)%this.U;let i=L.length-1;while(i>0&&this.T[i]>p)i--;return[i,p-this.T[i]]}
  // ovoz yo'li: ikki pleyer navbat bilan + tezkor xabar uchun uchinchisi
  tayyor(){if(this.e||!this.s.a)return!!this.e;const a=this.s.a;this.lp=a.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=18000;this.lp.Q.value=.4;this.g=a.createGain();this.g.gain.value=0;this.lp.connect(this.g);this.g.connect(this.s.mus);this.mg=a.createGain();this.mg.connect(this.lp);
    this.e=[0,1,2].map(k=>{const el=new Audio();el.preload='auto';el.playsInline=true;const n=a.createMediaElementSource(el),g=a.createGain();n.connect(g);g.connect(k<2?this.mg:this.lp);el.G=g;el.onerror=()=>{if(el.src&&!el.src.startsWith('data:')&&el.nom){el.xato=1}};return el});{const el=new Audio();el.preload='auto';el.playsInline=true;const n=a.createMediaElementSource(el),g=a.createGain();g.gain.value=0;n.connect(g);g.connect(this.s.m);this.qo={el,g,on:0};/* yuklanmay qolsa, 5 soniyadan keyin qayta urinadi */el.onerror=()=>{const n=el.nom;if(n)setTimeout(()=>{if(el.nom==n)el.nom=''},5000)}}this.c=0;return true}
  // telefon brauzerlari pleyerni faqat bosish paytida ochadi
  och(){if(!this.tayyor()||this.ochiq)return;this.ochiq=1;for(const el of this.e){el.src=SIL;el.play()?.catch(e=>{if(e?.name=='NotAllowedError')this.ochiq=0})}{const el=this.qo.el;if(!el.nom){el.src=SIL;el.play()?.catch(()=>{})}}}
  set(i){this.i=i?1:0;if(!this.i){this.toxta();this.navbat=null}else{this.och();this.k=-1}this.onUI()}
  toxta(){if(!this.e)return;for(const el of this.e)el.pause();this.k=-1;this.zon=0;this.zp=null;this.zt=0;this.duck(0)}
  // eshitilmay qolganda: efir uziladi (qaytganda soat bo'yicha davom etadi), o'z qo'shig'i esa turgan joyida to'xtab turadi
  sust(){if(!this.e)return;const el=this.e[this.c];if(!this.zp)return this.toxta();if(!el.paused){el.pause();this.e[2].pause();this.zon=0;this.duck(0);this.zt=1}}
  yukla(el,nom,url,t=0){el.nom=nom;el.xato=0;if(el.url){URL.revokeObjectURL(el.url);el.url=null}el.G.gain.cancelScheduledValues(0);el.G.gain.value=1;el.src=url;if(url.startsWith('blob:'))el.url=url;if(t>.4){const q=()=>{try{el.currentTime=t}catch{}};el.readyState>0?q():el.addEventListener('loadedmetadata',q,{once:true})}}
  chal(el){const p=el.play();this.kut=0;p?.catch(e=>{if(e?.name=='NotAllowedError')this.kut=1})}
  id(i){const L=this.royx();return L[(i%L.length+L.length)%L.length]}
  // efirga ulanish: soat bo'yicha turgan joyidan
  ula(){const[i,t]=this.joy(),n=this.id(i);this.k=i;this.zp=null;const el=this.e[this.c],o=this.e[1-this.c];o.pause();this.yukla(el,n,S+n+'.mp3',t);this.kel=t;this.chal(el);this.yukla(o,this.id(i+1),S+this.id(i+1)+'.mp3');this.onUI()}
  // keyingi bo'lak; qo'shiqdan keyin o'yinchining o'z qo'shig'i navbati
  keyin(){const a=this.s.a,t=a.currentTime,old=this.e[this.c];old.G.gain.setTargetAtTime(0,t,.12);setTimeout(()=>{if(old!==this.e[this.c])old.pause()},700);this.c=1-this.c;const el=this.e[this.c];
    if(this.zp){const q=this.zp.l.shift();if(q){this.ozChal(el,q);return}this.sh+=this.hozir()-this.zp.t0;this.zp=null;this.k=this.zk;this.davom(el);return}
    if(old.nom?.[0]=='q'&&this.oz.length){this.on=((this.on??-1)+1)%this.oz.length;const o=this.oz[this.on],l=[{o}];if(D.d.s9&&(this.s9=(this.s9||0)+1)%3==1)l.unshift({n:'s9'});this.zp={l,t0:this.hozir()};this.zk=this.k;this.ozChal(el,l.shift());return}
    this.davom(el)}
  ozChal(el,q){el.oz=q.o||null;this.yukla(el,q.n||'o',q.n?S+q.n+'.mp3':URL.createObjectURL(q.o.b));this.chal(el);this.onUI()}
  davom(el){el.oz=null;const L=this.royx();this.k=(this.k+1)%L.length;const n=this.id(this.k);if(el.nom!=n||el.xato)this.yukla(el,n,S+n+'.mp3');el.G.gain.cancelScheduledValues(0);el.G.gain.value=1;
    // hamma bilan bir vaqtda bo'lsin: 2 soniyadan ko'p farq bo'lsa, soatga to'g'rilanadi
    const p=((this.hozir()-this.sh-this.T[this.k])%this.U+this.U*1.5)%this.U-this.U/2;if(Math.abs(p)>2)return this.ula();
    this.chal(el);const o=this.e[1-this.c],m=this.id(this.k+1);setTimeout(()=>{if(this.i&&o!==this.e[this.c]&&!this.zp)this.yukla(o,m,S+m+'.mp3')},900);this.onUI()}
  // hozir radioda odam gapiryaptimi (boshlovchi, yangilik, reklama yoki tezkor xabar)
  gapda(){if(!this.i||!this.e)return false;if(this.zon)return true;const n=this.e[this.c].nom;return!!n&&'nsyx'.includes(n[0])}
  duck(v){if(this.mg)this.mg.gain.setTargetAtTime(v?.16:1,this.s.a.currentTime,v?.18:.5)}
  // o'yindagi voqea: qulay payt kelganda musiqa ustidan aytiladi
  xabar(n,{kech=3,oxir=60,oraliq=240}={}){const t=this.hozir();if(!this.i||!D.d[n]||(this.bo??={})[n]>t-oraliq)return;if(this.navbat&&this.navbat.n!=n&&this.navbat.oxir>t&&n!='zu')return;this.navbat={n,vaqt:t+kech,oxir:t+oxir}}
  /* har kadrda: v - eshitilish (0..1), bo'g'iq - mashina tashqarisidan */
  tick(dt,v,pauza){this.v=v;if(pauza&&this.qo?.on)this.hofiz(-1);if(!this.i||!this.e)return;const a=this.s.a,t=a.currentTime;if((this.gt=(this.gt||0)-dt)<0){this.gt=.12;const y=pauza?0:v;this.g.gain.setTargetAtTime(y*1.45,t,.12);this.lp.frequency.setTargetAtTime(v>.9?18000:420+v*900,t,.12)}
    this.jim=v>0&&!pauza?0:this.jim+dt;if(this.jim>1.2){if(this.k>=0||this.zp)this.sust();return}if(v<=0||pauza)return;
    const el=this.e[this.c];if(this.kut||this.qayta>this.hozir())return;if(el.xato&&!this.zp){el.xato=0;this.k=-1;this.qayta=this.hozir()+8;return}
    if(this.zp){if(this.zt){this.zt=0;this.chal(el)}if(el.ended||el.xato||el.duration&&el.currentTime>el.duration-.12)this.keyin()}
    else if(this.k<0)this.ula();
    else{const d=D.d[el.nom]||1;if(el.ended||el.currentTime>d-OV)this.keyin()}
    const q=this.navbat,h=this.hozir(),z=this.e[2];if(this.zon){if(z.ended||z.xato||h>this.zon){this.zon=0;z.pause();this.duck(0);this.onUI()}}
    else if(q){if(h>q.oxir)this.navbat=null;else if(h>q.vaqt&&v>.9&&!this.band()&&el.nom?.[0]!='y'){this.navbat=null;this.bo[q.n]=h;this.duck(1);this.yukla(z,q.n,S+q.n+'.mp3');this.chal(z);this.zon=h+D.d[q.n]+3;this.onUI()}}}
  /* Qamoqxonadagi hofizning qo'shig'i: radiodan alohida pleyer. t - hozir qo'shiqning qaysi soniyasi (soat bo'yicha, kameradagilarda bir xil), v - balandligi. t<0: to'xtaydi */
  hofizOl(url){if(!this.tayyor())return;const el=this.qo.el;if(el.nom!=url){el.nom=url;el.src=url;el.load();this.qo.s=this.qo.p=0}}
  hofiz(t,v=1){const q=this.qo;if(!q||!this.s.a)return;const now=this.s.a.currentTime,ms=performance.now(),el=q.el;
    if(t<0){if(q.on){q.on=0;q.g.gain.setTargetAtTime(0,now,.22);clearTimeout(q.T);q.T=setTimeout(()=>{if(!q.on)el.pause()},1100)}return}
    if(!q.on){q.on=1;clearTimeout(q.T);q.s=0;q.p=0}
    if(el.readyState>0&&!el.seeking&&Math.abs(el.currentTime-t)>(q.s?1.2:.35)&&ms-(q.s||0)>2500){q.s=ms;try{el.currentTime=t}catch{}}
    if(el.paused&&!q.k&&!document.hidden&&ms-(q.p||0)>700){q.p=ms;el.play()?.catch(e=>{if(e?.name=='NotAllowedError')q.k=1})}
    if((q.gt||0)<ms){q.gt=ms+100;q.g.gain.setTargetAtTime(v,now,.15)}}
  bosildi(){if(this.qo?.k){this.qo.k=0;this.qo.p=0;if(this.qo.on)this.qo.el.play()?.catch(()=>{this.qo.k=1})}if(this.i&&this.kut){this.kut=0;if(this.zp)this.chal(this.e[this.c]);else this.k=-1}}
  sarlavha(){if(!this.i)return'O‘chiq';const el=this.e?.[this.c];if(this.zon)return TUR.z;if(!el||this.k<0&&!this.zp)return'Jonli efir';if(el.oz)return el.oz.nom;return QOSHIQ[el.nom]||(el.nom?.[0]=='s'&&QOSHIQ[{sa:'q9',sb:'q10'}[el.nom]||'q'+el.nom[1]])||TUR[el.nom?.[0]]||'Jonli efir'}
  async qosh(f){let n=0,k=0;for(const x of f){if(this.oz.length>=40||x.size>60e6||!/^audio\//.test(x.type)&&!/\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(x.name)){k++;continue}const o={nom:x.name.replace(/\.[^.]+$/,'').replace(/_/g,' ').slice(0,80),b:new Blob([await x.arrayBuffer()],{type:x.type||'audio/mpeg'})};try{o.id=await ish('readwrite',s=>s.add({nom:o.nom,b:o.b}))}catch{o.id=-Math.random();o.vaqt=1}this.oz.push(o);n++}this.onUI();return[n,k]}
  async ol(id){this.oz=this.oz.filter(o=>o.id!==id);this.onUI();if(id>0)await ish('readwrite',s=>s.delete(id)).catch(()=>{})}
}
