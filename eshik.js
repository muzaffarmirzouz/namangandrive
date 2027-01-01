// Eshiklar: kuzov geometriyasi eshik choklari bo'yicha qirqiladi, bo'lak oshiq-moshiqda aylanadi (damasning orqa eshigi suriladi).
// Mahalliy o'q: old +x, o'ng +z. Kalitlar: FL FR RL RR
import * as T from 'three';
import {std0 as std} from './util.js';
import {ALIAS} from './models.js';
// xF old chok, y0 osti, b oyna osti, [xt,yt] old ustunning tepasi, xB o'rta ustun, xR orqa eshikning oxiri
// (o'rindiq va odam turadigan joy shundan olinadi; kuzov esa pastdagi K choklari bo'yicha qirqiladi)
const D={gentra:[.84,.25,.95,.22,1.37,-.13,-.88],malibu:[.91,.27,.975,.25,1.385,-.205,-.88],maluba:[.93,.275,.975,.22,1.385,-.22,-.88],matiz:[.80,.28,1.02,.28,1.41,.02,-.82],cobalt:[.95,.30,.95,.22,1.36,-.15,-.86],nexia2:[.95,.27,.87,.27,1.33,-.25,-.88],cielo:[.93,.33,.92,.27,1.38,-.17,-.85],spark:[.68,.33,.93,.12,1.45,-.38,-1.0],sparkn:[.65,.30,.95,.12,1.43,-.42,-1.0],onix:[.93,.30,.98,.2,1.41,-.12,-.85],damas:[1.28,.66,1.25,1.0,1.70,.38,-.68,.42,1.74],captiva:[.88,.55,1.2,.2,1.62,-.2,-.95],equinox:[.88,.5,1.12,.12,1.61,-.18,-.93],dolphin:[.80,.38,1.08,.2,1.46,-.25,-.88],sealu:[.93,.5,1.2,.12,1.6,-.2,-.93],seal5:[.95,.3,1.02,.2,1.42,-.2,-.95],songplus:[.95,.48,1.2,.12,1.62,-.18,-.95],tang:[.92,.46,1.18,.12,1.6,-.18,-.9],x6:[.95,.4,1.18,.12,1.6,-.22,-.98],g900:[.72,.58,1.18,.5,1.76,-.22,-.95],porsh:[.74,.35,.84,.05,1.15,-.50,-.84],vito:[1.40,.42,1.18,.62,1.82,.36,.35],evak:[.42,.72,1.27,.25,2.06,-.40,-.41]};
const def=S=>{const a=S.wx[0]-S.r-.13,y=S.gh?.y||S.H||1.45;return[a,S.r+.02,S.top?.95:y*.68,a-.7,y-.07,a-1.08,S.wx[1]+S.r+.12]};
const spec=u=>D[ALIAS[u.type]||u.type]||def(u.S),side=u=>u.S.dz||u.S.W/2;
export const SLIDE=u=>(ALIAS[u.type]||u.type)=='damas';
// ikki eshikli mashina: orqa yo'lovchi ham old eshikdan chiqadi
const ikki=(u,k)=>u.type=='porsh'&&k[0]=='R'?'F'+k[1]:k;
/** Eshik oldidagi joy (mahalliy x, z) */
export function doorAt(o,k){k=ikki(o.userData,k);const u=o.userData,d=spec(u),s=k[1]=='R'?1:-1,x=k[0]=='F'?(d[0]+d[5])/2-.12:(d[5]+d[6])/2+.05;return[x,s*side(u),s]}
// Har modelning haqiqiy eshik choklari (yon tomondan, x,y juftlari yuqoridan pastga): [ost, tepa, old chok, o'rta ustun, orqa chok, oyna qiyaligi].
// Orqa eshik tutqichi bilan birga ochiladi, pasti g'ildirak kamari bo'ylab o'tadi
const SPK=[.31,1.43,[.10,1.43,.6,1.17,.66,.9,.627,.31],[-.46,1.43,-.42,1.04,-.38,.31],[-1.1,1.43,-1.32,1.33,-1.315,1.05,-1.22,.77,-1,.52,-.885,.345,-.82,.31]];
const K={gentra:[.25,1.37,[.22,1.37,.84,.95],[-.25,1.37,-.2,1,-.15,.3],[-.87,1.37,-1.14,1,-1.14,.73,-.9,.6,-.85,.36]],
  malibu:[.27,1.385,[.25,1.385,.92,.975,.98,.82,.92,.27],[-.325,1.385,-.24,1.02,-.21,.3],[-1.06,1.385,-1.22,1.06,-1.31,.975,-1.31,.9,-1.06,.59,-.94,.365,-.86,.27]],
  maluba:[.275,1.385,[.16,1.385,.367,1.242,.577,1.13,.927,.94,.966,.815,.95,.57,.912,.275],[-.312,1.385,-.263,1,-.217,.78,-.217,.52,-.233,.275],[-1.06,1.385,-1.138,1.28,-1.267,1.055,-1.318,.967,-1.3,.885,-1.197,.757,-1.057,.617,-.975,.477,-.87,.32,-.79,.275]],
  cobalt:[.3,1.36,[.22,1.36,.95,.95,.945,.89,.91,.31],[-.22,1.36,-.16,1,-.143,.3],[-.85,1.36,-1.165,1.18,-1.33,1,-1.32,.89,-.99,.52,-.82,.31]],
  nexia2:[.295,1.32,[.28,1.32,.8,.89],[-.28,1.32,-.245,.9],[-.93,1.32,-1.1,.89,-1.107,.61,-.868,.52,-.8,.295]],
  cielo:[.33,1.38,[.27,1.38,.89,.95],[-.2,1.38,-.155,.95,-.14,.4],[-.965,1.38,-1.067,.95,-1.07,.645,-.9,.575,-.85,.33]],
  onix:[.3,1.41,[.2,1.41,.93,.98,.94,.89,.907,.3],[-.185,1.41,-.15,.98,-.105,.35],[-1.03,1.41,-1.06,1.32,-1.112,1.08,-1.112,.92,-.85,.505,-.72,.3]],
  matiz:[.28,1.41,[.28,1.41,.8,1.02,.75,.3],[.03,1.41,.02,.3],[-.69,1.41,-.755,1,-.74,.87,-.815,.61,-.878,.4]],
  spark:SPK,sparkn:SPK,
  captiva:[.4,1.62,[.2,1.62,.88,1.2,.847,.4],[-.28,1.62,-.21,1.2,-.195,.4],[-1.04,1.62,-1.165,1.26,-1.19,1,-1.08,.86,-.94,.68,-.87,.505,-.85,.4]],
  equinox:[.34,1.61,[.12,1.61,.875,1.12,.823,.35],[-.21,1.61,-.185,1.15,-.167,.35],[-.95,1.61,-1.05,1.52,-1.37,1.275,-1.32,1.03,-1.25,.89,-.97,.61,-.89,.34]],
  dolphin:[.38,1.46,[.2,1.46,.8,1.08],[-.23,1.46,-.2375,1.1,-.22,.4],[-1.04,1.46,-1.2175,1.345,-1.228,.82,-1.165,.75,-.97,.61,-.9,.38]],
  sealu:[.455,1.6,[.12,1.6,.93,1.2,.86,.46],[-.22,1.6,-.185,1.23,-.16,.46],[-1,1.6,-1.24,1.31,-1.4,1.2,-1.37,1.13,-1.2,.8,-1,.68,-.92,.455]],
  seal5:[.3,1.42,[.2,1.42,.95,1.02,.945,.85,.91,.3],[-.255,1.42,-.18,1.05,-.14,.33],[-1.02,1.42,-1.21,1.11,-1.25,.96,-1.06,.66,-.85,.38,-.72,.3]],
  songplus:[.48,1.62,[.12,1.62,.95,1.2,.9,.48],[-.25,1.62,-.2,1.22,-.157,.48],[-1,1.62,-1.26,1.28,-1.4,1.2,-1.385,1.15,-1.24,.84,-1.02,.67,-.95,.48]],
  tang:[.36,1.6,[.12,1.6,.92,1.18,.935,.95,.86,.36],[-.25,1.6,-.205,1.2,-.168,.36],[-.94,1.6,-1.02,1.51,-1.28,1.21,-1.28,1.15,-1.19,.84,-1.04,.72,-.955,.575,-.91,.36]],
  x6:[.4,1.6,[.12,1.6,.95,1.18,.93,.4],[-.25,1.6,-.195,1.19,-.18,.4],[-1.03,1.6,-1.078,1.52,-1.235,1.17,-1.2,.94,-1.095,.785,-.99,.61,-.97,.4]],
  g900:[.495,1.76,[.5,1.76,.72,1.18],[-.245,1.7],[-1.085,1.76,-1.09,.93,-.87,.5],.05],
  porsh:[.24,1.15,[.05,1.15,.74,.84,.77,.24],[-.42,1.15,-.5,.84,-.48,.64,-.4,.44,-.15,.24],0,.5]};
// jadvalda yo'q modellar (damas, xizmat mashinalari) uchun shu ko'rinish D dan yasaladi
const chok=(u,t=ALIAS[u.type]||u.type,d=spec(u))=>K[t]||[d[1],d[4],[d[3],d[4],d[0],d[2]],[d[5],1],[d[6],1],t=='damas'||t=='evak'?.25:.6,d[7]??d[1],d[8]??d[4]];
const lx=(L,y)=>{if(y>=L[1])return L[0];for(let i=2;i<L.length;i+=2)if(y>=L[i+1])return L[i]+(L[i-2]-L[i])*(y-L[i+1])/(L[i-1]-L[i+1]);return L[L.length-2]};
// eshik gorizontal bo'laklar yig'indisi: har biri to'rt tekislik va ichkari chegarasi, a*x+b*y+c*z>=d
const ichk=u=>side(u)-(u.type=='porsh'?.37:.155);
const cells=(u,k)=>{const c=chok(u),s=k[1]=='R'?1:-1,F=k[0]=='F',W=side(u),b=spec(u)[2],[A,B]=F?[c[2],c[3]]:[c[3],c[4]],lo=F?c[0]:c[6]??c[0],hi=F?c[1]:c[7]??c[1],q=c[5]||.42,z0=ichk(u);
  const Y=[...new Set([lo,hi,b,...[...A,...B].filter((_,i)=>i%2)])].filter(y=>y>=lo&&y<=hi).sort((a,b)=>a-b),O=[];
  for(let i=1;i<Y.length;i++){const a=Y[i-1],h=Y[i];if(h-a<.004){if(i<Y.length-1){Y[i]=a}continue}const l=(L,s)=>{const x0=lx(L,a+1e-6),x1=lx(L,h-1e-6),m=(x1-x0)/(h-a);return[s,-s*m,0,s*(x0-m*a)]};O.push({y0:a,y1:h,p:[[0,1,0,a],[0,-1,0,-h],l(A,-1),l(B,1),a>=b-.01?[0,q,s,z0-.035+q*b]:[0,0,s,z0]]})}
  return{O,lo,hi,x0:Math.min(...B.filter((_,i)=>i%2==0)),x1:Math.max(...A.filter((_,i)=>i%2==0))}};
// bu modellarda eshik ostida ko'rinmaydigan oq va qizil parchalar bor: eshik ochilganda ular chizilmaydi yoki qora qoplama bo'lib ko'rinadi
const IFLOS=new Set(['captiva','dolphin','onix']),cache=new WeakMap,QAL=.055;
/** Shakldan k eshigini ajratadi: r - tegilmagan uchburchaklar (uchlar umumiy, faqat indeks yangi), c - qirqilgan chetlari, x - eshikning o'zi, e - chokning qalinligi */
function split(g,u,k){let m=cache.get(g);if(!m)cache.set(g,m={});if(m[k])return m[k];const C=cells(u,k),ix=g.index?.array,A=g.attributes,N=Object.keys(A).sort((a,b)=>(b=='position')-(a=='position')),sz=N.map(n=>A[n].itemSize),P=A.position,cnt=ix?ix.length:P.count,I=[],R=N.map(()=>[]),X=N.map(()=>[]),J=[],s=k[1]=='R'?1:-1,W=side(u),z0=ichk(u),ci=N.indexOf('color'),qora=ci>=0&&IFLOS.has(ALIAS[u.type]||u.type),y0=C.lo,y1=C.hi;
  const mix=(a,b,t)=>a.map((x,j)=>x.map((v,i)=>v+(b[j][i]-v)*t)),tri=(o,t)=>{for(let i=2;i<t.length;i++)N.forEach((_,j)=>{for(const v of[t[0],t[i-1],t[i]])o[j].push(...v[j])})};
  const f=(p,v)=>v[0][0]*p[0]+v[0][1]*p[1]+v[0][2]*p[2]-p[3],ich=(x,y)=>C.O.some(c=>c.p.slice(0,4).every(p=>x*p[0]+y*p[1]>p[3]));
  const run=(L0,c)=>{let L=L0,out=[];for(const p of c.p){const nx=[];for(const t of L){const F=t.map(v=>f(p,v));if(F.every(x=>x>=0)){nx.push(t);continue}if(F.every(x=>x<=0)){out.push(t);continue}const a=[],o=[];for(let i=0;i<t.length;i++){const j=(i+1)%t.length;(F[i]>=0?a:o).push(t[i]);if(F[i]>=0!=F[j]>=0){const m=mix(t[i],t[j],F[i]/(F[i]-F[j]));a.push(m);o.push(m)}}if(a.length>2)nx.push(a);if(o.length>2)out.push(o)}L=nx}return[L,out]};
  const V=[0,0,0];for(let i=0;i<cnt;i+=3){for(let e=0;e<3;e++)V[e]=ix?ix[i+e]:i+e;const[a,b,c]=V,x=[P.getX(a),P.getX(b),P.getX(c)],y=[P.getY(a),P.getY(b),P.getY(c)],z=[P.getZ(a),P.getZ(b),P.getZ(c)],a0=Math.min(...y),a1=Math.max(...y);
    if(Math.max(...x)<C.x0||Math.min(...x)>C.x1||a1<y0||a0>y1||Math.max(s*z[0],s*z[1],s*z[2])<W-.62){I.push(a,b,c);continue}
    const t0=V.map(v=>N.map((n,j)=>{const q=A[n],o=[q.getX(v)];if(sz[j]>1)o.push(q.getY(v));if(sz[j]>2)o.push(q.getZ(v));if(sz[j]>3)o.push(q.getW(v));return qora&&j==ci?o.map((v,i)=>i<3?Math.min(v,.015):v):o}));let L=[t0],h=0;
    for(const c of C.O){if(c.y1<a0||c.y0>a1)continue;const[q,o]=run(L,c);if(q.length){h=1;for(const w of q){if(qora&&c.y1<=spec(u)[2]+.01&&w.every(v=>s*v[0][2]<W-.12))continue;tri(X,w);
        // chok qirrasi: shu chetdan ichkariga ingichka tasma tushadi
        for(let e=0;e<w.length;e++){const A_=w[e],B_=w[(e+1)%w.length];if(s*A_[0][2]<z0-(c.y0>=spec(u)[2]-.01?.22:0))continue;for(let n=0;n<4;n++){const p=c.p[n];if(Math.abs(f(p,A_))<1e-5&&Math.abs(f(p,B_))<1e-5){const mx=(A_[0][0]+B_[0][0])/2-p[0]*.006,my=(A_[0][1]+B_[0][1])/2-p[1]*.006;if(!ich(mx,my))J.push([A_[0],B_[0],p]);break}}}}}L=o}
    if(!h&&!qora){I.push(a,b,c);continue}
    for(const w of L){if(qora&&ich((w[0][0][0]+w[1][0][0]+w[2][0][0])/3,(w[0][0][1]+w[1][0][1]+w[2][0][1])/3))continue;if(ci>=0&&w.every(v=>s*v[0][2]<W-.10&&v[0][1]>y0+.05&&v[0][1]<y1&&v[0][0]>C.x0-.05&&v[0][0]<C.x1+.05))for(let j=0;j<w.length;j++){w[j]=[...w[j]];w[j][ci]=w[j][ci].map(q=>Math.min(q,.02))}tri(R,w)}}
  const mk=o=>{if(!o[0].length)return null;const q=new T.BufferGeometry();N.forEach((n,j)=>q.setAttribute(n,new T.Float32BufferAttribute(o[j],sz[j])));q.userData.keep=1;return q};
  const r=new T.BufferGeometry();for(const n of N)r.setAttribute(n,A[n]);r.setIndex(new T.BufferAttribute(P.count<65536?new Uint16Array(I):new Uint32Array(I),1));r.boundingBox=g.boundingBox;r.boundingSphere=g.boundingSphere;r.userData.keep=1;
  let e=null;if(J.length){const p=[],n=[];for(const[a,b,q]of J){const l=Math.hypot(q[0],q[1])||1,c=[a[0],a[1],a[2]-s*QAL],d=[b[0],b[1],b[2]-s*QAL];for(const v of[a,b,d,a,d,c]){p.push(...v);n.push(-q[0]/l,-q[1]/l,0)}}e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setAttribute('normal',new T.Float32BufferAttribute(n,3));e.userData.keep=1}
  return m[k]={r,c:mk(R),x:mk(X),e}}
const inM=std({color:0x24262b,roughness:.85,side:2}),stM=std({color:0x34373d,roughness:.9}),fl=std({color:0x15161a,roughness:.95,side:2});
function cabin(u){if(u.type=='porsh')return new T.Group();/* o'z saloni bor */const d=spec(u),W=side(u),g=new T.Group(),bx=(w,h,l,x,y,z,m,r=0)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,l),m);b.position.set(x,y,z);b.rotation.z=r;g.add(b)},ev=u.type=='evak',y=d[1]+.10,rr=SLIDE(u)?-1.35:Math.min(d[6]-.15,...(K[ALIAS[u.type]||u.type]?.[4]||[]).filter((_,i)=>i%2==0).map(x=>x-.07)),sy=ev?.45:.2;
  bx(d[0]-rr,.04,W*1.72,(d[0]+rr)/2,(d[7]??d[1])+.04,0,fl);bx(.30,.34,W*1.6,d[0]-(ev?-.05:.06),d[2]-.14,0,inM);bx(.05,d[2]-y+.02,W*1.5,rr,(y+d[2]+.02)/2,0,inM);bx(.04,d[2]-y,W*1.5,d[0]+.12,(y+d[2])/2,0,inM);
  const seat=(x,z,w)=>{bx(.48,.16,w,x,y+sy,z,stM);bx(.14,.60,w,x-.27,y+sy+.33,z,stM,.16);if(d[4]>y+sy+.80)bx(.09,.15,.24,x-.35,y+sy+.70,z,stM,.16)};const sx=d[5]+(ev?.12:.34);for(const s of[-1,1])seat(sx,s*W*.44,W*.58);if(!ev)seat(SLIDE(u)?-.75:Math.max(d[6]+.18,d[5]-.72),0,W*1.5);
  const st=new T.Mesh(new T.TorusGeometry(.17,.016,6,20),inM);st.rotation.set(0,Math.PI/2,0);st.rotation.order='YXZ';st.position.set(d[0]-.32,d[2]-.02,-W*.44);g.add(st);
  // yopiq eshiklarning ichki tomoni: narigi yondagi bo'yoq va YPX yozuvi ichkaridan teskari ko'rinib turmaydi
  if(!ev&&!SLIDE(u)){const x0=rr,x1=d[0]+.12,h=d[2]-d[1]-.06;g.userData.yon=[-1,1].map(s=>{const p=new T.Mesh(new T.BoxGeometry(x1-x0,h,.03),inM);p.position.set((x0+x1)/2,d[1]+.05+h/2,s*(W-.17));p.userData.s=s>0?'R':'L';g.add(p);return p})}
  return g}
// telefonda videokartaga o'tgan shaklning oddiy xotiradagi nusxasi bo'shatilgan bo'lishi mumkin: bunday bo'lak (mayoq kabi) qirqilmaydi, joyida qoladi
const butun=g=>(!g.index||!!g.index.array)&&Object.values(g.attributes).every(a=>a.array);
/** Eshikni a (0..1) miqdorda ochish. Hamma eshik yopilganda asl geometriya qaytadi */
export function door(o,k,a){const u=o.userData,b=u.body;k=ikki(u,k);if(!b||u.bus)return;let E=u.dr;
  if(a<=0){if(!E||!E.on[k])return;b.remove(E.on[k].g);delete E.on[k];if(!Object.keys(E.on).length){for(const[m,g]of E.base)m.geometry=g;b.remove(E.cab,E.ch);u.dr=null}else E.build();return}
  if(!E){E=u.dr={on:{},base:new Map,cab:u.cab??=cabin(u),ch:new T.Group};for(const m of b.children)if(m.isMesh&&m!=u.crackMesh&&!Array.isArray(m.material)&&m.geometry.attributes.position.count>40&&butun(m.geometry))E.base.set(m,m.geometry);b.add(E.cab,E.ch);
    E.qism=(m,g,L)=>{let Q=[g];for(const k of L)Q=Q.flatMap(g=>{const x=split(g,u,k);return x.c?[x.r,x.c]:[x.r]});return Q};
    E.build=()=>{const L=Object.keys(E.on);E.ch.clear();for(const[m,g]of E.base){const[r,...c]=E.qism(m,g,L);m.geometry=r;if(m.material!=u.tm)for(const g of c)E.ch.add(nusxa(m,g))}for(const k of L)if(E.on[k].e)E.ch.add(E.on[k].e);for(const p of E.cab.userData.yon||[])p.visible=!L.some(k=>k[1]==p.userData.s)}}
  let q=E.on[k];if(!q){const c=chok(u),s=k[1]=='R'?1:-1,W=side(u),y=spec(u)[2],hx=k[0]=='F'?Math.min(spec(u)[0],lx(c[2],y)):lx(c[3],y),G=new T.Group(),inn=new T.Group();G.position.set(hx,0,s*(W-.03));inn.position.set(-hx,0,-s*(W-.03));G.add(inn);let je=null;
    for(const[m,g]of E.base)if(m.material!=u.tm)for(const p of E.qism(m,g,Object.keys(E.on))){const x=split(p,u,k);if(!x.x)continue;inn.add(nusxa(m,x.x));if(m.material==u.paint||m==u.pmesh){const l=new T.Mesh(x.x,inM);l.position.z=-s*QAL;inn.add(l);if(x.e){inn.add(new T.Mesh(x.e,stM));(je??=new T.Group).add(new T.Mesh(x.e,stM))}}}
    b.add(G);q=E.on[k]={g:G,e:je,s,hx,z:s*(W-.03),sl:SLIDE(u)&&k[0]=='R'};E.build()}
  if(q.sl){q.g.position.set(q.hx-.98*a,0,q.z+q.s*.10*Math.min(1,a*5))}else q.g.rotation.y=q.s*1.12*a}
const nusxa=(m,g)=>{const e=new T.Mesh(g,m.material);e.castShadow=m.castShadow;e.receiveShadow=m.receiveShadow;return e};
export function shut(o){const E=o.userData.dr;if(E)for(const k of Object.keys(E.on))door(o,k,0)}
