// Boshlash joyi. Avto ("Tasodifiy joy"): shaharning nomi bor joylari atrofi 400 metrli kataklarga bo'linadi, avval katak, keyin undagi yo'l nuqtasi tasodifiy olinadi.
// Shuning uchun yo'llari zich markaz ham, chetdagi dahalar ham teng: hamma butun shaharga bir tekis tarqaladi. Yangi daha qurilsa, nomlari (nomlar.js) orqali o'zi qo'shiladi.
// Joy tanlangan bo'lsa: o'sha joyning o'zi, band bo'lsa sal nariroq
import {ichida} from './chegara.js';
// [kalit, tugmadagi nomi, to'liq nomi, x, z, birinchi halqa: berilsa, avval shu masofada joy qidiriladi]
const TAN=[['bozor','Yangi bozor','Yangi bozor',-191,47],['fav','Favvora','Favvora maydoni',514,789],['park','Afsonalar','Afsonalar vodiysi',-2216,134],['mas','Masjid','Qosimxon masjidi',-1489,618],['chorsu','Chorsu','Chorsu',3161,476],['sardoba','Sardoba','Sardoba bozori',2247,1677],
  ['pah','Pahlavon','Pahlavon',-2110,-90],['xam','Xamrox ko‘chasi','Xamrox ko‘chasi',2790,-370],['goz','Go‘zal dahasi','Go‘zal dahasi',1600,-1600],['orom','Oromgoh dahasi','Oromgoh dahasi',-800,-1970],['jahon','Jahon bozori','Jahon bozori',6060,3400],['aero','Namangan aeroporti','Namangan aeroporti',-5516,2503,75]];
export const JOYN={tas:'Tasodifiy joy',...Object.fromEntries(TAN.map(t=>[t[0],t[1]]))};
const UZOQ=450,KATAK=400,ORA=14,HALQA=[160,260,UZOQ],clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),taxm=L=>L[Math.random()*L.length|0];
// joylar - shahardagi nomlar, sigadi(x,z,h) - kuzov devorga tegmaydimi
export function makeBoshjoy({R,at,near,inJ,sigadi,joylar}){let N=null;
  const nuqtalar=()=>{if(N)return N;const A=[...TAN.map(t=>[t[2],t[3],t[4]]),...joylar().filter(j=>j.t&&!/shoxobcha|metan|jarima|bo‘limi/i.test(j.n)).map(j=>[j.n,j.x,j.z])],K=new Map,Y=new Map,uya=v=>Math.floor(v/UZOQ);N={K:[],T:{}};for(const t of TAN)N.T[t[0]]=[];
    for(const a of A){const k=uya(a[1])*999+uya(a[2]);(Y.get(k)||Y.set(k,[]).get(k)).push(a)}// nomlar 450 metrli uyalarda: har nuqta uchun faqat yonidagilari qaraladi
    for(const r of Object.values(R)){if(r.lk||r.id=='Z'||r.len<60)continue;for(let s=14;s<r.len-14;s+=10){const p=at(r,s,0);if((p.e||0)>.05||!ichida(p.x,p.z,20))continue;let b=null,d=UZOQ*UZOQ;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const a of Y.get((uya(p.x)+i)*999+uya(p.z)+j)||[]){const u=p.x-a[1],v=p.z-a[2],e=u*u+v*v;if(e<d){d=e;b=a}}if(!b)continue;const q=[r.id,s,p.x,p.z,b[0]];
      const k=Math.floor(p.x/KATAK)+','+Math.floor(p.z/KATAK);(K.get(k)||K.set(k,[]).get(k)).push(q);for(const t of TAN){const e=Math.hypot(p.x-t[3],p.z-t[4]);if(e<UZOQ)N.T[t[0]].push([...q,e])}}}
    N.K=[...K.values()].filter(L=>L.length>12);return N};
  // nuqta yaqinidagi aniq joy; yo'l ustidagi ko'prik, chorraha va devor yonidan boshlanmaydi
  const aniq=q=>{const r=R[q[0]],s=clamp(q[1]+(Math.random()-.5)*8,14,r.len-14),o=r.one?r.hw*.52:r.hw*.5,p=at(r,s,o);return(p.e||0)>.05||inJ(p.x,p.z,5)||near(p.x,p.z,r.id).d<1.2||!sigadi(p.x,p.z,Math.atan2(p.dz,p.dx))?null:{id:r.id,s,o,x:p.x,z:p.z,nom:q[4]}};
  /** k - tanlangan joy yoki 'tas'; band - boshqa o'yinchilar; yon berilsa, faqat uning 500 metrli atrofidan */
  return(k,band=[],yon=null)=>{const{K,T}=nuqtalar(),ich=q=>!yon||Math.hypot(q[2]-yon.x,q[3]-yon.z)<500,ochiq=p=>band.reduce((m,b)=>Math.min(m,Math.hypot(b.x-p.x,b.z-p.z)),1e9);let t=null,m=-1;
    const sina=(ol,marta,yetar)=>{for(let i=0,n=0;i<marta*12&&n<marta;i++){const q=ol();if(!q)return false;const p=aniq(q);if(!p)continue;n++;const d=ochiq(p);if(d>m){m=d;t=p}if(m>=yetar)return true}return false};
    const h0=TAN.find(t=>t[0]==k)?.[5];if(T[k])for(const h of h0?[h0,...HALQA]:HALQA){const L=T[k].filter(q=>q[5]<h&&ich(q));if(sina(()=>taxm(L),60,ORA))break}
    else{const L=yon?K.map(C=>C.filter(ich)).filter(C=>C.length):K;sina(()=>L.length?taxm(taxm(L)):null,band.length?10:1,1e9)}
    return t}}
