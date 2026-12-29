// Uch pahlavon choraxasidan aeroportgacha: haykal, ko'prik, park, bozor, stadion, aeroport.
// O'rni OpenStreetMap va xarita bo'yicha, ko'rinishi suratlarga qarab o'zimiz chizgan o'xshatma.
import * as T from 'three';
import {U,std,cv,tex,rng} from './util.js';
import {word} from './joylar.js';
import {parkedCars} from './car.js';
import {makePerson} from './people.js';
import {fountain} from './park.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const PI=Math.PI,nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal'&&k!='uv')g.deleteAttribute(k);return g};
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),cyl=(a,b,h,x,y,z,n=14)=>new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z);
const beam=(a,b,r,n=6)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),g=new T.CylinderGeometry(r,r,L,n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()));const m=A.add(B).multiplyScalar(.5);return g.translate(m.x,m.y,m.z)};
const inP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2)if(P[i+1]>y!=P[j+1]>y&&x<(P[j]-P[i])*(y-P[i+1])/(P[j+1]-P[i+1])+P[i])c=!c;return c};
export const KBOG=[-3763,-1086,-3703,-1020,-3684,-1002,-3655,-960,-3657,-862,-3764,-860,-3842,-858,-3842,-925,-3838,-955];
const BAZ={x:-3547,z:1023,a:-.59},STA={x:-3965,z:838,a:109*PI/180},TER={x:-5568,z:2631},ADIR=161*PI/180,BU=[-.655,-.757];
let PL;
export function planAero({R,at,S}){
  const f=[],bare=[],fc=(x,z,r)=>f.push({x,z,r}),rd=(id,x,y,o,sd=1)=>{const r=R[id],s=S(id,x,y),a=at(r,s,sd*(r.hw+o));return{x:a.x,z:a.z,s,r,a:Math.atan2(a.dz*sd,-a.dx*sd)}};
  // Uch pahlavon: yo'lning o'ng tomonida
  const pah=rd('A',-2306,-204,13);for(const u of[-14,-5,5,14])fc(pah.x+Math.cos(pah.a)*u,pah.z-Math.sin(pah.a)*u,9);bare.push({x:pah.x,z:pah.z,r:14});for(const k of[-44,-33,-22,-11,0,11]){const q=at(R.A,pah.s+k,R.A.hw+4.5);bare.push({x:q.x,z:q.z,r:9});if(k<-8)fc(at(R.A,pah.s+k,R.A.hw+14).x,at(R.A,pah.s+k,R.A.hw+14).z,8)}
  // ko'prik: ikki yo'l o'rtasidan Ququmboy shoh ko'chasi bo'ylab
  const a0=at(R.A,S('A',-2562,-523),0),b0=at(R.B,S('B',-2580,-567),0),br={x:(a0.x+b0.x)/2,z:(a0.z+b0.z)/2};
  for(let u=-140;u<=140;u+=12)for(const v of[-8,8]){const x=br.x+BU[0]*u-BU[1]*v,z=br.z+BU[1]*u+BU[0]*v;fc(x,z,14);bare.push({x,z,r:13})}
  const kam=rd('A',-3734,-1099,9),yas=rd('B',-3648,-1026,9);fc(kam.x,kam.z,15);fc(yas.x,yas.z,15);bare.push({x:kam.x,z:kam.z,r:12},{x:yas.x,z:yas.z,r:14});
  for(let x=-3840;x<-3650;x+=20)for(let y=-1080;y<-855;y+=20)if(inP(KBOG,x,y))fc(x,-y,9);
  for(const u of[-24,0,24])for(const v of[-24,0,24])fc(BAZ.x+u*Math.cos(BAZ.a)+v*Math.sin(BAZ.a),BAZ.z-u*Math.sin(BAZ.a)+v*Math.cos(BAZ.a),16);
  for(let u=-95;u<=95;u+=24)for(const v of[-46,-20,6,32,52]){const c=Math.cos(STA.a),s=Math.sin(STA.a);fc(STA.x+u*c+v*s,STA.z-u*s+v*c,17)}
  for(const[x,z,r]of[[-5568,2631,55],[-5530,2560,45],[-5610,2560,42],[-5470,2560,34]])fc(x,z,r);bare.push({x:-5530,z:2562,r:34});
  const nbu={x:-4681,z:1153,a:Math.atan2(-.156,.988)};for(const u of[-13,0,13])for(const v of[-6,8,20]){fc(nbu.x+u*Math.cos(nbu.a)+v*Math.sin(nbu.a),nbu.z-u*Math.sin(nbu.a)+v*Math.cos(nbu.a),9)}bare.push({x:nbu.x+Math.sin(nbu.a)*24,z:nbu.z+Math.cos(nbu.a)*24,r:15});
  const nb=(x,z)=>inP(KBOG,x,-z)||Math.hypot(x-STA.x,z-STA.z)<125||x<-5300&&z>2480;
  PL={pah,br,kam,yas,nbu};
  return{fix:f,bare,nb,...PL,names:[['NBU bank',nbu.x,nbu.z,43,1],['Uch pahlavon',pah.x,pah.z,10,1],['Kamolot bog‘i',kam.x,kam.z,9,1],['Yashil bozor',yas.x,yas.z,9,1],['Navbahor stadioni',STA.x,STA.z,24,0],['Namangan aeroporti',-5552,2600,19,1]]}}

export function buildAero(W,{scene,R,at,near,lowQ,asphalt,paver}){
  const root=new T.Group();scene.add(root);const S=[],anim=[],M={},lam=(c,r=.7,m=0,o={})=>std({color:c,roughness:r,metalness:m,...o});
  Object.assign(M,{white:lam(0xeceae4,.6),conc:lam(0xb6b2aa,.9),dconc:lam(0x8f8c86,.92),granit:lam(0x17181b,.16,.2),step:lam(0x9b9489,.85),steel:lam(0xa9b0b5,.35,.6),dark:lam(0x1c2024,.5),blue:lam(0x1c5fae,.45),green:lam(0x2f7d4a,.6),lawn:lam(0x55692f,1),soil:lam(0x6d6248,1),red:lam(0x9c3327,.9),pitch:lam(0x3c7a2c,1),seat:lam(0x1f6fc2,.7),yel:lam(0xe4b21f,.6),wood:lam(0x6b4a2f,.8),glass:lam(0x2b5f86,.06,.5),bronze:lam(0x8a7a5a,.38,.55),run:lam(0x3b3d40,.95),line:lam(0xe6e6e0,.8)});
  M.asp=std({map:asphalt,roughness:.85,color:0xb0b1b6},{wet:1});M.pav=std({map:paver,roughness:.75},{wet:1});for(const k of['asp','pav','lawn','run','line','pitch','red']){M[k].polygonOffset=true;M[k].polygonOffsetFactor=M[k].polygonOffsetUnits=k=='line'?-3:k=='run'||k=='lawn'?1.6:1}
  M.lamp=new T.MeshStandardMaterial({color:0xfff3dd,emissive:0xffcf8a,emissiveIntensity:2.2});M.lamp.userData.em=2.4;M.up=new T.MeshStandardMaterial({color:0xfff0d0,emissive:0xffb45e,emissiveIntensity:2});M.up.userData.em=3;W.words.push(M.lamp,M.up);
  const uvS=(g,k)=>{g=nq(g);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const X=Math.abs(n.getX(i)),Y=Math.abs(n.getY(i)),Z=Math.abs(n.getZ(i));if(Y>X&&Y>Z)u.setXY(i,p.getX(i)/k,p.getZ(i)/k);else if(X>Z)u.setXY(i,p.getZ(i)/k,p.getY(i)/k);else u.setXY(i,p.getX(i)/k,p.getY(i)/k)}return g};
  const site=(x,z,a,far)=>{const g=new T.Group(),c=Math.cos(a),s=Math.sin(a),q={};g.position.set(x,0,z);g.rotation.y=a;root.add(g);S.push({g,x,z,far:lowQ?far*.6:far});const L=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
    return{g,L,P:(m,...G)=>{(q[m]??=[]).push(...G)},col:(u,v,w,d,h)=>{const p=L(u,v);W.bAdd({x:p[0],z:p[1],w:w/2,d:d/2,c,s,h})},lamp:(u,v,r=14,col=[1,.8,.54])=>{const p=L(u,v);W.lamps.push({x:p[0],z:p[1],c:col,r,hide:1,y:4})},
      word:(t,o,u,y,v,ry=0)=>{const m=word(t,o);m.position.set(u,y,v);m.rotation.y=ry;m.castShadow=false;g.add(m);W.words.push(m.material);return m},floor:(m,w,d,u,v,y=.012,k=6)=>(q[m]??=[]).push(uvS(new T.PlaneGeometry(w,d).rotateX(-PI/2).translate(u,y,v),k)),
      done:(sh=1)=>{for(const k in q){const o=new T.Mesh(mergeGeometries(q[k].map(nq)),M[k]);o.castShadow=!!sh&&!/asp|pav|lawn|run|line|pitch/.test(k);o.receiveShadow=true;g.add(o)}}}};
  const flagT=std({map:tex(cv(96,56,g=>{g.fillStyle='#0b93c9';g.fillRect(0,0,96,18);g.fillStyle='#fff';g.fillRect(0,18,96,20);g.fillStyle='#12a05a';g.fillRect(0,38,96,18);g.fillStyle='#d3151b';g.fillRect(0,18,96,2);g.fillRect(0,36,96,2);g.fillStyle='#fff';g.beginPath();g.arc(12,9,6,0,7);g.fill();g.fillStyle='#0b93c9';g.beginPath();g.arc(15,9,5,0,7);g.fill()}),{clamp:1}),side:2,roughness:.8});
  const flag=(o,u,v,h)=>{o.P('steel',cyl(.05,.09,h,u,0,v,8));const f=new T.Mesh(new T.PlaneGeometry(2.7,1.6),flagT);f.position.set(u+1.4,h-.95,v);o.g.add(f)};

  /* ---------- Uch pahlavon ---------- */
  {const p=PL.pah,o=site(p.x,p.z,p.a,420);o.floor('pav',30,13,0,2,.02,4);
   o.P('step',box(19,.22,8.4,0,0,0),box(18,.22,7.4,0,.22,0));o.P('granit',box(16,1.0,5.6,0,.44,-.3),box(12.4,1.15,4.0,0,1.44,-.5));
   o.P('granit',box(17,4.6,.5,0,.2,-5.4));o.P('steel',box(17.3,.16,.7,0,4.8,-5.4));for(const x of[-8.7,8.7])o.P('granit',box(.8,5.1,.9,x,0,-5.4));
   o.word('УЧ ПАҲЛАВОН',{w:8.6,h:.82,fg:'#e9d9a6',em:.7},0,2.02,1.52);o.word('UCH PAHLAVON',{w:6,h:.5,fg:'#cdbb86',em:.5},0,.94,2.52);
   // haykal orqasidagi qoya
   {const r=rng(8),g=new T.IcosahedronGeometry(1,4),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i),z=q.getZ(i),k=1+.16*Math.sin(x*5.1+y*3.3)*Math.cos(z*4.7+x*2)+.07*Math.sin(y*13+x*9);q.setXYZ(i,x*k*5.0,Math.max(-.2,y*k*3.0+1.1),z*k*1.15)}g.computeVertexNormals();M.rock=lam(0x2b2c30,.75,.1,{emissive:0x6b4320,emissiveIntensity:.1});M.rock.userData.em=.35;W.words.push(M.rock);o.P('rock',nq(g).translate(.2,2.55,-1.75))}
   o.col(0,-.4,17,6.6,3);o.col(0,-5.4,17.6,1,5);
   // uch haykal: bronza polvonlar
   const bz=std({color:0x9a8054,roughness:.36,metalness:.62,emissive:0x9a6a2c,emissiveIntensity:.1});bz.userData.em=.55;W.words.push(bz);[[-2.5,.16,'L'],[0,0,'M'],[2.55,-.16,'R']].forEach(([x,ry,k],i)=>{const m=makePerson({top:'#a08a60',pants:'#a08a60',skin:'#c08d68',hat:i==0}),J=m.userData;m.traverse(q=>{if(q.isMesh)q.material=bz});m.scale.set(3.05,2.7,3.35);m.position.set(x,2.57,-.05+(i==1?-.25:0));m.rotation.y=ry-PI/2;o.g.add(m);for(let q=0;q<40;q++)J.pose('fold',0,.2);{const B=n=>J.bones.find(q=>q.name==n);B('LeftArm').rotateZ(-1.12);B('RightArm').rotateZ(-1.02);B('LeftArm').rotateY(.10);B('RightArm').rotateY(.12);
     const add=(n,g)=>{const q=new T.Mesh(g,bz);q.castShadow=true;B(n).add(q)},el=(x,y,z,a,b,c)=>nq(new T.SphereGeometry(1,20,14).scale(a,b,c).translate(x,y,z));add('Spine2',mergeGeometries([el(.075,.035,.085,.085,.085,.105),el(.075,.035,-.085,.085,.085,.105),el(-.01,.10,0,.115,.10,.20),el(-.02,.17,0,.085,.09,.12)]));add('Spine1',el(.015,.02,0,.125,.15,.155));add('Spine',mergeGeometries([el(.01,.02,0,.125,.13,.158),nq(new T.TorusGeometry(.158,.026,8,28).rotateX(PI/2).scale(.88,1.5,1.06).translate(.005,-.055,0)),nq(new T.BoxGeometry(.03,.20,.06).translate(.15,-.14,.03))]))}});
   for(const[u,v]of[[-6,4.6],[0,5.2],[6,4.6]]){o.P('dark',box(.5,.3,.4,u,.02,v));o.P('up',box(.36,.1,.2,u,.3,v-.06));o.lamp(u,v-2,8,[1,.72,.42])}
   for(const s of[-1,1]){for(let i=0;i<5;i++)o.P('green',new T.IcosahedronGeometry(.62,1).translate(s*(10.6+i*.9),.55,-2.6+i*1.1))}o.done()}

  /* ---------- Ko'prik (Ququmboy shoh ko'chasi) ---------- */
  {const B=PL.br,a=Math.atan2(-BU[1],BU[0]),o=site(B.x,B.z,a,900),H=6.0,TH=1.15,Wd=21,SP=19,RA=135;// x: ko'prik bo'ylab, z: ko'ndalang
   o.P('conc',box(SP*2,TH,Wd,0,H,0));o.P('dconc',...[-8,-4.8,-1.6,1.6,4.8,8].map(z=>box(SP*2,.55,.9,0,H-.5,z)));M.asph=std({map:asphalt,roughness:.85,color:0xb0b1b6},{wet:1});o.P('asph',uvS(new T.PlaneGeometry(SP*2,Wd-1).rotateX(-PI/2).translate(0,H+TH+.05,0),8));for(const z of[-5.2,5.2])for(let x=-SP+2;x<SP;x+=6)o.P('white',box(2.4,.02,.13,x,H+TH+.05,z));o.P('white',box(SP*2,.3,.4,0,H+TH,0));
   // qiya ko'tarmalar
   const top=u=>{const t=Math.min(1,Math.max(0,(RA-Math.abs(u))/(RA-SP-6)));return(H+TH)*t*t*(3-2*t)};
   for(const s of[-1,1]){const sh=new T.Shape(),N=22;sh.moveTo(s*SP,0);const E=[[SP,H-.02]];sh.lineTo(s*SP,H+TH);for(let i=0;i<=N;i++){const u=SP+(RA-SP)*i/N;sh.lineTo(s*u,Math.max(.02,top(u)))}sh.lineTo(s*RA,0);sh.lineTo(s*SP,0);
     const g=new T.ExtrudeGeometry(sh,{depth:Wd,bevelEnabled:false}).translate(0,0,-Wd/2);o.P('conc',uvS(g,6));
     const v=[],id=[],uv=[];for(let i=0;i<=N;i++){const u=SP+(RA-SP)*i/N,y=Math.max(.02,top(u))+.05;for(const z of[-Wd/2+.5,Wd/2-.5]){v.push(s*u,y,z);uv.push(u/8,z/8)}if(i<N){const k=i*2;s>0?id.push(k,k+1,k+2,k+1,k+3,k+2):id.push(k,k+2,k+1,k+1,k+2,k+3)}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(id);q.computeVertexNormals();o.P('asph',q);
     // yon nishab: beton plitalar yo'l tomonga
     for(const e of[-1,1]){const w=9;for(let i=0;i<N;i++){const u0=SP+(RA-SP)*i/N,u1=SP+(RA-SP)*(i+1)/N,h0=top(u0),h1=top(u1);if(h1<.3&&h0<.3)continue;const z=e*(Wd/2+.02),A=[s*u0,h0*.86,z],B1=[s*u1,h1*.86,z],C=[s*u1,0,z+e*h1*1.05],D=[s*u0,0,z+e*h0*1.05],g=new T.BufferGeometry(),t=e*s>0?[A,D,C,A,C,B1]:[A,C,D,A,B1,C];g.setAttribute('position',new T.Float32BufferAttribute(t.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(12).fill(0),2));g.computeVertexNormals();o.P(i<3?'dconc':'lawn2',g)}}
     const L=RA-SP;for(let i=0;i<8;i++){const u=SP+L*(i+.5)/8,h=top(u);if(h>.5)o.col(s*u,0,L/8+.4,Wd+h*1.7,h+1)}
     for(const e of[-1,1])for(let i=0;i<N;i++){const u0=SP+L*i/N,u1=SP+L*(i+1)/N;o.P('white',beam([s*u0,top(u0)+.45,e*(Wd/2-.25)],[s*u1,top(u1)+.45,e*(Wd/2-.25)],.28,4))}}
   M.lawn2=lam(0x5d6a35,1);
   // panjara naqshli ustunlar: uch qator
   const lt=cv(256,512,g=>{g.fillStyle='#d9d2c2';g.fillRect(0,0,256,512);g.strokeStyle='#7b705c';g.lineWidth=7;for(let y=0;y<4;y++)for(let x=0;x<2;x++){const X=64+x*128,Y=64+y*128;g.beginPath();for(let k=0;k<=8;k++){const a=k*PI/4+PI/8;g[k?'lineTo':'moveTo'](X+Math.cos(a)*40,Y+Math.sin(a)*40)}g.stroke();for(let k=0;k<4;k++){const a=k*PI/2+PI/4;g.beginPath();g.moveTo(X+Math.cos(a)*40,Y+Math.sin(a)*40);g.lineTo(X+Math.cos(a)*92,Y+Math.sin(a)*92);g.stroke()}g.strokeRect(X-14,Y-14,28,28)}}),lg=cv(64,256,g=>{const q=g.createLinearGradient(0,256,0,0);q.addColorStop(0,'#ffb866');q.addColorStop(.35,'#a8621f');q.addColorStop(1,'#1c0d04');g.fillStyle=q;g.fillRect(0,0,64,256)});
   M.lat=std({map:tex(lt,{clamp:1}),roughness:.8,emissive:0xffffff,emissiveMap:tex(lg,{clamp:1}),emissiveIntensity:.6});M.lat.userData.em=.85;W.words.push(M.lat);
   for(const x of[-17.2,0,17.2]){for(const z of[-8.6,-2.9,2.9,8.6]){o.P('lat',box(x?1.5:1.25,H-.7,1.5,x,.36,z));o.P('dconc',box(x?1.8:1.45,.4,1.8,x,0,z));o.P('up',box(.2,.08,.9,x-(x?Math.sign(x)*.95:.7),.42,z));if(x)o.col(x,z,1.8,1.8,6)}o.P('conc',box(1.7,.75,Wd-1,x,H-1.1,0));o.lamp(x*.86,0,16,[1,.68,.36])}
   for(const s of[-1,1]){// yuzidagi yozuvlar: ko'k bannerlar, o'rtada katta taxta
     const ry=s>0?0:PI,z=s*(Wd/2+.06);const w=(t,o1,x,y)=>o.word(t,o1,s*x,y,z,ry);o.P('steel',box(SP*2,.12,.12,0,H+TH+1.05,s*(Wd/2-.1)));for(let x=-SP;x<=SP;x+=1.5)o.P('steel',box(.06,1.05,.06,x,H+TH,s*(Wd/2-.1)));
     w(s>0?'DAVLATOBOD TUMANIGA XUSH KELIBSIZ!':'GULLAR SHAHRIGA XUSH KELIBSIZ!',{w:13,h:1.5,fg:'#fff',bg:'#1450a8',em:.5},-11.6,H+.95);w('GULLAR SHAHRI NAMANGAN',{w:13,h:1.5,fg:'#fff',bg:'#1450a8',em:.5},11.6,H+.95);
     w('NAMANGANLIKLAR.UZ',{w:9.6,h:2.9,fg:'#fff',bg:'#0f8f63',em:.8},0,H+1.55);const t=o.word('4,5 m',{w:1.1,h:1.1,fg:'#111',bg:'#fff',em:.4},s*7.2,H-.05,z+s*.05,ry);
     }
   // ustidan o'tib turgan mashinalar
   const mk=[];for(let i=0;i<(lowQ?3:6);i++){const g=parkedCars([{t:['cobalt','gentra','matiz','damas','spark','nexia2'][i],x:0,z:0,h:0,c:.3+i*.1}]);const w=new T.Group();w.add(g);o.g.add(w);mk.push({w,d:i%2?1:-1,o:i*47,v:9+i%3*1.6})}
   anim.push({s:S.at(-1),f:t=>{for(const q of mk){const u=((t*q.v+q.o)%(RA*2)-RA)*q.d,h=top(Math.abs(u)<SP?0:u);q.w.position.set(u,(Math.abs(u)<SP+6?H+TH:Math.max(.02,h))+.02,q.d*4.6);q.w.rotation.set(0,q.d>0?0:PI,0);const e=(top(u+1)-top(u-1))/2;q.w.rotation.z=q.d*(Math.abs(u)<SP+6?0:Math.atan(e))}}});
   o.done()}

  /* ---------- Lola naqshli chiroq ustunlari (o'rta bordyurda) ---------- */
  {const P=[],r=R.A;for(let s=0;s<r.len;s+=34){const p=at(r,s,0);if(p.x>-2215||p.x<-3080||Math.hypot(p.x-PL.br.x,p.z-PL.br.z)<32)continue;const q=R.B;let b=1e9,m=null;for(const k of q.pts){const d=(k.x-p.x)**2+(k.z-p.z)**2;if(d<b){b=d;m=k}}P.push({x:(p.x+m.x)/2,z:(p.z+m.z)/2,a:Math.atan2(-p.dz,p.dx)})}
   const pole=mergeGeometries([cyl(.09,.16,8.6,0,.3,0,10),...[-1,1].map(s=>beam([0,8.6,0],[0,9.2,s*2.1],.05)),cyl(.22,.3,.8,0,.2,0,10)].map(nq)),head=mergeGeometries([-1,1].map(s=>nq(box(.24,.09,.75,0,9.12,s*2.2)))),pet=[];for(const[y,k]of[[4.2,1],[5.9,.8]])for(let i=0;i<4;i++){const a=i*PI/2+.4,q=(u,v)=>new T.Vector3(Math.cos(a)*u*k,y+v*k,Math.sin(a)*u*k);pet.push(nq(new T.TubeGeometry(new T.CatmullRomCurve3([q(.08,0),q(.72,.45),q(.6,1.25),q(.92,1.9),q(.28,1.25),q(.08,1.75)]),14,.032,4)))}
   const M4=new T.Matrix4,ins=(g,m,sh)=>{const i=new T.InstancedMesh(g,m,P.length);P.forEach((p,k)=>i.setMatrixAt(k,M4.makeRotationY(p.a).setPosition(p.x,0,p.z)));i.castShadow=!!sh;i.computeBoundingSphere();root.add(i)};if(P.length){ins(pole,M.steel,1);ins(head,W.headMat??M.lamp);ins(mergeGeometries(pet),W.tulM??M.lamp)}for(const p of P)W.lamps.push({x:p.x,z:p.z,c:[1,.86,.68],r:21,hide:1,y:8.6})}

  /* ---------- NBU bank (S-Namangan mehmonxonasi ro'parasida) ----------
     Suratga qarab: to'rt tomonida ham bir xil baland ravoq va oltin NBU yozuvi, ikki yonida tik oynalar, o'rta va tepa karniz */
  {const p=PL.nbu,o=site(p.x,p.z,p.a,lowQ?1300:1150),W0=22,D0=22,H=30.2;
   M.ng=std({map:tex(cv(512,1024,(g,w,h)=>{const r=rng(21);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const y=j*256,x=i*128,q=g.createLinearGradient(x,y,x+90,y+256),k=r()*14;q.addColorStop(0,`hsl(${209+k*.4},56%,${62+k}%)`);q.addColorStop(.5,`hsl(212,60%,${49+k}%)`);q.addColorStop(1,`hsl(214,64%,${39+k}%)`);g.fillStyle=q;g.fillRect(x,y,128,256);g.fillStyle='rgba(16,34,84,.42)';g.fillRect(x,y+196,128,60)}g.fillStyle='#14224e';for(let i=0;i<=4;i++)g.fillRect(i*128-4,0,8,h);for(let j=0;j<4;j++){g.fillRect(0,j*256-5,w,10);g.fillRect(0,j*256+192,w,8);g.fillRect(0,j*256+70,w,5)}for(let k=0;k<6;k++){const x=(r()*4|0)*128,y=(r()*4|0)*256;g.fillStyle='#0a1430';g.fillRect(x+6,y+78,116,10);g.fillStyle='rgba(190,215,255,.35)';g.fillRect(x+8,y+88,112,96)}})),roughness:.1,metalness:.35,emissive:0xffe0a8,emissiveMap:tex(cv(256,512,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const r=rng(5);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=r();if(v>.62){g.fillStyle=`rgba(255,220,160,${v*.8})`;g.fillRect(i*64+4,j*128+38,56,56)}}})),emissiveIntensity:0});W.jwin.push(M.ng);M.gold=std({color:0xd8a531,roughness:.3,metalness:.8});M.clad=lam(0xb3b5b8,.65);M.gran=lam(0x6f747a,.35);
   const gl=g=>{g=nq(g);const q=g.attributes.position,u=g.attributes.uv;for(let i=0;i<q.count;i++)u.setXY(i,q.getX(i)/4.2,q.getY(i)/13.4);return g},ar=(w,y0,y1)=>{const s=new T.Shape();s.moveTo(-w/2,y0);s.lineTo(w/2,y0);s.lineTo(w/2,y1);s.absarc(0,y1,w/2,0,PI);s.lineTo(-w/2,y0);return s},yoy=(x,w,y0,y1,b)=>{const s=new T.Shape();s.moveTo(x-w/2,y0);s.lineTo(x+w/2,y0);s.lineTo(x+w/2,y1);s.quadraticCurveTo(x,y1+b*2,x-w/2,y1);s.lineTo(x-w/2,y0);return s};
   o.P('clad',box(W0-1.2,H,D0-1.2,0,0,0));
   const N=lowQ?12:22;
   for(let k=0;k<4;k++){const e=10.4,T1=(m,...G)=>o.P(m,...G.map(g=>g.rotateY(k*PI/2)));
     // devor qatlami: derazalar o'yib olingan
     const w=new T.Shape();w.moveTo(-11,0);w.lineTo(11,0);w.lineTo(11,H);w.lineTo(-11,H);w.lineTo(-11,0);for(const x of[-6.8,6.8]){w.holes.push(yoy(x,2.8,22.4,26.7,.25),yoy(x,3.7,5.2,20.9,0),yoy(x,3.7,1,4.1,0))}T1('clad',new T.ExtrudeGeometry(w,{depth:.6,bevelEnabled:false,curveSegments:8}).translate(0,0,e));
     for(const x of[-6.8,6.8]){T1('ng',gl(new T.PlaneGeometry(3.2,5).translate(x,24.8,e+.12)),gl(new T.PlaneGeometry(4,20).translate(x,11,e+.12)));T1('clad',box(3.4,.3,.35,x,22.05,e+.75));for(const s of[-1,1])T1('clad',box(.5,5.4,.22,x+s*2.0,22.3,e+.6))}
     for(const s of[-1,1])T1('clad',box(.9,20.8,.3,s*10.4,0,e+.6),box(.7,20.8,.3,s*4.45,0,e+.6),box(.7,5.6,.3,s*4.45,22.3,e+.6),box(.7,5.6,.3,s*10.5,22.3,e+.6));
     // o'rta karniz va tepa karniz (ravoqdan ikki yonda)
     for(const s of[-1,1])T1('clad',box(7.6,.85,1.3,s*7.6,21.15,e+.35),box(7.9,.3,1.75,s*7.75,21.95,e+.4),box(7.7,.45,1.4,s*7.65,27.9,e+.35),box(8,.4,1.8,s*7.8,28.35,e+.4),box(8.3,H-28.6,2.2,s*7.95,28.7,e+.35),box(1,H-27.6,1.9,s*4.1,28.1,e+.6));
     // bo'rtgan ravoq
     const a=ar(7.5,0,28.4);a.holes.push(ar(5.2,4.9,28.4));T1('clad',new T.ExtrudeGeometry(a,{depth:1.5,bevelEnabled:false,curveSegments:N}).translate(0,0,e));T1('ng',gl(new T.ShapeGeometry(ar(5.3,4.8,28.4),N).translate(0,0,e+.75)));T1('clad',new T.CylinderGeometry(3.74,3.74,6,N+6,1,false,-PI/2,PI).rotateX(-PI/2).translate(0,28.4,e-3));
     for(const x of[-1.3,1.3])T1('dark',box(.09,25.6,.1,x,4.9,e+.8));for(let y=8.2;y<26;y+=3.3)T1('dark',box(5.2,.28,.1,0,y,e+.8));
     const z=e+.95,c=[[0,z],[z,0],[0,-z],[-z,0]][k];o.word('NBU',{w:4.5,h:2.5,fg:'#e2b04a',em:.55},c[0],27.3,c[1],k*PI/2)}
   o.P('clad',box(12,1.4,12,0,H,-1));o.P('steel',cyl(.05,.1,6.5,-4,H+1,-2,8));
   {const z=D0/2-.6;// kirish
    o.P('gran',box(1.1,6,3.4,-2.9,.3,z+3),box(1.1,6,3.4,2.9,.3,z+3),box(6.9,1.7,3.6,0,5,z+3));o.P('dark',box(4.7,4.6,.2,0,.4,z+2));o.P('ng',gl(new T.PlaneGeometry(4.2,4.2).translate(0,2.6,z+2.12)));o.word('O‘ZBEKISTON MILLIY BANKI',{w:5.6,h:.62,fg:'#fff',em:.8},0,5.9,z+4.85);for(let i=0;i<3;i++)o.P('gran',box(9-i*.8,.14,5.6-i*.7,0,i*.14,z+3.4))}
   o.P('clad',box(8,6.4,11,W0/2+4.6,0,-3),box(8.6,.5,11.6,W0/2+4.6,6.4,-3));o.P('ng',gl(new T.PlaneGeometry(5.4,3.2).translate(W0/2+4.6,3.6,2.53)));
   o.col(0,0,W0+2,D0+2,30);o.col(0,D0/2+2.2,8,3.6,6);o.col(W0/2+4.6,-3,8,11,7);
   o.floor('pav',36,14,0,D0/2+7,.02,4);for(const u of[-14,-10.8,-7.6])flag(o,u,D0/2+6.5,13);
   // panjara: oltin uchli
   for(const s of[-1,1])for(let u=4.5;u<18;u+=.42){o.P('steel',box(.045,1.5,.045,s*u,.25,D0/2+13.6));if(!((u*100|0)%5))o.P('gold',new T.SphereGeometry(.07,6,5).translate(s*u,1.85,D0/2+13.6))}
   for(const s of[-1,1]){o.P('steel',box(13.8,.07,.07,s*11.2,.45,D0/2+13.6),box(13.8,.07,.07,s*11.2,1.5,D0/2+13.6));for(const u of[4.4,11.2,18]){o.P('clad',box(.4,1.9,.4,s*u,0,D0/2+13.6));o.P('gold',new T.SphereGeometry(.2,10,8).translate(s*u,2.1,D0/2+13.6))}o.col(s*11.2,D0/2+13.6,14,.3,1.6);o.lamp(s*6,D0/2+8,13);
     for(const[u,v]of[[15.5,10],[17.5,4],[13.6,3]]){const q=o.L(s*u,D0/2+v);W.moreTrees.push([q[0],q[1],1,.62])}}
   o.done()}

  /* ---------- Shoh ko'cha va aeroport yo'li bo'yidagi daraxtzor (sun'iy yo'ldosh suratiga qarab) ---------- */
  {const r=rng(77),free=(x,z)=>near(x,z).d>5.5&&!W.fix.some(f=>(f.x-x)**2+(f.z-z)**2<(f.r+2)**2)&&!W.bare.some(f=>(f.x-x)**2+(f.z-z)**2<f.r*f.r)&&!W.sites.some(q=>(q.x-x)**2+(q.z-z)**2<27*27)&&!W.bstops.some(q=>(q.x-x)**2+(q.z-z)**2<130)&&!W.nope(x,z,4)&&!W.bNear(x,z).some(c=>{const dx=x-c.x,dz=z-c.z;return Math.abs(dx*c.c-dz*c.s)<c.w+3&&Math.abs(dx*c.s+dz*c.c)<c.d+3});
   for(const[id,rows,st]of[['A',[10],15],['B',[10],15],['AR',[9,17,26],14]])for(const o of rows)for(let s=20+o;s<R[id].len-20;s+=st*(lowQ?1.6:1)){const p=at(R[id],s+r()*3,R[id].hw+o+r()*1.5);if(id!='AR'&&(p.x>-620||p.x<-1740&&p.x>-2540))continue;if(free(p.x,p.z))W.moreTrees.push([p.x,p.z,id=='AR'?0:r()<.25?1:0,.7+r()*.45])}}

  /* ---------- Kamolot bog'i ---------- */
  {const p=PL.kam,sh=[];for(let i=0;i<KBOG.length;i+=2)sh.push(new T.Vector2(KBOG[i],KBOG[i+1]));const o=site(0,0,0,1e9);S.at(-1).x=-3755;S.at(-1).z=965;S.at(-1).far=620;const g=new T.ShapeGeometry(new T.Shape(sh)).rotateX(-PI/2).translate(0,-.006,0);o.P('lawn',g);
   const way=(q,w)=>{for(let i=0;i+1<q.length;i++){const[a,b]=[q[i],q[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]);o.P('pav',uvS(new T.PlaneGeometry(L+w*.8,w).rotateX(-PI/2).rotateY(an).translate((a[0]+b[0])/2,.02+i*.002,-(a[1]+b[1])/2),4))}};
   const G0=[p.x,-p.z],C0=[-3757,-960];way([G0,[-3752,-1040],C0,[-3757,-880]],7);way([[-3815,-945],C0,[-3680,-945]],5);o.P('pav',uvS(new T.CircleGeometry(17,40).rotateX(-PI/2).translate(C0[0],.03,-C0[1]),4));
   const fo=fountain(8,6,lowQ);fo.position.set(C0[0],0,-C0[1]);o.g.add(fo);W.waters?.push(fo.userData.water);W.bAdd({x:C0[0],z:-C0[1],w:6.6,d:6.6,c:1,s:0,h:.7});for(let a=0;a<6.2;a+=.785)W.lamps.push({x:C0[0]+Math.cos(a)*15,z:-C0[1]+Math.sin(a)*15,c:[1,.8,.52],r:12,hide:1,y:4}),o.P('dark',cyl(.05,.08,3.6,C0[0]+Math.cos(a)*15,0,-C0[1]+Math.sin(a)*15,8)),o.P('lamp',new T.SphereGeometry(.24,10,8).translate(C0[0]+Math.cos(a)*15,3.75,-C0[1]+Math.sin(a)*15));
   const r=rng(44);for(let x=-3838;x<-3655;x+=13)for(let y=-1078;y<-862;y+=13){const X=x+r()*5,Y=y+r()*5;if(!inP(KBOG,X,Y)||Math.hypot(X-C0[0],Y-C0[1])<21||Math.abs(X+3755)<7||Math.abs(Y+945)<6||near(X,-Y).d<6||Math.hypot(X-p.x,-Y-p.z)<16)continue;W.moreTrees.push([X,-Y,r()*3|0,.75+r()*.5])}
   o.done(0);
   const e=site(p.x,p.z,p.a,420);e.floor('pav',26,11,0,1,.02,4);for(const x of[-6.2,6.2]){e.P('white',box(1.6,5.6,1.6,x,0,0),box(2,.4,2,x,5.6,0));e.P('blue',box(1.64,1.2,1.64,x,2.2,0));e.col(x,0,1.7,1.7,5)}{const s=new T.Shape();s.absarc(0,0,7.1,.62,PI-.62);s.absarc(0,0,6.3,PI-.62,.62,true);e.P('green',new T.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false}).translate(0,1.7,-.35))}e.P('white',box(12.4,1.5,.5,0,5.3,0));e.word('KAMOLOT BOG‘I',{w:10,h:1.15,fg:'#0f6b3c',em:.9},0,6.05,.3);
   for(const s of[-1,1])for(let k=0;k<9;k++){const x=s*(8.2+k*2.4),q=e.L(x,0);if(near(q[0],q[1]).d<4)break;e.P('white',box(.35,1.5,.35,x,0,0));e.P('steel',box(2.4,.07,.07,x+s*1.2,.4,0),box(2.4,.07,.07,x+s*1.2,1.2,0));for(let u=.3;u<2.4;u+=.3)e.P('steel',box(.03,.95,.03,x+s*u,.35,0));e.col(x+s*1.2,0,2.4,.3,1.4)}e.lamp(-4,3,12);e.lamp(4,3,12);e.done()}

  /* ---------- Yashil bozor ---------- */
  {const o=site(BAZ.x,BAZ.z,BAZ.a,560);o.floor('asp',68,68,0,0,.004,8);for(const z of[-19,0,19]){const s=new T.Shape();s.moveTo(-9,4.6);s.absarc(0,-1.5,10.85,PI-.594,.594,true);s.lineTo(8.6,4.35);s.absarc(0,-1.6,10.5,.605,PI-.605);const g=new T.ExtrudeGeometry(s,{depth:58,bevelEnabled:false,curveSegments:10}).translate(0,0,-29).rotateY(PI/2).translate(0,0,z);o.P('green',g);for(let x=-28;x<=28;x+=8)for(const e of[-8.6,8.6])o.P('steel',cyl(.12,.14,4.6,x,0,z+e,8)),o.col(x,z+e,.4,.4,4);
     for(const e of[-4.2,0,4.2]){for(let x=-26;x<=26;x+=5.2)if(Math.abs(x)>2){o.P('wood',box(4.6,.85,1.3,x,0,z+e));o.col(x,z+e,4.6,1.3,1)}}for(let x=-22;x<=22;x+=11)o.P('lamp',box(1.3,.06,.2,x,5.7,z));o.lamp(-18,z,17,[1,.92,.74]);o.lamp(18,z,17,[1,.92,.74]);o.lamp(0,z,15,[1,.92,.74])}
   const fr=[],r=rng(9),FC=[0xd8322a,0xe98a1c,0xf0c62a,0x4c9b34,0x7a2a56,0xb7d24a,0xc75b2a],add=(m,x,z,y,w)=>{const c=r()*7|0;for(let i=0;i<w*(lowQ?5:11);i++)fr.push([m,x+(r()-.5)*w,y+r()*.14,z+(r()-.5)*.95,c,.75+r()*.6])};for(const z of[-19,0,19])for(const e of[-4.2,0,4.2])for(let x=-26;x<=26;x+=5.2)if(Math.abs(x)>2)for(const u of[-1.5,0,1.5])add(0,x+u,z+e,.9,1.4);
   o.done();
   // ko'cha tomondagi darvoza va rasta
   const p=PL.yas,e=site(p.x,p.z,p.a,420);e.floor('pav',30,11,0,1,.02,4);for(const x of[-7,7]){e.P('white',box(1.5,6.2,1.5,x,0,-2));e.P('green',box(1.9,.5,1.9,x,6.2,-2));e.col(x,-2,1.6,1.6,5)}e.P('green',box(16.4,2.1,.8,0,5.2,-2));e.word('YASHIL BOZOR',{w:13,h:1.5,fg:'#fff',em:1.1},0,6.25,-1.56);
   for(const s of[-1,1]){e.P('wood',box(5.4,.8,1.4,s*12,0,-1.2));for(const x of[9.4,14.6])for(const z of[-2.4,.4])e.P('steel',cyl(.05,.05,2.7,s*x,0,z,6));e.P(s>0?'red2':'blue',new T.BoxGeometry(5.8,.08,3.4).rotateX(.16).translate(s*12,2.75,-1));e.col(s*12,-1.2,5.4,1.5,1)}M.red2=lam(0xb83a2a,.8);
   const f2=[];for(const s of[-1,1])for(const u of[-1.8,-.6,.6,1.8]){const c=r()*7|0;for(let i=0;i<14;i++)f2.push([1,s*12+u+(r()-.5)*1,.84+r()*.16,-1.2+(r()-.5)*1.1,c,.8+r()*.6])}e.lamp(-10,1,12);e.lamp(10,1,12);e.lamp(0,1,12);e.done();
   const M4=new T.Matrix4,C=new T.Color,fm=std({roughness:.55}),ins=(l,g)=>{const i=new T.InstancedMesh(new T.IcosahedronGeometry(.085,1),fm,l.length);l.forEach((q,k)=>{i.setMatrixAt(k,M4.makeScale(q[5],q[5],q[5]).setPosition(q[1],q[2],q[3]));i.setColorAt(k,C.setHex(FC[q[4]]))});i.computeBoundingSphere();g.add(i)};ins(fr,o.g);ins(f2,e.g)}

  /* ---------- Navbahor stadioni ---------- */
  {const o=site(STA.x,STA.z,STA.a,lowQ?1100:760),el=(a,b,m,y)=>{const s=new T.Shape();const h=a-b;s.moveTo(-h,-b);s.lineTo(h,-b);s.absarc(h,0,b,-PI/2,PI/2);s.lineTo(-h,b);s.absarc(-h,0,b,PI/2,PI*1.5);o.P(m,new T.ShapeGeometry(s,20).rotateX(-PI/2).translate(0,y,0))};el(88,43,'red',.03);el(80,35,'pitch',.05);
   for(let i=-5;i<5;i+=2)o.floor('lawn',10.5,66,i*10.5+5,0,.07);for(const x of[-52,0,52])o.floor('line',.14,68,x,0,.09);for(const z of[-34,34])o.floor('line',104,.14,0,z,.09);for(const s of[-1,1]){o.floor('line',.14,40,s*36,0,.09);for(const z of[-20,20])o.floor('line',16,.14,s*44,z,.09);for(const z of[-3.66,3.66])o.P('white',box(.12,2.44,.12,s*52,0,z));o.P('white',box(.12,.12,7.4,s*52,2.44,0))}o.P('line',new T.RingGeometry(9.05,9.2,48).rotateX(-PI/2).translate(0,.09,0));
   const R0=12;for(const s of[-1,1]){for(let k=0;k<R0;k++){const L=120-Math.abs(k-6);o.P(k%4==3?'white':k%2?'seat':'conc',box(L,.42+k*.42,.82,0,0,s*(45.5+k*.82)))}o.P('conc',box(122,6.4,.5,0,0,s*56));o.col(0,s*51,122,11,6)}
   for(const s of[-1,1])for(let k=0;k<R0-4;k++){const N=20;for(let i=0;i<N;i++){const a=-PI/2+PI*(i+.5)/N,r=45.5+k*.82,x=s*(45+Math.cos(a)*r),z=Math.sin(a)*r;if(k%2==0||true)o.P(k%2?'seat':'conc',new T.BoxGeometry(.84,.42+k*.42,PI*r/N*1.03).translate(0,(.42+k*.42)/2,0).rotateY(-(s>0?a:PI-a)).translate(x,0,z))}}
   for(const s of[-1,1])o.col(s*96,0,8,70,5);
   {const z=-1;o.P('white',new T.BoxGeometry(112,.35,14).rotateX(.10).translate(0,14.2,z*51));for(let x=-54;x<=54;x+=9)o.P('steel',cyl(.18,.2,14.4,x,0,z*56.5,8),beam([x,9,z*56.5],[x,13.6,z*47],.09));o.P('glass',box(30,2.6,3,0,6.6,z*54));o.word('NAVBAHOR',{w:26,h:4,fg:'#0d3f8a',em:.9},0,9.5,-56.9,PI);o.word('MARKAZIY STADION',{w:22,h:1.7,fg:'#0d3f8a',em:.7},0,6.4,-56.9,PI)}
   for(const x of[-74,74])for(const z of[-62,62]){o.P('steel',cyl(.35,.8,36,x,0,z,10));o.P('dark',new T.BoxGeometry(8,5,.6).translate(x,38,z));const t=-Math.sign(z);for(let i=0;i<6;i++)for(let j=0;j<3;j++)o.P('lamp',box(.9,.9,.12,x-3.1+i*1.24,36.3+j*1.35,z+t*.36));o.col(x,z,1.6,1.6,10)}for(const x of[-50,0,50])o.lamp(x,0,48,[.8,.9,1]);
   o.done()}

  /* ---------- Aeroport ---------- */
  {const a=Math.atan2(Math.cos(67*PI/180),-Math.sin(67*PI/180)),o=site(TER.x,TER.z,a+PI*0,1500);// old tomoni yo'lga (67° shimoli-sharq)
   const w=62,d=40,z0=d/2,zc=2;o.P('white',box(w,1,d,0,0,zc));
   M.tf=std({map:tex(cv(1024,256,(g,W0,H)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'#5fa3cf');q.addColorStop(.6,'#2d6791');q.addColorStop(1,'#173a55');g.fillStyle=q;g.fillRect(0,0,W0,H);g.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<9;i++){g.beginPath();g.moveTo(i*130,H);g.lineTo(i*130+90,0);g.lineTo(i*130+130,0);g.lineTo(i*130+40,H);g.fill()}g.fillStyle='#dfe5e8';for(let i=0;i<=16;i++)g.fillRect(i*64-3,0,6,H);for(const y of[0,84,170])g.fillRect(0,y,W0,6)}),{clamp:1}),roughness:.12,metalness:.25,emissive:0xffe2b4,emissiveMap:tex(cv(1024,256,(g,W0,H)=>{g.fillStyle='#000';g.fillRect(0,0,W0,H);const r=rng(3);for(let i=0;i<16;i++)for(let j=0;j<3;j++){const v=r();g.fillStyle=v<.8?`rgba(255,226,180,${.35+v*.5})`:'#111';g.fillRect(i*64+5,j*85+8,54,74)}}),{clamp:1}),emissiveIntensity:0});W.jwin.push(M.tf);
   o.P('white',box(w,11,d-1,0,1,zc-.5));{const g=new T.PlaneGeometry(w-6,9.4).translate(0,5.9,zc+z0+.06);o.P('tf',g)}for(const x of[-w/2+1.4,w/2-1.4])o.P('blue',box(2.8,13.4,d+1,x,0,zc));
   {const s=new T.Shape();s.moveTo(-w/2-3,11.6);s.quadraticCurveTo(0,18.5,w/2+3,11.6);s.lineTo(w/2+3,12.5);s.quadraticCurveTo(0,19.7,-w/2-3,12.5);o.P('steel',new T.ExtrudeGeometry(s,{depth:d+9,bevelEnabled:false,curveSegments:24}).translate(0,0,zc-z0-1))}
   {const s=new T.Shape();s.moveTo(-w/2+3,12);s.quadraticCurveTo(0,17.6,w/2-3,12);s.lineTo(-w/2+3,12);o.P('glass',new T.ExtrudeGeometry(s,{depth:.4,bevelEnabled:false,curveSegments:24}).translate(0,-.35,zc+z0-.3))}
   o.P('white',box(w*.8,.5,6,0,4.6,zc+z0+3));for(let x=-24;x<=24;x+=8)o.P('steel',cyl(.2,.2,4.6,x,0,zc+z0+5.4,10));for(const x of[-14,0,14])o.P('dark',box(4.6,3.2,.3,x,.3,zc+z0+.2));
   o.word('NAMANGAN XALQARO AEROPORTI',{w:38,h:2.3,fg:'#ffffff',em:2.2},0,6.75,zc+z0+6.1);o.word('NAMANGAN',{w:22,h:3.4,fg:'#ffffff',em:2},0,13.6,zc+z0+.3);o.col(0,zc,w,d,13);for(const x of[-20,-7,7,20])o.lamp(x,zc+z0+6,17,[1,.93,.8]);
   o.floor('pav',w+26,13,0,zc+z0+6.6,.03,4);for(const x of[-34,-31,-28])flag(o,x,zc+z0+9,11);
   // boshqaruv minorasi
   {const q=[-5614-TER.x,2635-TER.z],ca=Math.cos(a),sa=Math.sin(a),u=q[0]*ca-q[1]*sa,v=q[0]*sa+q[1]*ca;o.P('white',cyl(3,3.6,23,u,0,v,20));o.P('blue',cyl(4.6,3.2,2.2,u,22.6,v,20));o.P('glass',cyl(5.6,4.7,3.4,u,24.8,v,20));o.P('white',cyl(6,6,.6,u,28.2,v,20));o.P('steel',cyl(.08,.12,6,u,28.8,v,8));o.col(u,v,6,6,20);const b=new T.Mesh(new T.SphereGeometry(.3,10,8),new T.MeshBasicMaterial({color:0xff2a1a}));b.position.set(u,35,v);o.g.add(b);anim.push({s:S.at(-1),f:t=>{b.visible=t%1.6<.8}})}
   // perron, uchish yo'lagi va samolyotlar
   {const c=Math.cos(ADIR),s=Math.sin(ADIR),fl=(m,x,z,L,w0,y)=>{const e=new T.PlaneGeometry(L,w0).rotateX(-PI/2).rotateY(ADIR).translate(x-TER.x,y,z-TER.z).rotateY(-a);o.P(m,uvS(e,8))};fl('run',-5855,2660,862,138,.0);fl('run',-6100,2820,2300,45,.01);for(let k=-1100;k<1100;k+=60)fl('line',-6100+c*k,2820-s*k,30,.9,.03);for(const e of[-21,21])fl('line',-6100+s*e,2820+c*e,2300,.5,.03);for(let k=0;k<8;k++)fl('line',-6100-c*1120+s*(k*5-17.5),2820+s*1120+c*(k*5-17.5),24,2,.03);fl('yel',-5855,2648,840,.3,.03)}
   // to'siq: aeroport hududi
   o.done();
   const f=site(0,0,0,1e9);S.at(-1).x=-5560;S.at(-1).z=2560;S.at(-1).far=900;const FN=[[-5300,-2660],[-5470,-2608],[-5528,-2611],[0],[-5606,-2640],[-5700,-2598],[-5960,-2506]];for(let i=0;i+1<FN.length;i++){const A=FN[i],B=FN[i+1];if(A.length<2||B.length<2)continue;const L=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.ceil(L/3),an=Math.atan2(B[1]-A[1],B[0]-A[0]);for(let k=0;k<n;k++){const x=A[0]+(B[0]-A[0])*(k+.5)/n,z=-(A[1]+(B[1]-A[1])*(k+.5)/n);f.P('steel',new T.BoxGeometry(.09,2.4,.09).translate(0,1.2,0).translate(x,0,z));for(const y of[.4,1.2,2.2])f.P('steel',new T.BoxGeometry(L/n,.04,.04).rotateY(an).translate(x,y,z));for(let u=-1.2;u<1.3;u+=.4)f.P('steel',new T.BoxGeometry(.025,1.8,.025).translate(x+Math.cos(an)*u,1.3,z-Math.sin(an)*u))}W.bAdd({x:(A[0]+B[0])/2,z:-(A[1]+B[1])/2,w:L/2,d:.3,c:Math.cos(an),s:Math.sin(an),h:2.4})}
   // avtoturargoh
   {const L=[],r=rng(5),ty=['cobalt','gentra','spark','nexia2','captiva','damas'],X0=-5606,Z0=2552;f.P('asp',uvS(new T.PlaneGeometry(74,38).rotateX(-PI/2).rotateY(ADIR).translate(X0,.0,Z0),8));for(const v of[-12,-3,12])for(let u=-33;u<=33;u+=3){const x=X0+Math.cos(ADIR)*u+Math.sin(ADIR)*v,z=Z0-Math.sin(ADIR)*u+Math.cos(ADIR)*v;if(near(x,z).d<4)continue;for(const e of[-1.5])f.P('line',new T.PlaneGeometry(.12,4.8).rotateX(-PI/2).rotateY(ADIR).translate(x+Math.cos(ADIR)*e,.03,z-Math.sin(ADIR)*e));if(r()<.62){L.push({t:ty[r()*6|0],x,z,h:-ADIR+PI/2,c:r()});W.bAdd({x,z,w:.9,d:2.2,c:Math.cos(ADIR),s:Math.sin(ADIR),h:1.5})}}f.g.add(parkedCars(L));for(const u of[-24,0,24]){const x=X0+Math.cos(ADIR)*u+Math.sin(ADIR)*4.6,z=Z0-Math.sin(ADIR)*u+Math.cos(ADIR)*4.6;f.P('steel',cyl(.08,.13,8,x,0,z,8));f.P('lamp',box(1.6,.12,.3,x,8,z));W.lamps.push({x,z,c:[1,.92,.78],r:24,hide:1,y:7})}}
   f.done();
   // samolyot
   const plane=(tail)=>{const g=new T.Group(),wh=[],bl=[],dk=[],st=[];wh.push(new T.CylinderGeometry(1.95,1.95,26,24).rotateZ(PI/2),new T.SphereGeometry(1.95,24,14).scale(2.1,1,1).translate(13,0,0),new T.ConeGeometry(1.95,8,24).rotateZ(PI/2).scale(1,1,1).translate(-17,.0,0).applyMatrix4(new T.Matrix4().makeShear(.0,0,0,0,0,0)));
     const wing=(x0,sp,ch,tip,sw,y,z0,t)=>{for(const s of[-1,1]){const h=new T.Shape();h.moveTo(x0+ch/2,z0);h.lineTo(x0-sw+tip/2,sp);h.lineTo(x0-sw-tip/2,sp);h.lineTo(x0-ch/2,z0);h.closePath();const e=new T.ExtrudeGeometry(h,{depth:t,bevelEnabled:false}).rotateX(s>0?PI/2:-PI/2);if(s<0)e.translate(0,-t,0);st.push(e.translate(0,y,0))}};wing(1,17,6.4,1.7,7,-.9,1,.45);wing(-17.5,6.6,3.4,1.4,2.6,.7,.4,.25);
     {const h=new T.Shape();h.moveTo(-14,1.2);h.lineTo(-18.4,7.8);h.lineTo(-20.6,7.8);h.lineTo(-19.6,.8);bl.push(new T.ExtrudeGeometry(h,{depth:.4,bevelEnabled:false}).translate(0,0,-.2))}
     for(const s of[-1,1]){bl.push(new T.CylinderGeometry(1.05,.9,4,18).rotateZ(-PI/2).translate(2.4,-2.1,s*5.6));dk.push(new T.CylinderGeometry(.86,.86,.1,18).rotateZ(PI/2).translate(4.42,-2.1,s*5.6));for(let x=-12;x<=11.5;x+=.95)dk.push(new T.BoxGeometry(.34,.44,.06).translate(x,.55,s*1.88));bl.push(new T.BoxGeometry(24,.28,.05).translate(-.4,-.12,s*1.95));dk.push(cyl(.55,.55,.4,0,0,0,14).rotateX(PI/2).translate(-1,-3.05,s*2.6-.2));st.push(box(.2,1.9,.2,-1,-3,s*2.6))}
     dk.push(cyl(.42,.42,.35,0,0,0,14).rotateX(PI/2).translate(11,-3.2,-.17),new T.BoxGeometry(1.1,.6,2.2).translate(14.7,.75,0));st.push(box(.16,1.6,.16,11,-3,0));
     for(const[l,m]of[[wh,M.white],[bl,M.blue],[dk,M.dark],[st,M.steel]]){const q=new T.Mesh(mergeGeometries(l.map(nq)),m);q.castShadow=true;q.receiveShadow=true;g.add(q)}for(const s of[1,-1]){const t=word('NAMANGAN AIR',{w:9,h:.95,fg:'#1450a8',em:.1});t.position.set(3,1.25,s*1.62);t.rotation.set(s>0?-.62:.62,s>0?0:PI,0);t.rotation.order='YXZ';g.add(t)}return g};
   const air=new T.Group();root.add(air);S.push({g:air,x:-5560,z:2600,far:lowQ?1100:1900});for(const[k,h]of[[40,-.6],[-30,-.5],[-110,-.75]]){const p=plane();p.position.set(-5700+Math.cos(ADIR)*-k,3.62,2705+Math.sin(ADIR)*k);p.rotation.y=ADIR+PI/2+h;air.add(p)}
   // vaqti-vaqti bilan uchib ketadigan samolyot
   const fly=plane();air.add(fly);const lb=new T.Mesh(new T.SphereGeometry(.4,8,6),new T.MeshBasicMaterial({color:0xff3a2a}));lb.position.set(0,2.3,0);fly.add(lb);const lw=new T.Mesh(new T.SphereGeometry(.5,8,6),new T.MeshBasicMaterial({color:new T.Color(4,4,3.6)}));lw.position.set(14.5,-1.3,0);fly.add(lw);
   anim.push({s:S.at(-1),f:t=>{const q=t%95,c=Math.cos(ADIR),s=Math.sin(ADIR);fly.visible=q<58;if(!fly.visible)return;const v=q<6?0:q-6,L=-900+Math.min(1.15*v*v,1e9)*(v<30?1:0)+(v<30?0:1035+69*(v-30)),k=Math.max(0,v-24),y=3.62+k*k*.33;fly.position.set(-6100+c*L,y,2820-s*L);fly.rotation.set(0,ADIR,Math.min(.2,k*.03));lb.visible=t%1.1<.12}})}

  W.aeroTick=(t,x,z)=>{for(const s of S)s.g.visible=(s.x-x)**2+(s.z-z)**2<s.far*s.far;for(const q of anim)if(q.s.g.visible)q.f(t)};W.aeroTick(0,0,0);}
