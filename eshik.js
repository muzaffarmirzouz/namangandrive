// Eshiklar: kuzov geometriyasi eshik choklari bo'yicha qirqiladi, bo'lak oshiq-moshiqda aylanadi (damasning orqa eshigi suriladi).
// Mahalliy o'q: old +x, o'ng +z. Kalitlar: FL FR RL RR
import * as T from 'three';
import {std0 as std} from './util.js';
import {ALIAS} from './models.js';
// xF old chok, y0 osti, b oyna osti, [xt,yt] old ustunning tepasi, xB o'rta ustun, xR orqa eshikning oxiri
const D={gentra:[.84,.25,.95,.22,1.37,-.13,-.88],malibu:[.91,.27,.975,.25,1.385,-.205,-.88],matiz:[.80,.28,1.02,.28,1.41,.02,-.82],cobalt:[.95,.30,.95,.22,1.36,-.15,-.86],nexia2:[.95,.27,.87,.27,1.33,-.25,-.88],cielo:[.93,.33,.92,.27,1.38,-.17,-.85],spark:[.68,.33,.93,.12,1.45,-.38,-1.0],sparkn:[.65,.30,.95,.12,1.43,-.42,-1.0],onix:[.93,.30,.98,.2,1.41,-.12,-.85],damas:[1.28,.66,1.25,1.0,1.70,.38,-.68,.42,1.74],captiva:[.88,.55,1.2,.2,1.62,-.2,-.95],equinox:[.88,.5,1.12,.12,1.61,-.18,-.93],dolphin:[.80,.38,1.08,.2,1.46,-.25,-.88],sealu:[.93,.5,1.2,.12,1.6,-.2,-.93],seal5:[.95,.3,1.02,.2,1.42,-.2,-.95],songplus:[.95,.48,1.2,.12,1.62,-.18,-.95],tang:[.92,.46,1.18,.12,1.6,-.18,-.9],x6:[.95,.4,1.18,.12,1.6,-.22,-.98],g900:[.72,.58,1.18,.5,1.76,-.22,-.95],porsh:[.74,.35,.84,.05,1.15,-.50,-.84],vito:[1.40,.42,1.18,.62,1.82,.36,.35],evak:[.42,.72,1.27,.25,2.06,-.40,-.41]};
const def=S=>{const a=S.wx[0]-S.r-.13,y=S.gh?.y||S.H||1.45;return[a,S.r+.02,S.top?.95:y*.68,a-.7,y-.07,a-1.08,S.wx[1]+S.r+.12]};
const spec=u=>D[ALIAS[u.type]||u.type]||def(u.S),side=u=>u.S.dz||u.S.W/2;
export const SLIDE=u=>(ALIAS[u.type]||u.type)=='damas';
// ikki eshikli mashina: orqa yo'lovchi ham old eshikdan chiqadi
const ikki=(u,k)=>u.type=='porsh'&&k[0]=='R'?'F'+k[1]:k;
/** Eshik oldidagi joy (mahalliy x, z) */
export function doorAt(o,k){k=ikki(o.userData,k);const u=o.userData,d=spec(u),s=k[1]=='R'?1:-1,x=k[0]=='F'?(d[0]+d[5])/2-.12:(d[5]+d[6])/2+.05;return[x,s*side(u),s]}
const cells=(u,k)=>{const d=spec(u),W=side(u),s=k[1]=='R'?1:-1,[xF,y0,b,xt,yt,xB,xR]=d,F=k[0]=='F',lo=F?y0:d[7]??y0,hi=F?yt:d[8]??yt,z0=W-.19,q=.62,sl=(xF-xt)/(yt-b);
  // har tekislik: a*x+b*y+c*z>=d
  return[[[0,1,0,lo],[0,-1,0,-b],F?[-1,0,0,-xF]:[-1,0,0,-xB],[1,0,0,F?xB:xR],[0,0,s,z0]],[[0,1,0,b],[0,-1,0,-hi],F?[-1,-sl,0,-(xF+b*sl)]:[-1,0,0,-xB],[1,0,0,F?xB:xR],[0,q,s,z0-.03+q*b]]].map(c=>u.type=='damas'||u.type=='g900'||u.type=='evak'?c.map(p=>p[1]==q&&p[2]?[0,.25,s,z0-.03+.25*b]:p):c)};
const cache=new WeakMap;
function split(g,u,k){let m=cache.get(g);if(!m)cache.set(g,m={});if(m[k])return m[k];const C=cells(u,k),n0=g.index?g.toNonIndexed():g,A=n0.attributes,N=Object.keys(A),sz=N.map(n=>A[n].itemSize),P=A.position.array,cnt=A.position.count,R=N.map(()=>[]),X=N.map(()=>[]);
  const put=(o,v)=>N.forEach((_,j)=>{for(const p of v)o[j].push(...p[j])}),mix=(a,b,t)=>a.map((x,j)=>x.map((v,i)=>v+(b[j][i]-v)*t));
  const run=(poly,c)=>{let L=[poly],out=[];for(const p of c){const nx=[];for(const t of L){const f=t.map(v=>v[0][0]*p[0]+v[0][1]*p[1]+v[0][2]*p[2]-p[3]);if(f.every(x=>x>=0)){nx.push(t);continue}if(f.every(x=>x<=0)){out.push(t);continue}const I=[],O=[];for(let i=0;i<t.length;i++){const j=(i+1)%t.length;(f[i]>=0?I:O).push(t[i]);if(f[i]>=0!=f[j]>=0){const m=mix(t[i],t[j],f[i]/(f[i]-f[j]));I.push(m);O.push(m)}}if(I.length>2)nx.push(I);if(O.length>2)out.push(O)}L=nx}return[L,out]},tri=(o,t)=>{for(let i=2;i<t.length;i++)put(o,[t[0],t[i-1],t[i]])};
  const ci=N.indexOf('color'),d=spec(u),s=k[1]=='R'?1:-1,W=side(u),x0=k[0]=='F'?d[5]:d[6],x1=k[0]=='F'?d[0]:d[5],y0=k[0]=='F'?d[1]:d[7]??d[1],y1=Math.max(d[4],d[8]||0);if(N[0]!='position'){const i=N.indexOf('position');[N[0],N[i]]=[N[i],N[0]];[sz[0],sz[i]]=[sz[i],sz[0]]}
  for(let i=0;i<cnt;i+=3){const a=i*3;let far=Math.max(P[a],P[a+3],P[a+6])<x0||Math.min(P[a],P[a+3],P[a+6])>x1||Math.max(P[a+1],P[a+4],P[a+7])<y0||Math.min(P[a+1],P[a+4],P[a+7])>y1||Math.max(s*P[a+2],s*P[a+5],s*P[a+8])<W-.62;
    if(far){N.forEach((n,j)=>{const q=A[n].array,w=sz[j];for(let e=i*w;e<(i+3)*w;e++)R[j].push(q[e])});continue}
    const v=[0,1,2].map(e=>N.map((n,j)=>Array.from(A[n].array.subarray((i+e)*sz[j],(i+e+1)*sz[j]))));const[in1,o1]=run(v,C[0]);for(const t of in1)tri(X,t);for(const t of o1){const[in2,o2]=run(t,C[1]);if(ci>=0)for(const w of o2)if(w.every(v=>s*v[0][2]<W-.10&&v[0][1]>y0+.05&&v[0][1]<y1&&v[0][0]>x0-.05&&v[0][0]<x1+.05))for(let j=0;j<w.length;j++){w[j]=[...w[j]];w[j][ci]=w[j][ci].map(q=>Math.min(q,.02))}for(const w of in2)tri(X,w);for(const w of o2)tri(R,w)}}
  const mk=o=>{if(!o[0].length)return null;const q=new T.BufferGeometry();N.forEach((n,j)=>q.setAttribute(n,new T.Float32BufferAttribute(o[j],sz[j])));return q};return m[k]=[mk(R)||new T.BufferGeometry,mk(X)]}
const inM=std({color:0x24262b,roughness:.85,side:2}),stM=std({color:0x34373d,roughness:.9}),fl=std({color:0x15161a,roughness:.95,side:2});
function cabin(u){if(u.type=='porsh')return new T.Group();/* o'z saloni bor */const d=spec(u),W=side(u),g=new T.Group(),bx=(w,h,l,x,y,z,m,r=0)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,l),m);b.position.set(x,y,z);b.rotation.z=r;g.add(b)},ev=u.type=='evak',y=d[1]+.10,rr=SLIDE(u)?-1.35:d[6]-.15,sy=ev?.45:.2;
  bx(d[0]-rr,.04,W*1.72,(d[0]+rr)/2,(d[7]??d[1])+.04,0,fl);bx(.30,.34,W*1.6,d[0]-(ev?-.05:.06),d[2]-.14,0,inM);bx(.05,.62,W*1.6,rr,y+.35,0,inM);
  const seat=(x,z,w)=>{bx(.48,.16,w,x,y+sy,z,stM);bx(.14,.60,w,x-.27,y+sy+.33,z,stM,.16);if(d[4]>y+sy+.80)bx(.09,.15,.24,x-.35,y+sy+.70,z,stM,.16)};const sx=d[5]+(ev?.12:.34);for(const s of[-1,1])seat(sx,s*W*.44,W*.58);if(!ev)seat(SLIDE(u)?-.75:Math.max(d[6]+.18,d[5]-.72),0,W*1.5);
  const st=new T.Mesh(new T.TorusGeometry(.17,.016,6,20),inM);st.rotation.set(0,Math.PI/2,0);st.rotation.order='YXZ';st.position.set(d[0]-.32,d[2]-.02,-W*.44);g.add(st);return g}
// telefonda videokartaga o'tgan shaklning oddiy xotiradagi nusxasi bo'shatilgan bo'lishi mumkin: bunday bo'lak (mayoq kabi) qirqilmaydi, joyida qoladi
const butun=g=>(!g.index||!!g.index.array)&&Object.values(g.attributes).every(a=>a.array);
/** Eshikni a (0..1) miqdorda ochish. Hamma eshik yopilganda asl geometriya qaytadi */
export function door(o,k,a){const u=o.userData,b=u.body;k=ikki(u,k);if(!b||u.bus)return;let E=u.dr;
  if(a<=0){if(!E||!E.on[k])return;const q=E.on[k];b.remove(q.g);for(const[m,g]of q.v)g.visible=false;delete E.on[k];if(!Object.keys(E.on).length){for(const[m,g]of E.base)m.geometry=g;b.remove(E.cab);u.dr=null}else E.build(Object.keys(E.on));return}
  if(!E){E=u.dr={on:{},base:new Map,cab:u.cab??=cabin(u)};b.add(E.cab);for(const m of b.children)if(m.isMesh&&m!=u.crackMesh&&!Array.isArray(m.material)&&m.geometry.attributes.position.count>40&&butun(m.geometry))E.base.set(m,m.geometry);
    E.build=L=>{for(const[m,g0]of E.base){let g=g0;for(const k of L)g=split(g,u,k)[0];m.geometry=g}}}
  let q=E.on[k];if(!q){const d=spec(u),s=k[1]=='R'?1:-1,W=side(u),hx=k[0]=='F'?d[0]:d[5],G=new T.Group(),inn=new T.Group();G.position.set(hx,0,s*(W-.03));inn.position.set(-hx,0,-s*(W-.03));G.add(inn);
    for(const[m]of E.base){const x=split(m.geometry,u,k);m.geometry=x[0];if(!x[1])continue;const e=new T.Mesh(x[1],m.material);e.castShadow=m.castShadow;e.receiveShadow=m.receiveShadow;inn.add(e);if(m.material==u.paint||m==u.pmesh){const l=new T.Mesh(x[1],inM);l.position.z=-s*.055;inn.add(l)}}
    b.add(G);q=E.on[k]={g:G,v:[],s,hx,z:s*(W-.03),sl:SLIDE(u)&&k[0]=='R'}}
  if(q.sl){q.g.position.set(q.hx-.98*a,0,q.z+q.s*.10*Math.min(1,a*5))}else q.g.rotation.y=q.s*1.12*a}
export function shut(o){const E=o.userData.dr;if(E)for(const k of Object.keys(E.on))door(o,k,0)}
