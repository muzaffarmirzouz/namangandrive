// Yo'l to'silganda oddiy mashinalar aylanib o'tadi va bir-birining ichiga kirmaydi
import {obb} from './urish.js';
const kes=(x,a,b)=>x<a?a:x>b?b:x;
export const OG=.75; // sekin yurganda yon siljish: 1 metr yurishga necha metr
export function makeAylan({near,R:project,at}){
  // kuzovning yarim uzunligi va yarim eni
  const yl=q=>q.bus?5.1:q.gz||q.cr||q.odam?.35:(q.S0?.L||q.ud?.S?.L||q.len||4.5)/2,yw=q=>q.bus?1.25:q.gz||q.cr||q.odam?.35:Math.min(1.9,q.S0?.W||q.ud?.S?.W||1.76)/2;
  // yo'lni to'sib turgan narsami (navbatda yoki svetoforda turgan mashina emas)
  const turgan=o=>{for(let i=0;o&&i<14;i++){if(o.gz||o.cr)return false;if(o.T?.s.ro)return o.v<2.5;/* Pahlavon metani ikki qatorli ko'chada: navbat sekin surilsa ham yonidan o'tiladi */if(o.tt!==undefined)return o.tt>1.6;if(o.so)return Math.abs(o.v||0)<.5;if(o.off)return false;if(o.dtp||o.hit>0||o.bus&&o.bt!==undefined)return true;if(o.v>.6||o.qy>0/* qizilda turibdi yoki yashil endi yondi */)return false;if(o.wait>45)return true;o=o.bk}return false};
  // yo'nalish o'qiga nisbatan atrofdagi narsalar: oldinga f, yonga l, shu o'qdagi yarim o'lchamlari
  function atrof(q,OL,uz){const r=q.r,p=r.at(q.s),b=r.at(Math.min(r.len,q.s+1.6)),a=r.at(Math.max(0,q.s-1.6)),h=Math.atan2(b.z-a.z,b.x-a.x),L=[];for(const o of OL){if(o==q||o.off||o.x===undefined||o.yoq)continue;const X=o.x-p.x,Z=o.z-p.z;if(X>uz||X<-uz||Z>uz||Z<-uz||Math.abs((o.y||0)-(q.y||0))>2)continue;
      // egri ko'chada ham to'g'ri chiqishi uchun yaqin nuqta bo'yicha
      let f=X*Math.cos(h)+Z*Math.sin(h),H=h,l=-X*Math.sin(h)+Z*Math.cos(h);if(f>5){const u=Math.min(r.len-2,q.s+f),c=r.at(u),d=r.at(u+1.5);H=Math.atan2(d.z-c.z,d.x-c.x);const g=(o.x-c.x)*Math.cos(H)+(o.z-c.z)*Math.sin(H);l=-(o.x-c.x)*Math.sin(H)+(o.z-c.z)*Math.cos(H);f=u-q.s+g}
      const d=(o.h||0)-H,C=Math.abs(Math.cos(d)),S=Math.abs(Math.sin(d)),A=yl(o),B=yw(o);L.push({o,f,l,v:(o.v||0)*Math.cos(d),a:A*C+B*S,b:A*S+B*C,t:o.ay?o.ay.o-(o.o||0):0})}return L}
  // bo'sh qatorni qidiradi. Qaytaradi: yo'nalish o'qidan necha metr yonga
  function izla(q,OL,to,maj){const L=atrof(q,OL,62),o0=q.o||0,W=yw(q),A=yl(q),r=q.r,T=L.find(e=>e.o==to);if(!T)return null;const uz=Math.min(34,Math.max(20,T.f+T.a+A+5)),ks=q.bus?.55:OG;
    const C=[];for(let d=.4;d<=7.2;d+=.4)C.push(d,-d);let e=null,bn=1e9;
    for(const d of C){const o=o0+d;if(Math.abs(o)>9.5)continue;let ok=1;
      for(const k of L){const kn=W+k.b+(k.o.gz||k.o.cr||k.o.odam?.45:.28),yo=k.v>2.5&&k.f>4,bor=Math.min(Math.abs(k.l-o),Math.abs(k.l+k.t-o));
        if(k.v<-1.5&&k.f>0){if(bor<kn+.3&&k.f<62)ok=0;continue}
        if(k.f+k.a<-A+.3&&(k.v<1||k.f<-A-k.a-4-Math.max(0,k.v-q.v)*2.2)||k.f-k.a>uz||yo)continue;
        if(bor<kn){ok=0;break}
        // siljib ulgurmasdan urilib qoladimi: burilishga joy bormi
        const g=k.f-k.a-A;if(g>-1&&Math.abs(k.l-o0)<kn){const sj=kn+Math.sign(d)*(k.l-o0);if(sj>ks*(Math.max(0,g)+.9)){ok=0;break}}
        if(k!=T&&g>-1){const y=o0+Math.sign(d)*Math.min(Math.abs(d),ks*Math.max(0,k.f-k.a));if(Math.abs(k.l-y)<kn*.92){ok=0;break}}
        // yonida turgan mashinaning ustidan o'tib ketmasin
        if(g<=-1&&k.f+k.a>-A&&(k.l-o0)*d>0&&Math.abs(k.l-o0)<Math.abs(d)+kn){ok=0;break}}
      if(!ok)continue;let nx=Math.abs(d),chap=0;
      for(let u=3;u<=uz;u+=3){if(q.s+u>r.len-3)break;const p=r.at(q.s+u),b=r.at(q.s+u+1.2),m=Math.hypot(b.x-p.x,b.z-p.z)||1,x=p.x-(b.z-p.z)/m*o,z=p.z+(b.x-p.x)/m*o,n=near(x,z);if(n.d>-W-.12||!n.r){ok=0;break}
        if(!n.r.one&&!n.r.lk){const j=project(n.r,x,z),w=at(n.r,j.s),c=Math.sign((b.x-p.x)*w.dx+(b.z-p.z)*w.dz);if(j.o*c<W-.2)chap=1}}
      if(!ok)continue;
      // qarama-qarshi tomonga faqat u yoq uzoqqacha bo'sh bo'lsa chiqadi
      if(chap){if(q.bus||L.some(k=>k.v<-1&&k.f>-4&&Math.abs(k.l-o)<3.6))continue;nx+=6}
      if(nx<bn){bn=nx;e={o,chap}}}
    return e}
  // o'z qatoriga qaytsa bo'ladimi
  const qayt=(q,OL)=>{const o0=q.o||0,W=yw(q),A=yl(q);if(Math.abs(o0)<.3)return true;for(const k of atrof(q,OL,36)){const lo=Math.min(0,o0)-W-k.b-.25,hi=Math.max(0,o0)+W+k.b+.25;if(k.l<lo||k.l>hi||Math.abs(k.l-o0)<Math.abs(k.l)&&Math.abs(k.l-o0)<1.2&&k.f>0)continue;if(k.f+k.a>-A-1.5-Math.max(0,k.v-q.v)*1.5&&k.f-k.a<A+(k.v>3?5:15))return false}return true};
  // tashqaridan kelib urilgan (boshqa o'yinchi, militsiya) mashinadan oddiy mashina chetga suriladi
  function itar(q,o,dt,band){const r=obb(q.x,q.z,q.h,yl(q),yw(q),o.x,o.z,o.h||0,yl(o),yw(o));if(!r||r[2]<.05)return 0;const K=q.kn??={x:0,z:0,h:0,vx:0,vz:0,w:0},m=Math.min(r[2],3.2*dt),x=K.x+r[0]*m,z=K.z+r[1]*m;if(Math.hypot(x,z)<3.2&&!band(q.x+r[0]*m,q.z+r[1]*m)){K.x=x;K.z=z;q.x+=r[0]*m;q.z+=r[1]*m}return r[2]}
  return{yl,yw,turgan,izla,qayt,itar,kes}}
