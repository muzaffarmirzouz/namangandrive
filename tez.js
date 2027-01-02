// Protsessor va videokartaga beriladigan buyruqlarni kamaytirish (tasvir o'zgarmaydi):
// 1) uzoq vaqt qimirlamagan shoxlar "uxlaydi": matritsasi har kadrda emas, olti kadrda bir tekshiriladi, ko'rinmaydigani esa umuman tekshirilmaydi;
// 2) barcha odamlar suyagi bitta rasmda videokartaga o'tadi;
// 3) kamera ham, soyasi ham ko'rinmaydigan guruhlar chizishdan oldin chetga olinadi;
// 4) bitta material yakka va ko'p nusxali shakllarda aralash ishlatilsa, har safar qayta hisoblanmasligi uchun ikkiga ajratiladi.
import * as T from 'three';
import {SIQ} from './siq.js';
import {TH} from './relyef.js';
import {buzildi} from './yig.js';

/* ---- 1. Matritsalar ---- */
let FR=0;const UY=60,DV=6;
function kid(o,c,force){if(!c.visible){if(force)c.matrixWorldNeedsUpdate=true;c._ko=0;return false}
  const yangi=c._ko!==1||c._ot!==o;if(yangi){c._ko=1;c._ot=o;c._uy=0}
  if(!force&&!yangi&&c._uy>=UY&&(FR+c.id)%DV)return false;
  const ch=upd(c,force||c._ot2!==o);c._ot2=o;if(ch)c._uy=0;else c._uy++;return ch}
function upd(o,force){if(o.matrixAutoUpdate)o.updateMatrix();let ch=false;
  if(o.matrixWorldNeedsUpdate||force){if(o.matrixWorldAutoUpdate===true){if(o.parent===null)o.matrixWorld.copy(o.matrix);else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix)}o.matrixWorldNeedsUpdate=false;force=ch=true;if(o.isSkinnedMesh)o.bindMatrixInverse.copy(o.matrixWorld).invert();if(o._mb)buzildi(o)}
  const C=o.children;for(let i=0,n=C.length;i<n;i++)if(kid(o,C[i],force))ch=true;return ch}
export function uyqu(scene){scene.updateMatrixWorld=function(f){if(f){T.Object3D.prototype.updateMatrixWorld.call(this,true);return}FR++;if(this.matrixAutoUpdate)this.updateMatrix();const F=this.matrixWorldNeedsUpdate;if(F){this.matrixWorld.copy(this.matrix);this.matrixWorldNeedsUpdate=false}
  const C=this.children;for(let i=0,n=C.length;i<n;i++){const c=C[i];if(!c.visible){if(F)c.matrixWorldNeedsUpdate=true;c._ko=0;continue}
    // eng yuqori daraja har kadrda: joyidan ko'chgan mashina yoki odam shu zahoti yangilanadi
    if(c.matrixAutoUpdate)c.updateMatrix();kid(this,c,F||c.matrixWorldNeedsUpdate)}}}

/* ---- 2. Odam suyaklari: 16 kishi bitta rasmda ---- */
const KISHI=16,PG=[],PF=[];let SF_=0,NS=0,NBS=0,PH=0;const BW=128,MB=new T.Matrix4;
{const K=T.ShaderChunk,r=(k,a,b)=>{if(!K[k].includes(a))throw new Error('tez: '+k);K[k]=K[k].replaceAll(a,b)};
 // kishining o'rni bindMatrix ning bo'sh (nol) katagida keladi
 r('skinning_pars_vertex','int j = int( i ) * 4;','int j = int( i ) * 4 + int( bindMatrix[0][3] );');
 r('skinning_pars_vertex','uniform mat4 bindMatrixInverse;','uniform mat4 bindMatrixInverse;\n\tmat4 bindM(){mat4 m=bindMatrix;m[0][3]=0.;return m;}');
 r('skinning_vertex','bindMatrix * vec4( transformed','bindM() * vec4( transformed');r('skinnormal_vertex','skinMatrix * bindMatrix;','skinMatrix * bindM();')}
const page=i=>{if(!PG[i]){const d=new Float32Array(BW*PH*4),t=new T.DataTexture(d,BW,PH,T.RGBAFormat,T.FloatType);t.needsUpdate=true;PG[i]=t}return PG[i]};
export function suyak(m){const s=m.skeleton,n=s.bones.length;if(!NBS){NBS=n;PH=Math.ceil(n*4*KISHI/BW)}if(n!=NBS)return;const B=s.bones,I=s.boneInverses;let fr=-1;
  s.update=function(){if(fr===SF_)return;fr=SF_;const k=NS++,t=page(k/KISHI|0),d=t.image.data,o=(k%KISHI)*n*16;for(let i=0;i<n;i++){MB.multiplyMatrices(B[i].matrixWorld,I[i]);const e=MB.elements,p=o+i*16;for(let j=0;j<16;j++)d[p+j]=e[j]}s.boneTexture=t;t.needsUpdate=true;m.bindMatrix.elements[3]=o/4}}
export const suyakKadr=()=>{SF_++;NS=0};

/* ---- 4. Ko'p nusxali shakl uchun o'sha materialning o'zi, lekin alohida hisobda ---- */
const PM=new Map;export const nusxaM=m=>{let k=PM.get(m);if(!k)PM.set(m,k=Object.create(m));return k};

/* ---- 3. Kamera va soya ko'rmaydigan narsalar ---- */
const F=new T.Vector3,X1=new T.Vector3,Y1=new T.Vector3,D=new T.Vector3;
/** soyaR - quyosh soyasi xaritasining yarim kengligi (burchagigacha) */
export function pana(cam,sun,soyaR=88){let on=false,fx=1,fz=0,sA=0,cA=1,cx=0,cz=0,tx=0,ty=0,tz=0,sx=0,sy=1,sz=0,ct=1,box=soyaR,on2=false;
  return{
    kadr(){cam.updateMatrixWorld();cam.getWorldDirection(F);const e=cam.matrixWorld.elements;X1.set(e[0],e[1],e[2]);Y1.set(e[4],e[5],e[6]);const tv=Math.tan(cam.fov*Math.PI/360)*1.06+.05,th=tv*cam.aspect,L=Math.hypot(F.x,F.z);on=L>.3;if(!on)return;fx=F.x/L;fz=F.z/L;let a=0;
      // ko'rish burchagining yotiq kengligi (kamera qiyshaygan bo'lsa ham)
      for(const i of[-1,1])for(const j of[-1,1]){D.copy(F).addScaledVector(X1,i*th).addScaledVector(Y1,j*tv);const f=D.x*fx+D.z*fz,s=Math.abs(-D.x*fz+D.z*fx);a=Math.max(a,Math.atan2(s,f))}
      a+=.05;if(a>1.5){on=false;return}sA=Math.sin(a);cA=Math.cos(a);cx=cam.position.x;cz=cam.position.z;
      const p=sun.position,t=sun.target.position;sx=p.x-t.x;sy=p.y-t.y;sz=p.z-t.z;const l=Math.hypot(sx,sy,sz)||1;sx/=l;sy/=l;sz/=l;tx=t.x;ty=TH(t.x,t.z);tz=t.z;ct=Math.hypot(sx,sz)/Math.max(.05,sy);on2=sun.castShadow},
    // doira ko'rish maydonidan tashqaridami
    tashqi(x,z,r){const dx=x-cx,dz=z-cz,f=dx*fx+dz*fz,s=Math.abs(-dx*fz+dz*fx);return f<-r||s*cA-f*sA>r},
    // yopsa bo'ladimi: o'zi ham, soyasi ham ko'rinmaydi. h - balandligi
    yop(x,z,r,h,y=0){if(!on||(x-tx)**2+(z-tz)**2<484)return false;const q=h*ct;if(!this.tashqi(x,z,r+12))return false;if(!on2)return true;
      // soyasi tushadigan joy: quyoshning teskari tomoniga cho'zilgan
      const nx=-sx/(Math.hypot(sx,sz)||1),nz=-sz/(Math.hypot(sx,sz)||1);if(this.tashqi(x+nx*q/2,z+nz*q/2,r+q/2+12))return true;
      const wx=x-tx,wy=y+TH(x,z)-ty,wz=z-tz,k=wx*sx+wy*sy+wz*sz;return Math.hypot(wx-k*sx,wy-k*sy,wz-k*sz)>box+r+h}}}

/* ---- Material qiymatlari umumiy (faqat iPhone) ----
   three har material uchun 120 ta tayyor qiymatning alohida nusxasini yasaydi: 4000 materialda yarim million mayda obyekt. Bu qiymatlarni three material har
   almashganda qaytadan yozadi, shuning uchun nusxa bitta bo'lsa yetadi. Chiroqlar sahnaga bog'liq (bir marta yoziladi), ular avvalgidek har materialning o'zida. */
if(SIQ){const k0=T.UniformsUtils.clone,ORT=new Map,L=T.UniformsLib.lights;for(const n of['physical','standard','basic'])ORT.set(T.ShaderLib[n].uniforms,null);
  T.UniformsUtils.clone=u=>{if(!ORT.has(u))return k0(u);let c=ORT.get(u);if(!c)ORT.set(u,c=k0(u));const o={},l={};for(const k in u)if(k in L)l[k]=u[k];else o[k]=c[k];return Object.assign(o,k0(l))}}

/* ---- 5. Videokarta dasturini kamroq almashtirish ----
   three bitta materialni turli shakllarda (ko'p nusxali, suyakli, ikki yoqlama, rangi 3 yoki 4 bo'lakli) ishlatganda har chizishda uning dasturini qaytadan
   qidiradi. Soya materiali shu sabab har kadrda 40-60 marta qayta hisoblanardi. Endi har turning o'z nusxasi bor, rangi 4 bo'lakli shakl ham alohida hisobda.
   Shaffof bo'lmagan narsalar dasturi bo'yicha terib chiziladi. Tasvir o'zgarmaydi: chizilish tartibi chuqurlik tekshiruviga ta'sir qilmaydi. */
const bor=Object.prototype.hasOwnProperty,S4=new WeakMap;
export function tezChiz(ren){const r0=ren.renderBufferDirect,SM_=[],oddiy=new WeakMap;
  const soya=(m,o)=>{let y=oddiy.get(m);if(y===undefined)oddiy.set(m,y=m.isMeshDepthMaterial===true&&!m.map&&!m.alphaMap&&!m.alphaTest&&!m.displacementMap&&!m.alphaToCoverage);if(!y)return m;
    const k=(o.isInstancedMesh?1:0)|(o.isSkinnedMesh?2:0)|(o.instanceColor?4:0)|m.side<<3;let s=SM_[k];if(!s){s=SM_[k]=m.clone();oddiy.set(s,false)}s.wireframe=m.wireframe;return s};
  ren.renderBufferDirect=function(cam,sc,geo,m,o,gr){if(sc===null)m=soya(m,o);else if(m.vertexColors===true&&m.transparent===false){const c=geo.attributes.color;if(c&&c.itemSize===4){let k=S4.get(m);if(!k)S4.set(m,k=Object.create(m));m=k}}
    r0.call(ren,cam,sc,geo,m,o,gr)};
  // dastur raqami: material birinchi chizilgach ma'lum bo'ladi
  const pk=m=>{if(bor.call(m,'_pk'))return m._pk;const p=ren.properties.get(m).currentProgram;return p?m._pk=p.id:0};
  ren.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||pk(a.material)-pk(b.material)||a.material.id-b.material.id||a.z-b.z||a.id-b.id)
  /* soya chizilganda butun sahna aylanib chiqilardi (har chiroq uchun 3000 tugun), vaholanki soya tashlaydigani uning uchdan biri. Soyasizlari o'tkazib
     yuboriladi; ro'yxat navbat bilan yangilanib turadi, yangi qo'shilgan narsa darhol tekshiriladi */
  const sm=ren.shadowMap,s0=sm.render,KS=[];let fr=0;const borS=o=>{if(o.castShadow)return true;const C=o.children;for(let i=0;i<C.length;i++)if(borS(C[i]))return true;return false};
  sm.render=function(L,sc,cam){const C=sc.children;if(!L.length||C.length<64)return s0.call(sm,L,sc,cam);fr++;KS.length=0;for(let i=0,n=C.length;i<n;i++){const c=C[i];if(!c.visible)continue;if(c._sy===undefined||(fr+c.id&15)===0)c._sy=borS(c);if(c._sy)KS.push(c)}
    sc.children=KS;try{s0.call(sm,L,sc,cam)}finally{sc.children=C}}}
