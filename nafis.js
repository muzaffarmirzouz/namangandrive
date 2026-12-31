// Nafis metan shoxobchasi: Islom Karimov ko'chasining janubida, NBU bankidan keyingi Kosonsoy chorrahasi qarshisida.
// O'rni xaritadan, ko'rinishi tungi suratga qarab o'zimiz chizgan o'xshatma: ikki qator oq chiroqli to'q soyabon, oq ustun va ravoqlar, panjara, archalar.
import * as T from 'three';
import {std} from './util.js';
import {word} from './joylar.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const OLD=21,X0=-4829,Y0=-1183,MOS=[-46,-34,-20,-6,8,22,34];
export const planNafis=({R,at,S})=>{const r=R.B,s=S('B',X0,Y0),a=at(r,s,r.hw+OLD);return{t:'metan',nf:1,x:a.x,z:a.z,a:Math.atan2(a.dz,-a.dx),r:'B',s,sd:1}};
export const nafisFix=({R,at,S})=>{const r=R.B,s=S('B',X0,Y0);return MOS.flatMap(k=>[13,27].map(o=>{const a=at(r,s-k,r.hw+o);return{x:a.x,z:a.z,r:12}}))};
// kirish va chiqish yo'laklarida daraxt turmaydi
export const nafisOchiq=({R,at,S})=>{const r=R.B,s=S('B',X0,Y0);return[26,38,-27].map(k=>{const a=at(r,s-k,r.hw+5);return{x:a.x,z:a.z,r:12}})};
const nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!/^(position|normal|uv)$/.test(k))g.deleteAttribute(k);return g};
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z);
// +z yo'l tomon, mashinalar +x dan kirib -x dan chiqadi. Qatorlar: z=8.2, 2.6, -3, -8.6 (shoxobcha.js)
export function buildNafis(W,s,b,{lampM,lampAt,sign}){
  W.words??=[];b.floor(68,34,2);const q={},P=(m,...G)=>(q[m]??=[]).push(...G.map(nq));
  const M={oq:std({color:0xf0efea,roughness:.42}),tuq:std({color:0x2a2e35,roughness:.5}),olov:std({color:0xe8501c,roughness:.45}),kul:std({color:0x9da3a8,roughness:.5,metalness:.4}),qora:std({color:0x1d2025,roughness:.45,metalness:.3}),beton:std({color:0xb8b6ae,roughness:.9}),may:std({color:0x4d6130,roughness:1},{sn:1}),nur:lampM,
    ekran:W.evScr??=new T.MeshStandardMaterial({color:0x06140d,emissive:0x35ff9a,emissiveIntensity:1.6}),oyna:W.shopGlass??=new T.MeshStandardMaterial({color:0x0d1a22,roughness:.08,emissive:0xffe2b0,emissiveIntensity:.8})};
  /* ---- soyabon: x -28..22, z -12..11.6 ---- */
  const CX=-3,CZ=-.2,CW=50,CD=23.6;
  P('tuq',box(CW,2.1,CD,CX,5.9,CZ));P('oq',box(CW-.8,.14,CD-.8,CX,5.78,CZ));
  // yorug' chiziqlar soyabon chetini aylanib o'tadi: yuqorida va pastda
  for(const y of[5.98,7.84])for(const e of[-1,1])P('nur',box(CW+.24,.13,.1,CX,y,CZ+e*(CD/2+.07)),box(.1,.13,CD+.24,CX+e*(CW/2+.07),y,CZ));
  for(let x=-25;x<=19;x+=5.5)for(const z of[8.2,2.6,-3,-8.6])P('nur',box(1.5,.05,.5,x,5.73,z));
  /* ---- old qator ustunlari va ravoqlar ---- */
  const US=[-20,-10.5,-1,8.5,18],ravoq=(w,z)=>{const g=new T.Shape(),h=w/2;g.moveTo(-h,5.8);g.lineTo(-h,3.7);g.quadraticCurveTo(-h+.15,5.35,-h+2.1,5.5);g.lineTo(h-2.1,5.5);g.quadraticCurveTo(h-.15,5.35,h,3.7);g.lineTo(h,5.8);g.lineTo(-h,5.8);return new T.ExtrudeGeometry(g,{depth:.44,bevelEnabled:false,curveSegments:8}).translate(0,0,z-.22)};
  for(const z of[10.9,-11.3]){for(const x of US){P('oq',box(.86,5.8,.72,x,0,z),box(1.1,.5,.96,x,0,z));P('kul',box(.1,4.6,.74,x,.6,z));b.col(x,z,.55,.48,6)}for(let i=0;i<4;i++)P('oq',ravoq(8.64,z).translate((US[i]+US[i+1])/2,0,0))}
  /* ---- orolchalar: ustun, qizg'ish hoshiyali quyish apparatlari ---- */
  for(const z of[5.4,-.2,-5.8]){P('beton',box(34,.2,1.1,-3,0,z));P('olov',box(34.08,.07,1.18,-3,.12,z));for(const x of[-20,-5.5,14]){P('oq',box(.8,5.8,.66,x,0,z));b.col(x,z,.4,.33,5)}
    for(const x of[-9.4,-1.6]){P('oq',box(.78,1.95,.5,x,.2,z));P('olov',box(.12,2.25,.6,x-.45,.2,z),box(.12,2.25,.6,x+.45,.2,z),box(1.02,.16,.6,x,2.36,z));P('ekran',box(.5,.3,.54,x,1.5,z));P('qora',box(.6,.5,.53,x,.55,z));
      for(const e of[-1,1])P('qora',new T.TubeGeometry(new T.CatmullRomCurve3([[.3,1.75,.28],[.62,1.1,.52],[.45,.5,.48],[.1,1.05,.3]].map(([u,y,v])=>new T.Vector3(x+u,y,z+e*v))),10,.024,5))}
    b.col(-3,z,17,.42,1.6)}
  /* ---- orqadagi bino: oq ustunlar orasida oyna, qizg'ish hoshiyali eshiklar ---- */
  P('oq',box(44,5,5.4,-5,0,-16));P('tuq',box(44.6,.9,6,-5,5,-16));P('nur',box(44.7,.1,.1,-5,5.12,-12.93),box(44.7,.1,.1,-5,5.78,-12.93));b.col(-5,-16,22.2,2.8,5.6);
  for(let i=0;i<8;i++){const x=-24+i*5.45;P('oq',box(.7,5,.5,x-2.7,0,-13.2));if(i%2){P('oyna',box(3.6,2.9,.08,x,.7,-13.26));P('qora',box(.09,2.9,.12,x,.7,-13.24))}else{P('oyna',box(2.2,2.7,.08,x,.1,-13.26));P('olov',box(.18,3.1,.16,x-1.2,0,-13.22),box(.18,3.1,.16,x+1.2,0,-13.22),box(2.58,.2,.16,x,2.95,-13.22))}}P('oq',box(.7,5,.5,16.8,0,-13.2));
  // gaz ballonlari va kompressor
  for(let i=0;i<8;i++)for(const y of[.5,1.38,2.26])P('oq',new T.CylinderGeometry(.37,.37,3.2,10).rotateX(Math.PI/2).translate(20.4+i*.92,y,-15.6));P('qora',box(8,.14,.2,23.6,0,-14.4),box(8,.14,.2,23.6,0,-16.8));b.col(23.6,-15.6,4,1.8,3);
  /* ---- yo'l tomon: maysa, panjara, archalar ---- */
  P('beton',box(40,.18,.16,0,0,13.5),box(40,.18,.16,0,0,17.3));P('may',box(40,.12,3.7,0,0,15.4));
  for(let i=0;i<=16;i++)P('qora',box(.09,1.3,.09,-20+i*2.5,0,13.2));for(const y of[.18,1.18])P('qora',box(40,.06,.05,0,y,13.2));for(let x=-19.6;x<20;x+=.42)P('qora',box(.028,1,.028,x,.2,13.2));b.col(0,13.2,20,.16,1.3);
  for(const x of[-17,-10.4,-3.8,2.8,9.4,16]){const p=b.L(x,15.4);(W.kirDaraxt??=[]).push([p[0],p[1],2,.4+((x*x|0)%5)*.025])}
  for(const x of[-13.7,-.5,12.7])P('may',new T.IcosahedronGeometry(.62,1).scale(1.2,.85,1).translate(x,.5,15.3));
  // uchta tik chiroq
  for(let i=0;i<3;i++){P('kul',box(.16,8.4+i*.5,.1,20.7+i*.55,0,14.6));P('nur',box(.08,8+i*.5,.05,20.7+i*.55,.3,14.67))}
  for(const k in q){const o=b.add(mergeGeometries(q[k]),M[k],0,0,0,k!='nur'&&k!='ekran'&&k!='oyna');o.receiveShadow=k!='nur'}
  /* ---- yozuvlar ---- */
  const yoz=(t,w,h,x,y,z,ry=0,o={})=>{const m=word(t,{w,h,fg:'#ff0d05',em:1.25,...o});b.add(m,0,x,y,z,0);m.rotation.y=ry;W.words.push(m.material)};
  const Z=CZ+CD/2+.1,xl=CX-CW/2-.1,xr=CX+CW/2+.1;yoz('METAN',11,2.6,-21.6,6.93,Z);yoz('NAFIS OIL',13,2.4,13.6,6.93,Z);yoz('METAN',12,2.6,xl,6.93,3.6,-Math.PI/2);yoz('METAN',12,2.6,xr,6.93,3.6,Math.PI/2);
  const n=sign('NAFIS\nMETAN\n5 200 so‘m','#1a1d24','#ff5a3a',3,4.2,185);b.add(n,0,-27.5,5.4,15.2,0);const n2=n.clone();n2.rotation.y=Math.PI;b.add(n2,0,-27.5,5.4,14.92,0);b.add(box(3.3,4.6,.22,0,-2.3,0),M.tuq,-27.5,5.4,15.06);b.add(box(.4,3.3,.4,0,-1.65,0),M.kul,-27.5,1.6,15.06);b.col(-27.5,15,.4,.4,4);
  for(const x of[-18,-3,12])lampAt(b,x,0,15,[1,.97,.92]);lampAt(b,24,8,14,[1,.97,.92]);lampAt(b,-24,8,12,[1,.97,.92])}
