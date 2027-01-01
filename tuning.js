// Tuning: disklar, migalkalar, antennalar va raqamni yashirish. Hammasi kod bilan chizilgan, o'zimiznikidir.
// Istalgan mashinaga (o'yinchiniki yoki do'stniki) qoy(car,{d,m,a,r,s,n}) bilan taqiladi. Fayl faqat tuningli mashina ko'ringanda yuklanadi.
import * as T from 'three';
import {std0,cv,tex} from './util.js';
import {glowTex} from './car.js';
import {plateOl,plateQo} from './raqam.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
/* ---------- Tovarlar: nomi, narxi (so'm) ---------- */
export const DISK=[null,['Yulduz',150000],['Turbina',200000],['Qora mat',250000],['Chuqur xrom',300000],['Oltin to‘r',350000],['Pichoq',350000],['Neon',400000],['Olmos kesim',400000]];
export const MIG=[null,['Sariq mayoq',100000],['Ko‘k mayoq',200000],['Qizil-ko‘k tasma',300000],['Ko‘k LED tasma',350000],['Strobo to‘plam',400000],['Qanotli panel',400000],['Qo‘sh ko‘k mayoq',250000],['Ko‘k-oq panel',350000],['Qizil-ko‘k kapsula',300000],['Kichik magnitli',150000],['Sariq-oq panel',200000]];
// old bamperdagi va orqa oyna tepasidagi migalkalar: tomdagisidan alohida sotiladi, birga ham taqiladi
export const OLD=[null,['Ko‘k-oq strobo',300000],['Keng ko‘k-oq panel',400000]];
export const ORQ=[null,['Ko‘k-oq tasma',250000],['Qizil-ko‘k tasma',250000]];
export const ANT=[null,['Akula suzgichi',100000],['Uzun antenna',150000],['Qo‘sh antenna',200000]];
export const RAQ=[null,['Qora plyonka',200000],['Aylanma ramka',300000],['50 UZB raqami',350000]];
// maxsus raqam: hokimnikiga o'xshab uch raqam va uch harf, raqamini o'yinchi tanlaydi (1..999). Yopib qo'ymaydi va YPX'dan himoya qilmaydi
export const UZB=3,uzbR=n=>`50 ${String(n).padStart(3,'0')} UZB`;
// tartibi sirtovush.js dagi bilan bir xil. Birinchi uchtasining narxi akkaunt serveridagi bilan bir xil turadi: eskisini olganlar yangi ovozga bepul o'tadi
export const SIR=[null,['Elena',200000],['Elena tez',300000],['Elena 2013',400000],['Inspector',400000]];
export const BOLIM=[['d','Disklar',DISK],['m','Tom migalka',MIG],['f','Old bamper',OLD],['o','Orqa oyna',ORQ],['s','Sirena',SIR],['a','Antenna',ANT],['r','Raqam',RAQ]];
const C0=new T.Color;
// har uchiga rang yozilgan bo'lak
const R=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal')g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3);C0.set(c);for(let i=0;i<n;i++)a.set([C0.r,C0.g,C0.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const lat=(p,n,c)=>R(new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n).rotateX(Math.PI/2),c);
/* Kegay: r0 dan r1 gacha cho'zilgan, kesimi trapetsiya. w(t),z(t),a(t) - eni, balandligi (tashqariga +z) va burchagi */
const kegay=(r0,r1,w,z,a,h,N,ust,yon)=>{const P=[],Nn=[],C=[],S=[];C0.set(ust);const u=[C0.r,C0.g,C0.b];C0.set(yon);const y=[C0.r,C0.g,C0.b];
  for(let i=0;i<=N;i++){const t=i/N,r=r0+(r1-r0)*t,A=a(t),c=Math.cos(A),s=Math.sin(A),W=w(t)/2,Z=z(t),b=Math.min(W*.42,.012);S.push([[-W,Z-h],[-W,Z-b],[-W+b,Z],[W-b,Z],[W,Z-b],[W,Z-h]].map(([q,e])=>[r*c-q*s,r*s+q*c,e]))}
  const uch=(p,q,e,k)=>{const ax=q[0]-p[0],ay=q[1]-p[1],az=q[2]-p[2],bx=e[0]-p[0],by=e[1]-p[1],bz=e[2]-p[2],n=[ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx],l=Math.hypot(...n)||1;for(const v of[p,q,e]){P.push(...v);Nn.push(n[0]/l,n[1]/l,n[2]/l);C.push(...k)}};
  for(let i=0;i<N;i++)for(let j=0;j<5;j++){const p=S[i][j],q=S[i+1][j],e=S[i+1][j+1],f=S[i][j+1],k=j==2||j==1||j==3?u:y;uch(p,q,e,k);uch(p,e,f,k)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g};
const TAU=Math.PI*2,QOR='#15171a',lr=(a,b)=>t=>a+(b-a)*t;
/* Har bir disk dizayni. rr - disk radiusi, w - yarim en, H - to'liq tafsilot */
const DZ={
  1(o,rr,w,H){const c='#d9dee3',y='#8d949b';for(let i=0;i<5;i++)o.push(kegay(rr*.13,rr*.95,t=>rr*(.34-.16*Math.sin(t*2.6)+.05*t),t=>w*(.62+.30*t*t),()=>i*TAU/5,w*.42,H?7:3,c,y));return{lab:'#e6eaee',markaz:c}},
  2(o,rr,w,H){const c='#596069',y='#2b2f35';for(let i=0;i<10;i++)for(const s of H?[-1,1]:[0])o.push(kegay(rr*.16,rr*.96,lr(rr*.075,rr*.06),t=>w*(.70+.18*t),t=>i*TAU/10+s*.105*t,w*.34,H?4:2,c,y));return{lab:'#767e88',markaz:c}},
  3(o,rr,w,H){const c='#1d2024',y='#0e0f11';for(let i=0;i<12;i++)o.push(kegay(rr*.15,rr*.96,lr(rr*.12,rr*.085),t=>w*(.55+.36*t),()=>i*TAU/12,w*.4,H?4:2,c,y));return{lab:'#22252a',markaz:'#22252a',chiziq:'#e02226'}},
  4(o,rr,w,H){const c='#eef1f4',y='#a5acb4';for(let i=0;i<5;i++)for(const s of[-1,1])o.push(kegay(rr*.15,rr*.80,lr(rr*.13,rr*.09),t=>w*(.10+.12*t),t=>i*TAU/5+s*(.30-.12*t),w*.35,H?4:2,c,y));return{lab:'#f3f5f7',markaz:c,chuqur:1}},
  5(o,rr,w,H){const c='#d8a52b',y='#8a641a',n=H?15:10;for(let i=0;i<n;i++)for(const s of[-1,1])o.push(kegay(rr*.17,rr*.86,lr(rr*.055,rr*.05),t=>w*(.42+.30*t),t=>i*TAU/n+s*.42*t,w*.28,H?4:2,c,y));return{lab:'#eef1f4',markaz:c,bolt:'#f3f5f7',chuqur:.5}},
  6(o,rr,w,H){const n=H?18:12;for(let i=0;i<n;i++)o.push(kegay(rr*.18,rr*.96,lr(rr*.07,rr*.20),t=>w*(.52+.38*t),t=>i*TAU/n+.55*t*t,w*.16,H?6:3,i%2?'#cfd5da':'#cfd5da','#3b4148'));return{lab:'#cfd5da',markaz:'#2b2f35'}},
  7(o,rr,w,H,nur){const c='#17191d',y='#0c0d0f';for(let i=0;i<6;i++){for(const s of[-1,1])o.push(kegay(rr*.14,rr*.95,t=>rr*(.12-.03*t),t=>w*(.58+.32*t),t=>i*TAU/6+s*.17*t*t,w*.4,H?6:3,c,y));nur.push(kegay(rr*.26,rr*.62,lr(rr*.025,rr*.018),t=>w*(.66+.13*t),()=>i*TAU/6,w*.02,1,'#fff','#fff'))}return{lab:'#17191d',markaz:c,neon:1}},
  8(o,rr,w,H){for(let i=0;i<7;i++){o.push(kegay(rr*.14,rr*.96,t=>rr*(.23-.09*Math.sin(t*3)+.05*t),t=>w*(.48+.44*t),t=>i*TAU/7+.13*t,w*.42,H?7:3,'#e4e8ec','#101215'));if(H)o.push(kegay(rr*.45,rr*.95,lr(rr*.03,rr*.05),t=>w*(.50+.30*t),t=>(i+.5)*TAU/7+.13,w*.3,3,'#1a1d21','#101215'))}return{lab:'#e4e8ec',markaz:'#101215',chiziq:'#c41f22'}}};
/* G'ildirak: [shina va ichi, disk, nur] guruhlari bitta shaklda. Tashqi tomoni +z */
const GK=new Map;
export function gildirak(d,r,w,H=1){const key=[d,r.toFixed(3),w.toFixed(3),H].join();if(GK.has(key))return GK.get(key);
  const n=H?40:18,h=w/2,rr=r*.775,a=[],b=[],c=[];
  a.push(lat([[rr*.985,-h*.94],[rr*1.05,-h*1.02],[r*.955,-h*.98],[r*.99,-h*.84],[r,-h*.6],[r,h*.6],[r*.99,h*.84],[r*.955,h*.98],[rr*1.05,h*1.02],[rr*.985,h*.94]],n,'#141517'));if(H)for(const z of[-.42,-.14,.14,.42])a.push(lat([[r*1.001,h*(z-.035)],[r*1.001,h*(z+.035)]],n,'#050506'));
  const o=DZ[d](b,rr,h,H,c),q=o.chuqur||0,zk=h*(.60-.75*q);
  // yelka (lab), halqa ichi va tormoz diski
  b.push(lat([[rr*1.0,h*.80],[rr*1.025,h*.96],[rr*1.02,h*1.03],[rr*.965,h*1.03],[rr*.95,h*.95],[rr*(q?.93:.92),zk],[rr*(q?.86:.90),zk-h*.03]],n,o.lab));a.push(lat([[rr*.90,h*.6],[rr*.90,-h*.85]],n,'#1c1e22'));
  a.push(R(new T.CylinderGeometry(rr*.62,rr*.62,h*.16,H?28:12).rotateX(Math.PI/2).translate(0,0,-h*.05),'#7d838a'),R(new T.CylinderGeometry(rr*.30,rr*.30,h*.3,12).rotateX(Math.PI/2),'#2a2d31'));
  const zm=h*(d==4?.12:d==5?.44:.60);b.push(R(new T.CylinderGeometry(rr*.17,rr*.20,h*.34,H?20:8).rotateX(Math.PI/2).translate(0,0,zm-h*.10),o.markaz));if(H){b.push(R(new T.CylinderGeometry(rr*.10,rr*.115,h*.10,18).rotateX(Math.PI/2).translate(0,0,zm+h*.12),d==3||d==8?'#c41f22':'#2b2f35'));for(let i=0;i<5;i++){const e=i*TAU/5+.3;b.push(R(new T.CylinderGeometry(rr*.022,rr*.022,h*.10,6).rotateX(Math.PI/2).translate(Math.cos(e)*rr*.145,Math.sin(e)*rr*.145,zm+h*.09),'#c7ccd2'))}}
  if(o.bolt&&H)for(let i=0;i<30;i++){const e=i*TAU/30;b.push(R(new T.CylinderGeometry(rr*.014,rr*.014,h*.07,5).rotateX(Math.PI/2).translate(Math.cos(e)*rr*.90,Math.sin(e)*rr*.90,zk+h*.03),o.bolt))}
  if(o.chiziq)b.push(lat([[rr*.955,h*1.036],[rr*1.0,h*1.045],[rr*1.012,h*1.036]],n,o.chiziq));if(o.neon)c.push(lat([[rr*.925,h*.90],[rr*.965,h*1.045],[rr*.985,h*1.045],[rr*.985,h*1.03]],n,'#fff'));
  const G=[a,b,c].filter(x=>x.length).map(x=>mergeGeometries(x)),g=mergeGeometries(G,true);g.userData.keep=g.userData.nf=1;g.userData.nur=!!c.length;GK.set(key,g);return g}
/* ---------- Umumiy materiallar ---------- */
const ramkaChiz=(g,w,h)=>{g.fillStyle='#17191d';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){g.fillStyle=(x/8+y/8)%2?'#23262b':'#0f1113';g.fillRect(x,y,8,8);g.fillStyle='rgba(255,255,255,.05)';g.fillRect(x,y+((x/8+y/8)%2?0:4),8,3)}g.strokeStyle='#c41f22';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10)};
// raqam ustini yopadigan jihozlarning bosh menyu rasmidagi ko'rinishi
export const qopqoq={1:(g,w,h)=>{g.fillStyle='#0a0b0d';g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,w,h);q.addColorStop(.3,'rgba(255,255,255,0)');q.addColorStop(.45,'rgba(255,255,255,.2)');q.addColorStop(.6,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h)},2:ramkaChiz};
let M;const mat=()=>M??={shina:std0({vertexColors:true,roughness:.82,metalness:.05,side:2}),disk:std0({vertexColors:true,roughness:.24,metalness:.82,envMapIntensity:1.5,side:2}),mat:std0({vertexColors:true,roughness:.5,metalness:.45,envMapIntensity:1.1,side:2}),neon:new T.MeshStandardMaterial({color:0x2aa7ff,emissive:0x1d9bff,emissiveIntensity:3,side:2}),
  qora:std0({vertexColors:true,roughness:.38,metalness:.35}),plyonka:new T.MeshStandardMaterial({color:0x07080a,roughness:.10,metalness:.35,envMapIntensity:1.4}),
  ramka:std0({map:tex(cv(520,112,ramkaChiz),{clamp:1}),roughness:.3,metalness:.3}),
  nur:['#ff9a10','#2f6bff','#ff1616','#eaf3ff','#2f6bff','#eaf3ff','#2450ff','#e01010'].map((c,i)=>{const e=[0xff8a00,0x1440ff,0xff0a08,0xffffff,0x1048e0,0xf2f6ff,0x1048d0,0xa80012][i];return[0,1].map(()=>new T.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:.1,roughness:.12,transparent:i==0||i==1,opacity:i<2?.93:1}))}),
  och:['#a8691c','#22427f','#7f1a18','#9aa3ab','#22427f','#9aa3ab','#1c3a80','#7f1a18'].map((c,i)=>new T.MeshStandardMaterial({color:c,roughness:.12,transparent:i<2,opacity:i<2?.93:1})),
  yog:['#ffa030','#3c78ff','#ff3020','#ffffff','#3c78ff','#eef4ff','#3c78ff','#ff3020'].map(c=>[0,1].map(()=>new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false})))};
// hamma mashinadagi chiroqlar bir maromda yonib-o'chadi: 0 sariq, 1 ko'k, 2 qizil, 3 oq, 4 va 5 kuchli ko'k va oq, 6 va 7 to'q ko'k va qizil (mayoq.js); ikkinchi raqam - navbati
export const MAROM=[[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0]];
const KUCHI=[12,12,12,9,6,9,6,3],YOQ=[[0,0],[0,0]];
export function chaqna(t,tun=1){if(!M)return;const k=t*2.4%1,f=t*19%1<.62,a=k<.5&&f,b=k>=.5&&f,s=.5+.5*Math.sin(t*7.5),W=[[s,1-s],[a,b],[a,b],[t*1.7%1<.10,t*1.7%1>.5&&t*1.7%1<.60],...(MY?.kuchli(t)||YOQ),[a,b],[a,b]],kun=tun?1:.75;MY?.yerNur(t,tun);for(let i=0;i<8;i++)for(let j=0;j<2;j++){const v=MAROM[i][j]=+W[i][j];M.nur[i][j].emissiveIntensity=.15+v*KUCHI[i]*kun;M.yog[i][j].opacity=v*(tun?.95:i==4||i==5?.55:.38)}M.neon.emissiveIntensity=2.4+Math.sin(t*2.2)*.8}
// bosh menyu rasmi uchun: shu chiroq to'liq yongan holatda (keyingi kadrda chaqna() o'zi joyiga qaytaradi)
export const nurMat=(k,j)=>{M.nur[k][j].emissiveIntensity=KUCHI[k]+.15;M.yog[k][j].opacity=.95};
/* ---------- Tomning balandligi: kuzov shaklining o'zidan o'lchanadi ---------- */
// Yassi tom bir necha yirik uchburchakdan iborat, o'rtasida uch bo'lmaydi: shuning uchun uchlar emas, uchburchaklarning z tekisliklari bilan kesishgan chiziqlari olinadi
const TOM=new Map;
function tom(car){const u=car.userData,k=u.type+u.body.children[0]?.geometry?.attributes.position.count;if(TOM.has(k))return TOM.get(k);const H=new Float32Array(64).fill(0);for(const o of u.body.children){const p=o.isMesh&&!o.position.lengthSq()&&o.geometry.attributes.position,a=p&&p.array;if(!a||p.count<60)continue;const s=p.itemSize,ix=o.geometry.index?.array,n=ix?ix.length:p.count;
    for(let t=0;t+2<n;t+=3){const A=(ix?ix[t]:t)*s,B=(ix?ix[t+1]:t+1)*s,C=(ix?ix[t+2]:t+2)*s;if(Math.max(a[A+1],a[B+1],a[C+1])<.9)continue;for(const z of[-.31,.01,.31]){let x0=9,y0=0,x1=-9,y1=0;for(const[i,j]of[[A,B],[B,C],[C,A]]){const d=a[i+2]-z,e=a[j+2]-z;if(d<0==e<0)continue;const f=d/(d-e),x=a[i]+(a[j]-a[i])*f,y=a[i+1]+(a[j+1]-a[i+1])*f;if(x<x0){x0=x;y0=y}if(x>x1){x1=x;y1=y}}
      if(x1<x0)continue;for(let j=Math.max(0,Math.floor((x0+2.4)/.075)),e=Math.min(63,Math.floor((x1+2.4)/.075));j<=e;j++){const f=x1-x0>1e-6?Math.min(1,Math.max(0,((j+.5)*.075-2.4-x0)/(x1-x0))):0;H[j]=Math.max(H[j],y0+(y1-y0)*f)}}}}
  for(let i=1;i<63;i++)if(!H[i])H[i]=Math.max(H[i-1],H[i+1]);const y=x=>{const q=(x+2.4)/.075-.5,i=Math.max(0,Math.min(62,Math.floor(q))),f=Math.min(1,Math.max(0,q-i));return H[i]*(1-f)+H[i+1]*f};let mx=0;for(let x=-1.2;x<.6;x+=.05)mx=Math.max(mx,y(x));if(!(mx>.9&&mx<2.6))mx=u.S.gh?.y||1.48;let xr=-.6,xf=.1;for(let x=-.3;x>-2.3&&y(x)>mx-.10;x-=.05)xr=x;for(let x=-.3;x<1.2&&y(x)>mx-.09;x+=.05)xf=x;let old=0;for(const o of u.body.children){const p=o.isMesh&&!o.position.lengthSq()&&o.geometry.attributes.position,a=p&&p.array;if(!a||p.count<60)continue;for(let i=0;i<a.length;i+=p.itemSize)if(Math.abs(a[i+1]-.47)<.09&&Math.abs(Math.abs(a[i+2])-.33)<.12)old=Math.max(old,a[i])}const o={old:old||u.S.L/2-.05,y:x=>H.some(v=>v>.9)?y(x):mx,mx,xr,xf};TOM.set(k,o);return o}
const Kq=(c,w,h,d,x,y,z)=>R(new T.BoxGeometry(w,h,d).translate(x,y,z),c),Sl=(c,r,h,x,y,z,n=18,r2=r)=>R(new T.CylinderGeometry(r2,r,h,n).translate(x,y,z),c);
/* ---------- Kuzov yuzasi ---------- */
// o - qaysi o'q bo'yicha o'lchanadi (0 x, 1 y), (b,v) - qolgan ikki o'qdagi nuqta, s - qaysi tomondan qaraladi (1 yoki -1). Ezilgan mashinada ham asl shakli olinadi
const ASL=(u,m)=>u.soft?.find(q=>q[0]==m)?.[1]||m.geometry;
export function kes(u,M,o,b,v,s){const B=o?0:1;let r=null;for(const m of M){const p=ASL(u,m).attributes.position,a=p.array,k=p.itemSize,ix=ASL(u,m).index?.array,n=ix?ix.length:p.count;
    for(let t=0;t+2<n;t+=3){const A=(ix?ix[t]:t)*k,C=(ix?ix[t+1]:t+1)*k,D=(ix?ix[t+2]:t+2)*k,z0=a[A+2]-v,z1=a[C+2]-v,z2=a[D+2]-v;if(z0>0&&z1>0&&z2>0||z0<0&&z1<0&&z2<0)continue;const y0=a[A+B]-b,y1=a[C+B]-b,y2=a[D+B]-b;if(y0>0&&y1>0&&y2>0||y0<0&&y1<0&&y2<0)continue;
      const e0=y1*z2-y2*z1,e1=y2*z0-y0*z2,e2=y0*z1-y1*z0,S=e0+e1+e2;if(Math.abs(S)<1e-12||e0*S<0||e1*S<0||e2*S<0)continue;const q=(a[A+o]*e0+a[C+o]*e1+a[D+o]*e2)/S;if(r===null||q*s>r*s)r=q}}return r}
export const qismlar=u=>u.body.children.filter(m=>m.isMesh&&!m.userData.rj&&m!=u.crackMesh&&!m.position.lengthSq()&&ASL(u,m).attributes.position.count>60),KESH=new Map;
export const kesh=(car,k,f)=>{const u=car.userData,q=u.type+(u.wheels?.length?'h':'l')+k;if(!KESH.has(q))KESH.set(q,f(u));return KESH.get(q)};
/** kuzov ustining (x,z) nuqtadagi balandligi */
export const ust=(car,x,z,zaxira)=>kesh(car,`u${x.toFixed(3)}/${z.toFixed(3)}`,u=>kes(u,qismlar(u),1,x,z,1))??zaxira;
/* ---------- Yangi migalkalar (mayoq.js): faqat kerak bo'lganda yuklanadi ---------- */
let MY=null,myP=null;const kutgan=new Set,yangimi=t=>!!(t&&(t.m>5||t.f||t.o));
/** yangi migalkasi bor jihozlar uchun faylni oladi; kerak bo'lmasa, darrov tayyor */
export const yukla=t=>MY||!yangimi(t)?Promise.resolve():myP??=import('./mayoq.js').then(ber,e=>{myP=null;throw e});
/** fayl yuklandi: kutib turgan mashinalarga migalkasi qo'yiladi */
export const ber=m=>{if(MY)return;MY=m;for(const c of kutgan)if(c.parent)qoy(c,c.userData.tun);kutgan.clear()};
/* ---------- Migalkalar ---------- */
function migalka(m,car,oldi){if(m>5){const S=car.userData.S;return MY.tomdagi(m,car,tom(car),Math.min(1.16,(S.dz?S.dz*2:S.W||1.7)*.66),mat(),R)}const G=new T.Group(),t=tom(car),D=mat(),S=car.userData.S,x0=(t.xf+t.xr)/2+.16,y0=t.y(x0),q=[],W=Math.min(1.16,(S.dz?S.dz*2:S.W||1.7)*.66),B=(g,k,j)=>{const o=new T.Mesh(g,D.nur[k][j]);o.userData.nk=[k,j];G.add(o);return o},Y=(k,j,x,y,z,s)=>{const o=new T.Sprite(D.yog[k][j]);o.position.set(x,y,z);o.scale.setScalar(s);o.renderOrder=8;o.userData.sk=[k,j];G.add(o)};
  if(m<3){const k=m-1,z=m==2?-.30:0,y=t.y(x0)-.004;q.push(Sl('#15171a',.115,.045,x0,y+.022,z,22,.10),Sl('#2b2f35',.085,.03,x0,y+.058,z,22),Sl('#c7ccd2',.030,.10,x0,y+.12,z,10));const o=B(mergeGeometries([new T.CylinderGeometry(.074,.082,.13,22).translate(x0,y+.135,z),new T.SphereGeometry(.074,22,8,0,TAU,0,Math.PI/2).scale(1,.55,1).translate(x0,y+.20,z)].map(g=>g.toNonIndexed())),k,0);o.renderOrder=2;Y(k,0,x0,y+.15,z,1.5)}
  else{const yupqa=m==4,h=yupqa?.055:.10,dx=yupqa?.13:.24,y=y0+.055;q.push(Kq('#121417',dx+.03,.03,W+.04,x0,y,0));for(const s of[-1,1])q.push(Kq('#1b1e22',.09,.06,.05,x0,y-.03,s*W*.42),Kq('#1b1e22',dx+.02,h,.03,x0,y+.015+h/2,s*(W/2+.012)));const n=5,a=(W/2-.10)/n;
    for(const s of[-1,1])for(let i=0;i<n;i++){const z=s*(.10+(i+.5)*a),k=yupqa?1:s<0?2:1;B(new T.BoxGeometry(dx,h-.008,a-.012).translate(x0,y+.015+h/2,z),k,yupqa?(i+(s>0))%2:s<0?0:1)}B(new T.BoxGeometry(dx,h-.008,.17).translate(x0,y+.015+h/2,0),3,0);q.push(Kq('#121417',dx-.02,.014,W+.02,x0,y+.015+h+.004,0));
    for(const s of[-1,1])Y(yupqa?1:s<0?2:1,yupqa?+(s>0):s<0?0:1,x0,y+.10,s*W*.3,1.9);Y(3,0,x0,y+.08,0,.9);
    if(m==5){for(const f of oldi?[-1]:[1,-1])/* old bamperda alohida migalka bo'lsa, to'plamning oldingi juftligi qo'yilmaydi */for(const s of[-1,1]){const yb=f>0?.46:.95,xb=f>0?t.old+.012:t.xr-.12,z=s*(f>0?.36:.30);if(f>0){q.push(Kq('#121417',.05,.075,.17,xb,yb,z));B(new T.BoxGeometry(.02,.055,.15).translate(xb+.028,yb,z),s<0?2:1,s<0?0:1);Y(s<0?2:1,s<0?0:1,xb+.10,yb,z,.75)}else{const yy=t.y(xb)+.03;q.push(Kq('#121417',.05,.05,.17,xb,yy,z));B(new T.BoxGeometry(.02,.038,.15).translate(xb-.028,yy,z),s<0?1:2,s<0?1:0);Y(s<0?1:2,s<0?1:0,xb-.08,yy,z,.65)}}}}
  const o=new T.Mesh(mergeGeometries(q),D.qora);o.castShadow=true;G.add(o);return G}
/* ---------- Sirena karnaylari: tomda, migalkaning oldida ---------- */
function karnay(s,car){const G=new T.Group(),t=tom(car),x=Math.min((t.xf+t.xr)/2+.46,t.xf-.02),y=t.y(x)-.006,q=[],K=(z,r,l)=>{const Y=y+.055+r;q.push(Kq('#1b1e22',.10,.03,.07,x-.02,y+.018,z),Kq('#2b2f35',.03,.05+r,.03,x-.02,y+.03+r/2,z),R(new T.CylinderGeometry(r*.52,r*.62,.10,16).rotateZ(Math.PI/2).translate(x-l*.55,Y,z),'#2b2f35'),R(new T.CylinderGeometry(r,r*.34,l,22,1,true).rotateZ(-Math.PI/2).translate(x,Y,z),'#d9dce0'),R(new T.TorusGeometry(r,.008,6,22).rotateY(Math.PI/2).translate(x+l/2,Y,z),'#c41f22'),R(new T.CylinderGeometry(r*.26,r*.10,l*.7,12).rotateZ(-Math.PI/2).translate(x+l*.05,Y,z),'#15171a'))};
  if(s==1)K(0,.085,.20);else if(s==2){K(-.13,.075,.18);K(.13,.075,.18)}else{K(-.25,.085,.20);K(.25,.085,.20);q.push(Kq('#15171a',.09,.12,.30,x-.01,y+.09,0));for(let i=0;i<4;i++)q.push(Kq('#aab0b6',.006,.010,.26,x+.038,y+.052+i*.025,0))}
  const o=new T.Mesh(mergeGeometries(q),mat().mat);o.castShadow=true;G.add(o);return G}
/* ---------- Antennalar: orqa kapot ustida, kapoti yo'q mashinada tomning orqasida. Uzunlari yurganda egiladi ---------- */
// yukxona qopqog'ining yassi joyi (x), mashina turi bo'yicha
const KAPOT={nexia2:-1.85,onix:-1.88,cobalt:-1.86,cielo:-1.86,gentra:-1.93,seal5:-2.18,maluba:-2.05};
function antenna(a,car){const G=new T.Group(),t=tom(car),D=mat(),q=[],E=[],k=KAPOT[car.userData.type],Y=(x,z)=>ust(car,x,z,t.y(x))-.01;
  if(a==1){const x=k??t.xr+.16,y=Y(x,0),s=new T.Shape();s.moveTo(-.09,0);s.lineTo(-.105,.035);s.quadraticCurveTo(-.10,.095,-.075,.10);s.quadraticCurveTo(-.01,.075,.10,0);const g=new T.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.012,bevelThickness:.016,bevelSegments:3,curveSegments:8}).translate(x,y,-.006),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1-Math.min(1,Math.max(0,(p.getY(i)-y)/.10))*.55;p.setZ(i,p.getZ(i)*1.9*k)}g.computeVertexNormals();q.push(R(g,'#15171a'))}
  else for(const z of a==2?[.34]:[-.42,.42]){const x=k??t.xr+(a==2?.10:.05),y=Y(x,z),L=a==2?1.55:1.15,g=[Sl('#15171a',.05,.03,x,y+.015,z,16),Sl('#c7ccd2',.022,.05,x,y+.05,z,12)];q.push(...g);const e=[];e.push(Sl('#101215',.013,.20,0,.10,0,10));if(a==2){const p=[];for(let i=0;i<=54;i++)p.push(new T.Vector3(Math.cos(i*.7)*.019,.20+i*.0032,Math.sin(i*.7)*.019));e.push(R(new T.TubeGeometry(new T.CatmullRomCurve3(p),90,.0035,4),'#c7ccd2'))}const b=a==2?.36:.19;e.push(Sl('#1b1e22',.010,L-b,0,b+(L-b)/2,0,6,.006),R(new T.SphereGeometry(.012,8,6).translate(0,L,0),a==2?'#c41f22':'#c7ccd2'));const o=new T.Mesh(mergeGeometries(e),D.qora);o.position.set(x,y+.07,z);o.rotation.z=.16;o.castShadow=true;G.add(o);E.push(o)}
  if(q.length){const o=new T.Mesh(mergeGeometries(q),D.qora);o.castShadow=true;G.add(o)}G.userData.egil=E;return G}
/* ---------- Taqish va yechish ---------- */
const TEKSHIR=(v,L)=>(v=v|0)>0&&v<L.length?v:0;
// n - o'yinchining UZB raqami (save.uzb, akkaunt serveri beradi): ustiga plyonka yopilsa ham o'ziniki bo'lib qoladi
export const tozala=t=>{const n=Number.isInteger(t?.n)&&t.n>0&&t.n<1000?t.n:0,r=TEKSHIR(t?.r,RAQ);return{d:TEKSHIR(t?.d,DISK),m:TEKSHIR(t?.m,MIG),a:TEKSHIR(t?.a,ANT),f:TEKSHIR(t?.f,OLD),o:TEKSHIR(t?.o,ORQ),r:r==UZB&&!n?0:r,s:TEKSHIR(t?.s,SIR),n}};
const olch=u=>{if(u._gw)return u._gw;let r=u.S.r,w=.19,z=0;const g=u.wheels?.length&&u.wheels[0].sp.children[0]?.geometry;if(g){g.computeBoundingBox();const b=g.boundingBox;w=Math.min(.27,Math.max(.16,b.max.z-b.min.z));z=(b.max.z+b.min.z)/2;r=Math.max(b.max.y,.24)}return u._gw={r,w,z}};
const dmat=d=>{const D=mat();return[D.shina,d==2||d==3||d==7?D.mat:D.disk,D.neon]};
// tez.js uzoq qimirlamagan shoxni "uxlatadi": o'zgartirishdan oldin uyg'otiladi
export const uygot=o=>{for(;o;o=o.parent)o._uy=0};
// o'yinchi mashinasining bitta g'ildiragi
export function disk1(car,w,d){uygot(w.sp);const q=olch(car.userData),D=mat();w.tun?.removeFromParent();w.kal?.removeFromParent();w.tun=w.kal=null;for(const c of w.sp.children)c.visible=!d;w.sp.visible=true;if(!d)return;const m=new T.Mesh(gildirak(d,q.r,q.w,1),dmat(d));m.userData.tun=1;m.position.z=q.z;m.castShadow=true;w.sp.add(w.tun=m);const k=w.kal=new T.Mesh(kaliper(q.r*.775,q.w/2),D.qora);k.position.z=q.z;w.g.add(k)}
export const korin=(w,v)=>{w.sp.visible=v;w._y=v};
// qo'lda ko'chiriladigan alohida g'ildirak: d=0 bo'lsa zavodniki
export function gildirakM(car,d,w){const q=olch(car.userData),G=new T.Group();if(d){const m=new T.Mesh(gildirak(d,q.r,q.w,1),dmat(d));m.position.z=q.z;m.castShadow=true;G.add(m)}else for(const c of(w||car.userData.wheels[0]).sp.children)if(!c.userData.tun){const m=new T.Mesh(c.geometry,c.material);m.castShadow=true;G.add(m)}return G}
// kartochka rasmi uchun: [shakl, rang] ro'yxati
export function namuna(k,i,car){const st=k=='m'&&i==5,G=st?migalka(3,car):k=='m'?migalka(i,car):k=='f'?MY.oldgi(i,car,mat(),R):k=='o'?MY.orqadagi(i,car,mat(),R):k=='s'?karnay(i,car):antenna(i,car),D=mat(),L=[],N=[[1,.62,.12],[.24,.48,1],[1,.16,.12],[.94,.97,1],[.24,.48,1],[.94,.97,1],[.24,.48,1],[1,.16,.12]];if(!G)return L;G.traverse(o=>{if(!o.isMesh)return;o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix),j=D.nur.findIndex(q=>q.includes(o.material));L.push([g,j<0?0:()=>N[j]])});if(st){const t=tom(car);for(const s of[-1,1]){L.push([Kq('#121417',.10,.10,.26,t.xf+.42,t.mx-.10,s*.34),0],[new T.BoxGeometry(.06,.07,.22).translate(t.xf+.47,t.mx-.10,s*.34),()=>N[s<0?2:1]])}}return L}
export function qoy(car,t0){const u=car.userData,T0=tozala(t0),o=u.tq||{d:0,m:0,a:0,f:0,o:0,r:0,s:0};if(!u.body||!u.S?.wx)return;
  // t - hozir yasaladigani: yangi migalkalar fayli hali kelmagan bo'lsa, ular keyinroq qo'yiladi (T0 - haqiqiysi)
  const kt=!MY&&yangimi(T0),t=kt?{...T0,m:T0.m>5?0:T0.m,f:0,o:0}:T0;kutgan.delete(car);if(kt){kutgan.add(car);yukla(T0).catch(()=>{})}uygot(u.body);for(const a of u.ax||[])uygot(a);const D=mat();
  if(t.d!=o.d){if(u.wheels?.length)for(const w of u.wheels)disk1(car,w,t.d);else if(u.ax)for(const a of u.ax){a.userData.a0??=[a.geometry,a.material];if(!t.d)[a.geometry,a.material]=a.userData.a0;else{a.geometry=oq(t.d,u.S);a.material=dmat(t.d)}}}
  if(t.m!=o.m||t.m==5&&!t.f!=!o.f){u.mig?.removeFromParent();boshat(u.mig);u.mig=t.m?migalka(t.m,car,t.f):null;if(u.mig)u.body.add(u.mig)}
  if(t.f!=o.f){u.mfy?.removeFromParent();u.mfy=null;tak(u,'mf',t.f?MY.oldgi(t.f,car,D,R):null);if(u.mf&&u.wheels?.length)car.add(u.mfy=MY.shula(car))}
  if(t.o!=o.o)tak(u,'mo',t.o?MY.orqadagi(t.o,car,D,R):null)
  if(t.a!=o.a){u.ant?.removeFromParent();boshat(u.ant);u.ant=t.a?antenna(t.a,car):null;if(u.ant)u.body.add(u.ant)}
  if(t.s!=o.s){u.kar?.removeFromParent();boshat(u.kar);u.kar=t.s?karnay(t.s,car):null;if(u.kar)u.body.add(u.kar)}
  const w=t.r==UZB?uzbR(t.n):0,w0=u.uzb||0;if(t.r!=o.r||w!=w0){const M=w&&plateOl(w);for(const m of u.body.userData.rq||[]){m.userData.m0??=m.material;m.material=t.r==1?D.plyonka:t.r==2?D.ramka:M||m.userData.m0}u.uzb=w;if(w0)plateQo(w0)}
  u.tq=t;u.tun=T0}
// bamper va oynadagi chiroqlar: mashina ezilsa, ular ham bamper bilan birga suriladi (car.js dent)
const tak=(u,k,g)=>{u[k]?.removeFromParent();boshat(u[k]);u[k]=g;if(u.soft)u.soft=u.soft.filter(q=>q[0].parent);if(g){g.userData.ezil=1;u.body.add(g);u.soft?.push([g,null,null,g.position.clone()])}};
const boshat=g=>g?.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
const KL=new Map,kaliper=(rr,h)=>{const k=rr.toFixed(3)+h.toFixed(3);if(!KL.has(k)){const g=R(new T.TorusGeometry(rr*.60,rr*.13,6,10,1.15).scale(1,1,.75).rotateZ(2.45).translate(0,0,h*.02),'#d02327');g.userData.keep=g.userData.nf=1;KL.set(k,g)}return KL.get(k)};
// do'st mashinasining o'qi: ikki g'ildirak bitta shaklda
const OQ=new Map,oq=(d,S)=>{const k=d+'/'+S.r+'/'+S.wz;if(OQ.has(k))return OQ.get(k);const g=gildirak(d,S.r,.20,0),L=[1,-1].map(s=>{const q=g.clone();if(s<0)q.rotateY(Math.PI);return q.translate(0,0,s*S.wz)}),n=g.groups.length,P=[];for(let i=0;i<n;i++)for(const q of L){const{start,count}=q.groups[i],b=new T.BufferGeometry();for(const a in q.attributes){const A=q.attributes[a],z=A.itemSize;b.setAttribute(a,new T.BufferAttribute(A.array.slice(start*z,(start+count)*z),z))}P.push([i,b])}const by=[...Array(n)].map((_,i)=>mergeGeometries(P.filter(p=>p[0]==i).map(p=>p[1]))),r=mergeGeometries(by,true);r.userData.keep=r.userData.nf=1;OQ.set(k,r);return r};
// uzun antennalar: a - tezlanish, v - tezlik
export function egil(car,v,t,dt){const E=car.userData.ant?.userData.egil;if(!E?.length)return;const u=car.userData;u.av=(u.av||0)+(v-(u.av||0))*Math.min(1,dt*3);const a=Math.max(-.35,Math.min(.35,(v-u.av)*.05));for(const[i,o]of E.entries())o.rotation.z=.16+Math.min(.34,Math.abs(v)*.011)+a+Math.sin(t*(8.5+i)+i)*Math.min(.045,Math.abs(v)*.003+.004)}
// migalka mashina chirog'iga ulangan: chiroq o'chsa, u ham o'chadi
export function yondir(car,on){const u=car.userData,D=mat();if(u.mfy)u.mfy.visible=on;for(const g of[u.mig,u.mf,u.mo]){if(!g||g.userData.yo===on)continue;g.userData.yo=on;uygot(g);g.traverse(o=>{if(o.isSprite)o.visible=on;else if(o.userData.nk){const[k,j]=o.userData.nk;o.material=on?D.nur[k][j]:D.och[k]}})}}
// mashinada biror jihoz bormi (UZB raqami bundan mustasno)
export const borMi=t=>!!(t&&(t.d||t.m||t.f||t.o||t.a||t.r&&t.r!=UZB||t.s));
// uzoqdan ko'rinadigan, mashina chirog'iga ulangan jihozlar
export const mayoqli=t=>!!(t&&(t.m||t.f||t.o)),nurli=t=>mayoqli(t)||!!t?.s;
// YPX to'xtatadigan, sanaydigan va beshinchi marta birga olib qo'yadigan jihozlar: disk va raqam bular qatoriga kirmaydi
export const olinadi=t=>nurli(t)||!!t?.a;
// raqam plyonka yoki ramka bilan yopilganmi: bu alohida qoidabuzarlik, avtoraqamsiz harakatlanish
export const yopiq=t=>!!(t&&t.r&&t.r!=UZB);
export const jami=t=>BOLIM.reduce((s,[k,,L])=>s+(t[k]?L[t[k]][1]:0),0);
// eng arzon jihoz: hisobida shuncha puli yo'q mashina servisga kiritilmaydi
export const ENGARZON=Math.min(...BOLIM.flatMap(([,,L])=>L.filter(Boolean).map(q=>q[1])));
