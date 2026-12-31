// Aeroport ko'chasiga burilish: g'arb tomonda Namangan Square uylari qatori, burchakdagi qurilish va "JBA GROUP" krani,
// ko'chadan chiqishda to'g'rida "Namanganga xush kelibsiz" yodgorligi. O'rni OpenStreetMap bo'yicha, ko'rinishi suratlarga qarab o'zimiz chizgan o'xshatma.
import * as T from 'three';
import {std,cv,tex,rng} from './util.js';
import {word} from './joylar.js';
import {bayroqT} from './pahlavon.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const PI=Math.PI,nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!/^(position|normal|uv)$/.test(k))g.deleteAttribute(k);return g};
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),cyl=(a,b,h,x,y,z,n=12)=>new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z);
const beam=(a,b,r,n=4)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),g=new T.CylinderGeometry(r,r,L,n,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()));const m=A.add(B).multiplyScalar(.5);return g.translate(m.x,m.y,m.z)};
// devor bo'lagi: rasm tu x tv metrda takrorlanadi; ry - qaragan tomoni
const pl=(w,h,x,y,z,ry=0,tu=w,tv=h)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w/tu,u.getY(i)*h/tv);return g.rotateY(ry).translate(x,y+h/2,z)};
const L0=46,D0=16,FH=3.2,GH=4.6,NF=8,H0=GH+NF*FH;
let PL=null;
// ko'cha bo'ylab joylashuv: s - yo'l boshidan masofa, o - yo'l chetidan ichkariga
export function planAeroYol({R,at,S}){
  const o_=(r,s,o)=>{const p=at(r,s,r.hw+o);return{x:p.x,z:p.z,a:Math.atan2(p.dz,-p.dx)}},AR=R.AR,bs=S('B',-5113,-1140),as=S('A',-4986,-1144);
  const tom=[{...o_(AR,177,28),k:0},{...o_(AR,227,28),k:0},{...o_(AR,277,28),k:0},{...o_(AR,327,28),k:1},{...o_(R.B,bs,32),k:1},{...o_(R.B,bs-51,32),k:0}];
  const xom=o_(AR,126,28),pod=o_(AR,76,41),yod=o_(R.A,as,14),kran=o_(AR,108,54),kran2=o_(AR,215,95),f=[];
  const q=(p,w,d,r)=>{for(let u=-w/2+r*.6;u<=w/2-r*.6+.1;u+=(w-r*1.2)/Math.max(1,Math.round((w-r*1.2)/(r*1.2))))for(const v of d>30?[-d/4,d/4]:[0])f.push({x:p.x+u*Math.cos(p.a)+v*Math.sin(p.a),z:p.z-u*Math.sin(p.a)+v*Math.cos(p.a),r})};
  for(const p of tom)q(p,L0,D0,12);q(xom,48,D0,12);q(pod,44,42,15);f.push({...yod,r:15},{...kran2,r:6});
  const dev=[];for(let s=as-120;s<=as+300;s+=20){const p=at(R.A,s,R.A.hw+27);dev.push([p.x,p.z])}
  PL={tom,xom,pod,yod,kran,kran2,dev};return{fix:f}}

const qum=(g,w,h,n,sd,c)=>{const r=rng(sd);for(let i=0;i<n;i++){g.fillStyle=c[r()*c.length|0];g.fillRect(r()*w,r()*h,3+r()*w*.12,2+r()*h*.06)}};
const IZ=['rgba(0,0,0,.035)','rgba(255,255,255,.06)','rgba(90,80,60,.04)'];
const chig=(g,x,y,w,h,sd)=>{const r=rng(sd);g.fillStyle='#8e7c58';g.fillRect(x,y,w,h);const bw=17,bh=8;for(let j=0;j*bh<h;j++)for(let i=-1;i*bw<w;i++){const X=x+i*bw+(j%2?bw/2:0),a=Math.max(x,X),b=Math.min(x+w,X+bw-1.5);if(b<=a)continue;g.fillStyle=`hsl(${40+r()*8},${20+r()*9}%,${57+r()*13}%)`;g.fillRect(a,y+j*bh,b-a,Math.min(bh-1.5,h-j*bh))}};
// sharqona yulduzli panjara: teshiklari ochiq
const panjara=(c,lw,s=1)=>tex(cv(512,512,g=>{g.clearRect(0,0,512,512);g.strokeStyle=c;g.lineJoin='round';const N=(X,Y,R)=>{const p=(k,r)=>[X+Math.cos(k*PI/12)*r,Y+Math.sin(k*PI/12)*r];g.lineWidth=lw;g.beginPath();for(let k=0;k<24;k+=2){g.moveTo(...p(k,R*.36));g.lineTo(...p(k+1,R*.62));g.lineTo(...p(k+2,R*.36));g.moveTo(...p(k+1,R*.62));g.lineTo(...p(k,R*.94));g.moveTo(...p(k+1,R*.62));g.lineTo(...p(k+2,R*.94))}g.stroke();g.beginPath();for(let k=0;k<12;k++){const q=p(k*2,R*.94);k?g.lineTo(...q):g.moveTo(...q)}g.closePath();g.stroke()};
  for(let y=0;y<=2;y++)for(let x=0;x<=2;x++)N(x*256,y*256,132);for(let y=0;y<2;y++)for(let x=0;x<2;x++)N(x*256+128,y*256+128,52);g.lineWidth=lw;for(let i=0;i<=2;i++){g.beginPath();g.moveTo(i*256,0);g.lineTo(i*256,512);g.moveTo(0,i*256);g.lineTo(512,i*256);g.stroke()}}));

export function buildAeroYol(W,{scene,R,at,near,lowQ}){
  const root=new T.Group();scene.add(root);W.words??=[];const s_=(c,r=.75,m=0,o={})=>std({color:c,roughness:r,metalness:m,...o});
  const yon=(c,e,em)=>{const m=new T.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:em});m.userData.em=em;W.words.push(m);return m};
  const M={oq:s_(0xe9e3d4,.7),krem:s_(0xd9cfb9,.8),beton:s_(0xa5a298,.92),bet2:s_(0x84827a,.95),temir:s_(0x3c4146,.5,.4),kul:s_(0xb4babd,.35,.6),zang:s_(0x6b4a35,.8),tom:s_(0x4e4a48,.8),tuproq:s_(0x6a5340,1),chok:s_(0x8d8370,.9),asf:s_(0x77777a,.95),kran:s_(0xb9bcb8,.5,.3),dev:s_(0xe2d6bd,.75),zarg:s_(0xff8a1f,.6),odam:s_(0x2c3038,.9),jilet:s_(0xe8641c,.8),qizil:s_(0xc4622e,.6),
    zar:yon(0xffe0a0,0xffb02c,2.6),nur:yon(0xfff3dc,0xffc27a,2),proj:yon(0xffffff,0xf2f8ff,5),yuvil:s_(0xeadbb8,.7,0,{emissive:0xd08a26,emissiveIntensity:.4})};
  M.yuvil.userData.em=.55;W.words.push(M.yuvil);for(const k of['tuproq','asf']){M[k].polygonOffset=true;M[k].polygonOffsetFactor=M[k].polygonOffsetUnits=-2}
  // tayyor uy oynalari: oq romli panjara (8 x 3.2 m)
  M.lodj=std({map:tex(cv(512,208,(g,w,h)=>{g.fillStyle='#e6e0d1';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=10+i*125,q=g.createLinearGradient(0,20,0,h);q.addColorStop(0,'#33414c');q.addColorStop(.6,'#51626e');q.addColorStop(1,'#26313a');g.fillStyle=q;g.fillRect(x,22,117,128);g.fillStyle='rgba(255,255,255,.10)';g.beginPath();g.moveTo(x+8,150);g.lineTo(x+60,22);g.lineTo(x+88,22);g.lineTo(x+36,150);g.fill();g.fillStyle='#eee9dc';g.fillRect(x+56,22,5,128);g.fillStyle='#c9c1ae';g.fillRect(x+3,158,111,36)}g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,12,w,8)})),roughness:.5});
  M.orqa=std({map:tex(cv(384,208,(g,w,h)=>{g.fillStyle='#d8ceb8';g.fillRect(0,0,w,h);qum(g,w,h,60,3,IZ);for(const x of[50,226]){g.fillStyle='#f0ebde';g.fillRect(x-7,44,122,112);g.fillStyle='#36444f';g.fillRect(x,50,108,98);g.fillStyle='#f0ebde';g.fillRect(x+64,50,5,98);g.fillRect(x,78,64,4)}g.fillStyle='rgba(0,0,0,.14)';g.fillRect(0,0,w,4)})),roughness:.75});
  M.balk=std({map:tex(cv(256,208,(g,w,h)=>{g.fillStyle='#cfc4ad';g.fillRect(0,0,w,h);g.fillStyle='#2c3740';g.fillRect(40,34,82,174);g.fillRect(142,34,74,120);g.fillStyle='#ece6d8';g.fillRect(78,34,5,174);g.fillRect(176,34,5,120)})),roughness:.7});
  // yon devor: chig'anoqtosh g'isht va beton to'sinlar (16 x 3.2 m)
  M.yonD=std({map:tex(cv(1024,208,(g,w,h)=>{g.fillStyle='#a9a69b';g.fillRect(0,0,w,h);qum(g,w,h,260,7,IZ);chig(g,24,26,150,h-34,1);chig(g,196,26,190,h-34,2);chig(g,440,26,150,h-34,5);g.fillStyle='rgba(0,0,0,.20)';for(const x of[186,414,612,808])g.fillRect(x,22,3,h);g.fillRect(0,20,w,4);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(0,0,w,18)})),roughness:.92});
  // bitmagan uy: bo'sh deraza o'rinlari (6.4 x 3.2 m)
  M.xom=std({map:tex(cv(512,256,(g,w,h)=>{g.fillStyle='#98958b';g.fillRect(0,0,w,h);chig(g,0,34,w,h-34,9);g.fillStyle='rgba(120,118,110,.55)';g.fillRect(0,34,w,h);for(const[x,ww]of[[46,92],[176,92],[330,128]]){const q=g.createLinearGradient(x,0,x+ww,0);q.addColorStop(0,'#1d1f20');q.addColorStop(.7,'#2b2c2b');q.addColorStop(1,'#55534c');g.fillStyle=q;g.fillRect(x,52,ww,h-52)}g.fillStyle='#a7a499';g.fillRect(0,0,w,34);g.fillRect(286,0,26,h);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,32,w,4)})),roughness:.95});
  M.dokon=std({map:tex(cv(512,256,(g,w,h)=>{g.fillStyle='#cfc6b2';g.fillRect(0,0,w,h);for(let i=0;i<3;i++){g.fillStyle='#29343c';g.fillRect(16+i*166,50,148,h-50);g.fillStyle='#b9b1a0';g.fillRect(88+i*166,50,5,h);g.fillRect(16+i*166,92,148,5)}})),roughness:.5});
  M.tunuka=std({map:tex(cv(256,64,(g,w,h)=>{for(let x=0;x<w;x++){const k=Math.sin(x/w*2*PI*8),v=k>.2?1.18:k<-.4?.72:1;g.fillStyle=`rgb(${74*v|0},${60*v|0},${50*v|0})`;g.fillRect(x,0,1,h)}})),roughness:.55,metalness:.25,side:2});
  M.kumush=std({map:tex(cv(256,192,(g,w,h)=>{const r=rng(12);g.clearRect(0,0,w,h);for(let i=0;i<420;i++){const x=w/2+(r()-.5)*w*.86,t=1-((x-w/2)/(w*.5))**2,y=h-r()*h*.9*Math.sqrt(t),l=9+r()*13;g.strokeStyle=['#8f998f','#a9b3a8','#c3cbc0','#76817a'][r()*4|0];g.lineWidth=3+r()*3;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*l*1.4,y-l*.8);g.stroke()}}),{clamp:1}),alphaTest:.4,side:2,roughness:1});
  const site=p=>{const g=new T.Group(),q={},c=Math.cos(p.a),n=Math.sin(p.a);g.position.set(p.x,0,p.z);g.rotation.y=p.a;root.add(g);const L=(u,v)=>[p.x+u*c+v*n,p.z-u*n+v*c];return{g,L,P:(m,...G)=>{(q[m]??=[]).push(...G)},col:(u,v,w,d,h)=>{const k=L(u,v);W.bAdd({x:k[0],z:k[1],w:w/2,d:d/2,c,s:n,h})},lamp:(u,v,r,k=[1,.74,.4])=>{const e=L(u,v);W.lamps.push({x:e[0],z:e[1],c:k,r,hide:1,y:5})},
    word:(t,o,u,y,v,ry=0)=>{const m=word(t,o);m.position.set(u,y,v);m.rotation.y=ry;g.add(m);W.words.push(m.material);return m},done:(sh=1)=>{for(const k in q){const o=new T.Mesh(mergeGeometries(q[k].splice(0).map(nq)),M[k]);o.castShadow=!!sh&&!/zar|nur|proj|asf|tuproq/.test(k);o.receiveShadow=true;g.add(o)}}}};

  /* ---------- Tayyor uylar: uchta oq minora-ustun, tepasida kengaygan karniz ---------- */
  const qalpoq=(w,d,x,y,z)=>{const g=new T.CylinderGeometry(.7071,.7071*.8,1,4,1).rotateY(PI/4).toNonIndexed();g.computeVertexNormals();return g.scale(w,1.5,d).translate(x,y+.75,z)};
  const uy=({k,...p})=>{const S=site(p),{P}=S,f=D0/2,y=j=>GH+j*FH,us=k?'yuvil':'oq';
    P('krem',box(L0,H0+.5,D0-.1,0,0,0));P('tom',box(L0-1,.5,D0-1.2,0,H0+.5,0));P('oq',box(L0+.8,.45,D0+.8,0,H0,0));
    P('dokon',pl(L0,GH,0,0,f+.02,0,9,GH));P('orqa',pl(L0,NF*FH,0,GH,-f-.02,PI,6,FH));for(const e of[-1,1])P('yonD',pl(D0,NF*FH,e*(L0/2+.02),GH,0,e*PI/2,D0,FH));
    P('oq',box(L0+.5,.4,1.2,0,GH-.2,f+.3));
    for(const u of[-7.5,7.5]){P('lodj',pl(8,NF*FH,u,GH,f+.12,0,8,FH));for(let j=1;j<=NF;j++)P('oq',box(8,.2,.5,u,y(j)-.1,f+.2))}
    for(const e of[-1,1]){const u=e*20.9;P('balk',pl(4.2,NF*FH,u,GH,f+.05,0,4.2,FH));for(let j=0;j<NF;j++){P('oq',box(4.2,.18,1.3,u,y(j),f+.65),box(4.2,.12,.08,u,y(j)+1.05,f+1.26));if(!lowQ)P('temir',...[-1.9,-1.1,-.3,.5,1.3,1.9].map(q=>box(.05,.95,.05,u+q,y(j)+.15,f+1.26)));if(k)P('nur',box(.16,.5,.12,u+.35,y(j)+1.7,f+.1))}}
    for(const u of[-15,0,15]){const h=H0+2.6;for(const e of[-1,1]){P(us,box(1.7,h,2,u+e*2.55,0,f+.9));P('temir',box(.34,h-8,.05,u+e*2.55,GH+1.2,f+1.91));if(k)P('zar',box(.13,h-7,.13,u+e*1.62,GH,f+1.9),box(.13,h-7,.13,u+e*3.48,GH,f+1.92))}
      P('balk',pl(3.4,NF*FH,u,GH,f+.06,0,4.2,FH));for(let j=0;j<NF;j++)P('oq',box(3.4,.2,1.5,u,y(j),f+.75),box(3.4,.85,.12,u,y(j)+.2,f+1.45));P(us,box(6.8,2.2,3,u,h-1.6,f+.4),qalpoq(8.4,4.8,u,h+.6,f+.4));P('oq',box(8.5,.25,4.9,u,h+2.1,f+.4));if(k)P('zar',box(6.6,.14,.14,u,h+.45,f+2.05))}
    S.col(0,.8,L0,D0+2,H0);if(k){S.lamp(-15,f+5,15);S.lamp(0,f+5,15);S.lamp(15,f+5,15)}S.done()};
  PL.tom.forEach(uy);

  /* ---------- Bitmagan beton uy ---------- */
  {const S=site(PL.xom),{P}=S,w=48,f=D0/2,B=8.8,n=8,H=B+n*FH;P('bet2',box(w-.2,H,D0-.2,0,0,0));P('xom',pl(w,n*FH,0,B,f+.02,0,6.4,FH),pl(w,n*FH,0,B,-f-.02,PI,6.4,FH));for(const e of[-1,1])P('yonD',pl(D0,n*FH,e*(w/2+.02),B,0,e*PI/2,D0,FH));
   P('beton',box(w+.6,.3,D0+1,0,H-.1,0),box(w,1.7,.3,0,B-1.7,f+.1));for(let i=0;i<=8;i++)P('beton',box(.7,B,.7,-w/2+.35+i*(w-.7)/8,0,f+.1));
   for(const u of[-13,13]){P('xom',pl(11,n*FH+3,u,B,f+1.32,0,6.4,FH));P('beton',box(11,3,D0-3,u,H,-.4),box(11,n*FH+3,1.2,u,B,f+.7),box(12,.3,D0-1.6,u,H+3,-.2));for(let j=0;j<n;j++)P('beton',box(4.4,.2,1.3,u+1.2,B+j*FH,f+1.9));if(!lowQ)for(let i=0;i<9;i++)P('zang',box(.06,.7,.06,u-5+i*1.25,H+3.3,f-1.2))}
   for(const u of[-22,-2,2,22])for(let j=0;j<n;j++)P('beton',box(3.2,.2,1.3,u,B+j*FH,f+.6));S.col(0,.4,w,D0+1.6,H);S.done()}

  /* ---------- Burchakdagi qurilish: ikki qavatli beton sinch, armatura, ishchilar ---------- */
  {const S=site(PL.pod),{P}=S,w=43,d=40,n=6,m=6,r=rng(105),h=4.3;P('tuproq',new T.PlaneGeometry(w+8,d+8).rotateX(-PI/2).translate(0,.03,0));
   for(let j=1;j<=2;j++)P('beton',box(w,.4,d,0,j*h-.4,0));for(let i=0;i<=n;i++)for(let k=0;k<=m;k++){if(i%6&&k%6&&(i+k)%2)continue;const u=-w/2+.4+i*(w-.8)/n,v=-d/2+.4+k*(d-.8)/m;P('beton',box(.65,h*2,.65,u,0,v));if(!lowQ||(i+k)%2){const q=1.6+r()*2.4;for(const[a,b]of[[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2]])P('zang',box(.05,q,.05,u+a,h*2,v+b))}}
   for(const e of[-1,1]){P('beton',box(w,.8,.4,0,h-.9,e*(d/2-.2)),box(.4,.8,d,e*(w/2-.2),h-.9,0));P('bet2',box(w,1.5,.3,0,h*2-1.2,e*d/2),box(.3,1.5,d,e*w/2,h*2-1.2,0))}
   for(const e of[-1,1])for(const y of[.55,1.05]){P('temir',box(w,.05,.05,0,h*2+y,e*(d/2-.1)),box(.05,.05,d,e*(w/2-.1),h*2+y,0))}
   P('zarg',box(5,.12,3.4,6,h*2+.02,9));P('kul',box(3,1,2,-9,h*2,4),box(6,.5,1.2,4,h*2,-6));for(let i=0;i<4;i++)P('zang',box(7,.14,.14,-4,h*2+.05+i*.1,12+i*.3));
   [[12,17],[13.2,16.4],[3,18],[-7,17.4],[-15,18.2],[20,6],[19.4,-3],[-2,8]].forEach(([u,v],i)=>{P(i%3==1?'jilet':'odam',box(.42,.62,.26,u,h*2+.8,v));P('odam',box(.36,.82,.24,u,h*2,v));P(i%2?'zarg':'odam',new T.SphereGeometry(.15,8,6).translate(u,h*2+1.58,v))});
   for(const e of[-1,1]){S.col(0,e*(d/2-.3),w,.9,h*2);S.col(e*(w/2-.3),0,.9,d,h*2)}S.lamp(10,10,20,[.9,.95,1]);S.lamp(-10,-8,20,[.9,.95,1]);
   // qarag'aylar
   for(const[u,v]of[[-17,24.5],[-8,25.5],[4,25],[15,24.5]]){const q=S.L(u,v);if(near(q[0],q[1]).d>5)W.moreTrees.push([q[0],q[1],2,.8+r()*.25])}for(const v of[14,6,-3,-12]){const q=S.L(w/2+5.5,v);if(near(q[0],q[1]).d>5)W.moreTrees.push([q[0],q[1],2,.8+r()*.3])}S.done()}

  /* ---------- Minorali kranlar ---------- */
  const kran=(p,H,J,yoz,c,dir,ilgak)=>{const S=site({...p,a:dir}),{P}=S,b=.85,st=lowQ?4:2.6,K=(a,c,r)=>P('kran',beam(a,c,r));P('beton',box(5,.8,5,0,0,0));for(const[x,z]of[[-b,-b],[b,-b],[b,b],[-b,b]])P('kran',box(.18,H,.18,x,0,z));
    const C=[[-b,-b],[b,-b],[b,b],[-b,b]];for(let y=1,i=0;y<H-1;y+=st,i++)for(let k=0;k<4;k++){const A=C[k],B=C[(k+1)%4];K([A[0],y,A[1]],[B[0],y,B[1]],.05);i%2?K([A[0],y,A[1]],[B[0],y+st,B[1]],.05):K([B[0],y,B[1]],[A[0],y+st,A[1]],.05)}
    P('temir',box(2.6,1.6,2.6,0,H,0),box(1.5,2.1,1.5,1.7,H+.2,1.4),box(3.4,2.6,1.7,-12.5,H+.3,0));const Y=H+1.6,jb=lowQ?3.4:2.2;// strela: uchburchak kesimli panjara, +x tomonga
    for(const z of[-.7,.7])P('kran',box(J+14,.16,.16,J/2-7,Y,z));P('kran',box(J-1,.16,.16,J/2-.5,Y+1.5,0),beam([-13,Y,0],[0,Y+4,0],.07),beam([0,Y+4,0],[J*.55,Y+1.5,0],.06),beam([0,Y,-.7],[0,Y+4,0],.1),beam([0,Y,.7],[0,Y+4,0],.1));
    for(let x=0,i=0;x<J-1;x+=jb,i++)for(const z of[-.7,.7]){K([x,Y,z],[x+jb/2,Y+1.5,0],.05);K([x+jb/2,Y+1.5,0],[Math.min(J,x+jb),Y,z],.05);if(z>0)K([x,Y,-z],[x,Y,z],.05)}
    const hw=yoz.length>5?11:4.6;for(const e of[1,-1])S.word(yoz,{w:hw*1.35,h:3,fg:c,em:2.4},J*.52,Y+2.3,e*.85,e>0?0:PI).material.side=0;
    for(const[y,e]of[[H*.35,1],[H*.35,-1],[H*.8,1]])P('proj',box(.8,.5,.3,0,y,e*1.1));P('proj',new T.SphereGeometry(.22,8,6).translate(J*.4,Y-.3,0));
    if(ilgak){const x=J*.62;P('temir',beam([x-.25,Y,0],[x-.25,17,0],.03),beam([x+.25,Y,0],[x+.25,17,0],.03),box(.9,1.1,.5,x,16,0));P('temir',beam([x,16,0],[x,11.8,0],.02));const e=new T.CatmullRomCurve3([[-5.5,-2.6],[-3,-.6],[0,0],[3,-.6],[5.5,-2.6]].map(([u,y])=>new T.Vector3(x+u,11.8+y,0)));P('temir',new T.TubeGeometry(e,14,.09,5))}
    S.col(0,0,2.4,2.4,H);S.lamp(0,0,22,[.9,.96,1]);S.done()};
  kran(PL.kran,43,46,'JBA GROUP','#ffc928',PL.kran.a+.45,1);kran(PL.kran2,33,36,'JQR','#25e07a',PL.kran2.a+2.5,0);

  /* ---------- "Namanganga xush kelibsiz" yodgorligi ---------- */
  {const S=site(PL.yod),{P}=S,H=13.4,TH_=1.3,dv=(x,k)=>{const s=new T.Shape(),E=[1.9*k,8.7*k];s.moveTo(0,0);s.lineTo(0,H);s.lineTo(E[0],H);s.bezierCurveTo(E[0]+.7*k,H*.62,E[0]+2.3*k,H*.3,E[1],0);s.closePath();const h=new T.Path(),X=y=>{// egri chiziqning shu balandlikdagi o'rni
        let a=0,b=1;for(let i=0;i<22;i++){const t=(a+b)/2,q=1-t,Y=q*q*q*H+3*q*q*t*H*.62+3*q*t*t*H*.3;Y>y?a=t:b=t}const t=a,q=1-t;return q*q*q*E[0]+3*q*q*t*(E[0]+.7*k)+3*q*t*t*(E[0]+2.3*k)+t*t*t*E[1]};const y0=1.75,y1=H-.95,p=[[.55,y0],[.55,y1]];for(let i=0;i<=14;i++){const y=y1+(y0-y1)*i/14;p.push([Math.max(.8,X(y)-.62-.5*(1-y/H)),y])}p.forEach(([a,b],i)=>i?h.lineTo(a,b):h.moveTo(a,b));h.closePath();s.holes.push(h);return{s,p}};
   const lat1=std({map:panjara('#7a4a22',9),alphaTest:.5,roughness:.7,side:2,emissive:0x8a3a08,emissiveIntensity:.2}),lt=panjara('#ff5e10',38),lat2=std({map:lt,alphaTest:.5,roughness:.7,side:2,emissive:0xffffff,emissiveMap:lt,emissiveIntensity:1});lat1.userData.em=.35;lat2.userData.em=1.35;W.words.push(lat1,lat2);
   const {s,p}=dv(0,1),ex=new T.ExtrudeGeometry(s,{depth:TH_,bevelEnabled:false,curveSegments:18}).translate(0,0,-TH_/2),ps=new T.ShapeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q))));{const u=ps.attributes.uv,q=ps.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,q.getX(i)/1.9,q.getY(i)/1.9)}
   const qanot=(x,z,ry)=>{const G=new T.Group();G.position.set(x,0,z);G.rotation.y=ry;S.g.add(G);const o=new T.Mesh(ex,M.dev);o.castShadow=o.receiveShadow=true;G.add(o);for(const[m,zs]of[[lat1,[.42,-.42]],[lat2,[.12,-.12]]])for(const q of zs){const e=new T.Mesh(ps,m);e.position.z=q;G.add(e)}const n=new T.Mesh(new T.BoxGeometry(.9,.1,.5).translate(1.05,H-1.02,0),M.nur);G.add(n)};
   qanot(4.4,0,0);qanot(-4.4,0,PI);qanot(-.9,2.2,PI/2);// uchinchi qanot orqaga qaragan: oldidan tor ustun bo'lib ko'rinadi
   S.col(8.6,0,8.6,1.6,H);S.col(-8.6,0,8.6,1.6,H);S.col(-.9,-2,1.5,8.6,H);
   // dumaloq lavha
   {const R_=1.95,cx=-.9-.65-.55-R_,cy=9.5,t=tex(cv(1024,1024,(g,w)=>{const r=rng(6),C=512;g.fillStyle='#e9c878';g.fillRect(0,0,w,w);g.save();g.beginPath();g.arc(C,C,488,0,7);g.fillStyle='#1c1a16';g.fill();g.beginPath();g.arc(C,C,472,0,7);g.fillStyle='#ecc97a';g.fill();g.beginPath();g.arc(C,C,448,0,7);g.clip();
      const q=g.createLinearGradient(0,60,0,480);q.addColorStop(0,'#5f93b4');q.addColorStop(.55,'#cfd3b4');q.addColorStop(1,'#f0dfae');g.fillStyle=q;g.fillRect(0,0,w,500);g.fillStyle='rgba(255,246,220,.5)';for(let i=0;i<26;i++){g.beginPath();g.ellipse(r()*w,110+r()*150,40+r()*80,6+r()*12,-.15,0,7);g.fill()}
      g.fillStyle='#9fb3b6';g.beginPath();g.moveTo(0,420);for(let x=0;x<=w;x+=32)g.lineTo(x,330+Math.sin(x*.021)*26-r()*46);g.lineTo(w,500);g.lineTo(0,500);g.fill();
      for(let i=0;i<120;i++){const x=r()*w,k=20+r()*34;g.fillStyle=['#2f4a2a','#48622f','#6d7a3a','#8a8440'][r()*4|0];g.beginPath();r()<.4?(g.moveTo(x-k*.4,500),g.lineTo(x,500-k*2.2),g.lineTo(x+k*.4,500)):g.arc(x,496-k*.5,k*.6,0,7);g.fill()}
      g.fillStyle='#c98f6a';g.fillRect(800,300,84,120);g.fillStyle='#4c7ea0';g.fillRect(812,310,22,90);g.fillRect(850,310,22,90);
      g.strokeStyle='#f3e4bd';g.lineWidth=20;for(const[a,b]of[[330,430],[430,470],[560,528],[690,570]]){g.beginPath();g.moveTo(a,490);g.lineTo(b,240);g.stroke()}g.fillStyle='#23536f';g.fillRect(486,130,30,360);g.fillStyle='#e9eef0';g.fillRect(404,212,196,30);g.fillStyle='#2a86a8';g.fillRect(404,196,196,16);g.strokeStyle='#d9a94a';g.lineWidth=9;g.beginPath();g.arc(501,98,28,0,7);g.stroke();
      g.fillStyle='#211d18';g.fillRect(0,490,w,w);g.fillStyle='#e8c469';g.fillRect(0,486,w,8);const z=g.createLinearGradient(0,510,0,640);z.addColorStop(0,'#ffd94a');z.addColorStop(1,'#f0a01c');g.fillStyle=z;g.textAlign='center';g.font='900 150px "Arial Black",Arial,sans-serif';g.fillText('NAMANGANGA',C,636,800);
      g.fillStyle='#e8c469';g.fillRect(130,662,764,6);g.fillRect(290,800,444,5);for(const y of[665,802]){g.save();g.translate(C,y);g.rotate(PI/4);g.fillRect(-15,-15,30,30);g.restore()}g.fillStyle='#fff0c4';g.font='italic 700 118px "Brush Script MT","Segoe Script",Georgia,serif';g.fillText('Xush kelibsiz',C,772,620);
      for(const e of[-1,1]){g.save();g.translate(C,0);g.scale(e,1);['#4aa3cf','#f6f1e4','#2f9d45'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.moveTo(480,690+i*44);g.bezierCurveTo(330,760+i*44,300,820+i*40,110,860+i*40);g.lineTo(110,902+i*40);g.bezierCurveTo(300,864+i*40,330,806+i*44,480,736+i*44);g.fill()});g.restore()}
      g.save();g.translate(C,888);g.fillStyle='#211d18';g.beginPath();g.arc(0,0,86,0,7);g.fill();g.strokeStyle='#e8c469';g.lineWidth=8;for(const R1 of[84,52,24]){g.beginPath();for(let i=0;i<=32;i++){const a=i/32*2*PI,k=R1*(.86+.14*Math.cos(a*8));g.lineTo(Math.cos(a)*k,Math.sin(a)*k)}g.stroke()}g.restore();g.restore()}),{clamp:1}),fm=std({map:t,roughness:.5,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.5});fm.userData.em=.75;W.words.push(fm);
    P('qizil',new T.CylinderGeometry(R_,R_,.4,48).rotateX(PI/2).translate(cx,cy,2.3),box(1.1,.24,.2,cx+R_+.3,cy+.85,2.2),box(1.1,.24,.2,cx+R_+.3,cy-1.05,2.2));P('kul',beam([cx+R_*.75,cy-1.6,2.2],[-1.4,cy-1.7,2.2],.04));
    const o=new T.Mesh(new T.CircleGeometry(R_-.01,48),fm);o.position.set(cx,cy,2.515);S.g.add(o)}
   // osilib turgan bayroqlar
   {const g=new T.PlaneGeometry(3.4,1.9,14,4),q=g.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)/3.4+.5,v=q.getY(i);q.setXYZ(i,.08+u*.95+Math.sin(u*9)*.07,v-u*2.5,Math.sin(u*11+v*.7)*.26*u)}g.computeVertexNormals();const fm=std({map:bayroqT(),roughness:.8,side:2}),F=[-10.8,-5.4,0,5.4,10.8].map(u=>{P('kul',cyl(.06,.11,18,u,0,-5.2,8),new T.SphereGeometry(.13,8,6).translate(u,18.1,-5.2));return nq(g.clone().translate(u,16.9,-5.2))});const o=new T.Mesh(mergeGeometries(F),fm);o.castShadow=true;S.g.add(o)}
   // yer, kumushrang butalar, yo'lka, nur
   P('tuproq',new T.PlaneGeometry(36,17).rotateX(-PI/2).translate(0,.035,-2.2));P('asf',new T.PlaneGeometry(40,2.6).rotateX(-PI/2).translate(0,.04,7.8));const r=rng(43);for(const[a,b]of[[-15,-12],[-8.6,-4.2],[-3,3.4],[6.6,12]])for(let u=a;u<b;u+=lowQ?1:.55){const k=.95+r()*.4,z=5.4+r()*.7,a=r()*3;for(let i=0;i<3;i++)P('kumush',new T.PlaneGeometry(1.35*k,.95*k).rotateY(a+i*PI/3).translate(u,.4*k,z))}
   for(let y=1.1;y<H;y+=1.1)P('chok',box(1.32,.025,.02,-.9,y,2.2));
   for(const u of[-10,-6.5,6.5,10])for(const v of[1.6,-1.6]){P('temir',box(.4,.22,.25,u,0,v));P('nur',box(.32,.05,.18,u,.22,v))}for(const u of[-9,-4,4,9])S.lamp(u,2,9,[1,.5,.18]);S.lamp(0,-4,11,[1,.55,.22]);
   const d=S.L(14.5,5.8);if(near(...d).d>5)W.moreTrees.push([d[0],d[1],0,1.15]);S.done()}
  // qurilish devori: to'q jigarrang tunuka
  {const G=[],D=PL.dev;for(let i=0;i+1<D.length;i++){const[ax,az]=D[i],[bx,bz]=D[i+1],l=Math.hypot(bx-ax,bz-az),a=Math.atan2(-(bz-az),bx-ax),x=(ax+bx)/2,z=(az+bz)/2;if(near(x,z).d<4)continue;G.push(pl(l+.05,3.1,0,0,0,0,2.4,3.1).rotateY(a).translate(x,0,z));W.bAdd({x,z,w:l/2,d:.2,c:Math.cos(a),s:Math.sin(a),h:3})}const o=new T.Mesh(mergeGeometries(G),M.tunuka);o.castShadow=o.receiveShadow=true;root.add(o)}

  /* ---------- Yo'l belgilari: D 105e, ajratkich boshidagi ko'k strelka ---------- */
  {const bel=(s,o,w,h,y,draw,W1,H1,yum)=>{const p=at(R.AR,s,o),S=site({x:p.x,z:p.z,a:Math.atan2(-p.dx,-p.dz)}),m=std({map:tex(cv(W1,H1,draw),{clamp:1}),roughness:.5,emissive:0xffffff,emissiveIntensity:0});S.P('kul',cyl(.05,.05,y+h,0,0,-.05,8));const e=new T.Mesh(yum?new T.CircleGeometry(w/2,28):new T.PlaneGeometry(w,h),m);e.position.set(0,y+h/2,.03);S.g.add(e);const b=new T.Mesh(e.geometry,M.kul);b.rotation.y=PI;b.position.set(0,y+h/2,-.0);S.g.add(b);S.done();return S};
   const o=R.AR.hw+1.6;bel(58,o,1.5,.8,2.7,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#1750a4';g.fillRect(8,8,w-16,h-16);g.fillStyle='#fff';g.font='700 110px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('D 105e',w/2,h/2+6)},480,256);
   const u=-(R.AR.hw+1.5);bel(46,u,.8,.8,2.2,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.fillStyle='#1668b8';g.beginPath();g.arc(w/2,w/2,w*.46,0,7);g.fill();g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=26;g.beginPath();g.moveTo(70,70);g.lineTo(165,165);g.stroke();g.beginPath();g.moveTo(200,200);g.lineTo(192,120);g.lineTo(120,192);g.fill()},256,256,1);
   bel(45.9,u,.6,1.6,.5,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#d3202a';for(let y=-1;y<5;y++){g.beginPath();g.moveTo(8,y*92+10);g.lineTo(w-8,y*92+90);g.lineTo(w-8,y*92+140);g.lineTo(8,y*92+60);g.fill()}},128,340)}

  W.ayNames=[['Xush kelibsiz yodgorligi',PL.yod.x,PL.yod.z,20,1],['Namangan Square',PL.tom[1].x,PL.tom[1].z,H0+8,1]];
  const mx=PL.pod.x-30,mz=PL.pod.z+60,avval=W.aeroTick;W.aeroTick=(t,x,z)=>{avval(t,x,z);root.visible=(x-mx)**2+(z-mz)**2<(lowQ?850:1400)**2};W.aeroTick(0,0,0)}
