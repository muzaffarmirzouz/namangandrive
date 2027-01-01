// O'yin ochilishida kerak bo'ladigan 3D shakllarni internet uchun siqadi: cars/<nom>.js -> cars/z/<nom>.js
// Ishlatish: node yasa/siqish.mjs. Joylashuv 0,5 mm gacha yaxlitlanadi, uchlar ishlatilish tartibida qayta raqamlanadi va
// farqlar baytlari alohida yoziladi, shunda gzip yaxshi siqadi. O'qiydigan joyi: models.js dagi geo().
import fs from 'fs';import zlib from 'zlib';
const D=new URL('../cars/',import.meta.url),NOM=['lo','places','gentra','malibu','sparkn','evak','porsh','maluba'],PS=5,QS=4;
const buf=s=>{const b=Buffer.from(s,'base64');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
const farq=(A,w)=>{const n=A.length,B=w*8,o=new Uint8Array(n*w);let k=0;for(let j=0;j<3;j++){let p=0;for(let i=j;i<n;i+=3,k++){const d=(A[i]-p)<<(32-B)>>(32-B),z=(d<<1)^(d>>31);p=A[i];for(let b=0;b<w;b++)o[b*n+k]=z>>>(8*b)}}return o};
const b64=u=>Buffer.from(u).toString('base64');
const siq=o=>{const P=new Int16Array(buf(o.p)).map(v=>Math.round(v/PS)),Q=new Int8Array(buf(o.q)).map(v=>Math.max(-31,Math.min(31,Math.round(v/QS)))),C=o.c&&new Uint8Array(buf(o.c)),I=o.n<65536?new Uint16Array(buf(o.i)):new Uint32Array(buf(o.i));
  const M=new Map,S=new Map,T=[],J=[];for(const v of I){let m=S.get(v);if(m===undefined){const k=[...P.subarray(v*3,v*3+3),...Q.subarray(v*3,v*3+3),...(C?C.subarray(v*3,v*3+3):[])].join();m=M.get(k);if(m===undefined){m=T.length;T.push(v);M.set(k,m)}S.set(v,m)}J.push(m)}
  const n=T.length,w=n<65536?2:4,tan=A=>{const r=new A.constructor(n*3);T.forEach((v,i)=>{for(let j=0;j<3;j++)r[i*3+j]=A[v*3+j]});return r},X=new Uint8Array(J.length*w);let h=0;
  J.forEach((v,i)=>{const d=h-v;if(!d)h++;for(let b=0;b<w;b++)X[b*J.length+i]=d>>>(8*b)});
  const r={...o,n,z:1,ps:PS,qs:QS,p:b64(farq(tan(P),2)),q:b64(farq(tan(Q),1)),i:b64(X)};if(C)r.c=b64(farq(tan(C),1));return r};
const yur=o=>o&&typeof o=='object'?(typeof o.p=='string'&&typeof o.i=='string'&&o.n?siq(o):Array.isArray(o)?o.map(yur):Object.fromEntries(Object.entries(o).map(([k,v])=>[k,yur(v)]))):o;
fs.mkdirSync(new URL('z/',D),{recursive:true});
for(const f of NOM){const M=(await import(new URL(f+'.js',D))).default,s='export default '+JSON.stringify(yur(M))+';\n';fs.writeFileSync(new URL('z/'+f+'.js',D),s);console.log(f,zlib.gzipSync(fs.readFileSync(new URL(f+'.js',D))).length,'->',zlib.gzipSync(s).length)}
