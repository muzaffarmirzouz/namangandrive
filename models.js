// Tayyor 3D modellar (mualliflari CREDITS.md faylida). cars/lo.js: oqim uchun yengil nusxalar, cars/<nom>.js: o'yinchi mashinasi. cars/z/: ochilishda kerak bo'ladiganlarining siqilgani (yasa/siqish.mjs yasaydi).
import * as T from 'three';
import LO from './cars/z/lo.js';
export const META=Object.fromEntries(Object.entries(LO).map(([k,v])=>[k,v.meta]));
export const ALIAS={sedan:'nexia2',lux:'cobalt',hatch:'spark',van:'damas',suv:'equinox'};
const SIQ=new Set(['gentra','malibu','sparkn','evak','porsh']),HI={},raw=Uint8Array.fromBase64?s=>Uint8Array.fromBase64(s).buffer:s=>{const b=atob(s),n=b.length,o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=b.charCodeAt(i);return o.buffer},c1=new T.Color();
// siqilgan shakl: baytlari alohida yozilgan farqlardan sonlarni qayta yig'ish
const yoy=(b,A,w,m)=>{const n=b.length/w,o=new A(n),s=32-8*w;let k=0;for(let j=0;j<3;j++){let p=0;for(let i=j;i<n;i+=3,k++){const z=w>1?b[k]|b[n+k]<<8:b[k];p=(p+((z>>>1)^-(z&1)))<<s>>s;o[i]=p*m}}return o};
const uchi=(b,n)=>{const w=n<65536?2:4,l=b.length/w,o=w>2?new Uint32Array(l):new Uint16Array(l);let h=0;for(let i=0;i<l;i++){let d=0;for(let k=0;k<w;k++)d|=b[k*l+i]<<(8*k);o[i]=h-d;if(!d)h++}return o};
export function geo(o,flat){const u=s=>new Uint8Array(raw(s)),P=o.z?yoy(u(o.p),Int16Array,2,o.ps):new Int16Array(raw(o.p)),Q=o.z?yoy(u(o.q),Int8Array,1,o.qs):new Int8Array(raw(o.q)),C=o.c&&(o.z?yoy(u(o.c),Uint8Array,1,1):u(o.c)),I=o.z?uchi(u(o.i),o.n):o.n<65536?new Uint16Array(raw(o.i)):new Uint32Array(raw(o.i)),g=new T.BufferGeometry(),n=flat?I.length:o.n,p=new Float32Array(n*3),q=new Float32Array(n*3),c=C&&new Float32Array(n*3);
  for(let i=0;i<n;i++){const k=(flat?I[i]:i)*3;for(let j=0;j<3;j++){p[i*3+j]=P[k+j]/10000;q[i*3+j]=Q[k+j]/127}if(C){c1.setRGB(C[k]/255,C[k+1]/255,C[k+2]/255,o.lin?T.LinearSRGBColorSpace:T.SRGBColorSpace);c[i*3]=c1.r;c[i*3+1]=c1.g;c[i*3+2]=c1.b}}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(q,3));if(C)g.setAttribute('color',new T.BufferAttribute(c,3));if(!flat)g.setIndex(new T.BufferAttribute(I,1));g.userData.keep=1;return g}
export const hasHi=t=>!!HI[ALIAS[t]||t];
export const loadHi=async t=>{t=ALIAS[t]||t;if(!HI[t])HI[t]=(await import(`./cars/${SIQ.has(t)?'z/':''}${t}.js`)).default};
export const hiGeo=t=>{const s=HI[t],G={};if(!s)return null;for(const k in s)G[k]=geo(s[k],false);return G};
export function model(t,hi){t=ALIAS[t]||t;const m=META[t];if(!m)return null;const src=hi&&HI[t]||LO[t].g,G={};for(const k in src)G[k]=geo(src[k],hi);
  // old oyna: yoriqlar uchun qatlam; raqam uchun kuzov chetlari
  let crack=null;if(hi&&G.glass){const p=G.glass.attributes.position.array,n=G.glass.attributes.normal.array,a=[],u=[];let y0=9,y1=0;for(let i=0;i<p.length;i+=9)if(n[i]>.25&&p[i]>-.1){for(let j=0;j<9;j+=3){a.push(p[i+j]+n[i+j]*.012,p[i+j+1]+n[i+j+1]*.012,p[i+j+2]);y0=Math.min(y0,p[i+j+1]);y1=Math.max(y1,p[i+j+1])}}for(let i=0;i<a.length;i+=3)u.push(a[i+2]/1.3+.5,(a[i+1]-y0)/(y1-y0));crack=new T.BufferGeometry();crack.setAttribute('position',new T.Float32BufferAttribute(a,3));crack.setAttribute('uv',new T.Float32BufferAttribute(u,2))}
  const ex=(s,y)=>{let x=0;for(const k of['paint','dark']){const p=G[k].attributes.position.array;for(let i=0;i<p.length;i+=3)if(Math.abs(p[i+1]-y)<.09&&Math.abs(p[i+2])<.3)x=Math.max(x,p[i]*s)}return x||m.L/2};
  return{model:1,meta:m,G,crack,S:{L:m.L,W:m.dz*2,wx:m.wx,r:m.r,R:m.r*1.2,wz:m.wz,gh:{y:m.H-.04}},px:[ex(1,m.py[0]),ex(-1,m.py[1])]}}
