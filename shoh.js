// Islom Karimov shoh ko'chasining NBU bank oldidagi bo'lagi, suratlarga qarab chizilgan: S-Namangan mehmonxonasi va uning turargohi,
// "Milliy bank" bekati bilan do'kon, narigi tomondagi do'kon, chiroqli qarag'aylar, g'isht ustunli panjara, ustunlardagi gul va kapalak chiroqlar.
import * as T from 'three';
import {std,cv,lcv,tex,rng,U} from './util.js';
import {word} from './joylar.js';
import {parkedCars,glowTex} from './car.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const PI=Math.PI;
const nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!/^(position|normal|uv)$/.test(k))g.deleteAttribute(k);return g};
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),cyl=(a,b,h,x,y,z,n=14)=>new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z),pl=(w,h,x,y,z,ry=0)=>new T.PlaneGeometry(w,h).rotateY(ry).translate(x,y,z);
const beam=(a,b,r,n=5)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),g=new T.CylinderGeometry(r,r,L,n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()));const m=A.add(B).multiplyScalar(.5);return g.translate(m.x,m.y,m.z)};
// mahalliy o'qlar: +v yo'l tomonga; +u yo'ldan qaragan odamning o'ng qo'li
const joy=(x,z,a)=>{const c=Math.cos(a),n=Math.sin(a);return{x,z,a,c,n,L:(u,v)=>[x+u*c+v*n,z-u*n+v*c]}};
const V0=22.3;// mehmonxona devoridan yo'l chetigacha
let MH=null,DK=null;
export function planShoh({R,at,S}){
  const B=R.B,p=at(B,S('B',-4656.5,-1214),B.hw+V0);MH=joy(p.x,p.z,Math.atan2(p.dz,-p.dx));
  const q=at(B,S('B',-4716,-1205),B.hw+2.9);DK=joy(q.x,q.z,Math.atan2(q.dz,-q.dx));
  const F=[],f=(j,u,v,r)=>{const k=j.L(u,v);F.push({x:k[0],z:k[1],r})};
  for(const u of[-17,-6,5,16])for(const v of[-8,4,14])f(MH,u,v,9);for(const v of[-24,-38])f(MH,11,v,12);for(const u of[-4,0,4])f(DK,u,-2,4.5);
  const b=at(R.A,5826,R.A.hw+4.5);if(b){const j=joy(b.x,b.z,Math.atan2(b.dz,-b.dx));for(let u=-24;u<=14;u+=6)f(j,u,-1,5)}
  return F}

/* ---- Rasmlar ---- */
const TOSH='#cdbfa8';
// tosh qoplama: gorizontal qatorlar va mayda dog'lar
const tosh=(g,w,h,k,r)=>{g.fillStyle=TOSH;g.fillRect(0,0,w,h);for(let i=0;i<w*h/2600;i++){g.fillStyle=r()<.5?'rgba(110,88,62,.05)':'rgba(255,248,232,.07)';g.fillRect(r()*w,r()*h,k*(.4+r()*1.6),k*(.1+r()*.35))}g.fillStyle='rgba(96,78,58,.20)';for(let y=h;y>0;y-=k*.62)g.fillRect(0,y,w,1.4);g.fillStyle='rgba(96,78,58,.10)';for(let y=h,j=0;y>0;y-=k*.62,j++)for(let x=(j%2)*k*.6;x<w;x+=k*1.2)g.fillRect(x,y-k*.62,1.2,k*.62)};
// oldi: ustunlar joyi (u), kichik yuqori qavat va uchta asosiy qavat
const UST=[-19.2,-15,-10.6,1.7,5.1,8.3,12.6,16,19.3],FW=43.5,FH=12.4,QV=[.65,4.05,7.45];
function oldi(){const k=46,X=Math.round(FW*k),Y=Math.round(FH*k),L=lcv(X,Y),C=cv(X,Y,g=>{const r=rng(31),l=L.getContext('2d');l.fillStyle='#000';l.fillRect(0,0,X,Y);tosh(g,X,Y,k,r);
    const oyna=(u,y,w,h,ich,yon)=>{const x=(u+FW/2-w/2)*k,t=Y-(y+h)*k,W=w*k,H=h*k;g.fillStyle='#b8a78d';g.fillRect(x-9,t-9,W+18,H+18);g.fillStyle='#ddd0ba';g.fillRect(x-7,t-7,W+14,H+16);const q=g.createLinearGradient(0,t,0,t+H);q.addColorStop(0,'#31456e');q.addColorStop(1,'#1a2338');g.fillStyle=q;g.fillRect(x,t,W,H);
        if(yon){l.fillStyle=yon;l.fillRect(x,t,W,H)}const kes=(a,b,c,d,e='#e9e8e4')=>{g.fillStyle=e;g.fillRect(a,b,c,d);l.fillStyle='#000';l.fillRect(a,b,c,d)};kes(x,t,W,4);kes(x,t+H-4,W,4);kes(x,t,4,H);kes(x+W-4,t,4,H);if(ich){kes(x+W*.47,t,6,H);kes(x+W*.47,t+H*.27,W*.53,5)}else kes(x+W*.5-3,t,6,H);g.fillStyle='rgba(60,44,30,.35)';g.fillRect(x-9,t+H+8,W+18,4)};
    UST.forEach((u,i)=>{QV.forEach((y,j)=>oyna(u,y+.05,2,1.85,1,i==7&&j==0||i==2&&j==1?'#ffe6bd':i==4&&j==2?'#d5deef':0));oyna(u,FH-2.15,1.75,1,0,i<3||i==3?'#e4ecff':r()<.3?'#ffe9c4':0);
      // derazalar orasidagi uchta o'yma katak
      for(const y of[2.95,6.35,9.6])for(let c=0;c<4;c++){const w=.44,x=(u+FW/2+(c-1.5)*.5-w/2)*k,h=(y>9?.42:.62)*k,t=Y-y*k-h;g.fillStyle='#d9ccb6';g.fillRect(x-2,t-2,w*k+4,h+4);g.fillStyle='#a88f7a';g.fillRect(x,t,w*k,h);g.fillStyle='rgba(60,40,28,.3)';g.fillRect(x,t,w*k,2.5)}});
    for(const u of[-12.8,3.4,10.4]){g.fillStyle='rgba(90,72,52,.22)';g.fillRect((u+FW/2-.55)*k,0,3,Y);g.fillRect((u+FW/2+.55)*k,0,3,Y)}});
  return std({map:tex(C,{clamp:1}),roughness:.82,emissive:0xffffff,emissiveMap:tex(L,{clamp:1,dep:C}),emissiveIntensity:0})}
// yon va orqa devorlar: tor qoramtir derazalar (12 m x 12.4 m bo'lak takrorlanadi)
const yon=()=>std({map:tex(cv(552,570,(g,w,h)=>{const r=rng(8);tosh(g,w,h,46,r);for(const x of[150,400])for(let j=0;j<3;j++){const t=h-(j*3.4+.7)*46-86;g.fillStyle='#ddd0ba';g.fillRect(x-6,t-6,46,98);g.fillStyle='#27324a';g.fillRect(x,t,34,86);g.fillStyle='#cfcac0';g.fillRect(x+15,t,4,86)}})),roughness:.85});
const yozuv=(g,t,x,y,s,c,w=9e9,f='900',ss='"Arial Black",Arial,sans-serif')=>{g.font=`${f} ${s}px ${ss}`;g.fillStyle=c;g.fillText(t,x,y,w)};
// ustun bezagi: tepasida atirgul va kapalak, pastida yashil novda
const gulT=()=>tex(cv(512,832,(g,W,H)=>{g.clearRect(0,0,W,H);g.lineCap=g.lineJoin='round';const ip=(c,w,f)=>{for(const[a,b]of[[c,w],['rgba(255,255,255,.22)',w*.25]]){g.strokeStyle=a;g.lineWidth=b;g.beginPath();f();g.stroke()}},Y='#0fd62e',P='#ff1fb4',S='#ffb21f';
  ip(Y,13,()=>{g.moveTo(262,826);g.bezierCurveTo(262,640,236,480,130,250)});ip(Y,13,()=>{g.moveTo(266,800);g.bezierCurveTo(270,600,262,440,330,300)});ip(Y,10,()=>{g.moveTo(258,720);g.quadraticCurveTo(236,640,190,570)});ip(Y,10,()=>{g.moveTo(266,700);g.quadraticCurveTo(290,610,350,560)});
  const barg=(x,y,a,l)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(20,120,40,.28)';ip(Y,9,()=>{g.moveTo(0,0);g.bezierCurveTo(l*.25,-l*.42,l*.7,-l*.36,l,0);g.bezierCurveTo(l*.66,l*.34,l*.25,l*.34,0,0)});g.fill();g.restore();g.fillStyle='#b8ffc4';for(let i=1;i<5;i++){g.beginPath();g.arc(x+Math.cos(a)*l*i/5.4,y+Math.sin(a)*l*i/5.4+(i%2?5:-5),3.4,0,7);g.fill()}};
  barg(244,760,-2.95,128);barg(276,770,-.62,128);barg(196,590,-2.35,90);barg(284,640,-.2,96);barg(224,500,-2.2,120);barg(326,560,-.95,120);barg(292,520,-1.75,82);barg(176,350,-2.9,96);barg(196,330,-1.0,104);barg(300,400,-.25,100);
  // kapalak
  g.save();g.translate(112,170);g.rotate(-.28);for(const s of[-1,1]){ip(S,11,()=>{g.moveTo(0,20);g.bezierCurveTo(s*10,-70,s*70,-120,s*112,-92);g.bezierCurveTo(s*120,-40,s*92,8,s*46,18);g.bezierCurveTo(s*92,34,s*84,92,s*44,92);g.bezierCurveTo(s*14,86,s*4,50,0,20)});ip(S,6,()=>{g.moveTo(s*18,0);g.bezierCurveTo(s*30,-50,s*70,-76,s*86,-64);g.bezierCurveTo(s*84,-30,s*56,-8,s*18,0)});ip(P,8,()=>{g.moveTo(0,-20);g.quadraticCurveTo(s*8,-70,s*26,-86)})}ip(P,13,()=>{g.moveTo(0,-24);g.lineTo(0,58)});g.restore();
  // atirgul
  g.save();g.translate(386,196);ip(P,10,()=>{g.moveTo(-46,70);g.bezierCurveTo(-76,10,-66,-50,-50,-96);g.quadraticCurveTo(-20,-70,0,-100);g.quadraticCurveTo(24,-74,52,-88);g.bezierCurveTo(70,-40,72,20,40,72);g.quadraticCurveTo(0,92,-46,70)});ip(P,8,()=>{g.arc(2,-28,30,0,5.4)});ip(P,7,()=>{g.arc(4,-28,13,1,6)});ip(P,8,()=>{g.moveTo(-58,-8);g.quadraticCurveTo(-6,44,60,-12)});for(const s of[-1,1])ip(P,9,()=>{g.moveTo(s*24,86);g.bezierCurveTo(s*70,96,s*116,60,s*108,6);g.bezierCurveTo(s*92,20,s*66,24,s*56,40)});ip(P,8,()=>{g.moveTo(-14,90);g.lineTo(-30,122);g.moveTo(12,90);g.lineTo(18,124)});g.restore()}),{clamp:1});
// qarag'ay toji: keng, siyrak tutamli shoxlar
const qarT=()=>tex(cv(512,512,(c,N)=>{const r=rng(59);c.clearRect(0,0,N,N);c.lineCap='round';c.strokeStyle='#5a4633';c.lineWidth=7;c.beginPath();c.moveTo(256,512);c.quadraticCurveTo(260,300,254,70);c.stroke();
  // tutam: shox uchida yuqoriga va yonga qaragan uzun ignalar
  const tut=(x,y,l,s)=>{for(let i=0;i<34;i++){const b=-PI/2+s*.55+(r()-.5)*3.1,m=l*(.5+r()*.6),v=r();c.strokeStyle=`rgb(${30+v*50|0},${50+v*52|0},${28+v*30|0})`;c.lineWidth=2.1;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(b)*m,y+Math.sin(b)*m);c.stroke()}};
  for(let j=0;j<8;j++){const y=492-j*56,L=[176,238,222,204,168,128,88,48][j];for(const s of[-1,1])for(let q=0;q<2;q++){const l=L*(q?.62:1)*(.78+r()*.26),y0=y-q*20,X=256+s*l,Y=y0-l*(.16+q*.26)-r()*14;c.strokeStyle='#54412f';c.lineWidth=4;c.beginPath();c.moveTo(256,y0);c.quadraticCurveTo(256+s*l*.6,y0+5,X,Y);c.stroke();for(let t=q?.45:.34;t<=1.01;t+=.165)tut(256+s*l*t,y0+(Y-y0)*t*t+(r()-.5)*7,25+r()*13,s*t)}}tut(254,108,40,0);tut(254,78,34,0);tut(254,56,24,0);tut(254,42,15,0)}),{clamp:1});

export function buildShoh(W,{scene,at,R,near,lowQ,asphalt,paver}){
  const root=new T.Group();scene.add(root);W.jwin??=[];W.words??=[];const qism=[];
  const s_=(c,r=.75,m=0,o={})=>std({color:c,roughness:r,metalness:m,...o}),em=(c,e,k,q=.02)=>{const m=new T.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:q,roughness:.5});m.userData.em=k;W.words.push(m);return m};
  const M={tosh:s_(0xcdbfa8,.8),och:s_(0xddd0ba,.75),karniz:s_(0xb9ab95,.75),band:s_(0x9d8f7c,.8),katak:s_(0xe2e1da,.6),jigar:s_(0x5e4038,.7),qora:s_(0x23262b,.45,.2),temir:s_(0x2b2d30,.55,.45),kul:s_(0xa9adb0,.45,.45),oq:s_(0xeeeeea,.55),beton:s_(0xb4b1a9,.9),gisht:s_(0xb8663a,.85),gisht2:s_(0x8f4a2a,.9),tom:s_(0x343b47,.55,.25),shisha:s_(0x1b2430,.08,.45),jpl:s_(0x5d4a40,.6),sariqJ:s_(0xc98a2e,.6),qizil:s_(0xc42a1e,.5),yashil:s_(0x2f9a48,.5),konus:s_(0xe0521c,.6),yaproq:s_(0x53663a,.9,0,{side:2}),tana:s_(0x7a5a3e,.9),ohak:s_(0xd9cfbe,.95)};
  M.led=em(0xfff6dd,0xffe9a8,2.6,.08);M.chiroq=em(0xffffff,0xf4f8ff,3,.15);M.lampa=em(0xffe2b8,0xffb25a,4.2,.05);M.nur=em(0xffffff,0xffe6c4,3.4,.05);M.parda=em(0x8f8a5c,0xc9b85a,.35,.02);
  M.asf=std({map:asphalt,roughness:.85,color:0xb0b1b6},{wet:1});M.pav=std({map:paver,roughness:.75},{wet:1});M.maysa=s_(0x5a6a36,1);for(const[k,o]of[['maysa',2],['asf',1.4],['pav',1]]){M[k].polygonOffset=true;M[k].polygonOffsetFactor=M[k].polygonOffsetUnits=o}
  const uvS=(g,k)=>{g=nq(g);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/k,p.getZ(i)/k);return g};
  const site=(j,y=0)=>{const g=new T.Group(),q={};g.position.set(j.x,y,j.z);g.rotation.y=j.a;root.add(g);qism.push(g);return{g,L:j.L,P:(m,...G)=>{(q[m]??=[]).push(...G)},add:(ge,m,sh=1)=>{const o=new T.Mesh(ge,m);o.castShadow=!!sh;o.receiveShadow=true;g.add(o);return o},col:(u,v,w,d,h)=>{const p=j.L(u,v);W.bAdd({x:p[0],z:p[1],w:w/2,d:d/2,c:j.c,s:j.n,h})},
      lamp:(u,v,r,c=[1,.88,.66],h=4)=>{const p=j.L(u,v);W.lamps.push({x:p[0],z:p[1],c,r,hide:1,y:h})},yer:(m,w,d,u,v,h=.012,k=6)=>(q[m]??=[]).push(uvS(new T.PlaneGeometry(w,d).rotateX(-PI/2).translate(u,h,v),k)),
      word:(t,o,u,h,v,ry=0)=>{const m=word(t,o);m.position.set(u,h,v);m.rotation.y=ry;m.castShadow=false;g.add(m);W.words.push(m.material);return m},done:()=>{for(const k in q){const o=new T.Mesh(mergeGeometries(q[k].splice(0).map(nq)),M[k]);o.castShadow=!/asf|pav|maysa|led|lampa|chiroq|nur/.test(k);o.receiveShadow=true;g.add(o)}}}};

  /* ---------- S-Namangan mehmonxonasi ---------- */
  {const S=site(MH),P=S.P,PY=1.5,H=PY+FH,D=16,fm=oldi(),ym=yon();W.jwin.push(fm);
   // asosiy tana va g'arbdagi chuqur qanot
   P('jigar',box(FW+.3,PY,D+.3,0,0,-D/2),box(21.3,PY,32,11,0,-D-15));P('tosh',box(FW-.1,H,D-.1,0,0,-D/2-.05),box(20.9,H,31,11.2,0,-D-15.4));S.col(0,-D/2,FW,D,H+2);S.col(11.2,-D-15.5,21,31,H);
   S.add(pl(FW,FH,0,PY+FH/2,.03),fm);
   {const dv=(w,x,z,ry)=>{const g=new T.PlaneGeometry(w,FH),u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,u.getX(i)*w/12);return g.rotateY(ry).translate(x,PY+FH/2,z)};S.add(mergeGeometries([dv(D,-FW/2-.03,-D/2,-PI/2),dv(D+31,FW/2+.03,-(D+31)/2,PI/2),dv(22.4,-FW/2+11.2,-D-.03,PI),dv(31,.7,-D-15.5,-PI/2),dv(21,11.2,-D-31.03,PI)]),ym)}
   for(const u of[-17,-15,-10.6,5,8.3,16])P('shisha',box(1.7,.65,.1,u,.45,.12)),P('oq',box(.06,.65,.12,u,.45,.13),box(1.8,.06,.12,u,.42,.13),box(1.8,.06,.12,u,1.08,.13));
   // karniz, kataklar tizmasi, tepa chekka
   const tiz=(w,d,x,z)=>{P('karniz',box(w+.7,.28,d+.7,x,H-.1,z),box(w+1.2,.22,d+1.2,x,H+.18,z));P('band',box(w+.7,1.05,d+.7,x,H+.4,z));P('karniz',box(w+1.3,.32,d+1.3,x,H+1.45,z),box(w+.9,.16,d+.9,x,H+1.77,z))};tiz(FW,D,0,-D/2);tiz(21,31,11.2,-D-15.5);
   for(let i=0,n=Math.round(FW/.98);i<n;i++){const u=-FW/2+(i+.5)*FW/n;if(Math.abs(u+2.5)>3.4)P('katak',box(.52,.8,.08,u,H+.52,.36))}for(const s of[-1,1])for(let i=0;i<16;i++)P('katak',box(.08,.8,.52,s*(FW/2+.36),H+.52,-.6-i));
   // LED chiziqlar: devorda juft, uzuq-uzuq; sharqiy karniz ustida ham
   const led=(u,k)=>{const r=rng(u*10|0);for(const e of k?[-.19,.19]:[0]){let y=PY+.15;while(y<H-.4){const l=Math.min(H-.25-y,2.2+r()*3.4);P('led',box(.11,l,.07,u+e,y,.12));y+=l+.22}}};led(-21.2,1);led(-12.8,1);led(-6.0,0);led(3.4,1);led(10.4,1);led(21.3,0);for(let i=0;i<7;i++)P('led',box(.08,.09,1.7,-FW/2-.62,H+1.92,-1-i*2.2));P('led',box(.08,1.3,.08,-FW/2-.6,H+.4,-15.9));
   // konditsionerlar
   for(const[u,y]of[[-17.6,8.9],[-16.5,8.7],[-17.7,5.5],[-16.6,5.4],[-17,2],[-9,8.6],[.2,10.9],[6.7,10.8],[14.4,10.6],[17.8,10.7],[17.7,8.6],[6.8,5.3],[14.3,5.2],[-13.6,5.2]]){const Y=PY+y-.6;P('oq',box(.86,.62,.34,u,Y,.24));P('qora',new T.CircleGeometry(.24,14).translate(u-.12,Y+.31,.42));P('kul',box(.8,.05,.4,u,Y-.06,.22))}
   // o'rtadagi yumaloq minora
   {const u=-2.4,v=.35,r=3.05,n=lowQ?18:30,c=(a,b,h,y)=>cyl(a,b,h,u,y,v,n);P('tosh',c(r-.1,r-.1,H-3.6,3.6));P('shisha',c(r,r,8.1,4.3));for(let i=0;i<=8;i++){const a=i/8*PI;P('qora',box(.09,8.1,.09,u+Math.cos(a)*(r+.02),4.3,v+Math.sin(a)*(r+.02)))}for(const y of[6.4,7.3,9.6,10.5])P('qora',c(r+.03,r+.03,.09,y));P('parda',new T.CylinderGeometry(r+.012,r+.012,1.8,8,1,true,-.6,1.25).translate(u,11.45,v));
    P('karniz',c(r+.35,r+.12,.3,12.4),c(r+.5,r+.5,.2,12.7));P('tosh',c(r+.18,r+.18,3.3,12.9));P('karniz',c(r+.42,r+.3,.35,16),c(r+.6,r+.6,.35,16.35),c(r+.35,r+.35,.2,16.7));for(const e of[-1,1])P('och',box(1.1,H-4,.5,u+e*(r+.55),4,.2));
    const b=S.add(new T.CylinderGeometry(r+.21,r+.21,2.1,14,1,true,-.42,.84).translate(u,14.55,v),std({map:tex(cv(512,400,(g,w,h)=>{g.clearRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';yozuv(g,'S',w*.5,h*.42,250,'#27539c',400,'italic 900','Georgia,serif');g.strokeStyle='#c23a2c';g.lineWidth=20;g.lineCap='round';g.beginPath();g.moveTo(96,300);g.quadraticCurveTo(260,220,420,130);g.stroke();yozuv(g,'NAMANGAN',w/2,h*.88,66,'#5a4636',460,'800','Arial,sans-serif')}),{clamp:1}),alphaTest:.4,roughness:.6}),0);b.receiveShadow=false;
    S.col(u,1.6,6,3.6,17);
    // tik HOTEL yozuvi
    P('qora',box(1.25,8,.3,-7.1,PY+4.1,.2));'HOTEL'.split('').forEach((h,i)=>S.word(h,{w:1.1,h:1.35,fg:'#fff',em:2.4},-7.1,PY+11.3-i*1.5,.4));
    // kirish: yoritilgan oynali ayvon, qora soyabonlar
    P('beton',box(13.6,.3,5,-2.4,0,2.6),box(12.8,.15,4.4,-2.4,.3,2.4));P('oq',box(12.4,.45,4.2,-2.4,3.55,2.2));P('chiroq',box(11.6,.07,.1,-2.4,3.47,4.2),...[-6,-3.6,-1.2,1.2].map(x=>box(1.4,.05,.3,x,3.49,2.8)));for(const x of[-8.4,-5.4,-2.4,.6,3.6])P('oq',box(.14,3.2,.14,x,.4,4.1));
    const ic=std({map:tex(cv(1024,288,(g,w,h)=>{const r=rng(12);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#dfe8ee');q.addColorStop(1,'#8795a4');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<26;i++){g.fillStyle=['#5b6b7c','#b9a88c','#3c4653','#e8e2d4','#7a5c48'][r()*5|0];g.fillRect(r()*w,h*(.35+r()*.4),20+r()*70,h*.5)}g.fillStyle='#262b32';g.fillRect(w*.44,h*.2,w*.12,h*.8);g.fillStyle='#e9d94a';g.fillRect(w*.7,h*.45,44,40);g.fillStyle='#eef1f3';for(let i=0;i<=12;i++)g.fillRect(i*w/12-3,0,6,h);g.fillRect(0,h*.24,w,5)}),{clamp:1}),roughness:.15,metalness:.1});ic.emissive.setHex(0xffffff);ic.emissiveMap=ic.map;ic.emissiveIntensity=.05;ic.userData.em=.5;W.words.push(ic);S.add(pl(12,3.1,-2.4,2,4),ic,0);S.add(mergeGeometries([pl(3.8,3.1,3.6,2,2.1,PI/2),pl(3.8,3.1,-8.4,2,2.1,-PI/2)]),ic,0);
    for(const x of[-6.2,1.6])P('qora',new T.BoxGeometry(3.6,.1,1.7).rotateX(.34).translate(x,3.2,4.9));S.col(-2.4,2.2,12.4,4.2,4);S.lamp(-5.5,6,13,[.9,.95,1]);S.lamp(1,6,13,[.9,.95,1])}
   // plyonkaga o'ralgan palmalar
   {const m=std({color:0xd8d3c8,roughness:.25,transparent:true,opacity:.5,depthWrite:false,side:2}),G=[];for(const[u,v,w,h]of[[-17.1,2,1.9,6.3],[-12,2.3,1.8,5.6],[5.2,2,1.5,5],[9.3,1.8,1.5,4.6]]){G.push(new T.BoxGeometry(w,h,w,1,1,1).translate(u,h/2,v));for(const a of[-1,1])for(const b of[-1,1])P('kul',box(.05,h,.05,u+a*w/2,0,v+b*w/2));for(const y of[h*.33,h*.66,h])for(const a of[-1,1])P('kul',box(w,.04,.04,u,y,v+a*w/2),box(.04,.04,w,u+a*w/2,y,v));P('tana',cyl(.14,.22,h*.62,u,0,v,8));for(let i=0;i<9;i++)P('yaproq',new T.PlaneGeometry(.3,1.5).translate(0,.7,0).rotateX(.55+(i%3)*.35).rotateY(i*.7).translate(u,h*.6,v));S.col(u,v,w,w,h)}const o=S.add(mergeGeometries(G.map(nq)),m,0);o.renderOrder=2}
   // sauna: eshik, zina, yuguruvchi qizil yozuv
   P('oq',box(1.5,2.5,.12,14.3,1.2,.1));P('shisha',box(1.2,2.2,.12,14.3,1.3,.14));for(let i=0;i<4;i++)P('beton',box(2.2,.3*(4-i),.4,14.3,0,.7+i*.4));for(const e of[-1.2,1.2]){P('temir',beam([14.3+e,2.1,.3],[14.3+e,1.1,2.2],.035));for(let i=0;i<5;i++)P('temir',box(.03,.95,.03,14.3+e,1.1-i*.27,.5+i*.4))}P('qora',box(2.7,.62,.14,11.9,2.35,.2));S.word('SAUNA',{w:2.6,h:.55,fg:'#ff3a1c',em:3.2},11.9,2.66,.3);S.lamp(12,2.5,5,[1,.12,.08],2);
   // tomdagi qora qiya devor
   {const s=new T.Shape();s.moveTo(8,0);s.lineTo(21.4,0);s.lineTo(21.4,5.2);s.lineTo(8,.35);s.lineTo(8,0);P('tom',new T.ExtrudeGeometry(s,{depth:20,bevelEnabled:false}).translate(0,H+1.5,-23));P('kul',box(.5,4.6,.7,21.75,H+2.3,-3.1))}
   // turargoh, chizilgan zebra, mashinalar
   S.yer('asf',52,13.6,-1,8.4,.014,8);S.yer('pav',46,1.9,0,.95,.03,4);S.yer('asf',9,6.4,-20,18.4,.014,8);S.yer('maysa',62,2.6,17.5,16.8,.02,5);
   for(const u of[-14.6,-12.2])P('konus',new T.ConeGeometry(.2,.7,10).translate(u,.38,9.5)),P('oq',cyl(.11,.14,.14,u,.32,9.5,10)),P('qora',box(.45,.05,.45,u,.01,9.5));
   {const L=[],t=['cobalt','gentra','gentra','cobalt','captiva','equinox','damas','x6','nexia2','sealu'],q=(u,v,h,i,c)=>{const p=S.L(u,v);if(near(p[0],p[1]).d<2)return;L.push({t:t[i],x:p[0],z:p[1],h:-MH.a+h,c});const l=[4.7,4.6,4.5,4.9,4.7,4.8,3.6,5.3,4.4,4.7][i];S.col(u,v,Math.abs(Math.cos(h))*l*.9+.9,Math.abs(Math.sin(h))*l*.9+.9,1.6)};
    // h: 0 - fasad bo'ylab, PI/2 - yo'lga qaragan
    q(-25.2,3.4,1.75,6,.05);q(-22.4,4.6,1.35,1,.1);q(-16.6,6.4,.95,5,.02);q(-9.4,12.6,2.5,0,.06);q(-4.6,12.9,.5,2,.12);q(1.6,12.7,.42,8,.42);q(7.6,12.6,.8,4,.62);q(13,12.6,1.0,9,.04);q(18.4,12.7,1.05,7,.2);if(!lowQ){q(23.6,12.7,1.2,0,.5);q(8.6,5.2,.12,3,.7)}
    root.add(parkedCars(L))}
   // g'isht ustunli panjara va simdan qilingan bezaklar
   {const v=15.4,st=4.4;for(let u=-10,i=0;u<=47;u+=st,i++){const[X,Z]=S.L(u,v);if(near(X,Z).d<6)continue;P('gisht',box(.62,1.1,.62,u,0,v));for(let k=0;k<5;k++)P('gisht2',box(.66,.035,.66,u,.18+k*.2,v));P('gisht',box(.74,.1,.74,u,1.1,v));S.col(u,v,.7,.7,1.2);if(u+st<=47){for(const y of[.28,.92])P('temir',box(st-.6,.045,.045,u+st/2,y,v));for(let x=.6;x<st-.4;x+=lowQ?.5:.28)P('temir',box(.024,.62,.024,u+x,.3,v));S.col(u+st/2,v,st-.7,.15,1)}}
    for(const u of[-1.5,33])for(let i=0;i<5;i++){const r=.95-i*.13;P('oq',new T.TorusGeometry(r,.035,5,16,PI*.95).rotateZ(PI*(1.02+(i%2)*.03)).translate(u+i*.72-1.4,1.15-i*.1,17.2+i*.05))}
    for(const u of[11.5,24.5])for(const e of[-.4,.4])P('yaproq',new T.IcosahedronGeometry(.62,1).scale(1.1,.85,1).translate(u+e,.45,16.9))}
   S.lamp(-18,9,12);S.lamp(14,9,12);S.done()}

  /* ---------- Bekat va do'kon pavilioni ---------- */
  // j: old tomoni v=0; u0..u1 do'kon, dan keyin kutish joyi
  const pavilion=(j,o)=>{const S=site(j),P=S.P,{u0,u1,uk=0,d=3.6,y=.165}=o,w=u1-u0,c=(u0+u1)/2,FHt=1.35,ty=y+3.05;P('beton',box(w+1,y,d+2.6,c,0,-d/2+.9));P('oq',box(w,.42,d,c,ty-.36,-d/2),box(w,3,.12,c,y,-d));P(o.pes,box(w+.7,FHt,d+1.6,c,ty+.05,-d/2+.35));P(o.yonR,box(.06,FHt-.04,d+1.55,u1+.38,ty+.07,-d/2+.35));P('qora',box(w+.3,.1,d+1,c,ty+FHt+.04,-d/2));P('jpl',box(uk-u0,.42,.1,(u0+uk)/2,y,.04));
    for(let u=u0;u<=u1+.1;u+=(u1-u0)/Math.round((u1-u0)/2.45))P('oq',box(.13,3,.13,u,y,.03));for(const u of[u0,u1])P('oq',box(.13,3,.13,u,y,-d+.05));
    const n=Math.round(w/1.35);for(let i=0;i<n;i++)P('chiroq',cyl(.13,.13,.05,u0+(i+.5)*w/n,ty-.02,.85,10));for(let u=u0+3;u<u1;u+=5)S.lamp(u,2,8,[1,.98,.9],3);
    const m=std({map:tex(o.rasm,{clamp:1}),roughness:.3});m.emissive.setHex(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=.05;m.userData.em=.42;W.words.push(m);{const e=[pl(d,2.65,u1+.02,y+1.36,-d/2,PI/2),pl(d,2.65,u0-.02,y+1.36,-d/2,-PI/2)];for(const g of e){const q=g.attributes.uv;for(let i=0;i<4;i++)q.setX(i,.63+q.getX(i)*.24)}S.add(mergeGeometries([pl(w,2.65,c,y+1.36,.0),...e]),m,0)}
    // peshtaxtadagi harflar: bitta shaffof rasm
    const h=tex(cv(2048,Math.round(2048*FHt/(w+.7)),o.peshyozuv),{clamp:1}),hm=new T.MeshStandardMaterial({map:h,alphaTest:.35,emissive:0xffffff,emissiveMap:h,emissiveIntensity:.35,roughness:.5});hm.userData.em=1.5;W.words.push(hm);S.add(pl(w+.7,FHt,c,ty+.05+FHt/2,-d/2+.35+(d+1.6)/2+.07),hm,0);
    S.col((u0+uk)/2,-d/2,uk-u0,d+.1,4.4);if(u1>uk)S.col((uk+u1)/2,-d/2,u1-uk,d,4.4);
    // tashqaridagi muzlatkich
    if(o.muz!==undefined){P('konus',box(.95,2.05,.75,o.muz,y,.55));S.add(pl(.8,1.75,o.muz,y+1.08,.94),muzM,0);S.col(o.muz,.55,.95,.75,2)}return S};
  const muzM=(()=>{const m=std({map:tex(cv(128,280,(g,w,h)=>{const r=rng(6);g.fillStyle='#eef6ee';g.fillRect(0,0,w,h);for(let j=0;j<6;j++){for(let i=0;i<9;i++){g.fillStyle=['#f08a1c','#e8b81e','#3f9e3a','#5a2a1a','#d8301e'][(j+(r()*2|0))%5];g.fillRect(6+i*13.4,10+j*45,10,32);g.fillStyle='#fff';g.fillRect(6+i*13.4,24+j*45,10,7)}g.fillStyle='#9aa39a';g.fillRect(0,43+j*45,w,4)}}),{clamp:1}),roughness:.2});m.emissive.setHex(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=.08;m.userData.em=.6;W.words.push(m);return m})();
  // vitrina rasmi: reklama plyonkalari, javonlar, kutish joyi oynasi
  const vit=(rang,nom,k0)=>(g,w,h)=>{const r=rng(19);const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#f4f1e2');q.addColorStop(1,'#c9c4b2');g.fillStyle=q;g.fillRect(0,0,w,h);const n=8,cw=w/n;
    for(let i=0;i<n;i++){const x=i*cw;if(i<n*k0&&i%3!=2){const p=g.createLinearGradient(x,0,x+cw,h);p.addColorStop(0,rang[0]);p.addColorStop(1,rang[1]);g.fillStyle=p;g.fillRect(x,0,cw,h);g.save();g.translate(x+cw/2,h*.34);g.rotate(-.06);g.textAlign='center';g.textBaseline='middle';yozuv(g,nom,0,0,cw*.27,'#fff',cw*.84);g.restore();g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x+cw*.14,h*.72,cw*.72,h*.05);g.fillRect(x+cw*.2,h*.81,cw*.6,h*.04)}
      else if(i==5||i==7){/* kutish joyi yonidagi shaffof oyna: ichkarisi */const p=g.createLinearGradient(0,0,0,h);p.addColorStop(0,'#fbf8ea');p.addColorStop(.5,'#cfd3c6');p.addColorStop(1,'#6e7068');g.fillStyle=p;g.fillRect(x,0,cw,h);for(let e=0;e<5;e++){g.fillStyle=['#58b4d8','#e6d84a','#d8402c','#eef2f0','#3b8f4a'][e];g.fillRect(x+cw*(.1+e*.17),h*(.42+r()*.12),cw*.12,h*.3)}g.fillStyle='#3a3d3f';g.fillRect(x+cw*.06,h*.74,cw*.88,h*.05)}
      else{for(let j=0;j<5;j++){for(let e=0;e<14;e++){g.fillStyle=['#d8402c','#e8b22a','#3b8f4a','#2f6fb8','#f0ede2','#a2502c'][r()*6|0];g.fillRect(x+6+e*(cw-12)/14,h*(.14+j*.165)+r()*8,(cw-12)/14-3,h*.105)}g.fillStyle='#8d8674';g.fillRect(x+4,h*(.265+j*.165),cw-8,5)}}
      g.fillStyle='#fffdf0';g.fillRect(x+cw*.2,h*.03,cw*.6,7);g.fillStyle='#d8d5ca';g.fillRect(x-3,0,6,h)}};
  // Milliy bank bekati (NBU tomonda)
  {const b=W.bstops.find(q=>q.pav);if(b){const o=1.75,j=joy(b.x-b.dz*o,b.z+b.dx*o,Math.atan2(b.dz,-b.dx)),v=vit(['#e8601a','#c22a16'],'FANTA',.6);
    const S=pavilion(j,{u0:-15.2,u1:4.6,uk:4.6,pes:'jpl',yonR:'sariqJ',muz:-9.7,rasm:cv(2048,274,v),peshyozuv:(g,w,h)=>{g.clearRect(0,0,w,h);g.textBaseline='middle';const t=(s,x,y,k,c,m,e)=>{g.save();g.translate(x*w,y*h);g.rotate(e||0);g.lineJoin='round';g.font=`900 ${k*h}px "Arial Black",Arial,sans-serif`;if(e){g.strokeStyle='#fff';g.lineWidth=h*.12;g.strokeText(s,0,0,m*w)}g.fillStyle=c;g.fillText(s,0,0,m*w);g.restore()};t('FANTA',.018,.56,.6,'#f07814',.12,-.05);t('MARKET',.155,.54,.62,'#fff',.215);t('FANTA',.42,.44,.52,'#2b3fc4',.1,-.05);g.fillStyle='#ff6a4d';g.beginPath();g.moveTo(.435*w,.7*h);g.lineTo(.505*w,.66*h);g.lineTo(.475*w,.97*h);g.fill();
      g.fillStyle='#fff';const X=.60*w,Y=.40*h,q=.27*h;g.beginPath();g.arc(X,Y,q,PI*.86,PI*2.14);g.lineTo(X,.95*h);g.fill();g.fillStyle='#5d4a40';g.beginPath();g.arc(X,Y,q*.52,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(X,Y,q*.4,0,7);g.fill();t('MILLIY BANK',.645,.30,.44,'#fff',.33);t('BEKATI',.645,.75,.44,'#fff',.33)}});
    const P=S.P,y=.165;for(const e of[-1.25,1.25]){P('kul',box(1.35,.06,.42,e,y+.42,.58));for(const x of[-.5,.5])P('kul',box(.05,.42,.36,e+x,y,.58))}P('yashil',box(.62,1.5,.5,-3.6,y,.5));P('oq',new T.CylinderGeometry(.75,.75,.95,12,1,false,-PI/2,PI).rotateZ(PI/2).scale(1,.45,1).translate(-3.6,y+1.75,.7));P('shisha',box(.4,.45,.03,-3.6,y+.9,.76));P('oq',box(.62,2,.08,-7.9,y,.45));P('qizil',box(.2,1.2,.02,-7.9,y+.6,.5));P('qora',box(.6,.55,.5,-4.7,y,.6),box(.12,2.4,.12,6.6,0,1.2));S.col(-3.6,.5,.65,.55,2);S.done()}}
  // narigi tomondagi do'kon
  {const S=pavilion(DK,{u0:-4.8,u1:4.8,uk:4.8,d:3.2,pes:'qizil',yonR:'qizil',muz:-3.2,rasm:cv(1024,280,vit(['#c81a1a','#8c0f12'],'COLA',.5)),peshyozuv:(g,w,h)=>{g.clearRect(0,0,w,h);g.textBaseline='middle';yozuv(g,'Coca-Cola',.03*w,.5*h,.66*h,'#fff',.4*w,'italic 700','Georgia,"Times New Roman",serif');yozuv(g,'MARKET',.46*w,.54*h,.46*h,'#fff',.27*w);g.fillStyle='#fff';g.beginPath();g.arc(.85*w,.5*h,.42*h,0,7);g.fill();g.fillStyle='#d8201c';g.beginPath();g.arc(.85*w,.5*h,.33*h,0,7);g.fill()}}),P=S.P;P('yashil',box(1.4,.34,.1,2.6,2.75,.15));P('nur',box(.35,1.7,.35,5.6,.2,.6));P('qizil',box(.37,.3,.37,5.6,1.9,.6),box(.37,.2,.37,5.6,0,.6));S.done()}

  /* ---------- Qarag'aylar: qishin-yozin yashil, kechqurun shoda chiroqlar ---------- */
  // rasmda bino oldi ochiq: o'z-o'zidan ekiladigan katta daraxtlar qo'yilmaydi
  for(let u=-24;u<=22;u+=6){const k=MH.L(u,V0-5);W.bare.push({x:k[0],z:k[1],r:7})}
  {const L=[],B=R.B,A=R.A,qo=(r,s,o,k)=>{const p=at(r,s,r.hw+o);if(near(p.x,p.z,r.id).d<4||near(p.x,p.z).d<3||W.bNear(p.x,p.z).some(b=>{const e=p.x-b.x,f=p.z-b.z;return Math.abs(e*b.c-f*b.s)<b.w+.5&&Math.abs(e*b.s+f*b.c)<b.d+.5})||W.lamps.some(l=>!l.hide&&Math.hypot(l.px-p.x,l.pz-p.z)<2.2))return;{L.push([p.x,p.z,k,L.length*1.7]);W.bare.push({x:p.x,z:p.z,r:3.6})}};
   const b0=(()=>{let k=0,d=1e9;B.pts.forEach((p,i)=>{const e=(p.x-MH.x)**2+(p.z-MH.z+V0)**2;if(e<d){d=e;k=i}});return B.pts[k].s})(),a0=(()=>{let k=0,d=1e9;A.pts.forEach((p,i)=>{const e=(p.x-PJ()[0])**2+(p.z-PJ()[1])**2;if(e<d){d=e;k=i}});return A.pts[k].s})();
   [[6.4,1],[-1,1.12],[-8,1.05],[-14.4,.72],[-21.5,.8],[-28,1.1],[-34.5,.95],[-41,1.08],[-74,.95]].forEach(([u,k])=>qo(B,b0+u,5.3,k));
   [[-34,.95],[-26,.8],[-19,1.05],[24,.9],[31,1.1]].forEach(([u,k])=>qo(A,a0+u,5.4,k));
   const m=std({map:qarT(),color:0x9ba886,alphaTest:.42,roughness:.95,emissive:0xff8a2a,emissiveIntensity:0},{sn:.3});m.emissiveMap=m.map;m.userData.em=.9;W.words.push(m);
   const kr=mergeGeometries([...[0,1,2,3].map(i=>[new T.PlaneGeometry(5.5,6.2).translate(0,4.5,0).rotateY(i*PI/4+.2),0]),...[0,1,2].map(i=>[new T.PlaneGeometry(4.6-i*1.1,4.6-i*1.1).rotateX(-PI/2+.12).rotateY(i*1.1).translate(0,2.8+i*1.35,0),1])].map(([g])=>{const n=g.attributes.normal,p=g.attributes.position;for(let k=0;k<4;k++){const x=p.getX(k)*.3,z=p.getZ(k)*.3,l=Math.hypot(x,.8,z);n.setXYZ(k,x/l,.8/l,z/l)}const t=g.clone(),ix=t.index.array;for(let k=0;k<ix.length;k+=3){const v=ix[k];ix[k]=ix[k+1];ix[k+1]=v}return mergeGeometries([g,t])}));
   const M4=new T.Matrix4,Q=new T.Quaternion,Yo=new T.Vector3(0,1,0),V=new T.Vector3,V2=new T.Vector3,ins=(g,mt,sh)=>{const o=new T.InstancedMesh(g,mt,L.length);L.forEach(([x,z,s,a],i)=>o.setMatrixAt(i,M4.compose(V.set(x,0,z),Q.setFromAxisAngle(Yo,a),V2.set(s,s,s))));o.castShadow=!!sh;o.receiveShadow=!sh;o.computeBoundingSphere();root.add(o)};
   if(L.length){ins(kr,m,1);ins(cyl(.13,.21,2.9,0,0,0,8),M.tana,1);
    const r=rng(27),n=lowQ?14:26,bp=[];for(let i=0;i<n;i++){const y=1.7+r()*4.2,R0=(y<2.6?1.3+(y-1.7)*1.1:2.4*(1-(y-2.6)/4.8))*(.55+r()*.45),a=r()*6.283;bp.push([Math.cos(a)*R0,y,Math.sin(a)*R0])}ins(mergeGeometries(bp.map(p=>new T.IcosahedronGeometry(.075,0).translate(...p))),M.lampa,0);
    const gp=[];for(const[x,z,s,a]of L)for(const p of bp){V.set(...p).multiplyScalar(s).applyAxisAngle(Yo,a);gp.push(x+V.x,V.y,z+V.z)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(gp,3));var nur=new T.Points(g,new T.PointsMaterial({map:glowTex,size:1.15,color:0xffa64a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));root.add(nur);
    for(const[x,z]of L){W.bAdd({x,z,w:.25,d:.25,c:1,s:0,h:4});W.lamps.push({x,z,c:[1,.58,.22],r:6.5,hide:1,y:3})}}
   var shoda=nur}

  /* ---------- Ustunlardagi gul va kapalak, qo'shimcha chiroq yelkalari ---------- */
  {const L=W.lamps.filter(l=>!l.hide&&l.px<-4470&&l.px>-4835&&Math.abs(l.pz-1202-(l.px+4650)*.154)<45),t=gulT(),m=new T.MeshStandardMaterial({map:t,alphaTest:.3,side:2,roughness:.5,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.12});m.userData.em=1.25;W.words.push(m);
   const yel=(s,k)=>[new T.TubeGeometry(new T.CatmullRomCurve3([[0,7.5],[s*.1,8.2],[s*.7,8.75],[s*2.1*k,9.35]].map(([x,y])=>new T.Vector3(x,y,k>.9?.0:.25*(x*s))) ),10,.042,6),box(.7,.09,.25,s*(2.1*k+.28),9.3,k>.9?0:.25*2.1*k)],M4=new T.Matrix4,ins=(g,mt,sh)=>{if(!L.length)return;const o=new T.InstancedMesh(g,mt,L.length);L.forEach((l,i)=>o.setMatrixAt(i,M4.makeRotationY(l.a).setPosition(l.px,.12,l.pz)));o.castShadow=!!sh;o.computeBoundingSphere();root.add(o)};
   ins(mergeGeometries([...yel(-1,1),...yel(1,.8)].map(nq)),M.kul,1);ins(mergeGeometries([box(.55,.03,.2,-2.38,9.27,0),box(.55,.03,.2,1.96,9.27,.42)].map(nq)),M.chiroq,0);
   ins(new T.PlaneGeometry(2.15,3.5).translate(0,5.2,.14).rotateY(.45),m,0)}

  W.shohNames=[['Milliy bank bekati',...(b=>b?[b.x,b.z]:[MH.x,MH.z])(W.bstops.find(q=>q.pav)),6,0]];
  const far=lowQ?420:700,avval=W.aeroTick;W.aeroTick=(t,x,z)=>{avval(t,x,z);root.visible=(x-MH.x)**2+(z-MH.z)**2<far*far;if(shoda)shoda.material.opacity=U.night.value*.75}
  function PJ(){const b=W.bstops.find(q=>q.pav);return b?[b.x,b.z]:[MH.x+85,MH.z-60]}}
