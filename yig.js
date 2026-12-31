// Bir joydagi qimirlamaydigan mayda shakllarni bitta chizishga yig'ish. Rangi, yaltirashi har uchning o'zida saqlanadi, shuning uchun
// turli rangdagi oddiy materiallar ham birga chiziladi. Agar o'yin yig'ilgan narsani qimirlatsa yoki yashirsa, o'sha to'plam o'z holiga qaytadi.
import * as T from 'three';
import {lit,rangSiq} from './util.js';
import {nafas} from './nafas.js';

const V=new T.Vector3,M=new T.Matrix4,I=new T.Matrix4,N3=new T.Matrix3,C=new T.Color,BM=new Map;
// rangi uchlarda saqlanadigan material: asl materialning sirt ishlovi (bo'rtma, qor, ho'llik) o'zgarmaydi
function bakM(m,vc){const o=m._lo||{},k=m.customProgramCacheKey()+'|'+m.side+'|'+m.polygonOffset+m.polygonOffsetFactor+','+m.polygonOffsetUnits+'|'+m.flatShading;let b=BM.get(k);
  if(!b){b=lit(new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.5,side:m.side,flatShading:m.flatShading,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits}),{...o,bp:o.bp??0,vHead:(o.vHead||'')+'attribute vec4 rm;varying vec2 vRM;',vMain:(o.vMain||'')+'\n vRM=rm.xy;',fHead:(o.fHead||'')+'varying vec2 vRM;',rough:'roughnessFactor=vRM.x;'+(o.rough||''),metal:'metalnessFactor=vRM.y;'});BM.set(k,b)}return b}
const XAR=['map','normalMap','roughnessMap','metalnessMap','emissiveMap','alphaMap','aoMap','bumpMap','lightMap','displacementMap','envMap'];
const oddiy=m=>m._lo&&m.type=='MeshStandardMaterial'&&!m._lo.leaf&&!m._lo.wet&&!m._lo.vMain&&!m._lo.color&&!m._lo.emis&&!m._lo.rough&&!XAR.some(k=>m[k])&&!m.emissive.getHex()&&Object.getPrototypeOf(m)==T.MeshStandardMaterial.prototype;
const holat=m=>m.color.getHex()+'|'+m.roughness+'|'+m.metalness+'|'+m.emissive.getHex()+'|'+m.visible+'|'+m.opacity;

export async function yigish({GR,touch,ok,maxT,tebrat}){const st={manba:0,natija:0,uch:0,mb:0},H=new Set(GR.map(g=>g.o)),L=[];
  // 1. qimirlaydigan va ko'rinishi almashib turadiganlar: o'yin soati va joyini bir necha marta surib ko'riladi
  {const S=new Map,hh=o=>[o.position.x,o.position.y,o.position.z,o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w,o.scale.x,o.scale.y,o.scale.z].join();for(const g of GR)g.o.traverse(o=>{if(!S.has(o)){S.set(o,[hh(o),o.visible]);o._kv=o.visible}});
    tebrat(()=>{for(const[o,s]of S){if(!o._qim&&hh(o)!=s[0])o._qim=1;if(o.visible!=s[1])o._kor=1;if(o.visible)o._kv=true}})}
  await nafas();
  // 2. nomzodlar: ko'rinishi almashadigan guruhning ichi o'z holicha yig'iladi
  const jo=[];for(const g of GR){const c=new Map,put=(r,x)=>{let l=c.get(r);if(!l)c.set(r,l=[]);l.push(x)};(function go(o,ch,r){for(const q of o.children){if(H.has(q)||q.isLight||q._qim||!q._kv)continue;if(q.isMesh){const m=q.material;if(!q._kor&&!q.isInstancedMesh&&!q.isSkinnedMesh&&q.layers.mask==1&&!q.children.length&&!Array.isArray(m)&&!m.transparent&&!m.isShaderMaterial&&m.isMeshStandardMaterial&&!Object.hasOwn(q,'onBeforeRender')&&!q.customDepthMaterial&&ok(q.geometry)&&q.frustumCulled&&q.matrixWorld.determinant()>0)put(r,{q,ch:[...ch,q]})}else if(!q.isSprite&&!q.isPoints)q._kor?go(q,[],q):go(q,[...ch,q],r)}})(g.o,[],g.o);for(const[r,l]of c)if(l.length>1)jo.push([g,l,r])}
  // 3. yig'ish
  for(const[g,c,root]of jo){await nafas(.97);const T0=new Map;for(const x of c){const q=x.q,m=q.material,G=q.geometry,n=(G.index?G.index.count:G.attributes.position.count)/3;if(n>maxT*.6)continue;const A=Object.keys(G.attributes).filter(k=>k!='uv'&&k!='uv1'&&k!='uv2'&&k!='color'||k=='color'&&m.vertexColors||k=='uv'&&(m.map||m.normalMap||m.emissiveMap||m.roughnessMap)).sort().join(),b=oddiy(m)&&!A.replace('position','').replace('normal','').replace('color','').replace(/,/g,'');
      const k=(b?'B'+m.customProgramCacheKey()+m.side+m.polygonOffset+m.polygonOffsetFactor+m.polygonOffsetUnits+m.flatShading:'M'+m.uuid+A)+'|'+q.castShadow+q.receiveShadow+q.renderOrder;let l=T0.get(k);if(!l)T0.set(k,l={b,A,t:[[]],n:0});if(l.n+n>maxT){l.t.push([]);l.n=0}l.n+=n;l.t[l.t.length-1].push(x)}
    for(const l of T0.values())for(const t of l.t){if(t.length<2)continue;const bir=t.every(x=>x.q.material==t[0].q.material),bk=l.b&&!bir,A=bir&&l.b?(t[0].q.material.vertexColors?['color','normal','position']:['normal','position']):bk?['normal','position']:l.A.split(',');if(!A.includes('normal'))continue;
      let nv=0,ni=0;for(const{q}of t){const G=q.geometry;nv+=G.attributes.position.count;ni+=G.index?G.index.count:G.attributes.position.count}
      const D={},sz={};for(const k of A){sz[k]=k=='normal'?4:t[0].q.geometry.attributes[k].itemSize;D[k]=k=='normal'?(touch?new Int8Array(nv*4):new Int16Array(nv*4)):new Float32Array(nv*sz[k])}const kn=touch?127:32767,co=bk?new Float32Array(nv*3):null,rm=bk?new Uint8Array(nv*4):null,X=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let v=0,x=0;I.copy(root.matrixWorld).invert();
      for(const{q}of t){const G=q.geometry,n=G.attributes.position.count,P=G.attributes.position,O=G.attributes.normal,m=q.material;M.multiplyMatrices(I,q.matrixWorld);N3.getNormalMatrix(M);
        if(G.index)for(let i=0;i<G.index.count;i++)X[x++]=v+G.index.array[i];else for(let i=0;i<n;i++)X[x++]=v+i;
        for(let i=0;i<n;i++){const w=v+i;V.fromBufferAttribute(P,i).applyMatrix4(M);D.position[w*3]=V.x;D.position[w*3+1]=V.y;D.position[w*3+2]=V.z;V.fromBufferAttribute(O,i).applyMatrix3(N3).normalize();D.normal[w*4]=Math.round(V.x*kn);D.normal[w*4+1]=Math.round(V.y*kn);D.normal[w*4+2]=Math.round(V.z*kn)}
        for(const k of A)if(k!='position'&&k!='normal'){const a=G.attributes[k],z=sz[k],d=D[k];for(let i=0;i<n;i++)for(let j=0;j<z;j++)d[(v+i)*z+j]=a.getComponent(i,j)}
        if(bk){const a=m.vertexColors&&G.attributes.color;C.copy(m.color);for(let i=0;i<n;i++){const w=v+i;co[w*3]=C.r*(a?a.getX(i):1);co[w*3+1]=C.g*(a?a.getY(i):1);co[w*3+2]=C.b*(a?a.getZ(i):1);rm[w*4]=Math.round(m.roughness*255);rm[w*4+1]=Math.round(m.metalness*255)}}v+=n}
      const G=new T.BufferGeometry;const rs=a=>touch?rangSiq(a):a;for(const k of A){const a=new T.BufferAttribute(D[k],sz[k],k=='normal');G.setAttribute(k,k=='color'?rs(a):a)}if(bk){G.setAttribute('color',rs(new T.BufferAttribute(co,3)));G.setAttribute('rm',new T.BufferAttribute(rm,4,true))}G.setIndex(new T.BufferAttribute(X,1));G.computeBoundingSphere();G.computeBoundingBox();G.userData.keep=G.userData.nf=1;
      if(touch){const drop=function(){this.array=null};for(const k in G.attributes)G.attributes[k].onUpload(drop);G.index.onUpload(drop)}
      const q0=t[0].q,o=new T.Mesh(G,bk?bakM(q0.material):q0.material);o.castShadow=q0.castShadow;o.receiveShadow=q0.receiveShadow;o.renderOrder=q0.renderOrder;o.matrixAutoUpdate=false;root.add(o);o.updateMatrixWorld(true);
      const B={o,g,t,mat:bk?[...new Set(t.map(x=>x.q.material))].map(m=>[m,holat(m)]):[],ko:[...new Set(t.flatMap(x=>x.ch))]};for(const{q}of t){q._mb=B;q._mw=q.matrixWorld.clone()}(g.yB??=[]).push(B);L.push(B);st.manba+=t.length;st.natija++;st.uch+=ni/3;for(const k in G.attributes)st.mb+=nv*G.attributes[k].itemSize*({Int8Array:1,Uint8Array:1,Int16Array:2}[{normal:touch?'Int8Array':'Int16Array',rm:'Uint8Array'}[k]]||4)/1e6}
    if(g.yB)royxat(g)}
  return{st,L}}
// chizish uchun ro'yxat: yig'ilganlarning asli chiqarib tashlanadi
export function royxat(g){const P=new Map;for(const B of g.yB)for(const{q}of B.t)P.set(q.parent,1);g.yL=[...P.keys()].map(p=>({o:p,A:p.children,n:p.children.length,v:p.children.filter(c=>!c._mb&&!(c.userData._mbo))}))}
export function buzildi(o){const B=o._mb,a=o.matrixWorld.elements,b=o._mw.elements;for(let i=0;i<16;i++)if(Math.abs(a[i]-b[i])>1e-4){ajrat(B);return}}
export function ajrat(B){if(B.buz)return;B.buz=1;B.o.visible=false;B.o.userData._mbo=1;for(const{q}of B.t){q._mb=null}royxat(B.g)}
export function tekshir(B){for(const o of B.ko)if(!o.visible)return ajrat(B);for(const[m,h]of B.mat)if(holat(m)!=h)return ajrat(B)}
