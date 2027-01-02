// Yengillashtirish: tasvirni o'zgartirmasdan har kadrda chiziladigan narsalarni kamaytirish.
// 1) katta shakllar va ko'p nusxali buyumlar hududlarga bo'linadi, kamera yoki soya ko'rmaydigan bo'lagi chizilmaydi;
// 2) uzoqdagi shakl soddaroq (farqi 1-2 pikseldan oshmaydigan) nusxasi bilan almashtiriladi;
// 3) tuman ortida qolgan yoki bir pikseldan kichik buyumlar o'tkazib yuboriladi;
// 4) qimirlamagan buyumlarning matritsasi qayta hisoblanmaydi.
import * as T from 'three';
import {tayyor} from './yukla.js';
import {yigish,tekshir} from './yig.js';
import {tashla} from './siq.js';
import {nafas} from './nafas.js';
import {uyqu,suyak,suyakKadr,nusxaM,pana} from './tez.js';
import {Y3} from './yuqori.js';

/* ---- Matritsa faqat o'zgarganda hisoblanadi ---- */
{const u0=T.Object3D.prototype.updateMatrix;T.Object3D.prototype.updateMatrix=function(){const p=this.position,q=this.quaternion,s=this.scale;let m=this._mc;
  if(m){if(m[0]===p.x&&m[1]===p.y&&m[2]===p.z&&m[3]===q._x&&m[4]===q._y&&m[5]===q._z&&m[6]===q._w&&m[7]===s.x&&m[8]===s.y&&m[9]===s.z&&this._mp===this.parent)return}else m=this._mc=new Float64Array(10);
  m[0]=p.x;m[1]=p.y;m[2]=p.z;m[3]=q._x;m[4]=q._y;m[5]=q._z;m[6]=q._w;m[7]=s.x;m[8]=s.y;m[9]=s.z;this._mp=this.parent;u0.call(this)}}

const V=new T.Vector3,V2=new T.Vector3,M=new T.Matrix4,tris=g=>(g.index?g.index.count:g.attributes.position?g.attributes.position.count:0)/3;
const ok=g=>g&&g.attributes.position&&!g.morphAttributes.position&&g.groups.length<2&&g.drawRange.start==0&&g.drawRange.count==Infinity&&Object.values(g.attributes).every(a=>a.array&&!a.isInterleavedBufferAttribute&&!a.isInstancedBufferAttribute&&a.usage==T.StaticDrawUsage)&&(!g.index||g.index.usage==T.StaticDrawUsage);

/* ---- Katta shaklni bo'laklarga ajratish: uchburchaklar joyida tartiblanadi, xotira ortmaydi ---- */
function split(g,sx,sy,sz,S,minT){const pa=g.attributes.position,ix=g.index,n=tris(g),C=new Float32Array(n*3);
  for(let t=0;t<n;t++){let x=0,y=0,z=0;for(let k=0;k<3;k++){const i=ix?ix.array[t*3+k]:t*3+k;x+=pa.getX(i);y+=pa.getY(i);z+=pa.getZ(i)}C[t*3]=x/3*sx;C[t*3+1]=y/3*sy;C[t*3+2]=z/3*sz}
  const O=new Uint32Array(n);for(let i=0;i<n;i++)O[i]=i;const parts=[];
  const rec=(a,b)=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=a;i<b;i++)for(let k=0;k<3;k++){const c=C[O[i]*3+k];if(c<lo[k])lo[k]=c;if(c>hi[k])hi[k]=c}let k=0;for(let j=1;j<3;j++)if(hi[j]-lo[j]>hi[k]-lo[k])k=j;
    if(b-a<=minT||!(hi[k]-lo[k]>S)){parts.push([a,b]);return}const m=(lo[k]+hi[k])/2;let i=a,j=b-1;while(i<=j){if(C[O[i]*3+k]<m)i++;else{const t=O[i];O[i]=O[j];O[j--]=t}}if(i==a||i==b){parts.push([a,b]);return}rec(a,i);rec(i,b)};
  rec(0,n);if(parts.length<2)return null;
  if(ix){const o=ix.array.slice(),d=ix.array;for(let t=0;t<n;t++){const q=O[t]*3;d[t*3]=o[q];d[t*3+1]=o[q+1];d[t*3+2]=o[q+2]}ix.needsUpdate=true}
  else for(const k in g.attributes){const at=g.attributes[k],w=at.itemSize*3,o=at.array.slice(),d=at.array;for(let t=0;t<n;t++){const q=O[t]*w,e=t*w;for(let i=0;i<w;i++)d[e+i]=o[q+i]}at.needsUpdate=true}
  return parts.map(([a,b])=>{const c=new T.BufferGeometry();for(const k in g.attributes)c.setAttribute(k,g.attributes[k]);if(ix)c.setIndex(ix);c.setDrawRange(a*3,(b-a)*3);const B=new T.Box3().makeEmpty();for(let i=a*3;i<b*3;i++)B.expandByPoint(V.fromBufferAttribute(pa,ix?ix.array[i]:i));c.boundingBox=B;c.boundingSphere=B.getBoundingSphere(new T.Sphere);c.userData.keep=1;return c})}

/* ---- Soddalashtirilgan nusxa: yaqin uchlar birlashtiriladi, faqat indeks yangi ---- */
// Ish joyi bir marta olinadi va qayta ishlatiladi: minglab shaklda vaqtincha ro'yxatlar yaratilmaydi
let Q3=new Int32Array(0),REP=new Int32Array(0),HK=new Float64Array(0),HV=new Int32Array(0),HS_=new Int32Array(0),HG_=0,OI=new Uint32Array(0);
export function simp(g,cell){const pa=g.attributes.position,na=g.attributes.normal,ca=g.attributes.color,ix=g.index,m=pa.count,n=ix?ix.count:m,A=pa.array,z=pa.itemSize,ia=ix&&ix.array,oq=!pa.normalized;
  if(Q3.length<m*3){Q3=new Int32Array(m*3+3000);REP=new Int32Array(m+1000)}let cap=1024;while(cap<m*2)cap*=2;if(HK.length<cap){HK=new Float64Array(cap);HV=new Int32Array(cap);HS_=new Int32Array(cap);HG_=0}if(OI.length<n)OI=new Uint32Array(n+3000);HG_++;const mk=cap-1;
  const nA=na&&na.array,nz=na&&na.itemSize,nl=na?na.normalized?.38*({Int8Array:127,Int16Array:32767}[nA.constructor.name]||1):.38:0,nt=na&&na.normalized&&!(nA instanceof Int8Array||nA instanceof Int16Array);
  for(let i=0;i<m;i++){const a=i*3,x=Q3[a]=Math.round((oq?A[i*z]:pa.getX(i))/cell),y=Q3[a+1]=Math.round((oq?A[i*z+1]:pa.getY(i))/cell),w=Q3[a+2]=Math.round((oq?A[i*z+2]:pa.getZ(i))/cell);let k=x*73856093^y*19349663^w*83492791,e=0;
    if(na){let u,v,t;if(nt){u=na.getX(i);v=na.getY(i);t=na.getZ(i)}else{const b=i*nz;u=nA[b];v=nA[b+1];t=nA[b+2]}e=(u>nl?2:u<-nl?1:0)*9+(v>nl?2:v<-nl?1:0)*3+(t>nl?2:t<-nl?1:0)}k=k*31+e;if(ca)k=k*67+(Math.round(ca.getX(i)*3)*16+Math.round(ca.getY(i)*3)*4+Math.round(ca.getZ(i)*3));
    let h=Math.imul(k|0,0x9E3779B1)^Math.floor(k/4294967296);h=(h^h>>>15)&mk;while(HS_[h]===HG_&&HK[h]!==k)h=h+1&mk;if(HS_[h]!==HG_){HS_[h]=HG_;HK[h]=k;HV[h]=i;REP[i]=i}else REP[i]=HV[h]}
  let o=0;const P=(a,b)=>Q3[a*3]===Q3[b*3]&&Q3[a*3+1]===Q3[b*3+1]&&Q3[a*3+2]===Q3[b*3+2];for(let t=0;t<n;t+=3){const a=REP[ia?ia[t]:t],b=REP[ia?ia[t+1]:t+1],c=REP[ia?ia[t+2]:t+2];if(a!=b&&b!=c&&a!=c&&!P(a,b)&&!P(b,c)&&!P(a,c)){OI[o++]=a;OI[o++]=b;OI[o++]=c}}
  if(o>n*.72||!o)return null;const r=new T.BufferGeometry();for(const k in g.attributes)r.setAttribute(k,g.attributes[k]);r.setIndex(new T.BufferAttribute(m>65535?OI.slice(0,o):new Uint16Array(OI.subarray(0,o)),1));g.boundingSphere||g.computeBoundingSphere();r.boundingSphere=g.boundingSphere;r.boundingBox=g.boundingBox;r.userData.keep=1;return r}
export const simpTugadi=()=>{Q3=REP=HV=HS_=new Int32Array(0);HK=new Float64Array(0);OI=new Uint32Array(0);HG_=0};

// bir shaklning har bo'lagi o'z "qobig'i" bilan: videokarta holati qayta-qayta sozlanmaydi, uchlar xotirasi umumiy
const qob=g=>{const c=new T.BufferGeometry();for(const k in g.attributes)c.setAttribute(k,g.attributes[k]);if(g.index)c.setIndex(g.index);g.boundingSphere||g.computeBoundingSphere();c.boundingSphere=g.boundingSphere;c.boundingBox=g.boundingBox;c.userData.keep=1;return c};

export async function yengilla({scene,cam,sun,skip,people,yurgan,tebrat,touch,test,pxr=()=>Math.min(2,devicePixelRatio||1)}){const t0=performance.now();scene.updateMatrixWorld(true);const LOD=[],st={bolak:0,inst:0,lod:0},lods=new Map;
  const getLod=(g,c)=>{const k=g.uuid+c;if(!lods.has(k)){const r=ok(g)?simp(g,c):null;if(r){st.lod++;if(touch)tashla(r.index,'index')}lods.set(k,r)}return lods.get(k)};
  const list=[];(function go(o){if(skip.has(o))return;if(o.isMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material))list.push(o);for(const c of o.children)go(c)})(scene);
  const uses=new Map;for(const o of list)uses.set(o.geometry,(uses.get(o.geometry)||0)+1);const cg=new Map;
  const like=(o,c)=>{c.castShadow=o.castShadow;c.receiveShadow=o.receiveShadow;c.renderOrder=o.renderOrder;c.customDepthMaterial=o.customDepthMaterial;c.customDistanceMaterial=o.customDistanceMaterial;c.matrixAutoUpdate=false;return c};
  let k_=0;for(const o of list){if(!(++k_&7))await nafas(.88);const g=o.geometry,m=o.material;if(!ok(g)||m.isShaderMaterial||o.userData.butun)continue;const n=tris(g);
    if(o.isInstancedMesh){if(o.instanceMatrix.usage!=T.StaticDrawUsage||n*o.count<2500)continue;const c=o.count,S=touch?150:180,min=Math.max(8,Math.ceil((touch?4000:4500)/n)),A=o.instanceMatrix.array,O=Array.from({length:c},(_,i)=>i),R=[];o.matrixWorld.decompose(V,new T.Quaternion,V2);const sc=Math.max(V2.x,V2.y,V2.z);
      const rec=l=>{let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const i of l)for(let k=0;k<3;k++){const v=A[i*16+12+k]*sc;if(v<a[k])a[k]=v;if(v>b[k])b[k]=v}let k=0;for(let j=1;j<3;j++)if(b[j]-a[j]>b[k]-a[k])k=j;if(l.length<=min||b[k]-a[k]<S){R.push(l);return}const mid=(a[k]+b[k])/2/sc,x=l.filter(i=>A[i*16+12+k]<mid),y=l.filter(i=>A[i*16+12+k]>=mid);if(!x.length||!y.length){R.push(l);return}rec(x);rec(y)};rec(O);
      const lod=!m.alphaTest&&!m.transparent&&n>60,far=lod&&getLod(g,.11/sc)||g.userData.uz,far2=lod&&n>240&&getLod(g,.26/sc);if(R.length<2&&!far)continue;
      const mi=nusxaM(m);for(const l of R){const gq=qob(g),q=like(o,new T.InstancedMesh(gq,mi,l.length));l.forEach((i,j)=>{for(let k=0;k<16;k++)q.instanceMatrix.array[j*16+k]=A[i*16+k]});if(o.instanceColor){const s=o.instanceColor.array,d=new s.constructor(l.length*3);l.forEach((i,j)=>{for(let k=0;k<3;k++)d[j*3+k]=s[i*3+k]});q.instanceColor=new T.InstancedBufferAttribute(d,3,o.instanceColor.normalized)}q.computeBoundingSphere();o.add(q);q.updateMatrixWorld(true);st.inst++;if(far||far2)LOD.push({o:q,n:gq,f:far?qob(far):gq,g:far2?qob(far2):null})}
      o.layers.mask=0;o.frustumCulled=true;/* endi faqat bo'laklari chiziladi: o'zining nusxalar ro'yxati kerak emas */if(touch){o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(16),16);o.instanceColor=null;o.count=1}continue}
    if(n<4500)continue;V.setFromMatrixScale(o.matrixWorld);const key=g.uuid+V.x.toFixed(2)+V.y.toFixed(2)+V.z.toFixed(2);if(uses.get(g)>1&&!cg.has(key)&&[...cg.keys()].some(k=>k.startsWith(g.uuid)))continue;if(!cg.has(key))cg.set(key,split(g,V.x,V.y,V.z,touch?210:260,touch?6000:3500));const parts=cg.get(key);if(!parts)continue;
    for(const p of parts){const q=like(o,new T.Mesh(p,m));q.frustumCulled=true;o.add(q);q.updateMatrixWorld(true);st.bolak++}o.layers.mask=0}
  // odamlar: uzoqda soddaroq gavda, kadrdan tashqarida chizilmaydi
  const PL=[];for(const root of people){if(!root)continue;await nafas(.92);root.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry;o.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.75);o.frustumCulled=true;const z=g.userData.uzoq,a=z||ok(g)&&getLod(g,.030),b=z||ok(g)&&getLod(g,.075);if(a||b)PL.push(o.userData.pl={o,root,n:g,a:a||g,b:b||a||g})})}
  simpTugadi();await nafas(.94);
  // ro'yxat: kichik va uzoq buyumlar
  const SM=[];(function go(o){if(skip.has(o))return;if((o.isMesh||o.isSprite)&&!o.isSkinnedMesh&&o.layers.mask==1&&!o.material.isShaderMaterial&&(o.isSprite||o.frustumCulled)){let r,w=1e9,b=null;if(o.isInstancedMesh){o.boundingSphere||o.computeBoundingSphere();b=o.boundingSphere;const g=o.geometry;g.boundingSphere||g.computeBoundingSphere();r=b.radius;w=g.boundingSphere.radius*2}else if(o.isSprite){r=1}else{const g=o.geometry;if(!g.attributes.position){return}g.boundingSphere||g.computeBoundingSphere();g.boundingBox||(g.attributes.position.array&&g.computeBoundingBox());b=g.boundingSphere;r=b.radius;if(g.boundingBox){const s=g.boundingBox.getSize(V);w=s.x+s.y+s.z-Math.max(s.x,s.y,s.z)-Math.min(s.x,s.y,s.z)}else w=r}SM.push({o,c:b?b.center:null,r,w,k:Math.max(o.isInstancedMesh?1:0,0)})}for(const c of o.children)go(c)})(scene);
  // shahar bo'ylab yoyilgan guruhlar kataklarga bo'linadi, bir joydagi guruhlar butunligicha olinadi: ko'rinmaydigan katakning ichiga kirilmaydi
  const GR=[],yomon=o=>{let b=0;o.traverse(q=>{if(q.isLight||q.isSkinnedMesh)b=1});return b},KT=touch?240:260;
  const sfera=o=>{const B=new T.Box3;let n=0,cheksiz=0;o.traverse(q=>{if(!(q.isMesh||q.isSprite||q.isPoints||q.isLine))return;n++;const g=q.geometry,s=q.isInstancedMesh?q.boundingSphere:q.isSprite?null:g.boundingSphere||(g.attributes.position&&g.attributes.position.array?(g.computeBoundingSphere(),g.boundingSphere):null);if(q.isSprite){const e=q.matrixWorld.elements,r=Math.hypot(e[0],e[1],e[2])+Math.hypot(e[4],e[5],e[6]);B.expandByPoint(V.set(e[12]+r,e[13]+r,e[14]+r)).expandByPoint(V.set(e[12]-r,e[13]-r,e[14]-r));return}
    if(!s||!isFinite(s.radius)||!q.isInstancedMesh&&!q.frustumCulled||q.isPoints&&!s){cheksiz=1;return}SP.copy(s).applyMatrix4(q.matrixWorld);if(SP.radius<0)return;B.expandByPoint(V.copy(SP.center).addScalar(SP.radius)).expandByPoint(V.copy(SP.center).addScalar(-SP.radius))});return{n,B,cheksiz}},SP=new T.Sphere;
  const yoz=(g,B)=>{B.getBoundingSphere(SP);g.x=SP.center.x;g.y=SP.center.y;g.z=SP.center.z;g.r=SP.radius;g.h=Math.max(2,B.max.y);return g};
  const katak=G=>{const m=new Map;for(const c of[...G.children]){if(c.isLight||c.isMesh&&c.layers.mask==0)continue;const{n,B,cheksiz}=sfera(c);if(!n||cheksiz||B.isEmpty()||yomon(c))continue;B.getBoundingSphere(SP);if(SP.radius>KT*1.1){if(!c.isMesh&&!c.isSprite&&c.children.length>3)katak(c);continue}
      const k=Math.floor(SP.center.x/KT)+','+Math.floor(SP.center.z/KT);let l=m.get(k);if(!l)m.set(k,l={n:0,L:[],B:new T.Box3});l.n+=n;l.L.push(c);l.B.union(B)}
    for(const l of m.values()){if(l.n<4)continue;let o=l.L[0];if(l.L.length>1||o.isMesh){o=new T.Group;o.matrixAutoUpdate=false;G.add(o);for(const c of l.L)o.add(c);o.updateMatrixWorld(true)}GR.push(yoz({o,off:false},l.B))}};
  for(const o of[...scene.children])if(!skip.has(o)&&!o.isMesh&&!o.isLight&&o.children.length){await nafas(.95);const{n,B,cheksiz}=sfera(o);if(n<4||B.isEmpty())continue;B.getBoundingSphere(SP);if(SP.radius>KT*1.1||cheksiz||yomon(o)){katak(o);if(!cheksiz&&!yomon(o)&&n>6)GR.push(yoz({o,off:false,katta:1},B))}else GR.push(yoz({o,off:false},B))}
  // qimirlamaydigan mayda shakllar bitta chizishga yig'iladi
  await nafas();const YG=await yigish({GR,touch,ok,maxT:touch?14000:24000,tebrat:tebrat||(f=>f())});for(const B of YG.L){const s=B.o.geometry.boundingSphere;SM.push({o:B.o,c:s.center,r:s.radius,w:Math.max(...B.t.map(x=>{const g=x.q.geometry;g.boundingSphere||g.computeBoundingSphere();return g.boundingSphere.radius*2*Math.hypot(...x.q.matrixWorld.elements.slice(0,3))})),k:0})}st.yig=YG.st;
  await nafas(.99);
  // bo'laklangan shakllarning bo'laklari: ro'yxat har kadrda ko'rinadiganlariga qisqaradi
  const BL=[];scene.traverse(o=>{if(!o.isMesh||o.layers.mask||o.children.length<3||o.children.some(c=>!c.isMesh||c.children.length))return;const A=o.children,D=new Float32Array(A.length*5);o.updateMatrixWorld(true);A.forEach((c,i)=>{const s=c.isInstancedMesh?c.boundingSphere:c.geometry.boundingSphere;SP.copy(s).applyMatrix4(c.matrixWorld);D[i*5]=SP.center.x;D[i*5+1]=SP.center.y;D[i*5+2]=SP.center.z;D[i*5+3]=SP.radius;let h=SP.center.y+SP.radius;const G=c.geometry;G.boundingBox||G.attributes.position.array&&G.computeBoundingBox();const g=G.boundingBox,w=c.matrixWorld.elements;if(!c.castShadow)h=0;else if(g&&Math.abs(w[1])+Math.abs(w[9])<.01){if(c.isInstancedMesh){h=0;const q=c.instanceMatrix.array,R=g.min.length()>g.max.length()?g.min.length():g.max.length();for(let j=0;j<q.length;j+=16){const y=Math.abs(q[j+1])+Math.abs(q[j+9])<.01?g.max.y*q[j+5]:R*Math.hypot(q[j+4],q[j+5],q[j+6]);h=Math.max(h,(q[j+13]+y)*w[5]+w[13])}}else h=g.max.y*w[5]+w[13]}D[i*5+4]=Math.min(Math.max(h,0),120)});BL.push({o,A,D,v:[]})});
  // bir shaklni bo'lishadigan ko'p nusxali buyumlarning har biriga alohida qobiq; materiali yakka buyumda ham ishlatilsa, alohida hisob
  {const bor=new Set,yak=new Set,in_=new Set(LOD.map(l=>l.o)),TD=new Map;scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)for(const m of[o.material].flat())yak.add(m);if(o.isMesh&&!Array.isArray(o.material)){const m=o.material;if(m.transparent&&m.side==T.DoubleSide&&!m.forceSinglePass&&!m.isShaderMaterial){let l=TD.get(m);if(!l)TD.set(m,l=[]);l.push(o)}}});
    scene.traverse(o=>{if(!o.isInstancedMesh)return;const g=o.geometry;if(bor.has(g)&&!in_.has(o))o.geometry=qob(g);else bor.add(g);if(yak.has(o.material))o.material=nusxaM(o.material)});
    // shaffof ikki yoqlama sirt: yassisi bir martada, hajmlisi orqa va old yuzasi alohida (avvalgidek), lekin har kadrda qayta hisoblanmaydi
    const yassi=g=>{g.boundingBox||g.attributes.position?.array&&g.computeBoundingBox();const b=g.boundingBox;return!!b&&Math.min(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)<.02};
    for(const[m,l]of TD){if(l.every(o=>yassi(o.geometry))){m.forceSinglePass=true;continue}const ichi=o=>{for(;o;o=o.parent)if(skip.has(o))return 1;return 0};if(l.some(o=>ichi(o)||o.isInstancedMesh&&o.instanceMatrix.usage!=T.StaticDrawUsage))continue;const A=Object.create(m),B=Object.create(m);A.side=T.BackSide;B.side=T.FrontSide;
      for(const o of l){if(!o.layers.mask)continue;const q=like(o,o.isInstancedMesh?new T.InstancedMesh(qob(o.geometry),B,0):new T.Mesh(qob(o.geometry),B));if(o.isInstancedMesh){q.instanceMatrix=o.instanceMatrix;q.instanceColor=o.instanceColor;q.count=o.count;q.boundingSphere=o.boundingSphere}q.frustumCulled=o.frustumCulled;o.material=A;o.add(q);q.updateMatrixWorld(true);const e=SM.find(x=>x.o==o);if(e)SM.push({...e,o:q})}}}
  let it=0,ft=0,ft2=0;const YS=[],hid=[],PN=pana(cam,sun,Y3?440:88),YR=(yurgan||[]).filter(d=>d&&d.o),SKM=[];for(const root of people)root&&root.traverse(o=>{if(o.isSkinnedMesh){suyak(o);SKM.push(o);let q=0;const b=o.skeleton.bones[0];b.traverse(x=>{if(!x.isBone)q=1});if(!q)o._bo=b}});uyqu(scene);
  const X={st,GR,SM,PL,LOD,on:true,kut:false,
    tick(all){const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z,fog=2.25/Math.max(1e-5,scene.fog.density),f=X.f=innerHeight*pxr()/2/Math.tan(cam.fov*Math.PI/360);ft++;
      {const g=GR[ft%Math.max(1,GR.length)];if(g&&!g.off&&g.o.visible&&g.o._uy<60&&ft>3){const{B,cheksiz}=sfera(g.o);if(!B.isEmpty()&&!cheksiz)yoz(g,B)}}
      for(const g of GR)g.off=X.on&&Math.hypot(g.x-cx,g.z-cz)-g.r>Math.min(fog,3000);
      const n=all?SM.length:Math.ceil(SM.length/14);for(let i=0;i<n;i++){const s=SM[it=(it+1)%SM.length],e=s.o.matrixWorld.elements;let x=e[12],y=e[13],z=e[14],q=1;if(s.c){const c=s.c;q=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10]));x+=e[0]*c.x+e[4]*c.y+e[8]*c.z;z+=e[2]*c.x+e[6]*c.y+e[10]*c.z}const d=Math.hypot(x-cx,z-cz)-(s.r*q),far=X.on&&(s.ky||d>fog||d>25&&(s.w*q*f<d*.42||s.r*q*f<d*1.1)||X.kut&&s.tx&&d>150&&!tayyor(s.tx));s.o.layers.mask=far?0:1}
      if(ft%3==0||all){const d1=Math.max(45,.11*f/.8),d2=Math.max(100,.26*f/.8);for(const l of LOD){const b=l.o.boundingSphere,e=l.o.parent.matrixWorld.elements,d=Math.hypot(e[12]+e[0]*b.center.x+e[8]*b.center.z-cx,e[14]+e[2]*b.center.x+e[10]*b.center.z-cz)-b.radius;l.o.geometry=!X.on||d<d1?l.n:l.g&&d>d2?l.g:l.f}
}
      // odam: har kadrda, o'rni va ekrandagi o'lchamiga qarab. Soddaroq gavda faqat farqi bir pikseldan kichik bo'lganda
      const da=Math.max(24,f*.027),db=Math.max(50,f*.060);for(const p of PL){const R=p.root;let d;if(R.parent===scene){const q=R.position;d=Math.hypot(q.x-cx,q.y-cy,q.z-cz)}else{let z=R.parent;while(z&&z!==scene)z=z.parent;if(!z){p.o.geometry=p.n;continue}const e=R.matrixWorld.elements;d=Math.hypot(e[12]-cx,e[13]-cy,e[14]-cz)}p.o.geometry=!X.on||d<da?p.n:d<db?p.a:p.b}},
    // boshqa sahnada (bo'lim, klub, moyka) odam va buyumlar to'liq shakli bilan chiziladi
    asl(){for(const p of PL)p.o.geometry=p.n},
    // chizish paytida uzoq guruhlar vaqtincha yopiladi, o'yin mantig'i buni sezmaydi
    before(){hid.length=0;PN.kadr();ft2++;for(let i=0,n=GR.length;i<n;i++){const g=GR[i];if(!g.o.visible)continue;
        // qimirlayotgan (uchastkasi "uyg'oq") guruh yopilmaydi; yopilgani ham har 32 kadrda bir tekshiriladi
        if(g.off||X.on&&!g.katta&&g.o._uy>=60&&(ft2+i&31)&&PN.yop(g.x,g.z,g.r,g.h,g.y)){g.o.visible=false;hid.push(g.o)}}
      if(X.on)for(const b of BL){if(!b.o.visible)continue;const{A,D,v}=b;v.length=0;for(let i=0,k=0;i<A.length;i++,k+=5)if(A[i].layers.mask&&!PN.yop(D[k],D[k+2],D[k+3],D[k+4],D[k+1]))v.push(A[i]);b.o.children=v}
      if(X.on)for(const d of YR){const o=d.o;if(o.visible&&PN.yop(o.position.x,o.position.z,d.r,d.h,o.position.y)){o.visible=false;hid.push(o)}}
      // matritsa va suyaklar oldindan, hammasi bir martada
      suyakKadr();scene.updateMatrixWorld();scene.matrixWorldAutoUpdate=false;
      for(let i=0,n=GR.length;i<n;i++){const g=GR[i];if(!g.yL||!g.o.visible)continue;if((ft2+i&15)==0)for(const B of g.yB)if(!B.buz)tekshir(B);for(const l of g.yL){if(l.A.length!=l.n){l.n=l.A.length;l.v=l.A.filter(c=>!c._mb&&!c.userData._mbo)}l.o.children=l.v;YS.push(l)}}
      for(const p of SKM){let o=p;while(o&&o.visible&&o!==scene)o=o.parent;if(o===scene){p.skeleton.update();const b=p._bo;if(b&&b.visible){b.visible=false;hid.push(b)}}}},
    after(){scene.matrixWorldAutoUpdate=true;for(const b of BL)b.o.children=b.A;for(const l of YS)l.o.children=l.A;YS.length=0;for(const o of hid)o.visible=true;hid.length=0},boshqa(){suyakKadr()}};
  st.ms=Math.round(performance.now()-t0);st.mayda=SM.length;st.guruh=GR.length;return X}

/* ---- Soya cheti: 16 o'qishning o'rtadagi 4 va burchakdagi 4 tasi bir xil bo'lsa, qolgan 8 tasi ham shunday, ular o'tkazib yuboriladi ---- */
{const K=T.ShaderChunk,k='shadowmap_pars_fragment',a=K[k].indexOf('vec2 f = fract( uv * shadowMapSize + 0.5 );'),b=K[k].indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',a);if(a<0||b<0)throw new Error('engil: soya');
 const t=(x,y)=>`texture2DCompare( shadowMap, uv + vec2( ${x}.0 * dx, ${y}.0 * dy ), shadowCoord.z )`;
 K[k]=K[k].slice(0,a)+`vec2 f = fract( uv * shadowMapSize + 0.5 );
 uv -= f * texelSize;
 float s0 = ${t(0,0)} + ${t(1,0)} + ${t(0,1)} + ${t(1,1)};
 float c0 = ${t(-1,-1)}, c1 = ${t(2,-1)}, c2 = ${t(-1,2)}, c3 = ${t(2,2)}, sa = s0 + c0 + c1 + c2 + c3;
 if ( sa < 0.5 ) shadow = 0.0; else if ( sa > 7.5 ) shadow = 1.0; else shadow = ( s0 + mix( ${t(-1,0)}, ${t(2,0)}, f.x ) + mix( ${t(-1,1)}, ${t(2,1)}, f.x ) + mix( ${t(0,-1)}, ${t(0,2)}, f.y ) + mix( ${t(1,-1)}, ${t(1,2)}, f.y ) + mix( mix( c0, c1, f.x ), mix( c2, c3, f.x ), f.y ) ) * ( 1.0 / 9.0 );
 `+K[k].slice(b)}
