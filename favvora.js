// Favvora maydoni: yodgorlik, vokzal, Lokomotiv mehmonxonasi, Milliy pochta, g'ishtli uylar va do'konlar qatori.
// O'rni va o'lchami OpenStreetMap bo'yicha, ko'rinishi o'yin egasi yuborgan rasmlarga qarab o'zimiz chizgan (2026-yil dekabr).
import * as T from 'three';
import {JOYLAR as PL} from './malumot.js';
import {geo} from './models.js';
import {U,MOB,std,cv,lcv,tex,rng} from './util.js';
import {parkedCars} from './car.js';
import {branch,firCards} from './yangiyil.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const PI=Math.PI,RD=PI/180;
export const FX=374,FZ=896;
// binolar: x,z - markaz, a - burchak (old tomoni mahalliy +z), w,d - yer band qiladigan to'rtburchak [x0,x1,z0,z1]
const S={vok:{x:259,z:858,a:28*RD,r:[-31,31,-9,18]},hot:{x:302,z:843,a:20.6*RD,r:[-12,12,-12,15]},poch:{x:362.5,z:811.5,a:19.5*RD,r:[-34,34,-13,19]},
  gisht:{x:467.5,z:906,a:-124*RD,r:[-63,63,-27,42]},savdo:{x:302.5,z:951.5,a:201.2*RD,r:[-27,27,-13,17]},qator:{x:366,z:966,a:109*RD,r:[-16,16,-6,10]},burch:{x:342,z:941,a:149*RD,r:[-12,12,-6,9]}};
const lok=(s,x,z)=>[s.x+x*Math.cos(s.a)+z*Math.sin(s.a),s.z-x*Math.sin(s.a)+z*Math.cos(s.a)];
// shu joylarga boshqa bino va daraxt tushmasligi uchun doiralar
export function planFav(){const F=[];for(const k in S){const[x0,x1,z0,z1]=S[k].r,r=7,nx=Math.max(1,Math.round((x1-x0-2*r)/9)),nz=Math.max(1,Math.round((z1-z0-2*r)/9));for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const[x,z]=lok(S[k],x0+r+(x1-x0-2*r)*i/nx,z0+r+(z1-z0-2*r)*j/nz);F.push({x,z,r})}}F.push({x:320,z:822,r:12},{x:331,z:838,r:13},{x:347,z:836,r:12});return F}

const nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal'&&k!='uv')g.deleteAttribute(k);return g};
const bx=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z);
const cyl=(a,b,h,x,y,z,n=10)=>new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z);
const pl=(w,h,x,y,z,ry=0)=>{const g=new T.PlaneGeometry(w,h);if(ry)g.rotateY(ry);return g.translate(x,y+h/2,z)};
const beam=(a,b,r,n=4)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),g=new T.CylinderGeometry(r,r,L,n,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()));A.add(B).multiplyScalar(.5);return g.translate(A.x,A.y,A.z)};
// devor bo'yicha metr hisobidagi rasm koordinatasi
const uvm=(g,kx,ky=kx)=>{g=nq(g);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i)),Z=Math.abs(n.getZ(i));if(Y>X&&Y>Z)u.setXY(i,p.getX(i)/kx,p.getZ(i)/kx);else{const s=X>Z?p.getZ(i):p.getX(i);u.setXY(i,s/kx,p.getY(i)/ky)}}return g};
const arc=(s,w,h)=>{s.moveTo(-w,0);s.lineTo(-w,h-w);s.absarc(0,h-w,w,PI,0,true);s.lineTo(w,0);s.lineTo(-w,0);return s};
const archG=(w,h,x,y,z)=>new T.ShapeGeometry(arc(new T.Shape(),w/2,h),14).translate(x,y,z);
const archR=(w,h,t,d,x,y,z)=>{const s=arc(new T.Shape(),w/2+t,h+t);s.holes.push(arc(new T.Path(),w/2,h));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:14}).translate(x,y,z)};
const ram=(w,h,iw,ih,d,x,y,z)=>{const s=new T.Shape([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(p=>new T.Vector2(...p)));s.holes.push(new T.Path([[-iw/2,0],[-iw/2,ih],[iw/2,ih],[iw/2,0]].map(p=>new T.Vector2(...p))));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(x,y,z)};

/* ---- Yozuvlar: hammasi ikkita rasmda (harflar va taxtalar), shuning uchun telefonda ham yengil ---- */
const AR='"Arial Black",Arial,sans-serif',KO='#22507f';
const HARF=[['NAMANGAN',KO,7.2],['VOKZAL',KO,5.2],['MILLIY',KO,4],['POCHTA',KO,4.4],['OPERATORI',KO,6.6],['HOTEL',KO,3.6],['LOKOMOTIV',KO,6.4],['UZPOST','#1d3f8f',5],['TECNO','#2f62d0',4.4],['Park','#2f62d0',3],['MOBIL SAVDO','#2f62d0',7.4]];
const gul=(g,x,y,r)=>{for(let k=0;k<8;k++){g.save();g.translate(x,y);g.rotate(k*PI/4);g.fillStyle=k%2?'#f2d21f':'#e3b80f';g.beginPath();g.ellipse(0,-r*.6,r*.26,r*.45,0,0,7);g.fill();g.restore()}g.fillStyle='#fff3a0';g.beginPath();g.arc(x,y,r*.28,0,7);g.fill()};
const tel=(g,x,y,w,h,c)=>{g.fillStyle='#17191d';g.beginPath();g.roundRect(x,y,w,h,w*.16);g.fill();const q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,c[0]);q.addColorStop(1,c[1]);g.fillStyle=q;g.beginPath();g.roundRect(x+3,y+3,w-6,h-6,w*.13);g.fill()};
const T1=(g,t,x,y,s,c,al='left',w='800')=>{g.fillStyle=c;g.font=`${w} ${s}px ${AR}`;g.textAlign=al;g.textBaseline='middle';g.fillText(t,x,y)};
// taxtalar: [kenglik, balandlik, chizish], 1024 x 1024 rasmda
const TAXTA={
 gul:[384,128,g=>{g.fillStyle='#0d1f18';g.fillRect(0,0,384,128);for(let i=0;i<26;i++){g.fillStyle=['#2c6a3c','#3d8a4c','#5d9ad0'][i%3];g.beginPath();g.ellipse((i*83)%384,(i*47)%128<64?(i*13)%26:128-(i*11)%26,9,4,i,0,7);g.fill()}for(const[x,y,r]of[[34,70,30],[84,28,20],[192,18,17],[300,28,20],[350,70,30],[100,112,16],[284,112,16]])gul(g,x,y,r);T1(g,'NAMANGAN',192,62,34,'#fff','center');T1(g,'FLOWER FESTIVAL',192,92,18,'#fff','center')}],
 honor:[320,128,g=>{g.fillStyle='#15171b';g.fillRect(0,0,320,128);T1(g,'HONOR',160,68,66,'#fff','center')}],
 h1:[256,128,g=>{g.fillStyle='#f1f1ef';g.fillRect(0,0,256,128);T1(g,'HONOR',22,26,20,'#22252a');g.fillStyle='#1b1d21';g.beginPath();g.roundRect(150,38,52,58,14);g.fill();g.fillRect(162,20,28,92);g.fillStyle='#3b5f86';g.beginPath();g.roundRect(157,45,38,44,9);g.fill()}],
 h2:[256,128,g=>{const q=g.createLinearGradient(0,0,256,128);q.addColorStop(0,'#f4f2f0');q.addColorStop(1,'#eec9c2');g.fillStyle=q;g.fillRect(0,0,256,128);T1(g,'HONOR',20,30,20,'#22252a');tel(g,150,22,40,86,['#cfd8e6','#7f93b4']);tel(g,196,30,40,86,['#e6c2b4','#b06a58']);g.strokeStyle='#d8574a';g.lineWidth=5;g.beginPath();g.moveTo(0,118);g.quadraticCurveTo(120,60,256,120);g.stroke()}],
 qizil:[256,128,g=>{g.fillStyle='#b9202a';g.fillRect(0,0,256,128);g.fillStyle='#e23b42';for(const[x,y,r]of[[60,90,46],[190,30,38]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}T1(g,'TELEFONLAR',128,64,30,'#fff','center')}],
 oq:[256,128,g=>{g.fillStyle='#f4f4f2';g.fillRect(0,0,256,128);T1(g,'SMARTFONLAR',20,30,20,'#22252a');tel(g,60,48,34,70,['#2a2f3a','#5a6f8c']);tel(g,104,48,34,70,['#e8e4dc','#b8b2a6']);tel(g,148,48,34,70,['#5a4a78','#9c86c0'])}],
 tecno:[256,128,g=>{g.fillStyle='#1f3fb0';g.fillRect(0,0,256,128);T1(g,'TECNO',128,66,48,'#fff','center')}],
 camon:[256,128,g=>{g.fillStyle='#eef1ef';g.fillRect(0,0,256,128);T1(g,'TECNO',20,26,20,'#1f3fb0');g.save();g.translate(150,70);g.rotate(-.35);tel(g,-22,-44,44,88,['#2f8f7a','#125044']);g.restore();g.save();g.translate(205,74);g.rotate(.2);tel(g,-20,-42,40,84,['#3aa58c','#1a6152']);g.restore()}],
 cosco:[256,64,g=>{g.fillStyle='#e9eef0';g.fillRect(0,0,256,64);T1(g,'COSCO',128,24,28,'#1d4f8f','center');g.fillStyle='#2b7f9a';g.fillRect(0,44,256,20)}],
 eshik:[128,128,g=>{g.fillStyle='#20262b';g.fillRect(0,0,128,128);const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#5a7584');q.addColorStop(1,'#2a3a44');g.fillStyle=q;g.fillRect(6,6,56,122);g.fillRect(66,6,56,122);g.fillStyle='#d9dde0';g.fillRect(56,60,4,30);g.fillRect(68,60,4,30)}],
 yol:[160,256,g=>{g.fillStyle='#1c2f66';g.fillRect(0,0,160,256);for(let i=0;i<6;i++){g.fillStyle='rgba(255,255,255,.12)';g.fillRect(8,10+i*41,144,34);T1(g,['KASSALAR','POYEZDLAR','KUTISH ZALI','CHIQISH','TAKSI','MEHMONXONA'][i],14,27+i*41,15,'#fff');T1(g,i%2?'→':'↑',138,27+i*41,20,'#fff','center')}}],
 vok:[256,64,g=>{g.fillStyle='#f4f4ef';g.fillRect(0,0,256,64);g.lineWidth=5;g.strokeStyle='#1b1d20';g.strokeRect(4,4,248,56);T1(g,'VOKZAL',134,34,38,'#1b1d20','center')}],
 // yo'l bo'yidagi katta taxta: rasmdagi bank reklamasi o'rniga shahar tabrigi
 katta:[512,256,g=>{const q=g.createLinearGradient(0,0,512,256);q.addColorStop(0,'#3a2a86');q.addColorStop(1,'#2a2550');g.fillStyle=q;g.fillRect(0,0,512,256);T1(g,'NAMANGAN',26,62,56,'#fff');T1(g,'GULLAR SHAHRI',26,124,44,'#fff');g.fillStyle='#fff';g.beginPath();g.roundRect(26,166,280,42,9);g.fill();T1(g,'XUSH KELIBSIZ!',40,188,28,'#2a2550');for(const[x,y,r]of[[430,86,52],[462,180,34],[380,190,28]])gul(g,x,y,r)}],
 ekran:[128,64,g=>{g.fillStyle='#1b1d21';g.fillRect(0,0,128,64);g.fillStyle='#24272d';for(let i=0;i<8;i++)g.fillRect(i*16,0,1,64);for(let i=0;i<4;i++)g.fillRect(0,i*16,128,1)}],
 pochta:[256,64,g=>{g.fillStyle='#f4f2ee';g.fillRect(0,0,256,64);T1(g,'POCHTA BANK',128,34,28,'#c22c34','center')}],
 dokon1:[256,64,g=>{g.fillStyle='#e2a531';g.fillRect(0,0,256,64);T1(g,'OSHXONA',128,34,34,'#5a2a10','center')}],
 dokon2:[256,64,g=>{g.fillStyle='#e8ebee';g.fillRect(0,0,256,64);T1(g,'SAVDO MARKAZI',128,34,26,'#26405f','center')}],
 dokon3:[256,64,g=>{g.fillStyle='#23272d';g.fillRect(0,0,256,64);T1(g,'KIYIMLAR',128,34,32,'#f1f1ee','center')}]};
const joyla=(L,W,gap)=>{const o={};let x=0,y=0,h=0;for(const[k,w,q]of L){if(x+w>W){x=0;y+=h+gap;h=0}o[k]=[x,y,w,q];x+=w+gap;h=Math.max(h,q)}o._=y+h;return o};
const HP=joyla(HARF.map(([t,,r])=>[t,Math.round(r*96),96]),1024,4),TP=joyla(Object.entries(TAXTA).sort((a,b)=>b[1][1]-a[1][1]).map(([k,v])=>[k,v[0],v[1]]),1024,4);
const qirq=(P,k,W,H,g)=>{const[x,y,w,h]=P[k],u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(x+1+u.getX(i)*(w-2))/W,1-(y+1+(1-u.getY(i))*(h-2))/H);return g};
const HH=1024,TH2=1024;
export const harf=(t,h,x,y,z,ry=0,qat=3)=>{const w=HP[t][2]/96*h,o=[];for(let i=0;i<qat;i++)o.push(qirq(HP,t,1024,HH,new T.PlaneGeometry(w,h).translate(0,h/2,-i*.07).rotateY(ry).translate(x,y,z)));return o};
export const taxta=(k,w,h,x,y,z,ry=0)=>qirq(TP,k,1024,TH2,pl(w,h,0,0,0).rotateY(ry).translate(x,y,z));

/* ---- Umumiy materiallar ---- */
function mats(W){const M={},r=rng(41);
  M.oq=std({map:tex(cv(256,256,g=>{g.fillStyle='#ece8dd';g.fillRect(0,0,256,256);for(let i=0;i<60;i++){g.fillStyle=r()<.5?'rgba(120,110,90,.035)':'rgba(255,255,255,.10)';g.fillRect(r()*256,(r()*4|0)*64,40+r()*70,64)}g.fillStyle='rgba(120,112,96,.42)';for(let i=0;i<4;i++)g.fillRect(0,i*64,256,2.5);g.fillStyle='rgba(120,112,96,.20)';g.fillRect(64,0,1.5,128);g.fillRect(192,128,1.5,128)})),roughness:.6});
  M.och=std({color:0xf0ece2,roughness:.55});M.tosh=std({map:tex(cv(128,128,g=>{g.fillStyle='#7a4f42';g.fillRect(0,0,128,128);for(let i=0;i<900;i++){g.fillStyle=['#8c6152','#66402f','#96705f','#5a372c'][r()*4|0];g.fillRect(r()*128,r()*128,2,2)}g.fillStyle='rgba(30,15,10,.45)';g.fillRect(0,0,128,2);g.fillRect(0,64,128,2);g.fillRect(0,0,2,64);g.fillRect(64,64,2,64)})),roughness:.45});
  M.naq=std({map:tex(cv(128,128,g=>{g.fillStyle='#8f8790';g.fillRect(0,0,128,128);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=['#9c949c','#837b86','#a59da0','#7a7480'][r()*4|0];g.beginPath();g.moveTo(x*16+8,y*16);g.lineTo(x*16+16,y*16+8);g.lineTo(x*16+8,y*16+16);g.lineTo(x*16,y*16+8);g.fill()}})),roughness:.7});
  // ko'k oyna: 4 x 4 katak, har biri 1,2 x 1,8 m
  const L=lcv(256,384),C=cv(256,384,g=>{const l=L.getContext('2d'),q=rng(7);l.fillStyle='#000';l.fillRect(0,0,256,384);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=q();g.fillStyle=`rgb(${84+v*36|0},${120+v*36|0},${134+v*34|0})`;g.fillRect(x*64,y*96,64,96);const s=g.createLinearGradient(x*64,y*96,x*64+64,y*96+96);s.addColorStop(0,'rgba(190,220,235,.28)');s.addColorStop(.5,'rgba(190,220,235,0)');g.fillStyle=s;g.fillRect(x*64,y*96,64,96);if(q()<.4){l.fillStyle=q()<.6?'#ffd9a0':'#e6ecff';l.globalAlpha=.35+q()*.5;l.fillRect(x*64+3,y*96+3,58,90);l.globalAlpha=1}}g.fillStyle='#24414f';for(let i=0;i<4;i++){g.fillRect(i*64,0,3,384);g.fillRect(0,i*96,256,3)}});
  M.oyna=W.stGlass=new T.MeshStandardMaterial({map:tex(C),roughness:.12,metalness:.25,emissive:0xffffff,emissiveMap:tex(L,{dep:C}),emissiveIntensity:0});
  const gi=(a,b)=>std({map:tex(cv(256,256,g=>{g.fillStyle=a;g.fillRect(0,0,256,256);const q=rng(9);for(let y=0;y<16;y++)for(let x=-1;x<8;x++){const v=(q()*30-15)|0;g.fillStyle=`rgb(${b.map(c=>c+v).join()})`;g.fillRect(x*32+(y%2)*16+1,y*16+1,30.5,14.5)}})),roughness:.88});
  M.sariq=gi('#a58a63',[190,162,122]);M.qizil=gi('#6d342b',[140,78,66]);M.krem=std({color:0xe3cf9f,roughness:.75});M.tom=std({color:0x5a3634,roughness:.55,metalness:.2});M.kul=std({color:0xb9bac0,roughness:.8});
  M.qora=std({color:0x1c1f24,roughness:.45});M.temir=std({color:0xaeb3b7,roughness:.4,metalness:.55});M.alv=std({color:0xb0483e,roughness:.6});M.havo=std({color:0x9fc4cc,roughness:.5});M.kok=std({color:0x5fa3c0,roughness:.35,metalness:.15});M.buta=std({color:0x6d6a2a,roughness:1});M.archa=std({color:0x2c4631,roughness:1},{sn:.3});M.gisht=std({color:0x74402f,roughness:.9});M.igna=std({map:branch(0),alphaTest:.35,side:2,roughness:.95,color:0xd8e2d0},{sn:.3});
  // uy derazalari: chapda to'rtburchak, o'rtada keng, o'ngda ravoqli
  const L2=lcv(384,256),C2=cv(384,256,g=>{const l=L2.getContext('2d');l.fillStyle='#000';l.fillRect(0,0,384,256);const o=(x,w,ar,n)=>{const P=(m,q)=>{q.beginPath();if(ar){q.moveTo(x+m,126-m);q.lineTo(x+m,w/2);q.arc(x+w/2,w/2,w/2-m,PI,0);q.lineTo(x+w-m,126-m)}else q.rect(x+m,m,w-2*m,128-2*m);q.closePath();q.fill()};g.fillStyle='#e9e1cc';g.fillRect(x,0,w,128);g.fillStyle='#5b4a3c';P(5,g);const s=g.createLinearGradient(0,0,0,128);s.addColorStop(0,'#7f949d');s.addColorStop(1,'#39474f');g.fillStyle=s;P(11,g);g.fillStyle='rgba(235,228,212,.38)';g.fillRect(x+13,ar?w/2:14,w*.2,100-(ar?w/2-14:0));g.fillStyle='#5b4a3c';for(let i=1;i<n;i++)g.fillRect(x+w*i/n-3,ar?14:8,6,112);g.fillRect(x+8,ar?w/2-2:36,w-16,5);l.fillStyle='#ffd9a2';P(12,l);l.fillStyle='#000';for(let i=1;i<n;i++)l.fillRect(x+w*i/n-3,0,6,128)};const h=()=>{o(0,96,0,2);o(96,192,0,4);o(288,96,1,2)};h();g.translate(0,128);l.save();l.beginPath();l.rect(0,0,384,128);l.clip();h();l.restore()});
  M.der=std({map:tex(C2,{clamp:1}),roughness:.45,emissive:0xffffff,emissiveMap:tex(L2,{clamp:1,dep:C2}),emissiveIntensity:0});W.jwin.push(M.der);
  const hx=tex(cv(1024,HH,g=>{g.clearRect(0,0,1024,HH);for(const[t,c]of HARF){const[x,y,w,h]=HP[t];g.font=`800 92px ${AR}`;const k=(w-10)/g.measureText(t).width;g.save();g.translate(x+5,y+h/2+4);g.scale(k,1);g.textBaseline='middle';g.fillStyle=c;g.fillText(t,0,0);g.lineWidth=2.5;g.strokeStyle='rgba(220,236,250,.75)';g.strokeText(t,0,0);g.restore()}}),{clamp:1});
  M.harf=W.stSign=new T.MeshStandardMaterial({map:hx,transparent:true,alphaTest:.4,side:2,roughness:.5,emissive:0xffffff,emissiveMap:hx,emissiveIntensity:.6});
  const tx=tex(cv(1024,TH2,g=>{g.fillStyle='#ddd';g.fillRect(0,0,1024,TH2);for(const k in TAXTA){const[x,y,w,h]=TP[k];g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);TAXTA[k][2](g);g.restore()}}),{clamp:1});
  M.taxta=new T.MeshStandardMaterial({map:tx,roughness:.55,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.4});M.taxta.userData.em=.55;W.words.push(M.taxta);
  return M}
const UVK={oq:[4.8,4.8],tosh:[2.4,2.4],naq:[1.6,1.6],oyna:[4.8,7.2],sariq:[2,1.3],qizil:[2,1.3]};
const DR={d:[0,.25],k:[.25,.75],r:[.75,1]};

export function buildFavvora(W,{rand,scene,G,paver,asphalt,lowQ,near}){
  W.words??=[];const M=mats(W),q={},put=(m,g)=>(q[m]??=[]).push(nq(g));
  const pav=std({map:paver,roughness:.7},{wet:1}),asp=std({map:asphalt,roughness:.8,color:0xb0b1b6},{wet:1});for(const[m,f]of[[pav,1],[asp,1.5]]){m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=f}M.pav=pav;M.asp=asp;M.chiz=std({color:0xd8b640,roughness:.8});M.chiz.polygonOffset=true;M.chiz.polygonOffsetFactor=M.chiz.polygonOffsetUnits=-1;
  const joy=s=>{const mt=new T.Matrix4().makeRotationY(s.a).setPosition(s.x,0,s.z),L=(x,z)=>lok(s,x,z);return{L,P:(m,...a)=>{for(let g of a){if(UVK[m])g=uvm(g,...UVK[m]);put(m,g.applyMatrix4(mt))}},col:(x,z,w,d,h)=>{const[X,Z]=L(x,z);W.bAdd({x:X,z:Z,w:w/2,d:d/2,c:Math.cos(s.a),s:Math.sin(s.a),h})},lamp:(x,z,r=15,c=[1,.82,.58])=>{const[X,Z]=L(x,z);W.lamps.push({x:X,z:Z,c,r,hide:1,y:5})},
    yer:(m,x0,x1,z0,z1,k,y=.012)=>{const g=new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-PI/2).translate((x0+x1)/2,y,(z0+z1)/2),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,p.getX(i)/k,p.getZ(i)/k);put(m,g.applyMatrix4(mt))}}};
  const bosh=(o,x,z,r,k=1,m='buta')=>o.P(m,new T.IcosahedronGeometry(r,2).scale(1,.86*k,1).translate(x,r*.72*k,z));
  const bayroq=(o,x,y,z,h)=>{o.P('och',cyl(.05,.08,h,x,y,z,8));o.P('krem',new T.SphereGeometry(.13,8,6).translate(x,y+h,z))};

  /* ---- Temir yo'l vokzali ---- */
  {const o=joy(S.vok),{P}=o,y0=1.3;P('tosh',bx(59.6,y0,15.4,0,0,-1));P('oq',bx(59,11.2,12.5,0,y0,-1.6));
   for(const s of[-1,1]){const cx=s*20.5;P('oyna',pl(17.6,9.3,cx,y0,4.72));P('oq',bx(18,2.3,2.4,cx,10.5,5.3));P('och',bx(18.5,.3,2.9,cx,12.8,5.3),bx(18.3,.22,2.7,cx,11.0,5.3));
     for(let i=0;i<=5;i++)P('och',bx(.85,9.2,1.7,s*(11.9+i*3.42),y0,5.5));for(let i=0;i<5;i++)P('qora',bx(1.3,.26,.06,s*(13.6+i*3.42),11.75,6.52));
     // yon ravoqlar
     const bxx=s*8.3;P('oq',bx(6.4,12.9,8.6,bxx,y0,3.9),ram(6.4,12.9,4.7,11.1,.55,bxx,y0,8.2));P('och',bx(6.9,.35,9.7,bxx,14.2,4.1));P('naq',pl(4.7,11.1,bxx,y0,8.23));P('och',archR(2.5,8.6,.5,.42,bxx,y0,8.2));P('oyna',archG(2.5,8.6,bxx,y0,8.3))}
   P('oq',bx(10.6,14.9,9.6,0,y0,4.4),ram(10.6,14.9,7.9,13,.7,0,y0,9.2));P('och',bx(11.2,.4,11,0,16.2,4.6));P('naq',pl(7.9,13,0,y0,9.24));P('och',archR(5,10.6,.85,.55,0,y0,9.2));P('oyna',archG(5,10.6,0,y0,9.34));P('qora',bx(5,.16,.2,0,4.6,9.4),bx(2.9,2.9,.1,0,y0,9.42));P('temir',bx(1.25,2.6,.06,-.7,y0,9.5),bx(1.25,2.6,.06,.7,y0,9.5));P('oyna',pl(1.05,2.4,-.7,y0+.1,9.55),pl(1.05,2.4,.7,y0+.1,9.55));
   for(let i=0;i<6;i++)P('tosh',bx(13+i*.7,y0*(6-i)/6,2.6+i*.42,0,0,9.8+i*.21));
   P('harf',...harf('NAMANGAN',1.75,-20.5,13.45,5.6),...harf('VOKZAL',1.6,.2,16.95,8.6),...harf('NAMANGAN',1.4,19.5,13.45,5.6));for(const[x,w,y,z]of[[-20.5,12,13.1,5.4],[.2,8,16.6,8.4],[19.5,9.6,13.1,5.4]]){P('temir',bx(w,.08,.08,x,y+.33,z));for(let i=0;i<=8;i++)P('temir',bx(.05,.7,.05,x-w/2+i*w/8,y,z-.05))}
   bayroq(o,2.6,16.6,3,5.4);P('kok',pl(1.5,.3,3.4,21.4,3));P('och',pl(1.5,.3,3.4,21.1,3));P('yash',pl(1.5,.3,3.4,20.8,3));for(const x of[-15.4,-13.2,-11])bayroq(o,x,0,14.5,13.5);
   // orqa va yon derazalar
   for(let i=0;i<13;i++)P('oyna',pl(2.2,7,-27+i*4.5,3,-7.9,PI));for(const s of[-1,1])for(const z of[-5,-1])P('oyna',pl(2.2,7,s*29.55,3,z,s*PI/2));
   // ko'rsatkich taxta, qo'riqchi xonasi, butalar, oq to'siqlar
   P('och',bx(.35,3.9,.5,-22.6,0,15.5),bx(.35,4.4,.5,-20,0,15.5),bx(3,.35,.5,-21.3,3.9,15.5),bx(1.5,.35,.5,-19.4,4.3,15.5));P('taxta',taxta('yol',2.1,3.1,-21.3,.7,15.7),taxta('yol',2.1,3.1,-21.3,.7,15.3,PI));P('temir',bx(2.2,3.2,.3,-21.3,.65,15.5));
   P('och',bx(3.4,3.1,3,-28.6,0,15.4),bx(4,1,3.6,-28.6,3.1,15.4));P('havo',bx(3.9,.35,.06,-28.6,3.4,17.23));P('oyna',pl(2,1.5,-28.6,1.1,16.93));o.col(-28.6,15.4,3.4,3,4);
   for(const[x,r]of[[-24.8,1],[-16.8,1.5],[-6.6,1.25],[7.4,1.7],[13.5,1.4],[20,1.2]])bosh(o,x,13.6,r);for(const x of[-9.6,-8.6,-2.2,2.2,10.4])P('och',bx(.7,.85,.7,x,0,16.8));
   o.col(0,-1,59,15,13);o.col(0,6,23,7,14);o.col(-21.3,15.5,3,.6,4);for(const x of[-24,-12,0,12,24])o.lamp(x,13)}

  /* ---- Namangan Lokomotiv mehmonxonasi ---- */
  {const o=joy(S.hot),{P}=o,w=21.5,h=17.2;P('oq',bx(w-.8,h,w-.8,0,0,-.2));P('oyna',bx(w-.6,12.6,w-.6,0,3.9,-.15));P('och',bx(w+1.4,.7,w+2.6,0,3.3,.6));
   for(const s of[-1,1]){P('och',bx(8.7,2.3,w+1.6,s*7,h-.6,0),bx(9.2,.35,w+2.1,s*7,h+1.7,0));for(const x of[10.35,4.3])P('och',bx(x>5?.75:1.5,13.4,1.1,s*x,3.9,w/2-.3));for(const z of[-10.2,-3.6,3.6,10.2])P('och',bx(1.1,13.4,Math.abs(z)>9?.9:1.6,s*(w/2-.3),3.9,z));for(const x of[9.6,3.4])P('och',bx(1,3.4,1,s*x,0,w/2+1.2));P('oyna',pl(4.6,2.6,s*6.6,.4,w/2-.52))}
   for(const x of[-7,0,7])P('och',bx(1.4,13.4,.9,x,3.9,-w/2+.2));P('oq',bx(4.9,h+1.6,16,0,0,0));P('oyna',pl(4.4,14.6,0,4,8.04));P('och',bx(7,2.4,12,0,h+1.5,4.6),bx(7.5,.35,12.5,0,h+3.9,4.6));P('qora',pl(3,2.7,0,0,w/2-.5));
   P('harf',...harf('NAMANGAN',1.05,-7,h-.05,w/2+.98,0,2),...harf('HOTEL',1.35,0,h+2.05,10.76,0,2),...harf('LOKOMOTIV',1.12,7,h-.05,w/2+.98,0,2));for(const x of[-13.2,-12.2,-11.2])bayroq(o,x,0,12.4,11.5);
   for(const x of[-8,-4.6,4.6,8])bosh(o,x,13.6,.95);o.col(0,0,w,w,h);o.yer('pav',-12,12,11,15,4);o.lamp(-6,13);o.lamp(6,13)}

  /* ---- Milliy pochta operatori ---- */
  {const o=joy(S.poch),{P}=o,w=45,y0=2.2,hf=9;P('tosh',bx(w+.8,y0,18.8,0,0,0));P('oq',bx(w,11.5,18,0,y0,0));const kar=(x,z,W0,D,y)=>P('och',bx(W0+.5,.5,D+.5,x,y,z),bx(W0+.2,.75,D+.2,x,y+.5,z),bx(W0+.9,.3,D+.9,x,y+1.25,z));kar(0,0,w,18,13.7);P('kul',bx(w-1.5,.1,16.5,0,15.26,0));
   for(const s of[-1,1])P('och',bx(.35,11.5,.12,s*(w/2-.5),y0,hf+.04));
   for(const s of[-1,1])for(let i=0;i<5;i++){const x=s*(6+i*3.25);for(const[z,ry]of[[hf+.13,0],[-hf-.13,PI]])P('oyna',pl(1.75,9.9,x,2.9,z,ry));P('och',bx(.22,10.4,.3,x-1,2.7,hf+.08),bx(.22,10.4,.3,x+1,2.7,hf+.08),bx(2.5,.25,.36,x,13,hf+.08),bx(2.2,.2,.36,x,2.6,hf+.08));
     if((i*3+(s>0?1:0))%4<2)P('oyna',new T.PlaneGeometry(1.5,1.7).translate(0,-.85,0).rotateX(-.42).translate(x,12.5,hf+.2));P('qora',pl(1.1,1.2,x+.8,.5,hf+.43))}
   // o'rtadagi peshtoq
   P('oq',bx(7.8,12.6,1.2,0,y0,hf));P('och',bx(8.3,.5,2,0,14.8,hf-.2),bx(8,.8,1.8,0,15.3,hf-.2),bx(8.7,.35,2.3,0,16.1,hf-.2));P('kok',pl(6.4,8,0,6.3,hf+.62));P('och',ram(5,7.1,4.3,6.5,.22,0,6.3,hf+.6));P('oq',pl(4.3,6.5,0,6.3,hf+.64));P('oyna',archG(3.7,6,0,6.4,hf+.7));P('och',archR(3.7,6,.2,.2,0,6.4,hf+.62));
   P('tosh',bx(15,y0,6,-1,0,hf+3));P('oq',bx(10.4,1.5,4.2,-1.4,5,hf+2.1));P('och',bx(10.9,.25,4.7,-1.4,6.5,hf+2.1),bx(10.6,.2,4.4,-1.4,4.85,hf+2.1));P('oyna',bx(9.6,2.7,3.6,-1.4,y0,hf+1.9));for(const x of[-6.5,-4,1.1,3.7])P('och',bx(.3,2.7,.3,x,y0,hf+3.9));P('taxta',taxta('eshik',2.3,2.45,2.4,y0,hf+3.76));
   P('harf',...harf('UZPOST',.95,-.9,5.3,hf+4.32,0,2));P('alv',new T.CircleGeometry(.42,3).rotateZ(.5).translate(-4.4,5.8,hf+4.27),new T.CircleGeometry(.32,3).rotateZ(-.6).translate(-3.8,5.75,hf+4.28));
   for(const s of[-1,1])for(let i=0;i<8;i++)P('tosh',bx(.42,y0*(8-i)/9,4,-1+s*(7.7+i*.42),0,hf+3.4));
   P('harf',...harf('MILLIY',1.5,-13.5,15.75,hf-.4),...harf('POCHTA',1.5,0,16.8,hf-.2),...harf('OPERATORI',1.6,13.5,15.75,hf-.4));for(const[x,W0,y]of[[-13.5,6,15.2],[0,6.6,16.4],[13.5,10.4,15.2]]){P('temir',bx(W0,.07,.07,x,y+.5,hf-.7));for(let i=0;i<5;i++)P('temir',bx(.05,.9,.05,x-W0/2+i*W0/4,y,hf-.7))}
   bayroq(o,2.2,16.4,hf-3,3.4);P('kok',pl(1.2,.24,2.9,19.4,hf-3));P('och',pl(1.2,.24,2.9,19.16,hf-3));P('yash',pl(1.2,.24,2.9,18.92,hf-3));
   // yon qanotlar
   for(const s of[-1,1]){const x=s*(w/2+4);P('oq',bx(8,16,9,x,0,-4.5));kar(x,-4.5,8,9,16);for(const y of[5,10.5])P('oyna',pl(1.7,2,x,y,.03),pl(1.6,2,s*(w/2+.03),y,5,s*PI/2));o.col(x,-4.5,8,9,16)}
   {const x=-w/2-4.6;P('oq',bx(9.6,3.2,5.6,x,0,2.8));P('havo',bx(9.9,.9,6,x,3.2,2.8));P('och',bx(10.1,.25,6.2,x,4.1,2.8));for(let i=0;i<3;i++)P('kul',pl(2.4,2.5,x-3.1+i*3.1,.1,5.63));P('temir',bx(6.2,4.4,.9,x+.6,5.2,.6));P('taxta',taxta('ekran',5.8,4,x+.6,5.4,1.08),taxta('pochta',4.4,.9,-18.2,2.95,hf+.6));o.col(x,2.8,9.6,5.6,4)}
   // antenna minorasi
   {const X=-9,Z=-4,R0=.62,C=[0,1,2].map(i=>[Math.sin(i*2.094)*R0,Math.cos(i*2.094)*R0]);for(let k=0;k<11;k++){const y=15.2+k*2,m=k%2?'och':'alv';for(let i=0;i<3;i++){const a=C[i],b=C[(i+1)%3];P(m,beam([X+a[0],y,Z+a[1]],[X+a[0],y+2,Z+a[1]],.075),beam([X+a[0],y,Z+a[1]],[X+b[0],y+2,Z+b[1]],.045,3),beam([X+a[0],y,Z+a[1]],[X+b[0],y,Z+b[1]],.045,3))}}
    for(let i=0;i<6;i++){const a=i*1.047;P('och',bx(.42,2.7,.22,0,0,1.15).rotateY(a).translate(X,34.4,Z))}for(let i=0;i<3;i++)P('och',bx(.42,2.1,.22,0,0,1).rotateY(i*2.09+.4).translate(X,29.8,Z),bx(.6,.5,.5,0,0,.6).rotateY(i*2.09).translate(X,25.6,Z));P('temir',cyl(.03,.03,2.2,X,37.2,Z,5));if(!lowQ)for(const[u,v]of[[-19,7],[17,7],[-19,-7],[17,-7]])for(const y of[27,34])P('temir',beam([X,y,Z],[u,15.3,v],.02,3))}
   P('krem',bx(4,1.3,3,9,15.2,-3));o.col(0,0,w,18,15);o.col(-1,hf+3,15,6,2.2);for(const x of[-19,-14,9.5,14.5])bosh(o,x,hf+3.2,x<0?1.5:1.1,1,'archa');
   const Lc=[];for(let i=0;i<13;i++)if(rand()<(lowQ||MOB?.32:.62)){const x=-20+i*3.3,[X,Z]=o.L(x,hf+8.6);if(near(X,Z).d<5.5)continue;Lc.push({t:['gentra','lux','matiz','suv','van','hatch'][rand()*6|0],x:X,z:Z,h:-S.poch.a+PI/2+(rand()<.5?PI:0),c:rand()});o.col(x,hf+8.6,1.8,4.4,1.5)}G.add(parkedCars(Lc));o.yer('pav',-24,24,hf,hf+6,4);o.yer('asp',-24,24,hf+6,hf+10.5,8);for(const x of[-18,-6,6,18])o.lamp(x,hf+5)}

  /* ---- G'ishtli uylar, ular oldidagi do'konlar qatori va avtoturargoh ---- */
  {const o=joy(S.gisht),{P}=o,Z=17.7,H=5.2;P('och',bx(124,H,11.5,0,0,Z-5.75),bx(124.6,.35,12.2,0,H,Z-5.75));P('qora',bx(124.7,.12,12.3,0,H+.35,Z-5.75));P('och',bx(124.3,.18,11.9,0,3.75,Z-5.65),bx(124.4,.14,12,0,4.35,Z-5.65));
   const VT=['qizil','oq','eshik','h2','h1','honor','h1','eshik','h2','oq','h1','eshik','oq','camon','camon','cosco','tecno','eshik','camon','tecno'];VT.forEach((k,i)=>{const x=-59+i*6.2,e=k=='eshik',w=e?2.6:5.2,h=e?2.8:3.1;P('kul',bx(w+.3,h+.25,.1,x,.12,Z));P('taxta',taxta(k,w,h,x,.25,Z+.07));if(i)P('och',bx(.55,3.75,.5,x-3.1,0,Z+.1))});
   // baland peshtoqlar
   for(const[x,w]of[[-34.2,19.3],[3,19.3],[37.1,13.1]]){P('och',bx(w,2.6,.6,x,4,Z+.25),bx(w+.3,.25,.9,x,6.6,Z+.25));for(let i=1;i<w/2;i++)P('kul',bx(.05,2.3,.02,x-w/2+i*2,4.1,Z+.56));for(const s of[-1,1])P('och',bx(.7,4,.7,x+s*(w/2-.35),0,Z+.2))}
   // deraza qo'yish: devor o'rtasi (x,z), qaragan tomoni a
   const der=(k,w,h,x,y,z,a=0)=>{const g=pl(w,h,0,0,.05),u=g.attributes.uv,[u0,u1]=DR[k],yq=r()<.55?0:1;for(let i=0;i<4;i++)u.setXY(i,u0+(u1-u0)*u.getX(i),(u.getY(i)+yq)/2);P('der',g.rotateY(a).translate(x,y,z));P('krem',bx(w+.24,.12,.16,0,-.12,.08).rotateY(a).translate(x,y,z))},r=rng(23),kon=(x,y,z,a=0)=>P('och',bx(.85,.6,.35,0,0,.2).rotateY(a).translate(x,y,z));
   // bo'rtib chiqqan qirrali ustun
   const erk=(m,x,w,y,h,z)=>{const s=new T.Shape([[-w/2,0],[w/2,0],[w/2-1.1,1.25],[-w/2+1.1,1.25]].map(p=>new T.Vector2(p[0],-p[1])).reverse());P(m,new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}).rotateX(-PI/2).translate(x,y,z))};
   const fron=(x,w,y,h,z,d)=>{const s=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,h)]);P('sariq',new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false}).translate(x,y,z-.3));const L=Math.hypot(w/2,h)+.5,f=Math.atan2(h,w/2);for(const q of[-1,1])P('tom',new T.BoxGeometry(L,.16,d).translate(-q*(L/2-.02),0,0).rotateZ(-q*-f).translate(x,y+h+.1,z-d/2+.55))};
   const tomi=(x,z,w,d,y,h)=>{const a=w/2+.7,b=d/2+.7,k=Math.max(.5,a-b),p=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b],[-k,h,0],[k,h,0]],f=[[0,1,5],[0,5,4],[1,2,5],[2,3,4],[2,4,5],[3,0,4]],v=[];for(const t of f)for(const i of t)v.push(p[i][0]+x,p[i][1]+y,p[i][2]+z);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length/3*2),2));g.computeVertexNormals();P('tom',g,bx(w+1.5,.22,d+1.5,x,y-.2,z));for(const[u,t]of[[-.22,.1],[.05,-.12],[.27,.06]])P('gisht',bx(.7,1.5,.7,x+u*w,y+h*.55,z+t*d)),P('tom',new T.ConeGeometry(.75,.5,4).rotateY(PI/4).translate(x+u*w,y+h*.55+1.75,z+t*d))};
   const fh=3.35,yb=4.6;
   // birinchi va uchinchi uy: ikki cheti qizil, o'rtasi bo'rtgan, burchaklari krem toshli
   const uyA=(x,w)=>{const fl=5,h=fl*fh+.7,zf=5,d=14.5,zc=zf-d/2,rh=3*fh+.2,ew=w*.29,sw=(w-ew)/2;P('sariq',bx(w,h+yb,d,x,0,zc));P('qizil',bx(w+.06,rh,d+.06,x,yb,zc));erk('sariq',x,ew,yb,h,zf);
     for(const y of[yb+rh,yb+4*fh+.1,yb+4*fh+.55])P('krem',bx(w+.24,.16,d+.24,x,y,zc)),erk('krem',x,ew+.2,y,.16,zf+.06);
     for(const s of[-1,1])for(const t of[0,1])for(let i=0;i<h/.62-1;i++)P('krem',bx(i%2?.55:.9,.54,i%2?.9:.55,x+s*(w/2-(i%2?.22:.4)),yb+i*.62,t?zc-d/2+.24:zf-.22));
     for(let f=0;f<fl;f++){const y=yb+.95+f*fh;for(const s of[-1,1]){const c=x+s*(ew/2+sw/2);if(f==4)der('r',1.5,1.9,c,y,zf+.03);else{der('k',2.9,1.7,c+s*sw*.17,y,zf+.03);der('d',1.45,1.7,c-s*sw*.31,y,zf+.03);if(r()<.45)kon(c+s*sw*.17,y-.8,zf+.05)}for(const u of[.28,.72])der('d',1.45,1.7,x+s*(w/2+.03),y,zf-d*u,s*PI/2)}
       for(const s of[-1,1])der('d',1.35,1.75,x+s*(ew/2-2),y,zf+1.25);if(r()<.5)kon(x+ew/2-.9,y-.5,zf+1.0);for(let i=0;i<5;i++)der('d',1.5,1.7,x-w/2+(i+.5)*w/5,y,zf-d-.03,PI)}
     for(const s of[-1,1])P('qora',bx(.13,h,.13,x+s*(ew/2+.1),yb,zf+.12));for(const s of[-1,0,1])fron(x+s*(ew/2+sw/2),s?sw*.72:ew*.8,yb+h-.25,1.5,zf+(s?.08:1.28),s?4.5:6);tomi(x,zc,w,d,yb+h,3);o.col(x,zc,w,d,h+yb)};
   uyA(-17,23);uyA(52,20);
   // o'rtadagi uy: ikki cheti bo'rtgan, o'rtasi qizil
   {const x=20,w=25,fl=6,h=fl*fh+.7,zf=5,d=15.5,zc=zf-d/2,ew=7.6,mw=w-2*ew;P('sariq',bx(w,h+yb,d,x,0,zc));P('qizil',bx(mw,4*fh+.2,.1,x,yb,zf),bx(.1,4*fh+.2,d*.5,x-w/2,yb,zf-d*.32),bx(.1,4*fh+.2,d*.5,x+w/2,yb,zf-d*.32));for(const s of[-1,1])erk('sariq',x+s*(w/2-ew/2),ew,yb,h,zf);
     for(const y of[yb+5*fh+.1,yb+5*fh+.55]){P('krem',bx(w+.2,.16,d+.2,x,y,zc));for(const s of[-1,1])erk('krem',x+s*(w/2-ew/2),ew+.16,y,.16,zf+.06)}P('krem',bx(w+.2,.5,d+.2,x,yb+.3,zc));
     for(let f=0;f<fl;f++){const y=yb+.95+f*fh;for(const s of[-1,1]){const c=x+s*(w/2-ew/2);for(const u of[-1.45,1.45])der('d',1.6,1.75,c+u,y,zf+1.25);for(const u of[-1,1])der('d',.95,1.75,c+u*(ew/2-.55),y,zf+.62,u*.85);der(f==5?'r':'d',1.6,f==5?1.9:1.75,x+s*1.8,y,zf+.06);if(r()<.4)kon(x+s*1.8+1.4,y,zf);for(const u of[.25,.6,.85])der('d',1.5,1.7,x+s*(w/2+.06),y,zf-d*u,s*PI/2)}for(let i=0;i<6;i++)der('d',1.5,1.7,x-w/2+(i+.5)*w/6,y,zf-d-.03,PI)}
     for(const u of[-mw/2+.1,0,mw/2-.1])P('gisht',bx(.14,h,.14,x+u,yb,zf+.1));for(const s of[-1,1]){fron(x+s*(w/2-ew/2),ew*.72,yb+h-.25,1.7,zf+1.28,6);fron(x+s*2.1,3.7,yb+h-.25,1.5,zf+.1,4.6)}tomi(x,zc,w,d,yb+h,3.2);o.col(x,zc,w,d,h+yb);
     P('qora',bx(9.6,3.3,.4,x-w/2+3.6,5.8,zf+1.7));P('taxta',taxta('gul',9.3,3.05,x-w/2+3.6,5.92,zf+1.93));P('harf',...harf('Park',2.1,x+8.6,5.7,zf+1.8))}
   P('harf',...harf('TECNO',1.9,57.4,5.7,Z-6));P('temir',bx(8.6,.08,.08,57.4,5.65,Z-6.2));
   // orqadagi oq ko'p qavatli uy: ayvonlari oynali
   {const x=.5,w=21,d=12,zf=-13,fl=7,h=fl*3.2+1.5;P('och',bx(w,h,d,x,0,zf-d/2));P('kul',bx(3.2,h-.2,.08,x+2.2,0,zf),bx(w+.06,h*.5,d*.4,x,0,zf-d/2));P('qora',bx(w+1.2,.25,d+1.2,x,h+1.7,zf-d/2));P('temir',bx(w,1,.08,x,h,zf),...[-1,1].map(s=>bx(.08,1,d,x+s*w/2,h,zf-d/2)));for(const s of[-1,0,1])for(const t of[0,1])P('temir',bx(.12,1.8,.12,x+s*(w/2-.2),h,zf-.2-t*(d-.4)));
     for(let f=1;f<fl;f++){const y=f*3.2+.9;P('och',bx(4.6,.16,1.4,x-w/2+2.8,y-.9,zf+.7));P('havo',bx(4.6,.95,.06,x-w/2+2.8,y-.75,zf+1.38),bx(.06,.95,1.3,x-w/2+.55,y-.75,zf+.7),bx(.06,.95,1.3,x-w/2+5.05,y-.75,zf+.7));der('k',2.8,1.7,x-w/2+2.8,y,zf+.02);der('d',1.4,1.6,x-1.8,y,zf+.02);der('k',2.5,1.7,x+2.2,y,zf+.05);der('d',1.4,1.6,x+6,y,zf+.02);der('d',1.4,1.6,x+9,y,zf+.02);for(const s of[-1,1])for(const u of[.25,.7])der('d',1.4,1.6,x+s*(w/2+.04),y,zf-d*u,s*PI/2);for(let i=0;i<5;i++)der('d',1.4,1.6,x-w/2+(i+.5)*w/5,y,zf-d-.02,PI)}o.col(x,zf-d/2,w,d,h)}
   // chapdagi oq bino: yotiq qora derazalar, "HONOR" taxtasi
   {const x=-46,w=24,d=13,zf=5,h=17.5;P('oq',bx(w,h,d,x,0,zf-d/2));P('och',bx(w+.5,.5,d+.5,x,h,zf-d/2));P('oq',bx(9,2.6,d*.7,x+7,h,zf-d/2));for(let f=0;f<4;f++){P('oyna',pl(7.6,1.5,x-w/2+5.4,5.6+f*3.1,zf+.04));for(const s of[-1,1])P('oyna',pl(8,1.4,x+s*(w/2+.04),5.6+f*3.1,zf-d/2,s*PI/2))}for(let i=0;i<5;i++)P('temir',bx(.06,1,.06,x-w/2+1+i*2.6,h+.5,zf-.4));P('temir',bx(11,.06,.06,x-w/2+6,h+1.5,zf-.4));P('taxta',taxta('honor',10,3.6,x+5,6,zf+.32));P('qora',bx(10.3,3.9,.25,x+5,5.85,zf+.14));o.col(x,zf-d/2,w,d,h)}
   o.col(0,Z-5.75,124,11.5,5.6);
   // toshyo'lak, turargoh, sariq chiziqlar, mashinalar, panjara
   o.yer('pav',-62,62,Z,Z+5,4);const zp=Z+5,ok=(x,z,m)=>{const[X,Q]=o.L(x,z);return near(X,Q).d>m};let x0=-50,x1=58;while(x0<0&&!ok(x0,42,3))x0+=2;while(x1>0&&!ok(x1,42,3))x1-=2;o.yer('asp',x0,x1,zp,41,8);const Lc=[];
   for(const[z,s]of[[zp+2.7,1],[38,-1]])for(let x=x0+2;x<x1-2;x+=2.9){o.yer('chiz',x-1.5,x-1.38,z-2.4,z+2.4,1,.018);if(rand()<(lowQ||MOB?.26:.55)){const[X,Q]=o.L(x,z);Lc.push({t:['gentra','lux','matiz','hatch','suv','van','sedan'][rand()*7|0],x:X,z:Q,h:-S.gisht.a+PI/2*s,c:rand()});o.col(x,z,1.8,4.4,1.5)}}G.add(parkedCars(Lc));
   for(let x=x0;x<x1-3;x+=4.6){const ch=Math.abs(x-(x0+x1)/2)<5;P('gisht',bx(.55,1.35,.55,x,0,42));P('kul',bx(.7,.12,.7,x,1.35,42));o.col(x,42,.5,.5,1.4);if(ch||x+4.6>x1-3)continue;for(const y of[.25,1])P('qora',bx(4.1,.05,.05,x+2.3,y,42));for(let u=.45;u<4.3;u+=.42)P('qora',bx(.035,.85,.035,x+u,.2,42));o.col(x+2.3,42,4.1,.2,1.1)}
   for(let x=x0+6;x<x1;x+=17){o.lamp(x,31,17);const k=.85+(x*7%5+5)%5*.07,[X,Q]=o.L(x+4,44.6);if(near(X,Q).d<3)continue;P('qora',cyl(.05,.17,4.6*k,x+4,0,44.6,6));P('igna',firCards(5.4*k,2.5*k,lowQ?9:15,lowQ?9:13,x*7|0).translate(x+4,.7,44.6));for(let j=0;j<4;j++)P('archa',new T.ConeGeometry((1.35-j*.28)*k,1.7*k,8).translate(x+4,(2.1+j*1.05)*k,44.6));o.col(x+4,44.6,.4,.4,4)}for(let x=-50;x<=50;x+=20)o.lamp(x,Z+2,15,[.95,.95,1]);for(const k of[0,1,2])W.keep.push([...o.L(-40+k*40,20),30])}

  /* ---- Janubi-g'arbdagi oq savdo binosi va Navoiy ko'chasi boshidagi do'konlar ---- */
  {const o=joy(S.savdo),{P}=o,w=53,h=14.4;P('oq',bx(w,h,24,0,0,-.8));P('och',bx(w+1,.9,25,0,h,-.8),bx(w+.4,.4,24.6,0,4,-.8));for(let i=0;i<14;i++)P('oyna',pl(1.9,8.6,-w/2+2.6+i*3.68,5,11.24),pl(1.9,8.6,-w/2+2.6+i*3.68,5,-12.84,PI),pl(3,2.9,-w/2+2.6+i*3.68,.3,11.24));for(let i=0;i<=14;i++)P('och',bx(.7,h-.6,.5,-w/2+.35+i*(w-.7)/14,0,11.3));for(const s of[-1,1])for(let i=0;i<6;i++)P('oyna',pl(1.9,8.6,s*(w/2+.04),5,-10.6+i*3.9,s*PI/2));P('harf',...harf('MOBIL SAVDO',1.9,0,h+.95,10.6));o.col(0,-.8,w,24,h);o.yer('pav',-w/2,w/2,11.2,15.5,4);for(const x of[-18,-6,6,18])o.lamp(x,14);W.keep.push([S.savdo.x,S.savdo.z,20])}
  for(const[k,N]of[['qator',['dokon3','dokon1','dokon2','pochta']],['burch',['dokon2','dokon3','dokon1']]]){const o=joy(S[k]),{P}=o,n=N.length,W0=n*7.6;N.forEach((t,i)=>{const x=(i-(n-1)/2)*7.6,h=7+(i%2)*.8,m=['oq','och','kul','oq'][i];P(m,bx(7.5,h,11,x,0,-.5));P('och',bx(7.7,.4,11.4,x,h,-.5));P('oyna',pl(6.4,2.7,x,.3,5.05),pl(6.4,1.9,x,4.8,5.05));P('taxta',taxta(t,6.2,1.3,x,3.3,5.12))});o.col(0,-.5,W0,11,7.5);o.yer('pav',-W0/2,W0/2,5,9,4);for(const x of[-9,0,9])o.lamp(x,8)}

  /* ---- Yo'l oralig'i: katta taxta, yashil "palma", qanotli chiroqlar, VOKZAL ko'rsatkichi ---- */
  {const o=joy({x:0,z:0,a:0}),{P}=o,bur=(gs,x,z,a)=>gs.map(g=>nq(g).rotateY(a).translate(x,0,z)),erkin=(x,z,m)=>near(x,z).d>m;
   if(erkin(285,911.5,1.2)){const a=-PI/2-.32,x=285,z=911.5;P('temir',...bur([bx(.42,6.4,.42,0,0,0),bx(6.5,.14,.45,0,5.6,0),bx(6.5,.14,.45,0,8.9,0),bx(.14,3.4,.45,-3.2,5.6,0),bx(.14,3.4,.45,3.2,5.6,0)],x,z,a));P('taxta',...[taxta('katta',6.3,3.15,0,5.75,.2),taxta('katta',6.3,3.15,0,5.75,-.2,PI)].map(g=>nq(g).rotateY(a).translate(x,0,z)));o.col(x,z,.6,.6,6);o.lamp(x,z,11)}
   if(erkin(319,903.5,1)){const x=319,z=903.5;for(let i=0;i<9;i++){const a=i*.698,pr=[];for(let k=0;k<7;k++){const t=k/6;pr.push([t*3.1,1+3.1*Math.sin(t*2.5)*.9])}for(let k=0;k<6;k++){const w=.62*Math.sin((k+1.2)/7.4*PI),L=Math.hypot(pr[k+1][0]-pr[k][0],pr[k+1][1]-pr[k][1]),g=new T.BoxGeometry(L*1.08,.07,w).rotateZ(Math.atan2(pr[k+1][1]-pr[k][1],pr[k+1][0]-pr[k][0])).translate((pr[k][0]+pr[k+1][0])/2,(pr[k][1]+pr[k+1][1])/2,0);P('yash',g.rotateY(a).translate(x,0,z))}}P('yash',cyl(.3,.45,1.3,x,0,z));o.col(x,z,.8,.8,3);o.lamp(x,z,9,[.5,1,.6])}
   // qanotli chiroq
   for(const[x,z,a]of[[330,903.5,.3],[302,909.5,.3],[421,853.5,.9],[446,837,.9],[338,858.5,-.7],[352,943,.4]]){if(!erkin(x,z,1))continue;P('och',cyl(.09,.14,6.2,x,0,z,8));for(const s of[-1,1]){const c=new T.Shape();c.moveTo(0,0);c.bezierCurveTo(.25,1.6,1.1,2.5,3.1,2.9);c.bezierCurveTo(2.2,2.1,1.5,.9,.35,-.5);const g=new T.ShapeGeometry(c,8);if(s<0)g.scale(-1,1,1);P('qanot',g.translate(0,5.2,0).rotateY(a).translate(x,0,z))}o.lamp(x,z,13);o.col(x,z,.3,.3,5)}
   {const x=297,z=926.5;if(erkin(x,z,.6)){P('temir',cyl(.06,.07,3.4,x,0,z,8));P('taxta',taxta('vok',1.9,.48,x-.7,2.8,z+.07,0),taxta('vok',1.9,.48,x-.7,2.8,z-.07,PI));P('qora',bx(2,.56,.08,x-.7,2.76,z),new T.CylinderGeometry(.4,.4,.08,3).rotateX(PI/2).rotateZ(PI/2).translate(x-1.8,3.04,z))}}}
  M.yash=std({color:0x2f9a54,roughness:.45,side:2});M.qanot=std({map:tex(cv(128,128,g=>{g.fillStyle='#d8cfae';g.fillRect(0,0,128,128);const r=rng(3);for(let y=0;y<9;y++)for(let x=0;x<9;x++){g.fillStyle='#8d8569';g.beginPath();g.arc(x*15+(y%2)*7,y*15,3.5+r()*3,0,7);g.fill()}})),side:2,roughness:.6});M.qanot.map.repeat.set(.45,.45);
  for(const k in q){const m=new T.Mesh(mergeGeometries(q[k].splice(0)),M[k]);const yer=k=='pav'||k=='asp'||k=='chiz';m.castShadow=!yer&&k!='taxta'&&k!='harf'&&k!='der';m.receiveShadow=true;m.name='fav_'+k;G.add(m)}
  W.favM=M}

/* ---- Yodgorlik: ko'k minora, besh oyoq, bayroq rangli halqa, suv pardasi va tilla Humo. Balandligi 23 m ---- */
export function yodgorlik(I,W,low){
  const G=new T.Group();G.position.y=.42;I.add(G);const add=(gs,m,sh=1)=>{const o=new T.Mesh(Array.isArray(gs)?mergeGeometries(gs.map(nq)):gs,m);o.castShadow=!!sh;o.receiveShadow=true;G.add(o);return o};
  const oq=std({color:0xe9e7e0,roughness:.45}),yash=std({color:0x2a7a55,roughness:.4}),kok=std({color:0x46718f,roughness:.35,metalness:.2}),tosh=std({color:0x4a2b26,roughness:.4}),fin=std({color:0x1f5a48,roughness:.18,metalness:.2});
  // ko'k oynali minora, choklari bilan
  const tt=tex(cv(256,256,g=>{const q=g.createLinearGradient(0,0,256,0);for(let i=0;i<=8;i++)q.addColorStop(i/8,i%2?'#7ea6b8':'#416a80');g.fillStyle=q;g.fillRect(0,0,256,256);g.fillStyle='rgba(12,34,52,.85)';for(let i=0;i<4;i++)g.fillRect(i*64,0,3,256);g.fillRect(0,0,256,5);g.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<4;i++){g.fillRect(i*64+9,12,3,3);g.fillRect(i*64+54,12,3,3)}}));tt.repeat.set(2,1);
  const tb=W.tube=std({map:tt,color:0xffffff,roughness:.18,metalness:.35,emissive:0x1b5890,emissiveIntensity:.12});const cy=new T.CylinderGeometry(1.5,1.5,17.4,36,1,true).translate(0,8.7,0),cu=cy.attributes.uv;for(let i=0;i<cu.count;i++)cu.setY(i,cu.getY(i)*8);add(cy,tb);
  add([new T.CylinderGeometry(1.62,1.62,.55,36).translate(0,17.6,0),new T.ConeGeometry(1.6,1.75,36).translate(0,18.75,0)],std({color:0x2f5d80,roughness:.35,metalness:.35}));
  for(const[y,m]of[[19.3,yash],[19.6,oq],[19.9,kok]])add(new T.CylinderGeometry(.34+(y-19.3)*.12,.32+(y-19.3)*.12,.3,20).translate(0,y,0),m);
  // tilla Humo: tayyor model (CREDITS.md)
  const h=new T.Mesh(geo(PL.mon.gold,false),std({color:0xd0922a,roughness:.3,metalness:.6,side:2,emissive:0x6a4208,emissiveIntensity:.15}));h.scale.setScalar(29);h.position.set(-.0239*29,20.05-1.0012*29,-.0087*29);h.castShadow=true;const hg=new T.Group();hg.add(h);hg.rotation.y=W.humoA??0;G.add(hg);
  // halqa
  const R=6.95,yr=11.7,hal=(y0,y1,m)=>add(new T.CylinderGeometry(R,R,y1-y0,60,1,true).translate(0,(y0+y1)/2,0),m);hal(yr,yr+.65,yash);hal(yr+.65,yr+1.25,oq);hal(yr+1.25,yr+1.9,kok);
  const oq2=std({color:0xe2e2de,roughness:.5,side:2});add([new T.RingGeometry(6.15,R,60).rotateX(PI/2).translate(0,yr,0),new T.CylinderGeometry(6.15,6.15,1.9,60,1,true).translate(0,yr+.95,0),new T.RingGeometry(1.5,R,60).rotateX(-PI/2).translate(0,yr+1.9,0),...Array.from({length:5},(_,i)=>new T.BoxGeometry(.35,.7,4.9).translate(0,yr+.55,3.9).rotateY((i+.5)*1.2566))],oq2);
  add(new T.TorusGeometry(6.2,.07,6,60).rotateX(PI/2).translate(0,yr-.03,0),std({color:0x23272b,roughness:.5}),0);
  // oyoqlar: yonlari oq, ichi va tashqarisi ko'k oyna; tepasida qiya kesilgan yashil ustunchalar
  const yon=[],bet=[],fn=[],a0=W.oyoqA??PI;for(let i=0;i<5;i++){const a=a0+i*1.2566,q=[[11.9,0],[10.1,0],[5.55,yr+.1],[6.9,yr+.1]],t=.46,V=(s,k)=>[s*t,q[k][1],q[k][0]],tri=(L,...p)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length*2),2));g.computeVertexNormals();L.push(g.rotateY(a))};
    tri(yon,V(1,0),V(1,1),V(1,2),V(1,0),V(1,2),V(1,3));tri(yon,V(-1,1),V(-1,0),V(-1,3),V(-1,1),V(-1,3),V(-1,2));tri(bet,V(-1,0),V(1,0),V(1,3),V(-1,0),V(1,3),V(-1,3));tri(bet,V(1,1),V(-1,1),V(-1,2),V(1,1),V(-1,2),V(1,2));
    const s=new T.Shape([[-.55,0],[.55,0],[.55,2.6],[-.55,3.5]].map(p=>new T.Vector2(...p)));fn.push(new T.ExtrudeGeometry(s,{depth:.8,bevelEnabled:false}).translate(0,0,-.4).rotateY(PI/2).translate(0,yr+1.7,R-.5).rotateY(a))}
  add(yon,oq);add(bet,kok);add(fn,fin);
  // hovuz
  const N=48,L=p=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),N);tosh.side=2;add(L([[13.4,0],[13.4,1.05],[13.55,1.05],[13.55,1.2],[12.9,1.2],[12.9,.6]]),tosh);add([new T.TorusGeometry(13.9,.035,5,N).rotateX(PI/2).translate(0,1.25,0),new T.TorusGeometry(13.9,.035,5,N).rotateX(PI/2).translate(0,.75,0),...Array.from({length:30},(_,i)=>new T.CylinderGeometry(.03,.03,1.25,5).translate(0,.62,13.9).rotateY(i/30*6.2832))],std({color:0xb9ad8c,roughness:.4,metalness:.5}));
  add(new T.CylinderGeometry(2,2.1,1,30).translate(0,.5,0),tosh);
  // halqadan tushib turgan ingichka suv iplari
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{time:U.time,night:U.night},vertexShader:'#include <logdepthbuf_pars_vertex>\nvarying vec2 u;void main(){u=uv;vec3 transformed=position;\n#include <project_vertex>\n}',fragmentShader:'varying vec2 u;uniform float time,night;float h(float x){return fract(sin(x*91.7)*437.5);}void main(){float n=u.x*150.,i=floor(n),f=abs(fract(n)-.5);float w=fwidth(n);float l=mix(smoothstep(.16,.02,f),.16,smoothstep(.35,1.1,w));float d=fract(u.y*3.+time*(1.1+h(i)*.5)+h(i+7.));l*=.35+.65*smoothstep(.0,.6,d);vec3 c=mix(vec3(.86,.93,.97),vec3(.45,.75,1.),night*.6);gl_FragColor=vec4(c,l*.42);}'});
  const pr=add(new T.CylinderGeometry(6.05,6.05,yr-.6,72,1,true).translate(0,yr/2+.3,0),pm,0);pr.receiveShadow=false;pr.renderOrder=7}
// "YANGI YILINGIZ BILAN": simdan yasalgan harflar, faqat qishda turadi
export function simHarf(){const W0=2048,t=tex(cv(W0,128,g=>{g.clearRect(0,0,W0,128);g.font=`800 104px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';const s='YANGI   YILINGIZ   BILAN',k=Math.min(1,(W0-30)/g.measureText(s).width);g.translate(W0/2,68);g.scale(k,1);g.strokeStyle='#c9b48c';g.lineWidth=2.6;g.strokeText(s,0,0);g.setLineDash([5,6]);g.lineWidth=9;g.globalAlpha=.75;g.strokeText(s,0,0);}),{clamp:1});
  const m=new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:.25,side:2,roughness:.6,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3});m.userData.em=1.5;const L=25.5,R=15.6;const g=new T.CylinderGeometry(R,R,1.75,40,1,true,-L/R/2,L/R).translate(0,1.55,0);return new T.Mesh(g,m)}
