// "Reklama uchun joy" bannerlari: chorrahalar, yangi joylar va asosiy ko'chalar bo'yida.
// Joylar qo'lda emas, tekshiruv bilan tanlangan: ustun yo'lka va yo'ldan tashqarida, ekran binoga, daraxtga, svetoforga tegmaydi.
// Hammasi bitta shakl va bitta rasm: butun shahar uchun bir necha chizish buyrug'i.
import * as T from 'three';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {cv,tex,std} from './util.js';
import {RJOY} from './reklama_joy.js';

// [x, y, burilish]: x sharqqa, y shimolga (metr)
export const REKLAMA=RJOY.map(([x,y,a])=>({x,z:-y,a,c:Math.cos(a),s:Math.sin(a)}));
const EN=7.4,BO=3.9,OY=6.8;// ekran romi: eni, bo'yi, o'rtasining balandligi

// ekranga tegadigan joyga daraxt ekilmaydi
const KT=40,KA=new Map;for(const b of REKLAMA){const k=Math.floor(b.x/KT)*4096+Math.floor(b.z/KT);(KA.get(k)||KA.set(k,[]).get(k)).push(b)}
export const reklamaBand=(x,z,m=3.2)=>{const i=Math.floor(x/KT),j=Math.floor(z/KT);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of KA.get((i+a)*4096+j+b)||[]){const X=x-q.x,Z=z-q.z;if(Math.abs(X*q.c-Z*q.s)<EN/2+m&&Math.abs(X*q.s+Z*q.c)<m+.4)return true}return false};

function chiz(g,w,h){
  const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#160a3c');q.addColorStop(.42,'#4a1288');q.addColorStop(.74,'#b3176f');q.addColorStop(1,'#f0592b');g.fillStyle=q;g.fillRect(0,0,w,h);
  // yumshoq nur va qiya yo'llar
  const n=g.createRadialGradient(w*.5,h*.36,20,w*.5,h*.36,w*.55);n.addColorStop(0,'rgba(255,255,255,.17)');n.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=n;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.055)';for(const x of[-.06,.16,.86,1.06]){g.beginPath();g.moveTo(w*x,h);g.lineTo(w*(x+.10),h);g.lineTo(w*(x+.30),0);g.lineTo(w*(x+.20),0);g.fill()}
  g.strokeStyle='rgba(255,255,255,.60)';g.lineWidth=5;g.beginPath();g.roundRect(15,15,w-30,h-30,20);g.stroke();
  const yoz=(t,s,en,y,c,k='900')=>{const F=z=>`${k} ${z}px Archivo,"Arial Black",Arial,sans-serif`;g.font=F(s);const l=g.measureText(t).width;if(l>en)g.font=F(s*en/l);g.fillStyle=c;g.fillText(t,w/2,y);return Math.min(l,en)};
  g.textAlign='center';g.textBaseline='alphabetic';g.shadowColor='rgba(20,0,40,.55)';g.shadowBlur=14;g.shadowOffsetY=5;
  yoz('Reklama',156,w*.90,143,'#ffffff');yoz('uchun joy',134,w*.90,262,'#ffe14d');g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetY=0;
  // pastki oq tasma: Instagram belgisi va manzil
  const Y=306,H=106,t='@NamanganDrive.uz',f=68,FF=`800 ${f}px Archivo,Arial,sans-serif`;g.font=FF;const l=Math.min(g.measureText(t).width,w*.76),W=l+H+40,X=(w-W)/2;
  g.fillStyle='#fff';g.beginPath();g.roundRect(X,Y,W,H,H/2);g.fill();
  g.fillStyle='#26104a';g.textAlign='left';g.textBaseline='middle';g.fillText(t,X+H+14,Y+H/2+3,l);
  const a=78,x=X+16,y=Y+(H-a)/2,r=g.createLinearGradient(x,y+a,x+a,y);r.addColorStop(0,'#fdb53c');r.addColorStop(.35,'#f0433a');r.addColorStop(.68,'#c42a92');r.addColorStop(1,'#5b46d6');
  g.fillStyle=r;g.beginPath();g.roundRect(x,y,a,a,21);g.fill();g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=6.2;g.beginPath();g.roundRect(x+15,y+15,a-30,a-30,15);g.stroke();g.beginPath();g.arc(x+a/2,y+a/2,11.4,0,7);g.stroke();g.beginPath();g.arc(x+a-25.5,y+25.5,3.7,0,7);g.fill()}

export function buildReklama(W,{scene}){
  const rang=(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g},box=(w,h,d,x,y,z,c)=>rang(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
  const QORA=[.022,.024,.030],KUL=[.085,.092,.105],BET=[.46,.45,.42];
  const ramka=mergeGeometries([rang(new T.CylinderGeometry(.25,.31,OY-BO/2,10,1,true).translate(0,(OY-BO/2)/2,0),KUL),box(1.05,.34,1.05,0,.10,0,BET),box(EN,BO,.42,0,OY,0,QORA),box(EN*.62,.14,.74,0,OY-BO/2-.07,0,KUL)]);
  const p=s=>{const g=new T.PlaneGeometry(EN-.4,BO-.4);if(s<0)g.rotateY(Math.PI);return g.translate(0,OY,s*.225)},ekran=mergeGeometries([p(1),p(-1)]);
  const eM=new T.MeshStandardMaterial({color:0,roughness:.6,emissive:0xffffff,emissiveMap:tex(cv(880,440,chiz),{clamp:1}),emissiveIntensity:1});W.led.push(eM);
  const M=new T.Matrix4,n=REKLAMA.length;for(const[g,m,c]of[[ramka,std({vertexColors:true,roughness:.5,metalness:.35}),1],[ekran,eM,0]]){const o=new T.InstancedMesh(g,m,n);REKLAMA.forEach((b,i)=>o.setMatrixAt(i,M.makeRotationY(b.a).setPosition(b.x,W.hill?.(b.x,b.z)||0,b.z)));o.castShadow=!!c;o.receiveShadow=!!c;o.computeBoundingSphere();o.userData.reklama=1;scene.add(o)}
  // ustun: mashina va odam o'tib ketmaydi; chetdagi bo'laklarning daraxtlari ham ekrandan nari turadi
  for(const b of REKLAMA){W.bAdd({x:b.x,z:b.z,w:.34,d:.34,c:b.c,s:b.s,h:OY+BO/2+(W.hill?.(b.x,b.z)||0)});for(const u of[-2.6,0,2.6])W.bare.push({x:b.x+b.c*u,z:b.z-b.s*u,r:4})}
}
