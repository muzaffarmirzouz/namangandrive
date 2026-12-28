// Tez yordam mashinasi: tayyor model (CREDITS.md), yozuvlari Namangan uchun qayta chizilgan. Yuklanguncha oddiy furgon turadi.
import * as T from 'three';
import {std0 as std,U} from './util.js';
import {geo} from './models.js';
import {plate} from './raqam.js';
import {makeCar,glowTex,shMat} from './car.js';
import {faraNur} from './effekt.js';
const uv=s=>new Uint16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
export async function vito(){const D=(await import('./cars/vito.js')).default,o=new T.Group(),body=new T.Group();o.add(body);
  const im=new Image;im.src=D.t;await im.decode();let src=im;if(matchMedia('(pointer:coarse)').matches){src=document.createElement('canvas');src.width=src.height=1024;src.getContext('2d').drawImage(im,0,0,1024,1024)}
  const t=new T.Texture(src);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;
  const G=k=>{const g=geo(D[k],false);if(D[k].u)g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(uv(D[k].u),v=>v/65535),2));return g},add=(k,m,sh)=>{const x=new T.Mesh(G(k),m);x.castShadow=!!sh;x.receiveShadow=!!sh;body.add(x);return x};
  const paint=new T.MeshPhysicalMaterial({map:t,roughness:.42,metalness:.05,clearcoat:1,clearcoatRoughness:.08,side:2}),vc=(r,m)=>std({vertexColors:true,roughness:r,metalness:m,side:2});
  add('body',paint,1);add('dark',vc(.6,.1),1);add('ich',vc(.9,0));add('xrom',vc(.16,.85));
  const gm=new T.MeshPhysicalMaterial({color:0x0a0f14,roughness:.05,metalness:.2,transparent:true,opacity:.42,side:2,depthWrite:false});{const g=G('glass').toNonIndexed(),A=[g.attributes.position.array,g.attributes.normal.array],H=[[[],[]],[[],[]]];for(let i=0;i<A[0].length;i+=9){const h=H[A[0][i]>1.75&&A[0][i+1]<1.12?1:0];for(let j=0;j<9;j++)for(const k of[0,1])h[k].push(A[k][i+j])}
   H.forEach(([p,n],i)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));const m=new T.Mesh(q,i?new T.MeshPhysicalMaterial({color:0xe8f0f4,roughness:.04,transparent:true,opacity:.22,side:2,depthWrite:false}):gm);m.renderOrder=2;body.add(m)})}
  const tm=new T.MeshStandardMaterial({color:0x8d0d10,emissive:0xff1410,emissiveIntensity:.05,roughness:.2,side:2}),wl=new T.MeshStandardMaterial({color:0xdfe6ea,emissive:0xfff2dc,emissiveIntensity:.1,roughness:.2,side:2});add('tail',tm);add('chir',wl);
  // tomdagi ko'k chiroqlar: chap va o'ng yarmi navbat bilan yonadi
  const g0=G('kok').toNonIndexed(),P=g0.attributes.position.array,N=g0.attributes.normal.array,H=[[[],[]],[[],[]]];for(let i=0;i<P.length;i+=9){const h=H[P[i+2]<0?0:1];for(let j=0;j<9;j++){h[0].push(P[i+j]);h[1].push(N[i+j])}}
  const bar=H.map(([p,n])=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));const m=new T.MeshStandardMaterial({color:0x1230c8,emissive:0x0a2cff,emissiveIntensity:0,roughness:.12,side:2});body.add(new T.Mesh(g,m));return m});
  const WX=[1.948,-1.739],r=.374,wg=G('wheel'),wm=vc(.5,.3),ax=WX.map(x=>{const a=new T.Group();for(const s of[-1,1]){const w=new T.Mesh(wg,wm);w.castShadow=true;w.position.z=s*.868;if(s<0)w.rotation.y=Math.PI;a.add(w)}a.position.set(x,r,0);o.add(a);return a});
  for(const[s,x,y]of[[1,2.81,.47],[-1,-2.80,.93]]){const f=new T.Mesh(new T.BoxGeometry(.016,.13,.538),std({color:0x111214,roughness:.6}));f.position.set(x,y,0);body.add(f);const p=new T.Mesh(new T.PlaneGeometry(.52,.112),plate('103 AAA'));p.position.set(x+s*.0095,y,0);p.rotation.y=s*Math.PI/2;body.add(p)}
  const sh=new T.Mesh(new T.PlaneGeometry(7.1,3.4),shMat);sh.rotation.x=-Math.PI/2;sh.position.y=.012;sh.renderOrder=5;o.add(sh);let hz=null;try{hz=faraNur(.86,.74,2.72);hz.visible=false;o.add(hz)}catch{}
  const gl=[];for(const f of[1,-1])for(const s of[-1,1]){const x=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:f>0?0xffe9c8:0xff2418,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));x.scale.setScalar(f>0?1.3:.85);x.position.set(f>0?2.62:-2.82,f>0?.90:1.30,s*(f>0?.76:.92));x.userData.f=f;x.visible=false;o.add(x);gl.push(x)}
  o.userData={type:'vito',body,ax,r,wheels:[],paint,S:{L:5.6,W:2.05,dz:1.02,H:2.62,wx:WX,r,wz:.868,gh:{y:2.4}},tm,gl,bar,cab:new T.Group(),lights(on,br){if(hz)hz.visible=!!on;tm.emissiveIntensity=br?4:on?1.2:.05;for(const x of gl){x.visible=on||br&&x.userData.f<0}}};return o}
// har nusxa uchun alohida; brauzer faylning o'zini bir marta yuklaydi
export function makeAmb(){const o=makeCar('van',0xf6f7f8,{amb:true});let p=null;const kut=()=>p??=vito().then(v=>new Promise(ok=>{const go=()=>{if(o.visible||o.userData.dr)return setTimeout(go,1200);while(o.children.length)o.remove(o.children[0]);for(const x of[...v.children])o.add(x);o.userData={...v.userData,kut};ok()};go()})).catch(()=>{});o.userData.kut=kut;return o}
