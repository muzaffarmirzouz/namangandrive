/* Shakllarni oddiy xotirada ixcham saqlash. Android va kompyuterda shakl videokartaga o'tgach, oddiy xotiradagi nusxasi bo'shatiladi (avvalgidek).
   iPhone'da videokarta tasvirni yo'qotib qo'yishi mumkin (tiklash.js), shuning uchun ixcham nusxasi qoladi: joylashuv 12 o'rniga 6 baytda (500 metrgacha
   bo'lgan shakllar, xatosi 4 mm dan kichik), 0..1 oralig'idagi rang 6 yoki 3 baytda, qolganlari o'zicha. To'liq holi faqat videokartaga o'tish paytida ochiladi. */
import {TIKLA,RB} from './util.js';
const HAM=new Set;let NAV=[];
const six=(a,nom)=>{const A=a.array;if(!(A instanceof Float32Array)||a.itemSize!=3)return{A};const n=A.length;
  if(nom=='position'){const m=[1e9,1e9,1e9],M=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++){const v=A[i],k=i%3;if(v<m[k])m[k]=v;if(v>M[k])M[k]=v}const q=m.map((v,k)=>(M[k]-v)/65535);if(!(Math.max(...q)*65535<500))return{A};
    const o=new Uint16Array(n);for(let i=0;i<n;i++){const k=i%3;o[i]=q[k]?Math.round((A[i]-m[k])/q[k]):0}return{o,m,q}}
  if(nom=='color'){const k=RB>8?65535:255,o=RB>8?new Uint16Array(n):new Uint8Array(n);for(let i=0;i<n;i++){const v=A[i];if(!(v>=0&&v<=1))return{A};o[i]=v*k+.5}return{o,k}}
  return{A}};
const och=s=>{if(s.A)return s.A;const n=s.o.length,A=new Float32Array(n);if(s.k)for(let i=0;i<n;i++)A[i]=s.o[i]/s.k;else for(let i=0;i<n;i++){const k=i%3;A[i]=s.m[k]+s.o[i]*s.q[k]}return A};
// _k: 1 - videokartaga o'tishi kerak (so'ralsa ochiladi), 0 - o'tgan (oddiy xotirada yo'q deb hisoblanadi)
const ixcham=(a,k)=>{if(!a._s){a._s=six(a,a._nom);a._och=null;HAM.add(a);Object.defineProperty(a,'array',{configurable:true,get(){return a._k?a._och??=och(a._s):null},set(v){Object.defineProperty(a,'array',{value:v,writable:true,configurable:true,enumerable:true});a._s=null;HAM.delete(a)}})}a._k=k;a._och=null};
const otdi=function(){if(TIKLA)ixcham(this,0);else this.array=null};
export const saqla=(a,nom)=>{a._nom=nom;a.onUpload(otdi);if(TIKLA)NAV?.push(a)};
export const saqlaG=G=>{for(const k in G.attributes)saqla(G.attributes[k],k);if(G.index)saqla(G.index,'index');
  if(TIKLA)G.addEventListener('dispose',()=>{for(const a of[...Object.values(G.attributes),G.index])HAM.delete(a)})};
// qurilish tugagach: hali videokartaga o'tmaganlari ham ixchamlanadi
export const ixchamla=()=>{for(const a of NAV)if(!a._s&&a.array)ixcham(a,1);NAV=null};
// tasvir yo'qolgan: hammasi qaytadan videokartaga o'tadi
export const qaytaYukla=()=>{for(const a of HAM)a._k=1};
// sinov uchun: nechta shakl, ixcham va ochilib qolgan hajmi (MB)
export const saqHol=()=>{let x=0,o=0,k=0;for(const a of HAM){x+=(a._s.A||a._s.o).byteLength;if(a._och&&a._och!==a._s.A)o+=a._och.byteLength;k+=a._k}return{n:HAM.size,kutyapti:k,ixcham:x/1048576|0,ochiq:o/1048576|0}};
