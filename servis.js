// Avto servis va tuning: GTA Avtomoykaning chap yonidagi ikki qavatli usta xona. Egasi yuborgan rasmga qarab yasalgan.
// Bu yerda shahar ichida doim turadigan bino. Javon va asboblar (servis_ich.js), ish jarayoni (servis_ish.js) yaqin kelganda yuklanadi.
// Mahalliy o'q: x o'ngga, +z ko'chaga, old devor z=0. Zal: x -8.9..3.9, z -13.6..0, ko'targich markazi KX, KZ
import * as T from 'three';
import {std,cv,tex,rng} from './util.js';
import {word} from './joylar.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {SERV} from './gaplar.js';
import {ENGARZON} from './tuning.js';
export const SX=-31.5,KX=-2.5,KZ=-7.4,HB=4.75;
export const DX0=-6.5,DX1=1.5;
const W2=9.3,D=14.4,H=8.5,YO=4.95,DH=4.15,IX0=-8.9,IX1=3.9,IZ=-13.6;
const QZ='#93382f',OQ='#ebe3d3',QR='#c41f22',QO='#17191c',KUL='#4b5056',SAR='#eeb211';
export const rang=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal')g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3),q=new T.Color(c);for(let i=0;i<n;i++)a.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
export const Q=(c,w,h,d,x,y,z)=>rang(new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),c),S=(c,r,h,x,y,z,n=14,r2=r)=>rang(new T.CylinderGeometry(r2,r,h,n).translate(x,y+h/2,z),c);
export const xoda=(c,a,b,r,n=5)=>{const A=new T.Vector3(...a),E=new T.Vector3(...b),L=A.distanceTo(E),g=new T.CylinderGeometry(r,r,L,n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),E.clone().sub(A).normalize()));const m=A.add(E).multiplyScalar(.5);return rang(g.translate(m.x,m.y,m.z),c)};
// g'ishtli devor bo'lagi: teshiklari bilan. o - boshlanish nuqtasi, u - yo'nalish (x,z), n - tashqi tomoni
const devor=(o,u,n,L,y0,y1,c,tesh=[])=>{const p=[],N=[],uv=[],C=[],q=new T.Color(c),X=[...new Set([0,L,...tesh.flatMap(t=>[t[0],t[1]])])].sort((a,b)=>a-b),Y=[...new Set([y0,y1,...tesh.flatMap(t=>[t[2],t[3]])])].filter(y=>y>=y0&&y<=y1).sort((a,b)=>a-b),old=u[0]*n[1]-u[1]*n[0]>0;
  for(let i=0;i<X.length-1;i++)for(let j=0;j<Y.length-1;j++){const mx=(X[i]+X[i+1])/2,my=(Y[j]+Y[j+1])/2;if(tesh.some(t=>mx>t[0]&&mx<t[1]&&my>t[2]&&my<t[3]))continue;const V=[[X[i],Y[j]],[X[i+1],Y[j]],[X[i+1],Y[j+1]],[X[i],Y[j+1]]];for(const k of old?[0,1,2,0,2,3]:[0,2,1,0,3,2]){const[a,y]=V[k];p.push(o[0]+u[0]*a,y,o[1]+u[1]*a);N.push(n[0],0,n[1]);uv.push(a/2,y/2);C.push(q.r,q.g,q.b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g};
let GT;const gisht=()=>GT??=tex(cv(512,512,(g,w)=>{const r=rng(4);g.fillStyle='#a9a7a4';g.fillRect(0,0,w,w);for(let j=0;j<10;j++)for(let i=-1;i<6;i++){const x=i*102.4+(j%2?51.2:0),y=j*51.2,v=226+r()*29|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.roundRect(x+2,y+2,98.4,47.2,4);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+5,y+3,92,3);g.fillStyle='rgba(0,0,0,.13)';g.fillRect(x+5,y+45,94,3);for(let k=0;k<26;k++){g.fillStyle=r()<.5?'rgba(0,0,0,.06)':'rgba(255,255,255,.10)';g.fillRect(x+4+r()*92,y+4+r()*40,2+r()*7,1+r()*3)}}}));
const FN='italic 900 170px Archivo,"Arial Black",Arial,sans-serif';
// qalin harfli yozuv: orqasi qoraroq qatlamlar bilan bo'rttirilgan
const yozuv=(G,t,w,h,x,y,z,ry,em,W,fg='#ffffff',n=4,ch=.028)=>{const c=Math.cos(ry),s=Math.sin(ry);for(let i=0;i<n;i++){const o=word(t,{w,h,fg:i<n-1?'#8b8f94':fg,em:i<n-1?.05:em,font:FN});o.position.set(x+s*i*ch,y,z+c*i*ch);o.rotation.y=ry;G.add(o);if(i==n-1)W?.words?.push(o.material)}};
// Namangan manzarasi: o'ng devordagi rasm
const manzara=()=>tex(cv(1024,600,(g,w,h)=>{const K='#5d6b78',T1='#8d99a4',D1='#36424e',R=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};g.clearRect(0,0,w,h);
  g.fillStyle='#a9b4bd';g.beginPath();g.moveTo(0,330);g.lineTo(70,230);g.lineTo(150,130);g.lineTo(230,235);g.lineTo(300,190);g.lineTo(400,120);g.lineTo(500,230);g.lineTo(600,300);g.lineTo(600,420);g.lineTo(0,420);g.fill();g.fillStyle='#eef1f3';for(const[x,y,a]of[[150,130,42],[400,120,48]]){g.beginPath();g.moveTo(x,y);g.lineTo(x-a,y+a*1.15);g.lineTo(x-a*.3,y+a*.8);g.lineTo(x+a*.1,y+a*1.3);g.lineTo(x+a*.5,y+a*.75);g.lineTo(x+a,y+a*1.05);g.fill()}
  const r=rng(8);g.fillStyle='#4d5b62';for(let i=0;i<44;i++){const x=r()*600;g.beginPath();g.moveTo(x,300+r()*50);g.lineTo(x-16-r()*8,430);g.lineTo(x+16+r()*8,430);g.fill()}
  // minora
  R(K,252,96,34,344);R(T1,258,96,10,344);for(let i=0;i<11;i++)R(i%2?D1:'#7b8894',250,120+i*30,38,7);R(D1,242,84,54,14);R(K,250,54,38,30);for(let i=0;i<4;i++)R('#dfe5ea',254+i*9,60,5,22);g.fillStyle=D1;g.beginPath();g.moveTo(246,54);g.quadraticCurveTo(269,8,292,54);g.fill();R(D1,267,2,4,22);
  // madrasa peshtoqi
  R(T1,320,300,280,140);R(K,390,200,150,240);R('#dfe5ea',402,212,126,8);g.fillStyle=D1;g.beginPath();g.moveTo(424,440);g.lineTo(424,310);g.quadraticCurveTo(426,262,465,236);g.quadraticCurveTo(504,262,506,310);g.lineTo(506,440);g.fill();g.fillStyle='#8f9ca7';g.beginPath();g.moveTo(446,440);g.lineTo(446,350);g.quadraticCurveTo(465,316,484,350);g.lineTo(484,440);g.fill();for(const x of[334,554])for(const y of[322,376]){g.fillStyle=D1;g.beginPath();g.moveTo(x,y+44);g.lineTo(x,y+14);g.quadraticCurveTo(x+15,y-6,x+30,y+14);g.lineTo(x+30,y+44);g.fill()}for(const x of[384,534]){R(D1,x,180,12,260);g.fillStyle=K;g.beginPath();g.arc(x+6,180,11,0,7);g.fill()}
  R('#8a949c',0,438,640,8);R('#b7bfc5',0,450,600,5);R('#b7bfc5',40,462,480,4);
  // yozuv va yo'l
  g.fillStyle='#26303c';g.font='italic 900 88px Archivo,"Arial Black",Arial,sans-serif';g.textAlign='center';g.save();g.translate(800,150);g.rotate(-.07);g.fillText('NAMANGAN',0,0,400);g.fillText('DRIVE',-22,84,260);g.restore();g.strokeStyle='#26303c';g.lineWidth=20;g.beginPath();g.moveTo(760,290);g.bezierCurveTo(880,290,940,262,900,196);g.stroke();g.strokeStyle='#e9e6df';g.lineWidth=4;g.setLineDash([22,14]);g.beginPath();g.moveTo(770,290);g.bezierCurveTo(880,290,940,262,900,200);g.stroke();g.setLineDash([]);
  // bayroq lentasi
  const L=(c,a,b)=>{g.fillStyle=c;g.beginPath();g.moveTo(360,556);g.bezierCurveTo(620,560+a*.2,700,470+a,1024,300+a);g.lineTo(1024,300+b);g.bezierCurveTo(720,480+b,640,570+b*.2,360,556);g.fill()};L('#1f8fce',0,74);L('#c0262b',74,82);L('#f2f3f1',82,140);L('#c0262b',140,148);L('#179a4b',148,216)}),{clamp:1});
// panjara ustun
const ferma=(P,x,z,h,y0=0,w=.34,c=QR)=>{const a=w/2;for(const i of[-1,1])for(const j of[-1,1])P.push(Q(c,.07,h,.07,x+i*a,y0,z+j*a));const n=Math.round(h/.42),k=h/n;for(let i=0;i<n;i++){const s=i%2?1:-1,y=y0+i*k;for(const q of[-1,1])P.push(xoda(c,[x-a*s,y,z+q*a],[x+a*s,y+k,z+q*a],.018,4),xoda(c,[x+q*a,y,z-a*s],[x+q*a,y+k,z+a*s],.018,4))}P.push(Q(c,w+.14,.08,w+.14,x,y0+h,z),Q(c,w+.14,.05,w+.14,x,y0,z))};
/** Ikki ustunli ko'targich: ustunlar qo'zg'almaydi, sariq qo'llari buriladi va mashina bilan ko'tariladi */
export function kotargich(m){const G=new T.Group(),P=[],K='#1f4fb4',K2='#183f92';for(const s of[-1,1]){const x=s*1.72;P.push(Q(K,.70,.03,.62,x+s*.04,0,0),Q(K,.06,3.1,.36,x+s*.15,.03,0),Q(K,.26,3.1,.05,x,.03,.17),Q(K,.26,3.1,.05,x,.03,-.17),Q(K2,.04,3.0,.10,x-s*.10,.06,.14),Q(K2,.04,3.0,.10,x-s*.10,.06,-.14),Q(K,.42,.10,.42,x+s*.02,3.13,0),Q('#20242a',.05,2.9,.05,x+s*.02,.1,0),Q('#d8dce0',.012,.30,.20,x+s*.186,1.75,0),Q(SAR,.013,.08,.20,x+s*.187,1.92,0));for(let i=0;i<4;i++)P.push(S('#aab0b6',.022,.03,x+s*.04+(i%2?.27:-.27),.03,i<2?.25:-.25,8))}
  P.push(Q('#22262b',.20,.42,.24,2.02,1.35,.02),Q(QR,.06,.10,.10,2.14,1.62,.02),S('#2f343a',.09,.34,2.03,1.80,.02,14),Q('#22262b',.12,.34,.16,-2.0,1.25,0));
  const T0=new T.Mesh(mergeGeometries(P),m);T0.castShadow=T0.receiveShadow=true;G.add(T0);const A=[],kar=new T.Group();G.add(kar);
  {const c=[];for(const s of[-1,1])c.push(Q('#183f92',.20,.52,.27,s*1.66,.02,0),Q(SAR,.26,.12,.46,s*1.53,.04,0));const k=new T.Mesh(mergeGeometries(c),m);k.castShadow=true;kar.add(k)}
  // har qo'l: ichki va tashqi quti, uchida rezina taglik. Burchagi 0 bo'lsa ustun bo'ylab turadi
  for(const s of[-1,1])for(const f of[-1,1]){const g=new T.Mesh(mergeGeometries([Q(SAR,.13,.09,.74,0,.055,f*.37),Q('#d39c0c',.095,.065,.56,0,.067,f*.92),S('#2b2f35',.05,.07,0,.09,f*1.17,12),S('#15171a',.075,.035,0,.15,f*1.17,14)]),m);g.castShadow=true;g.position.set(s*1.50,0,f*.15);kar.add(g);A.push([g,s,f])}
  let oy=0,ok=0;return{G,/** y - ko'tarilgan balandlik, k - qo'llar mashina ostida (0..1) */qoy(y,k){if(y==oy&&k==ok)return;oy=y;ok=k;kar.position.y=y;for(const[g,s,f]of A)g.rotation.y=-s*f*.70*k;/* uzoq qimirlamay uxlab qolgan bo'lsa (tez.js), uyg'onadi */kar._uy=0;for(const[g]of A)g._uy=0;for(let o=G;o;o=o.parent)o._uy=0}}}
const inE={emis:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.08,1.,.90)*mix(.42,.34,night);',ns:1},IE=.35;
let MI;export const ichM=()=>MI??=std({vertexColors:true,roughness:.52,metalness:.12,side:2,envMapIntensity:IE},inE);
export function binoYasa(W={},{am}={}){
  const G=new T.Group(),bp=[],qat=[],ich=[],ichB=[],nur=[],mesh=(g,m,sh=1)=>{const o=new T.Mesh(g,m);o.castShadow=!!sh;o.receiveShadow=true;G.add(o);return o};
  const tE={emis:'totalEmissiveRadiance+=diffuseColor.rgb*night*.10;'},M={b:std({map:gisht(),vertexColors:true,roughness:.88},tE),q:std({vertexColors:true,roughness:.55,metalness:.15},tE),ib:std({map:gisht(),vertexColors:true,roughness:.8,envMapIntensity:IE},inE),i:ichM()};
  /* ---------- Tashqi devorlar ---------- */
  const win=[[1.2,2.7,5.45,7.05],[4.0,5.35,5.35,6.95],[6.95,7.95,5.2,6.2],[10.6,11.75,5.25,6.55],[12.75,13.75,5.2,6.4],[14.95,15.9,5.1,6.25]],esh=[12.5,13.65,0,2.35];
  bp.push(devor([-W2,0],[1,0],[0,1],W2*2,0,YO,OQ,[[DX0+W2,DX1+W2,0,DH],esh]),devor([-W2,0],[1,0],[0,1],W2*2,YO,H,QZ,win));
  const yw=[[7.6,11.6,3.0,4.05]],ye=[4.9,5.95,0,2.35];bp.push(devor([-W2,0],[0,-1],[-1,0],D,0,YO,OQ,[...yw,ye]),devor([-W2,0],[0,-1],[-1,0],D,YO,H,QZ,[[10.9,12,5.3,6.4]]),devor([W2,0],[0,-1],[1,0],D,0,YO,OQ),devor([W2,0],[0,-1],[1,0],D,YO,H,QZ),devor([-W2,-D],[1,0],[0,-1],W2*2,0,YO,OQ),devor([-W2,-D],[1,0],[0,-1],W2*2,YO,H,QZ));
  // tom, parapet, sokl
  qat.push(Q('#3d4146',W2*2-.3,.12,D-.3,0,H-.35,-D/2));for(const[w,d,x,z]of[[W2*2+.24,.34,0,-.06],[W2*2+.24,.34,0,-D+.06],[.34,D+.1,-W2+.05,-D/2],[.34,D+.1,W2-.05,-D/2]])qat.push(Q('#54595f',w,.16,d,x,H,z));
  for(const[x0,x1]of[[-W2,DX0-.3],[DX1+.3,3.2],[4.35,W2]])qat.push(Q('#8d8b86',x1-x0,.28,.05,(x0+x1)/2,0,.02));
  // derazalar: to'q rom, katakli
  const oyna=(cx,cy,w,h,n,ry)=>{const c=Math.cos(ry),s=Math.sin(ry),at=(u,y,v,g)=>g.rotateY(ry).translate(cx[0]+c*u+s*v,y,cx[1]-s*u+c*v),R=(a,b,d,u,y,v,k='#1b1e22')=>qat.push(rang(at(u,y,v,new T.BoxGeometry(a,b,d)),k));R(w,.09,.16,0,cy-h/2,0);R(w,.09,.16,0,cy+h/2,0);R(.09,h,.16,-w/2,cy,0);R(.09,h,.16,w/2,cy,0);R(w+.24,.07,.26,0,cy-h/2-.07,.06,'#54595f');for(let i=1;i<n[0];i++)R(.045,h,.09,-w/2+w*i/n[0],cy,-.02);for(let i=1;i<n[1];i++)R(w,.045,.09,0,cy-h/2+h*i/n[1],-.02);nur.push(at(0,cy,-.06,new T.PlaneGeometry(w,h)))};
  for(const[a,b,y0,y1]of win)oyna([-W2+(a+b)/2,0],(y0+y1)/2,b-a,y1-y0,[3,3],0);oyna([-W2,-9.6],3.52,4,1.05,[7,2],-Math.PI/2);oyna([-W2,-11.45],5.85,1.1,1.1,[3,3],-Math.PI/2);
  // eshiklar va soyabon
  for(const[x,z,ry]of[[-W2+13.07,.03,0],[-W2-.03,-5.42,-Math.PI/2]]){const f=(g,c)=>qat.push(rang(g.rotateY(ry).translate(x,0,z),c));f(new T.BoxGeometry(1.15,2.35,.10).translate(0,1.17,-.02),'#6d1215');f(new T.BoxGeometry(.98,2.2,.10).translate(0,1.1,.02),QR);f(new T.BoxGeometry(.05,.22,.07).translate(.36,1.05,.10),'#1a1c1f');f(new T.BoxGeometry(.07,.05,.13).translate(.33,1.12,.13),'#c7ccd0')}
  qat.push(Q('#3a3e43',2.1,.09,1.0,3.75,2.62,.5),xoda('#3a3e43',[2.85,3.1,.03],[2.85,2.7,.92],.02),xoda('#3a3e43',[4.65,3.1,.03],[4.65,2.7,.92],.02));
  /* ---------- Darvoza ---------- */
  qat.push(Q(QR,.32,DH+.34,.42,DX0-.16,0,-.05),Q(QR,.32,DH+.34,.42,DX1+.16,0,-.05),Q(QR,DX1-DX0+.64,.36,.46,(DX0+DX1)/2,DH,-.05),Q('#a3181b',DX1-DX0+.3,.44,.40,(DX0+DX1)/2,DH-.30,-.26),Q('#1b1d20',DX1-DX0,.05,.10,(DX0+DX1)/2,DH-.36,-.2),Q('#1b1d20',.05,DH,.12,DX0+.03,0,-.22),Q('#1b1d20',.05,DH,.12,DX1-.03,0,-.22));
  // katta taxta: qora romb naqshli
  {const cx=(DX0+DX1)/2,w=9.2,h=1.3,y=DH+.42+h/2;qat.push(Q('#5a5f65',w,h,.24,cx,y-h/2,.14),Q('#c41f22',w-.10,h-.10,.26,cx,y-h/2+.05,.14));
   const t=tex(cv(2048,288,(g,a,b)=>{g.fillStyle='#1b1d20';g.fillRect(0,0,a,b);for(let j=0;j<19;j++)for(let i=0;i<130;i++){g.save();g.translate(i*16+(j%2)*8,j*16);g.rotate((i+j)%2?.7:-.7);g.fillStyle='#2f3338';g.fillRect(-6,-2,12,4);g.restore()}g.fillStyle='#d3262a';for(const s of[70,130,1880,1940]){g.beginPath();g.moveTo(s,250);g.lineTo(s+34,250);g.lineTo(s+104,38);g.lineTo(s+70,38);g.fill()}g.font='italic 900 196px Archivo,"Arial Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText('AVTO SERVIS',a/2+8,b/2+18,1420);g.fillStyle='#f6f7f7';g.fillText('AVTO SERVIS',a/2,b/2+10,1420)}),{clamp:1}),m=new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.8,roughness:.45});m.userData.em=1.15;W.words?.push(m);const o=mesh(new T.PlaneGeometry(w-.26,h-.24),m,0);o.position.set(cx,y,.282);
   // sariq mayoq
   qat.push(S('#24272b',.24,.10,cx,y+h/2,.16,18),S('#3a3e43',.17,.06,cx,y+h/2+.10,.16,18))}
  yozuv(G,'AVTO SERVIS',6.9,1.25,4.65,7.72,.05,0,.75,W);yozuv(G,'TUNING',2.5,.62,4.65,6.78,.05,0,.75,W);qat.push(Q(QR,1.25,.10,.09,2.65,6.72,.06),Q(QR,1.25,.10,.09,6.65,6.72,.06));
  yozuv(G,'AVTO SERVIS',6.2,1.15,-W2-.05,7.55,-6.0,-Math.PI/2,.75,W);yozuv(G,'TUNING',2.2,.56,-W2-.05,6.62,-6.0,-Math.PI/2,.75,W);qat.push(Q(QR,.09,.10,1.1,-W2-.06,6.57,-4.3),Q(QR,.09,.10,1.1,-W2-.06,6.57,-7.7));
  {const t=tex(cv(384,384,(g,w)=>{g.clearRect(0,0,w,w);g.fillStyle='#c41f22';g.textAlign='center';g.font='900 128px Archivo,"Arial Black",Arial,sans-serif';g.fillText('24/7',w/2,132,330);g.font='900 92px Archivo,"Arial Black",Arial,sans-serif';g.fillText('OCHIQ',w/2,232,330);for(let i=0;i<5;i++){g.beginPath();g.moveTo(44+i*62,330);g.lineTo(74+i*62,330);g.lineTo(98+i*62,276);g.lineTo(68+i*62,276);g.fill()}}),{clamp:1}),o=mesh(new T.PlaneGeometry(1.5,1.5),std({map:t,transparent:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),0);o.position.set(-8.02,2.2,.012)}
  {const o=mesh(new T.PlaneGeometry(4.7,2.76),std({map:manzara(),transparent:true,roughness:.85,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),0);o.position.set(6.78,3.0,.012)}
  /* ---------- Fermalar, soyabon, quvur, mo'ri ---------- */
  ferma(qat,-W2-.12,.12,H+.75);ferma(qat,W2+.12,.12,H+.45);ferma(qat,-W2-.12,-D-.05,H+.3);ferma(qat,W2+.12,-D-.05,H+.3);
  for(const[x,z,h]of[[-3.4,-1.7,2.0],[4.4,-1.7,1.55],[-5.6,-9.6,2.15],[3.6,-9.6,1.6]])ferma(qat,x,z,h,H-.2,.3);
  {const g=new T.BoxGeometry(13.4,.16,11.2,1,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-p.getX(i)*.045+(p.getZ(i)>0?.18:0));qat.push(rang(g.translate(-.7,H+1.98,-5.3),'#2c2f33'));for(let i=0;i<6;i++)qat.push(rang(new T.BoxGeometry(13.2,.13,.10).rotateZ(-.045).translate(-.7,H+1.86+(i-2.5)*.03,-.6-i*1.85),'#1f2225'));for(let i=0;i<9;i++)qat.push(rang(new T.BoxGeometry(.05,.05,11.1).translate(-7+i*1.58,H+2.10-(i-4)*.071+.08,-5.3),'#24272a'))}
  for(const[x,z]of[[-4,-1.6],[-.6,-1.6],[2.8,-1.6],[-4,-6],[2.8,-6]])nur.push(rang(new T.BoxGeometry(1.7,.05,.13).rotateZ(-.045).translate(x,H+1.93-(x+.7)*.045,z),'#fff'));
  {const c='#33373c',x=-W2-.58,z=-1.5;qat.push(Q(c,.92,3.9,.92,x,5.25,z),Q(c,1.7,.92,.92,x-.42,4.55,z),Q('#121416',.05,.74,.74,x-1.28,4.64,z),Q(c,2.3,.92,.92,x+.7,H+.45,z));for(const y of[6.1,7.4,8.6])qat.push(Q('#4a4f55',1.0,.07,1.0,x,y,z));qat.push(Q('#4a4f55',.07,1.0,1.0,x+.62,H+.41,z))}
  qat.push(Q(QR,.30,1.35,1.5,6.15,H-.2,-2.4),Q(QR,.30,1.35,1.5,7.75,H-.2,-2.4),Q('#15171a',1.4,1.1,1.2,6.95,H-.2,-2.5),Q('#33373c',2.1,.10,1.75,6.95,H+1.15,-2.4),Q('#33373c',1.9,.08,1.5,6.95,H+1.75,-2.4));for(const[a,b]of[[-.7,-.5],[.7,-.5],[-.7,.5],[.7,.5]])qat.push(Q('#33373c',.05,.52,.05,6.95+a,H+1.24,-2.4+b));
  /* ---------- Chap yondagi zina ---------- */
  {const x=-W2-1.35,w=1.15,z0=-.9,n=29,ry=(H-.05)/n,rz=.345,z1=z0-n*rz,yq=(H-.05);for(let i=0;i<n;i++)qat.push(Q(i%2?'#3a3f45':'#42474d',w,.05,.33,x,(i+1)*ry-.05,z0-(i+.5)*rz),Q(SAR,w,.02,.04,x,(i+1)*ry-.012,z0-i*rz-.03));
   for(const s of[-1,1]){const a=[x+s*(w/2+.05),.12,z0],b=[x+s*(w/2+.05),yq,z1];const L=Math.hypot(b[1]-a[1],b[2]-a[2]),g=new T.BoxGeometry(.07,.34,L+.3).rotateX(Math.atan2(b[1]-a[1],-(b[2]-a[2]))).translate(a[0],(a[1]+b[1])/2-.08,(a[2]+b[2])/2);qat.push(rang(g,'#2b2f34'));for(const k of[.52,1.02])qat.push(xoda(QR,[a[0],a[1]+k,a[2]],[b[0],b[1]+k,b[2]],.026,6));for(let i=0;i<=n;i++)qat.push(Q(QR,.026,1.0,.026,a[0],i*ry*(yq-.12)/yq+.12,z0-i*rz))}
   qat.push(Q('#33383d',w+.5,.10,2.4,x+.15,yq-.1,z1-1.2));for(const[a,b]of[[-.65,-.1],[-.65,-2.3]])qat.push(Q('#33383d',.10,yq-.1,.10,x+a,0,z1+b));for(let i=0;i<=7;i++)qat.push(Q(QR,.026,1.0,.026,x-.62,yq,z1-i*.33));qat.push(Q(QR,.05,.05,2.35,x-.62,yq+1.0,z1-1.17));for(let i=0;i<=14;i++)qat.push(Q(QR,.03,.95,.03,-W2+.1,H+.1,-1.2-i*.62));qat.push(Q(QR,.05,.05,8.8,-W2+.1,H+1.05,-5.5),Q(QR,.05,.05,8.8,-W2+.1,H+.55,-5.5))}
  /* ---------- Yo'lak, qizil bordyur, ustunchalar ---------- */
  for(const[x0,x1]of[[-W2-2.3,DX0-.32],[DX1+.32,W2+.5]])qat.push(Q('#a7a49d',x1-x0,.13,1.5,(x0+x1)/2,0,.8),Q('#b3262a',x1-x0,.15,.12,(x0+x1)/2,0,1.6));qat.push(Q('#a7a49d',2.2,.13,D,-W2-1.2,0,-D/2),Q('#b3262a',.12,.15,D+1.6,-W2-2.32,0,-D/2+.8));
  const ust=(x,z,y=.13)=>qat.push(S(SAR,.095,1.05,x,y,z,14),S(SAR,.05,.05,x,y+1.05,z,14,.095),S('#17191c',.098,.10,x,y+.80,z,14),S('#17191c',.098,.10,x,y+.60,z,14),Q('#6d7277',.30,.03,.30,x,y,z));
  for(const[x,z]of[[DX0-.75,.75],[DX0-1.6,.75],[DX1+.75,.75],[2.95,1.1],[4.9,1.1],[-W2-1.9,-3.9],[-W2-1.9,-7.2],[-W2-1.9,.6]])ust(x,z);
  /* ---------- Zal ichi: devor, pol, shift ---------- */
  const IK='#8d9093';ichB.push(devor([IX0,IZ],[1,0],[0,1],IX1-IX0,0,HB,IK),devor([IX0,-.2],[0,-1],[1,0],-IZ-.2,0,HB,IK),devor([IX1,-.2],[0,-1],[-1,0],-IZ-.2,0,HB,IK),devor([IX0,-.22],[1,0],[0,-1],DX0-IX0,0,HB,IK),devor([DX1,-.22],[1,0],[0,-1],IX1-DX1,0,HB,IK),devor([DX0,-.22],[1,0],[0,-1],DX1-DX0,DH-.3,HB,IK));
  {const z=IZ+.012,y=2.62;ich.push(Q(QR,3.0,.24,.01,IX0+1.5,y+.42,z),Q(QR,IX1-IX0-3.6,.24,.01,(IX0+3.6+IX1)/2,y,z));const g=new T.BoxGeometry(.78,.24,.01).rotateZ(-.61).translate(IX0+3.28,y+.33,z);ich.push(rang(g,QR));for(const[x,s]of[[IX0+.012,1],[IX1-.012,-1]])ich.push(Q(QR,.01,.24,-IZ-.3,x,y+.42,IZ/2))}
  {const t=tex(cv(1024,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#c41f22';for(let i=0;i<3;i++){g.beginPath();g.moveTo(30+i*66,222);g.lineTo(76+i*66,222);g.lineTo(166+i*66,34);g.lineTo(120+i*66,34);g.fill()}g.fillStyle='#e6e8ea';g.font='italic 900 170px Archivo,"Arial Black",Arial,sans-serif';g.textBaseline='middle';g.fillText('AVTO SERVIS',318,h/2+6,690)}),{clamp:1}),o=mesh(new T.PlaneGeometry(4.6,1.15),std({map:t,transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},inE),0);o.position.set(KX,3.42,IZ+.02)}
  {const c='#26282c',cx=(IX0+IX1)/2,w=IX1-IX0;ich.push(Q('#1e2023',w,.08,-IZ,cx,HB,IZ/2));for(let i=0;i<52;i++)ich.push(Q('#2a2d31',.09,.03,-IZ-.2,IX0+.14+i*.247,HB-.03,IZ/2));for(let i=0;i<4;i++)ich.push(Q(c,w,.26,.16,cx,HB-.29,-2-i*3.4));for(const x of[IX0+3.2,KX,IX1-3.2])ich.push(Q(c,.12,.14,-IZ-.2,x,HB-.17,IZ/2));for(const z of[-5.4,-8.8,-12.2])for(const x of[IX0+.09,IX1-.09])ich.push(Q('#33373c',.18,HB,.2,x,0,z));
   for(const x of[IX0+2.4,KX,IX1-2.4])for(const z of[-2.8,-6.4,-10.2]){ich.push(Q('#c9cdd1',.24,.05,1.5,x,HB-.52,z),Q('#33373c',.02,.24,.02,x,HB-.48,z-.5),Q('#33373c',.02,.24,.02,x,HB-.48,z+.5));for(const e of[-.06,.06])nur.push(rang(new T.BoxGeometry(.055,.05,1.46).translate(x+e,HB-.545,z),'#fff'))}}
  // pol: silliq beton, sariq chiziqlar, kirishda ogohlantiruvchi yo'l va panjara
  {const w=IX1-IX0,d=-IZ,t=tex(cv(1024,1088,(g,a,b)=>{const r=rng(3),X=x=>(x-IX0)/w*a,Z=z=>(z-IZ)/d*b;g.fillStyle='#74777a';g.fillRect(0,0,a,b);for(let i=0;i<9000;i++){const v=96+r()*50|0;g.fillStyle=`rgba(${v},${v+2},${v+5},.35)`;g.fillRect(r()*a,r()*b,1+r()*4,1+r()*2)}for(let i=0;i<26;i++){const x=r()*a,y=r()*b,R=40+r()*120,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,r()<.5?'rgba(46,48,50,.26)':'rgba(150,154,158,.20)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-R,y-R,R*2,R*2)}g.strokeStyle='rgba(40,42,44,.8)';g.lineWidth=3;for(const x of[KX]){g.beginPath();g.moveTo(X(x),0);g.lineTo(X(x),b);g.stroke()}for(const z of[-4.6,-9.2]){g.beginPath();g.moveTo(0,Z(z));g.lineTo(a,Z(z));g.stroke()}
     const S1='#d9a21a';g.strokeStyle=S1;g.lineWidth=10;g.beginPath();g.moveTo(X(-5.9),Z(-1.4));g.lineTo(X(-5.2),Z(-12.2));g.moveTo(X(.9),Z(-1.4));g.lineTo(X(.2),Z(-12.2));g.moveTo(X(IX0),Z(-1.4));g.lineTo(X(IX1),Z(-1.4));g.stroke();g.save();g.beginPath();g.rect(0,Z(-1.36),a,Z(-.72)-Z(-1.36));g.clip();g.fillStyle=S1;for(let i=-1;i<22;i++){g.beginPath();g.moveTo(i*64,Z(-.72));g.lineTo(i*64+34,Z(-.72));g.lineTo(i*64+78,Z(-1.36));g.lineTo(i*64+44,Z(-1.36));g.fill()}g.restore();g.fillStyle='#1b1d20';g.fillRect(0,Z(-.52),a,Z(-.26)-Z(-.52));g.fillStyle='#5a5f65';for(let i=0;i<120;i++)g.fillRect(i*8.6,Z(-.50),3,Z(-.28)-Z(-.50))}),{clamp:1}),m=std({map:t,roughness:.34,envMapIntensity:.4},inE);m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;const o=mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),m,0);o.position.set((IX0+IX1)/2,.035,IZ/2)}
  // orqa devordagi ish stoli va asboblar taxtasi (ko'chadan ham ko'rinadi)
  ich.push(Q('#1d1f22',.05,.85,.6,-5.0,0,-13.2),Q('#1d1f22',.05,.85,.6,.05,0,-13.2),Q('#a9773f',5.3,.07,.72,KX,.86,-13.2),Q('#26292d',3.7,1.15,.05,KX+.2,1.06,-13.54));for(const x of[-4.4,-.9,-.05])for(let i=0;i<4;i++)ich.push(Q(QR,.86,.19,.6,x,.03+i*.205,-13.2),Q('#c9cdd1',.5,.02,.03,x,.16+i*.205,-12.89));
  /* ---------- Yig'ish ---------- */
  mesh(mergeGeometries(bp),M.b);mesh(mergeGeometries(qat),M.q);mesh(mergeGeometries(ichB),M.ib,0);mesh(mergeGeometries(ich),M.i,0);
  const L=new T.MeshStandardMaterial({color:0xffffff,emissive:0xf2f6ff,emissiveIntensity:2});const nr=nur.map(g=>rang(g,'#fff')),oy=nr.splice(0,win.length+2),gl=new T.MeshStandardMaterial({color:0x141c24,roughness:.12,metalness:.35,envMapIntensity:1.3,emissive:0xcfe0ff,emissiveIntensity:.10});W.words&&(W.jwin??=[]).push(gl);mesh(mergeGeometries(oy),gl,0);mesh(mergeGeometries(nr),L,0);
  const my=new T.MeshStandardMaterial({color:0xff9a10,emissive:0xff8a00,emissiveIntensity:2.2,transparent:true,opacity:.92,roughness:.15}),mo=mesh(new T.CylinderGeometry(.155,.17,.42,18).translate((DX0+DX1)/2,DH+.42+1.3+.37,.16),my,0);G.userData.mayoq=my;
  if(am){const g=new T.PlaneGeometry(W2*2+5,16).rotateX(-Math.PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*3,u.getY(i)*2);const o=mesh(g,am,0);o.position.set(-.8,.012,7.7);const y=Q('#4a4c50',DX1-DX0+2.4,.05,8.9,(DX0+DX1)/2,.03,9.75);const k=mesh(y,M.q,0);k.receiveShadow=true}
  return G}
/** services.js shu yerdan chaqiradi: b - moykaning mahalliy o'qlari */
export function buildServis(W,s,b,{lampAt,am}){
  const G=binoYasa(W,{am}),p=b.L(SX,0),c=Math.cos(s.a),n=Math.sin(s.a),L=(x,z)=>b.L(SX+x,z),Hd=(x,z)=>Math.atan2(-x*n+z*c,x*c+z*n);
  G.position.x=SX;b.g.add(G);
  const col=(x,z,w,d,h)=>b.col(SX+x,z,w,d,h);col(-7.9,-.1,1.4,.2,8);col((DX1+W2)/2,-.1,(W2-DX1)/2,.2,8);col(-9.1,-7,.25,7.2,8);col(9.2,-7,.2,7.2,8);col(0,-14.0,9.3,.45,8);col(4.1,-7,.2,7,8);col(-W2-1.35,-6,.7,5.2,8);col(KX-1.85,KZ,.3,.32,3);col(KX+1.85,KZ,.3,.32,3);col(KX,-13.2,2.7,.45,1.2);/* darvoza: faqat navbati kelgan mashina kiradi (ish paytida o'yinchi to'siqlarsiz yuradi) */col(KX,.42,(DX1-DX0)/2,.08,1.15);for(const x of[DX0-.75,DX0-1.6,DX1+.75,2.95,4.9])col(x,.75,.12,.12,1);
  const lq=[.80,.84,.92];for(const[x,z,r]of[[KX,-3,8],[KX,-8,9],[-6.5,-11,7],[1.4,-11,7]])lampAt(b,SX+x,z,r,lq);lampAt(b,SX+KX,3.5,9,[.62,.60,.56]);lampAt(b,SX+6,3,9,[.55,.50,.42]);lampAt(b,SX-9,3,8,[.5,.46,.38]);
  W.servis={x:p[0],z:p[1],a:s.a,L,Hd}}
// shu hovliga daraxt va buta tushmaydi
export const servisYer=W=>{const s=W.sites?.find(q=>q.gta);if(!s)return()=>false;const c=Math.cos(s.a),n=Math.sin(s.a);return(x,z)=>{const X=x-s.x,Z=z-s.z;if(X*X+Z*Z>70*70)return false;const u=X*c-Z*n-SX,v=X*n+Z*c;return u>-14&&u<11&&v>-18&&v<16}};

/* ---------- O'yin bilan bog'lanish: ish jarayoni yaqinlashganda yuklanadi, uzoqlashganda bo'shatiladi ----------
   Servisga bir vaqtda bitta mashina kiradi. Har o'yinchi o'z holatini 39-o'rinda yuboradi: 1 - kirmoqchi, 2 - ichkarida, 3 - navbatda.
   Qiymat har 4 soniyada o'zgarib turadi (yurak urishi): o'yinchi chiqib ketsa, aloqasi uzilsa yoki sahifani yopib qo'ysa, 14 soniyadan keyin hisobdan chiqadi. */
const HOLI=14e3,NAV_KUT=20,TANLASH=60;
export function makeServis(G){const Mo=G.W.servis,X={on:false,st1:'in',fast:0,band:null};if(!Mo)return{on:false,tick(){},act(){return null},cam(){},end(){},skip(){},zona(){return false},belgi(){return null}};let I=null,yuk=0,xato=0;const{P,F,net}=G,g=Mo.L(KX,5.2);X.kirish=g;
  const N=X.N={h:0,t:0,kut:0,chaq:0,y:0};let ay='',nt=0,yo=0;const B0=Mo.L(0,0),B1=Mo.L(1,0),B2=Mo.L(0,1);
  const mah=X.mah=(x,z)=>{const a=x-B0[0],b=z-B0[1];return[a*(B1[0]-B0[0])+b*(B1[1]-B0[1]),a*(B2[0]-B0[0])+b*(B2[1]-B0[1])]},soat=()=>Math.floor(net()?.clock()??0)%4000-2000,oldin=(a,b)=>((a-b+6000)%4000)-2000;
  // servis oldidagi maydon: bu yerda o'yinchilar mashinasi bir-biriga to'siq emas (game.js), hech kim qisilib qolmaydi
  X.zona=(x,z)=>{if(Math.abs(x-Mo.x)>34||Math.abs(z-Mo.z)>34)return false;const[u,v]=mah(x,z);return u>-14&&u<13&&v>-14.5&&v<18.5};
  const boshqa=()=>{const n=net();if(!n)return[];const t=performance.now(),L=[];for(const p of n.pl.values())if(p.srv&&p.srv.h&&t-p.srv.k<HOLI)L.push(p);return L};
  const hisob=()=>{const id=net()?.id??0,L=boshqa();X.band=L.find(p=>p.srv.h==2)||L.find(p=>p.srv.h==1&&(N.h!=1||p.id<id))||null;const Q=L.filter(p=>p.srv.h==3);X.oldda=Q.filter(p=>N.h!=3||(oldin(p.srv.t,N.t)||p.id-id)<0).length;X.ortda=Q.length};
  X.belgi=()=>N.h?[39,Math.round(P.x/200)*200,Math.round(P.z/200)*200,N.t/1000,N.h,Math.floor(N.y/4)%50]:null;
  const holat=h=>{N.h=h;N.kut=N.chaq=0;if(h)N.t=soat()};
  // ishchi bir gapni har kelishda bir marta aytadi, bosilganda esa qayta
  const degin=(k,qayta)=>{if(ay==k&&!qayta||G.gapda())return;ay=k;G.gapir([SERV[k]],{at:Mo.L(-4.6,.6)})};
  const yukla=()=>{if(I||yuk)return;yuk=1;import('./servis_ish.js').then(async m=>{const i=m.makeIsh(G,X);try{await G.tayyor?.()}catch{}I=i;yuk=0}).catch(e=>{yuk=0;xato=8;console.error(e)})};
  const pulKam=()=>G.save.money<ENGARZON,uz=()=>Math.hypot(g[0]-P.x,g[1]-P.z),
    kir=()=>{N.h=0;ay='';X.on=true;X.fast=0;X.bitti=0;X.st1='in';holat(2);I.boshla()},
    // yaqinda boshqa o'yinchi bo'lsa, oldin joy band qilinadi: ikki kishi birga bossa, bittasi navbatda qoladi
    boshla=()=>{if(X.on||N.h==1)return;if(!I){yukla();G.toast('Servis tayyorlanmoqda, bir soniya kuting.');return}hisob();if(pulKam())return degin('kam',1);if(X.band||X.oldda)return navbat();const n=net(),q=n&&[...n.pl.values()].some(p=>p.d<150);if(!q)return kir();holat(1);N.kut=1.1},
    navbat=()=>{const t=N.t,h=N.h;if(h!=3){holat(3);if(h==1)N.t=t}degin('band',1)},chiq=()=>{holat(0);ay='band'};
  X.act=()=>{if(F.on||uz()>11)return null;if(N.h==1)return{t:'Darvoza ochilmoqda',f(){}};if(pulKam())return{t:'Avto servis: kamida 100 000 so‘m kerak',f:()=>degin('kam',1)};if(N.h==3)return{t:`Navbat: ${X.oldda+1}-o‘rindasiz. Navbatdan chiqish`,f:chiq};if(X.band||X.ortda)return{t:X.band?'Servis band: navbatga turish':'Avto servis: navbatga turish',f:navbat};return{t:'Avto servis: kirish',f:boshla}};
  X.skip=()=>{if(X.st1!='go')return;X.fast=X.fast?0:1;G.toast(X.fast?'Ish tezlashtirildi':'Odatdagi tezlik')};
  const navbatT=dt=>{hisob();const d=uz(),tur=!F.on&&Math.abs(P.v)<1,erk=G.erkin();
    if(N.h==1){if(d>14||!erk||F.on)holat(0);else if(X.band)navbat();else if((N.kut-=dt)<=0)kir();return}
    if(N.h==3){if(d>45||!erk||pulKam())return holat(0);if(!X.band&&!X.oldda&&I){if(!N.chaq){N.chaq=NAV_KUT;ay='';degin('navb');if(d>11)G.toast('Servisda navbatingiz keldi, darvoza oldiga keling')}N.chaq-=dt;/* chaqiriq aytib bo'lingach o'zi kiradi */if(tur&&d<11&&N.chaq<NAV_KUT-2.6){N.h=1;N.kut=1.1;N.chaq=0}else if(N.chaq<=0){holat(0);G.toast('Navbatingiz o‘tib ketdi. Kirish uchun darvoza oldiga qaytib keling.')}}else N.chaq=0;return}
    if(d>24)ay='';else if(d<11&&tur&&erk){if(pulKam())degin('kam');else if(X.band)degin('band')}};
  X.tick=dt=>{const M=F.on?F:P,D=Math.hypot(Mo.x-M.x,Mo.z-M.z);N.y+=dt;if(xato>0)xato-=dt;if(D<95&&!xato)yukla();else if(D>190&&I&&!X.on){I.off();I=null}
    X.mijoz=!X.on&&!F.on&&Math.abs(P.v)<1&&uz()<11;if(D<95||N.h){if((nt-=dt)<0||N.h==1){const q=.25-Math.min(0,nt);nt=.25;if(!X.on)navbatT(N.h==1?dt:q);else hisob()}
      // zalda qolib ketgan mashina (sahna uzilgan bo'lsa) tashqariga qo'yiladi
      if(!X.on&&!F.on&&(yo-=dt)<0){yo=.5;const[u,v]=mah(P.x,P.z);if(u>IX0-.3&&u<IX1+.3&&v<-.4&&v>IZ&&G.erkin())tashqari()}}else X.band=null;
    if(!I)return;I.qadam(dt*(X.on&&X.fast&&X.st1=='go'?3.2:1),M,D);
    // kutayotganlar bo'lsa, tanlash oynasi ochiq qolib ketmaydi
    if(X.on&&X.ortda&&I.sur()&&I.jim>TANLASH){G.toast('Boshqalar kutyapti, tanlash vaqti tugadi.');I.yop()}
    if(X.on&&X.bitti)tugat(1)};
  const tashqari=()=>{const p=Mo.L(KX+5,9.4);P.x=P.ox=p[0];P.z=P.oz=p[1];P.h=Mo.Hd(-1,0);P.vx=P.vz=P.v=P.st=0;P.y=0};
  X.cam=n=>I?.cam(n);
  const tugat=ok=>{X.on=false;holat(0);X.bye=ok?6:0;I?.tugat(ok);if(!ok)tashqari();G.cine(false);document.body.classList.remove('wash');if(F.on)G.getIn();G.done()};
  X.end=()=>{if(X.on)tugat(0);holat(0)};Object.defineProperty(X,'I',{get:()=>I});return X}
/** Moyka va servis o'yinga bitta obyekt bo'lib ko'rinadi */
export const ulash=(a,b)=>({fov:60,a,b,get on(){return a.on||b.on},get yuv(){return a.on},get w(){return a.w},get st(){return b.on?b.st1:a.st},get fast(){return b.on?b.fast:a.fast},skip(){(b.on?b:a).skip()},act(){return b.act()||a.act()},piyoda(){return a.piyoda()},tick(dt,s){a.tick(dt,s);b.tick(dt)},dirtTick:dt=>a.dirtTick(dt),cam(n){(b.on?b:a).cam(n)},end(){a.end();b.end()}});
