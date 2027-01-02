/* Shakl massivlarini oddiy xotirada siqib saqlash (faqat iPhone). Butun shahar boshida quriladi, lekin videokartaga faqat o'yinchi atrofi o'tadi: qolgan
   shakllar navbatini siqilgan holda kutadi (taxminan uch barobar kichik), videokartaga o'tayotganda bir marta ochiladi va oddiy xotiradan bo'shatiladi.
   Usul: qiymat butun songa keltiriladi (joylashuv 2 mm li to'rda, xatosi 1 mm; rang 65535 pog'onada), 1-6 qadam oldingi qo'shnisidan ayirmasi yoziladi, takrorlar sanaladi. */
import {TIKLA} from './util.js';
export const SIQ=TIKLA;
let B=new Uint8Array(1<<18),N=0;const joy=n=>{if(N+n>B.length){const b=new Uint8Array(Math.max(B.length*2,N+n));b.set(B.subarray(0,N));B=b}};
const son=v=>{while(v>127){B[N++]=v&127|128;v>>>=7}B[N++]=v};
// bitta ustun (masalan hamma x lar): eng ixcham qadam tanlanadi, keyin ayirmalar yoziladi
const qadamTop=(I,s,z,n)=>{let L=1,kam=1e99;const m=Math.min(n,1536);for(const l of[1,2,3,4,6]){let c=0,o=0;for(let i=l;i<m;i++){const d=I[s+i*z]-I[s+(i-l)*z];if(d!=o){c+=2+(32-Math.clz32(Math.abs(d)))/7;o=d}}if(c<kam*.97){kam=c;L=l}}return L};
const yoz=(I,s,z,n,L,i,oxir)=>{joy((oxir-i)*5+16);while(i<oxir){const d=I[s+i*z]-(i<L?0:I[s+(i-L)*z])|0;let j=i+1;while(j<n&&(I[s+j*z]-(j<L?0:I[s+(j-L)*z])|0)==d)j++;const r=j-i,q=(d<<1^d>>31)>>>0;
    // juft: bitta qiymat, toq: qiymat va necha marta takrorlangani
    if(q>0x3fffffff)return-1;if(r>1){son((q<<1|1)>>>0);son(r)}else son((q<<1)>>>0);i=j}return i};
const TUR=[Float32Array,Uint32Array,Uint16Array,Int16Array,Uint8Array,Int8Array],BOL=12000;
// bo'laklab ishlaydi: har yield da kadrga joy beriladi
function*siqA(A,z,nom){const n=A.length/z,T=A.length;let I=A,k=0;if(n!==(n|0)||!n)return null;
  if(A instanceof Float32Array){if(nom=='color'||nom=='skinWeight'){k=1/65535;for(let i=0;i<T;i++)if(!(A[i]>=0&&A[i]<=1))return null}else{let R=0;for(let c=0;c<z;c++){let a=1e9,b=-1e9;for(let i=c;i<T;i+=z){const v=A[i];if(!(v>-1e5&&v<1e5))return null;if(v<a)a=v;if(v>b)b=v}R=Math.max(R,b-a)}
      const q=2**Math.floor(Math.log2(Math.max(R,1e-6)/32768));k=nom=='position'?Math.min(1/512,q):nom=='normal'?1/32767:nom=='uv'?Math.min(1/32768,q):0;if(!k)return null}
    yield;const e=1/k;I=new Int32Array(T);for(let i=0;i<T;){const o=Math.min(T,i+BOL*4);for(;i<o;i++){const v=A[i]*e;if(v>1e9||v<-1e9)return null;I[i]=Math.round(v)}yield}}
  let P=[];N=0;for(let c=0;c<z;c++){const L=qadamTop(I,c,z,n);joy(16);B[N++]=L;for(let i=0;i<n;){i=yoz(I,c,z,n,L,i,Math.min(n,i+BOL));if(i<0)return null;if(N>1<<17){P.push(B.slice(0,N));N=0}yield}}
  P.push(B.slice(0,N));let u=0;for(const p of P)u+=p.length;if(u>A.byteLength*.8)return null;let b=P[0];if(P.length>1){b=new Uint8Array(u);let j=0;for(const p of P){b.set(p,j);j+=p.length}}return{b,n:T,z,k,t:TUR.findIndex(t=>A instanceof t)}}
// kasr sonni yuqoridagi to'rlarga sig'dirib bo'lmasa (yorqin rang, nusxalar o'rni), 32 biti ikkiga bo'linib, aynan o'zi saqlanadi
export function*siqQ(A,z,nom){const s=yield*siqA(A,z,nom);if(s||!(A instanceof Float32Array))return s;const q=yield*siqA(new Uint16Array(A.buffer,A.byteOffset,A.length*2),z*2,'');if(q)q.f=1;return q}
export const siq=(A,z,nom)=>{const g=siqQ(A,z,nom);for(;;){const r=g.next();if(r.done)return r.value}};
export function och(s){const{b,n,z,k}=s,A=new TUR[s.t](n);let p=0;const w=new Int32Array(8);for(let c=0;c<z;c++){const L=b[p++];w.fill(0);let i=c,h=0;while(i<n){let v=b[p++],q=v&127,m=7;while(v>127){v=b[p++];q|=(v&127)<<m;m+=7}let r=1;const o=q&1;q>>>=1;const d=q>>>1^-(q&1);if(o){r=0;m=0;do{v=b[p++];r|=(v&127)<<m;m+=7}while(v>127)}
      if(!d&&L==1){const x=k?w[0]*k:w[0];while(r--){A[i]=x;i+=z}}else while(r--){const x=w[h]=w[h]+d|0;if(++h==L)h=0;A[i]=k?x*k:x;i+=z}}}return s.f?new Float32Array(A.buffer):A}

/* ---- Shaklga ulash ----
   iPhone videokarta tasvirini yo'qotib qo'ysa (tiklash.js), hammasi shu siqilgan nusxadan qaytadan o'tkaziladi. Boshqa qurilmalarda videokartaga o'tgach
   oddiy xotiradagi nusxasi butunlay bo'shatiladi.
   _k: 0 - videokartaga o'tgan (so'ralsa null, avvalgidek), aks holda o'tishi kerak */
let NAV=[],IS=null,OCHIQ=[];const HAM=new Set,st={oldin:0,hozir:0,sora:0,tayyor:0};
const yop=()=>{for(const a of OCHIQ)if(!a._tut)a._och=null;OCHIQ=[]};
const olib=a=>{if(HAM.delete(a)){st.hozir-=a._siq.b.length;st.oldin-=a._siq.n*TUR[a._siq.t].BYTES_PER_ELEMENT}};
const otdi=function(){if(!SIQ)this.array=null;else{this._k=0;if(this._siq){this._och=null;this._tut=0}}};
const ula=(a,s)=>{HAM.add(a);st.oldin+=a.array.byteLength;st.hozir+=s.b.length;a._siq=s;a._och=null;
  // so'ralsa ochiladi va shu ish tugaguncha turadi
  Object.defineProperty(a,'array',{configurable:true,enumerable:true,get(){if(a._k===0)return null;if(!a._och){st.sora++;a._och=och(a._siq);if(!OCHIQ.length)setTimeout(yop,0);OCHIQ.push(a)}return a._och},
    set(v){olib(a);Object.defineProperty(a,'array',{value:v,writable:true,configurable:true,enumerable:true});a._siq=a._och=null}})};
const hisob=a=>!a._siq&&!a._yoq&&a.array&&a.array.byteLength>=1500&&!a.isInterleavedBufferAttribute,hamma=G=>G.index?[...Object.values(G.attributes),G.index]:Object.values(G.attributes);
export const tashla=(a,nom)=>{a.onUpload(otdi);if(SIQ)NAV.push([a,nom])};
export const tashlaG=G=>{for(const k in G.attributes)tashla(G.attributes[k],k);if(G.index)tashla(G.index,'index');if(SIQ)G.addEventListener('dispose',()=>{if(!G._vaq)for(const a of hamma(G)){olib(a);a._yoq=1}})};
// o'zgarmaydigan, lekin keyin ham kerak bo'ladigan shakl (odamlar): faqat siqiladi
export const saqlaG=G=>{if(!SIQ||G._sq)return;G._sq=1;for(const k in G.attributes)if(k!='skinIndex'&&G.attributes[k].usage==35044)NAV.push([G.attributes[k],k]);if(G.index)NAV.push([G.index,'index'])};
// ko'p nusxali buyum (daraxt, ustun): nusxalar o'rni va rangi. Keyin kimdir o'rnini o'zgartirsa, massiv avval oddiy holatiga qaytadi
export const saqlaN=o=>{if(!SIQ||o._sq||o.instanceMatrix.usage!=35044)return;o._sq=1;for(const[a,f,nom]of[[o.instanceMatrix,'setMatrixAt','iM'],[o.instanceColor,'setColorAt','iC']]){if(!a||a.usage!=35044)continue;NAV.push([a,nom]);
  const f0=o[f];o[f]=function(i,v){const b=f=='setMatrixAt'?this.instanceMatrix:this.instanceColor;if(b?._siq)b.array=b.array;return f0.call(this,i,v)}}};
// mayda qutilarning normal, rasm o'rni va indekslari ko'pincha aynan bir xil: bitta massiv hammasiga yetadi
let MAY=new Map;const birxil=a=>{const A=a.array,L=A.length,k=A.constructor.name+L+'_'+A[0]+'_'+A[L>>1]+'_'+A[L-2];let l=MAY.get(k);if(!l)MAY.set(k,l=[]);k1:for(const b of l){if(b===A)return;for(let i=0;i<L;i++)if(b[i]!==A[i])continue k1;a.array=b;return}l.push(A)};
const mayda=a=>!a._siq&&!a._yoq&&a.array&&a.array.byteLength<1500&&a.array.length>3&&!a.isInterleavedBufferAttribute;
// o'yin ochilgach, kadrlar orasida oz-ozdan siqiladi: ochilish vaqti cho'zilmaydi. true: ish qoldi
const ish=function*(L,Y){let n=0;for(const a of Y){if(mayda(a))birxil(a);if(!(++n&31))yield}MAY.clear();for(const[a,nom]of L){if(!hisob(a))continue;const s=yield*siqQ(a.array,a.itemSize,nom);if(s&&hisob(a))ula(a,s);yield}};
export const siqTick=ms=>{if(!IS){if(!NAV.length)return false;const K=new Set,L=NAV.filter(([a])=>hisob(a)&&!K.has(a)&&K.add(a)).sort((p,q)=>q[0].array.byteLength-p[0].array.byteLength);const Y=NAV.filter(([a])=>mayda(a)&&!K.has(a)&&K.add(a)).map(q=>q[0]);NAV=[];IS=ish(L,Y)}
  const t0=performance.now();do{if(IS.next().done){IS=null;return NAV.length>0}}while(performance.now()-t0<ms);return true};
// videokartaga o'tishidan oldin massivlar bittadan ochiladi: katta shakl kadrni to'xtatib qo'ymaydi. true: yana bor
export const ochil=(G,t0,ms)=>{for(const a of hamma(G))if(a._siq&&!a._tut&&a._k!==0){a._tut=1;st.tayyor++;a._och||=och(a._siq);if(performance.now()-t0>ms)return true}return false};
// tasvir yo'qolgan: hammasi qaytadan videokartaga o'tadi
export const qaytaYukla=()=>{for(const a of HAM)a._k=1};
export const siqHol=()=>{let k=0;for(const a of HAM)if(a._k===0)k++;return{n:HAM.size,otgan:k,oldin:+(st.oldin/1048576).toFixed(1),hozir:+(st.hozir/1048576).toFixed(1),navbat:IS||NAV.length?1:0,sora:st.sora,tayyor:st.tayyor}};

// uzoqda qolgan shakl videokartadan bo'shatiladi, siqilgan nusxasi qoladi: o'yinchi qaytib borsa, o'sha nusxadan qayta o'tadi
export const vaqtincha=G=>{G._vaq=1;G.dispose();G._vaq=0;for(const a of hamma(G)){a._k=1;a._tut=0;if(a._siq)a._och=null}};
