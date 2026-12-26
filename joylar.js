// Shaharning taniqli joylari. Favvora va masjid: tayyor modellar (CREDITS.md). Qolganlari o'zimiz chizgan, o'xshatma.
import * as T from 'three';
import PL from './cars/places.js';
import {geo} from './models.js';
import {Buf,std,cv,tex,rng} from './util.js';
import {parkedCars} from './car.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const mm=a=>mergeGeometries(a.map(g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal')g.deleteAttribute(k);return g}));
const beam=(a,b,r)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),g=new T.CylinderGeometry(r,r,L,5,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()));const m=A.add(B).multiplyScalar(.5);return g.translate(m.x,m.y,m.z)};
// ikki qavatli fazoviy panjara: P(u,v) tashqi, Q(u,v) ichki sirt
const lattice=(P,Q,n,m,r)=>{const g=[],k=(f,i,j)=>f(i/n,j/m),h=(i,j)=>Q((i+.5)/n,(j+.5)/m);for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){if(i<n)g.push(beam(k(P,i,j),k(P,i+1,j),r));if(j<m)g.push(beam(k(P,i,j),k(P,i,j+1),r));if(i<n&&j<m){const c=h(i,j);for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])g.push(beam(k(P,i+a,j+b),c,r*.7));if(i<n-1)g.push(beam(c,h(i+1,j),r));if(j<m-1)g.push(beam(c,h(i,j+1),r))}}return mm(g)};
export const word=(t,{w=8,h=1.4,fg='#fff',bg=null,font='800 150px "Arial Black",Arial,sans-serif',em=1.2,spans=null}={})=>{const X=Math.min(2048,Math.round(256*w/h));const x=tex(cv(X,256,(g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}g.font=font;g.textBaseline='middle';const s=spans||[[t,fg]],tw=s.reduce((a,[q])=>a+g.measureText(q).width,0),k=Math.min(1,W*.94/tw);g.translate((W-tw*k)/2,H/2+6);g.scale(k,1);let o=0;for(const[q,c]of s){g.fillStyle=c;g.fillText(q,o,0);o+=g.measureText(q).width}}),{clamp:1});
  const m=new T.MeshStandardMaterial({map:x,transparent:!bg,alphaTest:bg?0:.35,emissive:0xffffff,emissiveMap:x,emissiveIntensity:em,roughness:.5,side:bg?0:2});m.userData.em=em;return new T.Mesh(new T.PlaneGeometry(w,h),m)};
const scale=(c1,c2)=>tex(cv(256,256,(g)=>{g.fillStyle=c1;g.fillRect(0,0,256,256);for(let y=-1;y<9;y++)for(let x=-1;x<9;x++){const X=x*32+(y%2?16:0),Y=y*32;const q=g.createLinearGradient(X,Y-16,X,Y+32);q.addColorStop(0,c2);q.addColorStop(1,c1);g.fillStyle=q;g.beginPath();g.moveTo(X,Y-32);g.lineTo(X+16,Y);g.lineTo(X,Y+32);g.lineTo(X-16,Y);g.fill();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=2;g.stroke()}}));

export function monument(I,W,low){
  const S=9.6,G=new T.Group();G.scale.setScalar(14.4);G.position.y=.42;I.add(G);const M=PL.mon,add=(k,m,c=1)=>{const o=new T.Mesh(geo(M[k],false),m);o.castShadow=!!c;o.receiveShadow=true;G.add(o);return o};
  add('solid',std({vertexColors:true,roughness:.45,side:2}));add('gold',std({color:0xd98a18,roughness:.3,metalness:.55,side:2}));
  add('green',new T.MeshStandardMaterial({color:0x0f7f63,transparent:true,opacity:.82,roughness:.12,emissive:0x0a5a45,emissiveIntensity:.3,side:2}));
  const t=W.tube=new T.MeshStandardMaterial({color:0x0b4aa8,transparent:true,opacity:.88,roughness:.12,metalness:.3,emissive:0x0f56d8,emissiveIntensity:.5,side:2});add('tube',t)}

export function buildPlaces(W,{rand,bg,scene,near,asphalt,paver,lowQ}){
  const G=W.places=new T.Group();scene.add(G);W.words=[];
  const col=(x,z,w,d,h,a=0)=>{const o={x,z,w,d,c:Math.cos(a),s:Math.sin(a),h};W.cols.push(o);const r=Math.hypot(w,d);for(let i=Math.floor((x-r)/30);i<=(x+r)/30;i++)for(let j=Math.floor((z-r)/30);j<=(z+r)/30;j++){const k=i*999+j;(bg.get(k)||bg.set(k,[]).get(k)).push(o)}};
  const at=s=>{const g=new T.Group(),c=Math.cos(s.a),n=Math.sin(s.a);g.position.set(s.x,0,s.z);g.rotation.y=s.a;G.add(g);const L=(x,z)=>[s.x+x*c+z*n,s.z-x*n+z*c];return{g,L,add:(o,m,x=0,y=0,z=0,sh=1)=>{if(!o.isObject3D)o=new T.Mesh(o,m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;g.add(o);return o},b:(w,h,d,x,y,z,m,sh=1)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);o.castShadow=!!sh;o.receiveShadow=true;g.add(o);return o},
    col:(x,z,w,d,h)=>{const p=L(x,z);col(p[0],p[1],w,d,h,s.a)},lamp:(x,z,r,c=[1,.86,.66])=>{const p=L(x,z);W.lamps.push({x:p[0],z:p[1],c,r,hide:1,y:5})},
    word:(t,o,x,y,z)=>{const q=word(t,o);q.position.set(x,y,z);g.add(q);W.words.push(q.material);return q},
    floor:(w,d,x,z,m,k=8,y=.012)=>{const o=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),m),u=o.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/k,u.getY(i)*d/k);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o}}};
  const po=(m,f)=>{m.polygonOffset=true;m.polygonOffsetFactor=f;m.polygonOffsetUnits=f;return m};
  const asp=po(std({map:asphalt,roughness:.8,color:0xb0b1b6},{wet:1}),1),pav=po(std({map:paver,roughness:.72},{wet:1}),1),white=std({color:0xeceae3,roughness:.55}),stone=std({color:0xd3c7ae,roughness:.65}),black=std({color:0x15171b,roughness:.45}),steel=std({color:0xaeb4ba,roughness:.35,metalness:.7}),yellow=std({color:0xd9bd72,roughness:.7}),grey=std({color:0x8c9094,roughness:.8}),blue=std({color:0x1d5fa8,roughness:.1,metalness:.35}),grass=std({color:0x5f7238,roughness:1}),
    glassN=W.plGlass=new T.MeshStandardMaterial({color:0x0c161e,roughness:.07,metalness:.3,emissive:0xffdca8,emissiveIntensity:.5});

  /* ---- Yusufxon o'g'li Qosimxon masjidi ---- */
  {const s=W.fx.mosque,P=at(s),M=PL.mos,R=new T.Group();R.scale.setScalar(30);P.g.add(R);const add=(k,m)=>{const o=new T.Mesh(geo(M[k],false),m);o.castShadow=o.receiveShadow=true;R.add(o);return o};
   add('solid',std({vertexColors:true,roughness:.6,side:2}));
   const rt=scale('#1a2740','#4a5f86'),uv=(g,f)=>{const p=g.attributes.position,u=[];for(let i=0;i<p.count;i++)u.push(...f(p.getX(i)*30,p.getY(i)*30,p.getZ(i)*30));g.setAttribute('uv',new T.Float32BufferAttribute(u,2))};
   const ro=add('roof',std({map:rt,roughness:.42,metalness:.25,side:2}));uv(ro.geometry,(x,y,z)=>[x/7,z/7]);const tw=add('tower',ro.material);uv(tw.geometry,(x,y,z)=>[Math.atan2(z,Math.abs(x)-20.5)/6.283*4,y/7]);
   const gt=scale('#9a6a10','#ffd566');gt.repeat.set(20,8);const gold=std({map:gt,roughness:.28,metalness:.55});gold.emissive=new T.Color(0x7a4a08);gold.emissiveIntensity=.22;add('gold',std({color:0xd9a233,roughness:.28,metalness:.6,emissive:0x7a4a08,emissiveIntensity:.22}));
   for(const[x,y,r,h]of[[0,18.2,14.75,11.4],[29.1,14.2,6.6,5.5],[-29.1,14.2,6.6,5.5]])P.add(new T.SphereGeometry(1,56,26,0,6.2832,0,Math.PI/2).scale(r,h,r),gold,x,y,0);
   P.floor(150,50,0,60,pav,4);P.floor(110,90,0,0,pav,4,.006);P.floor(130,26,0,98,asp,8,.016);P.floor(18,46,0,130,asp,8,.008);
   for(let i=-4;i<=4;i++)if(i){P.lamp(i*14,54,15);P.lamp(i*14,76,13)}P.lamp(0,40,26);P.lamp(0,22,24);for(const z of[98,122,144])for(const x of[-22,0,22])P.lamp(x,z,17);
   P.col(0,1,23,33,30);P.col(0,0,42,20,14);
   // archa va gulzorlar, turargoh
   const cs=[],tr=[];for(let i=-6;i<=6;i++)for(const z of[46,72]){if(Math.abs(i)<2)continue;cs.push(new T.ConeGeometry(1.1,5.4,9).translate(i*9,3.2,z));tr.push(new T.CylinderGeometry(.14,.18,.8,6).translate(i*9,.4,z))}P.add(mm(cs),std({color:0x2f5234,roughness:1}));P.add(mm(tr),std({color:0x5a4632,roughness:1}));
   const L=[];for(let i=-18;i<=18;i++)if(rand()<.5){const p=P.L(i*3.2,99);L.push({t:['sedan','lux','van','hatch','gentra','matiz'][rand()*6|0],x:p[0],z:p[1],h:-s.a+Math.PI/2,c:rand()});P.col(i*3.2,99,.95,2.2,1.5)}G.add(parkedCars(L));
   W.keep.push([s.x,s.z,80]);const q=P.L(0,110);W.keep.push([q[0],q[1],45])}

  /* ---- Do'stlik savdo sanoat majmuasi darvozasi ---- */
  {const P=at(W.fx.dostlik),b=P.b;P.floor(22,26,0,2,asp);
   for(const q of[-1,1]){b(2.3,9.2,3,q*4.6,0,0,white);for(let i=-1;i<=1;i++)b(.12,9,.08,q*4.6+i*.62,.1,1.53,grey,0);
     const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(0,5.6);sh.quadraticCurveTo(q*3.6,5.2,q*4,0);sh.lineTo(q*3.1,0);sh.quadraticCurveTo(q*2.8,3.8,q*.9,4.2);sh.lineTo(q*.9,0);P.add(new T.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:false,curveSegments:14}).translate(0,0,-.6),white,q*5.7,0,0).material.side=2;P.col(q*6.6,0,3.4,1.6,8);
     P.add(new T.CylinderGeometry(.05,.06,3.2,6),steel,q*5,12.2,0);const fl=tex(cv(96,56,g=>{g.fillStyle='#0b93c9';g.fillRect(0,0,96,19);g.fillStyle='#fff';g.fillRect(0,19,96,18);g.fillStyle='#12a05a';g.fillRect(0,37,96,19);g.fillStyle='#d3151b';g.fillRect(0,18,96,2);g.fillRect(0,36,96,2);g.fillStyle='#fff';g.beginPath();g.arc(12,9,6,0,7);g.fill();g.fillStyle='#0b93c9';g.beginPath();g.arc(15,9,5,0,7);g.fill()}),{clamp:1});P.add(new T.PlaneGeometry(1.7,1),std({map:fl,side:2,roughness:.8}),q*5+.9,13.3,0)}
   const s=new T.Shape();s.moveTo(-5.75,0);s.lineTo(-5.75,5.2);s.lineTo(5.75,5.2);s.lineTo(5.75,0);s.absarc(0,0,3.45,0,Math.PI,false);P.add(new T.ExtrudeGeometry(s,{depth:3,bevelEnabled:false,curveSegments:26}).translate(0,0,-1.5),white,0,5.4,0);b(12.6,.35,3.7,0,10.55,0,grey);
   P.word('DO‘STLIK',{w:9.4,h:1.35,fg:'#1d2024',em:.05},0,9.75,1.54);
   P.add(new T.PlaneGeometry(9.4,4.7),(()=>{const t=tex(cv(1024,512,g=>{g.translate(512,512);g.fillStyle='#1d2024';g.font='800 62px Arial,sans-serif';g.textAlign='center';const S='SAVDO SANOAT MAJMUASI';for(let i=0;i<S.length;i++){g.save();g.rotate((i-(S.length-1)/2)*.118);g.fillText(S[i],0,-398);g.restore()}}),{clamp:1});return std({map:t,transparent:true,alphaTest:.35,roughness:.6})})(),0,7.55,1.55,0);
   // ichkaridagi peshtoq va savdo qatori
   P.add(new T.CylinderGeometry(3.6,3.6,9,24,1,true,-Math.PI/2,Math.PI).rotateX(-Math.PI/2),std({color:0x9fb6b8,roughness:.3,side:2,transparent:true,opacity:.75}),0,5.4,-6);
   const g1=std({color:0x1f6a45,roughness:.7}),cl=[0xc9403a,0x2f6fb5,0xe2a72e];b(7,3,4,-12.5,0,4,g1);P.col(-12.5,4,3.6,2.2,3);for(let i=0;i<3;i++){b(2.6,.12,2.4,-8.4+i*0,3-.02*i,9-i*2.7,std({color:cl[i],roughness:.8}));for(const q of[-1,1])b(.07,3,.07,-8.4+q*1.2,0,8-i*2.7,steel);b(2.2,.9,1.2,-8.4,0,9-i*2.7,white)}
   P.lamp(0,3,16);P.lamp(0,-6,14)}

  /* ---- Namcity Games ---- */
  {const P=at(W.fx.namcity),b=P.b,W0=44,D=18;P.floor(W0+6,8,0,D/2+3.5,pav,4);
   b(W0,2.9,D,0,0,0,black);b(W0,10.6,D,0,2.9,0,stone);b(W0+1.2,1,D+1.4,0,7.7,0,stone);b(W0+.6,.5,D+.8,0,6.9,0,white);b(W0+1.8,.9,D+2,0,13.3,0,stone);b(W0-6,3.4,D-5,0,14.2,-1,std({color:0x7b3a34,roughness:.8}));
   const gl=[],pil=[],n=8;for(let i=0;i<n;i++){const x=-W0/2+(i+.5)*W0/n;gl.push(new T.BoxGeometry(3.7,3.6,.1).translate(x,5.1,D/2+.06),new T.BoxGeometry(2.2,3.2,.1).translate(x-1.25,10.7,D/2+.06),new T.BoxGeometry(2.2,3.2,.1).translate(x+1.25,10.7,D/2+.06))}for(let i=0;i<=n;i++){const x=-W0/2+i*W0/n;pil.push(new T.BoxGeometry(.8,4.2,.5).translate(x,5,D/2+.2),new T.BoxGeometry(.6,4.4,.35).translate(x,11,D/2+.15),new T.BoxGeometry(1.05,.5,.7).translate(x,7.2,D/2+.25))}P.add(mm(gl),glassN);P.add(mm(pil),stone);
   for(const q of[1,-1])for(const z of[-4,4])P.b(.1,3.4,4,q*(W0/2+.06),4,z,glassN,0);
   b(16,2.5,.25,-7,.25,D/2+.2,black);P.word('',{w:14.5,h:1.9,em:1.6,spans:[['NAMCITY ','#ff2b2b'],['GAMES','#2f8cff']]},-7,1.6,D/2+.36);
   for(let i=0;i<4;i++){const x=-W0/2+(i*2+1)*W0/n+0,t=tex(cv(128,512,g=>{g.fillStyle='#ffe600';g.fillRect(0,0,128,512);g.fillStyle='#111';g.fillRect(0,0,128,74);g.fillStyle='#ffe600';g.font='900 54px Arial,sans-serif';g.textAlign='center';g.fillText('NG',64,56);g.fillStyle='#111';g.font='900 52px Arial,sans-serif';[...'NAMCITY'].forEach((c,k)=>g.fillText(c,64,126+k*48));g.fillRect(0,440,128,72);g.fillStyle='#fff';g.font='800 32px Arial,sans-serif';g.fillText('GAMES',64,487)}),{clamp:1}),m=new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.7,side:2});m.userData.em=.7;W.words.push(m);P.add(new T.PlaneGeometry(.95,3.8),m,x,4.4,D/2+1.0);b(1.1,.06,.7,x,6.35,D/2+.75,steel)}
   const rl=[];for(let y=.5;y<1.3;y+=.26)rl.push(new T.CylinderGeometry(.025,.025,W0-9,5).rotateZ(Math.PI/2).translate(-4.5,y,D/2+5.6));for(let i=0;i<=14;i++)rl.push(new T.CylinderGeometry(.03,.03,1.25,5).translate(-W0/2+i*2.5,.62,D/2+5.6));P.add(mm(rl),steel);
   // burchakdagi ustunli zina
   for(const x of[W0/2+1.5,W0/2+6])P.add(new T.CylinderGeometry(.5,.55,6.4,14),stone,x,3.2,D/2-1);b(8,.9,7,W0/2+4,6.4,D/2-4,stone);for(let i=0;i<8;i++)b(6,.36*(8-i),.5,W0/2+4,0,D/2-3.5+i*.5,white);
   P.col(0,0,W0/2,D/2,14);P.col(W0/2+4,D/2-3,4,3.5,3);for(const x of[-18,-7,4,15])P.lamp(x,D/2+4,12,[1,.9,.72]);P.lamp(-7,D/2+5,14,[1,.55,.6])}

  /* ---- Afsonalar vodiysi kirish qismi ---- */
  {const P=at(W.fx.gate),b=P.b,R=15;P.floor(70,40,0,4,pav,4,.004);
   const f=r=>(u,v)=>{const a=Math.PI*(.04+.92*u);return[-Math.cos(a)*r,Math.sin(a)*r*.86,(v-.5)*15]};P.add(lattice(f(R),f(R-1.1),16,6,.075),steel);
   for(const q of[-1,1]){b(1.6,1.7,16,q*14.8,0,0,grey);P.col(q*14.8,0,1,8,3)}
   b(17,3.9,7,-26,0,-1,black);b(17.6,.35,7.8,-26,3.9,-1,grey);b(14,2.5,.1,-26,.5,2.52,glassN,0);P.word('AFSONA',{w:7,h:1,em:1.3},-26,3.45,2.6);P.col(-26,-1,8.6,3.8,4);
   b(15,4.2,7,25,0,-1,std({color:0x23262b,roughness:.6}));b(15.8,1.5,7.8,25,3.6,-1,std({color:0xb8161c,roughness:.5}));b(12.5,2.5,.1,25,.6,2.52,glassN,0);P.word('SUSHI',{w:5.4,h:1.15,em:1.4,fg:'#ffe04a'},25,4.35,2.95);P.col(25,-1,7.6,3.8,5);
   P.word('AFSONALAR VODIYSI',{w:16,h:1.7,em:1.2,bg:'#10284c',fg:'#ffe9b0'},0,8.6,7.7);P.word('AFSONALAR VODIYSI',{w:16,h:1.7,em:1.2,bg:'#10284c',fg:'#ffe9b0'},0,8.6,-7.7).rotation.y=Math.PI;
   for(let i=-3;i<=3;i++)if(i)b(.16,1,.16,i*3.4,0,10,std({color:0xd8402f,roughness:.6}));for(const x of[-26,-9,9,25])P.lamp(x,7,17);P.lamp(0,0,20);
   // ko'p qavatli sariq bino va panjarali soyabon
   const m=W.fx.mall,Q=at(m);const w=52,d=20,fl=4,h=16;const yl=[],gl=[],bn=[];yl.push(new T.BoxGeometry(w,h-4.4,d).translate(0,4.4+(h-4.4)/2,0));for(let k=0;k<fl-1;k++)for(let i=0;i<13;i++){const x=-w/2+2+i*4;gl.push(new T.BoxGeometry(1.6,2.1,.1).translate(x,6.6+k*3.5,d/2+.05),new T.BoxGeometry(1.6,2.1,.1).translate(x,6.6+k*3.5,-d/2-.05))}for(let i=0;i<=13;i++)bn.push(new T.BoxGeometry(.7,h-4.6,.4).translate(-w/2+i*4,10.2,d/2+.15));
   Q.add(mm(yl),yellow);Q.add(mm(gl),glassN);Q.add(mm(bn),std({color:0x4b4a48,roughness:.7}));Q.b(w+.6,4.5,d+.8,0,0,0,white);Q.b(w-14,2.9,.12,-5,.6,d/2+.42,glassN,0);Q.b(w+1.6,1.2,d+1.8,0,h,0,std({color:0x3a3f46,roughness:.6}));Q.add(new T.CylinderGeometry(d/2,d/2,h-4.4,28,1,false,0,Math.PI),yellow,w/2,4.4+(h-4.4)/2,0);Q.add(new T.CylinderGeometry(d/2+.4,d/2+.4,4.5,28,1,false,0,Math.PI),std({color:0x1b242b,roughness:.1,metalness:.3}),w/2,2.25,0);Q.add(new T.CylinderGeometry(d/2+.9,d/2+.9,1.2,28,1,false,0,Math.PI),std({color:0x3a3f46,roughness:.6}),w/2,h+.6,0);
   for(let k=0;k<fl-1;k++)Q.add(new T.CylinderGeometry(d/2+.06,d/2+.06,1.9,28,1,true,0,Math.PI),glassN,w/2,6.6+k*3.5,0,0);
   const cn=r=>(u,v)=>{const a=-.2+(Math.PI/2+.5)*(1-u),q=d/2-1+v*11;return[w/2+Math.cos(a)*q*1.15,9.4+r-2.6*v*v+1.6*Math.sin(Math.PI*u)*v,Math.sin(a)*q]};Q.add(lattice(cn(0),cn(-.9),14,5,.07),std({color:0x5d636a,roughness:.4,metalness:.6}));for(const u of[.15,.5,.85]){const p=cn(-.6)(u,.95);Q.add(beam([p[0],0,p[2]],p,.13),steel)}
   Q.col(0,0,w/2,d/2,16);Q.col(w/2+4,0,6,d/2-2,16);for(let i=-2;i<=2;i++)Q.lamp(i*10,d/2+4,14);Q.lamp(w/2+6,8,18)}

  /* ---- Gumbazli tepalik ---- */
  {const s=W.fx.hill,P=at(s),r=rng(9),dry=std({color:0x8a7a4c,roughness:1}),hill=(x,z,rx,rz,h)=>{const g=new T.SphereGeometry(1,48,18,0,6.2832,0,Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),q=Math.hypot(X,Z),y=Math.min(1,1.25*(1-q*q))*(.94+.06*Math.sin(X*13)*Math.cos(Z*11));p.setXYZ(i,X*rx,Math.max(0,y)*h-.1,Z*rz)}g.computeVertexNormals();P.add(g,grass,x,0,z);return(u,v)=>Math.max(0,Math.min(1,1.25*(1-(u/rx)**2-(v/rz)**2)))*h};
   const H1=hill(0,0,44,44,13);P.col(0,0,34,20,13);P.col(0,0,20,34,13);
   const cn=[],tk=[],sb=[];for(let i=0;i<(lowQ?60:130);i++){const a=r()*6.283,q=19+r()*23,x=Math.cos(a)*q,z=Math.sin(a)*q,y=H1(x,z),k=.7+r()*.8;if(r()<.6){for(let j=0;j<3;j++)cn.push(new T.ConeGeometry((1.7-j*.42)*k,2.6*k,8).translate(x,y+(1.9+j*1.35)*k,z));tk.push(new T.CylinderGeometry(.11*k,.16*k,1.2*k,5).translate(x,y+.5*k,z))}else sb.push(new T.IcosahedronGeometry(.7*k,1).scale(1,.75,1).translate(x,y+.4,z))}P.add(mm(cn),std({color:0x3c5a31,roughness:1}));P.add(mm(tk),std({color:0x5a4632,roughness:1}));P.add(mm(sb),std({color:0x6e7f36,roughness:1}));
   const dm=std({color:0x173a5e,roughness:.3,metalness:.3}),dw=[];for(const[x,z,q,h]of[[-7,0,3.6,5.6],[-1,2.4,3,7.6],[9.5,1.5,2.2,5]]){P.add(new T.CylinderGeometry(q,q,h,24),yellow,x,12.8+h/2,z);P.add(new T.SphereGeometry(q*1.04,26,14,0,6.2832,0,Math.PI/2).scale(1,1.12,1),dm,x,12.8+h,z);P.add(new T.ConeGeometry(.1,1.2,6),std({color:0xd9a233,metalness:.6,roughness:.3}),x,12.8+h+q*1.17+.5,z);for(let i=0;i<8;i++){const a=i*.785;dw.push(new T.BoxGeometry(.9,2.2,.9).rotateY(-a).translate(x+Math.cos(a)*(q-.3),14.6,z+Math.sin(a)*(q-.3)))}}P.b(14,4,7,3,12.8,-1,stone);P.b(15,.5,8,3,16.8,-1,white);P.add(mm(dw),glassN);for(let i=0;i<5;i++)P.b(.4,4,.4,-2.5+i*2.8,12.8,3,white);
   P.word('NAMANGAN',{w:15,h:2.3,fg:'#fff',bg:'#b5313c',em:.5},3,9.2,22).rotation.x=-.25;P.lamp(0,8,30);P.lamp(-6,0,20);P.lamp(9,0,20);W.keep.push([s.x,s.z,48])}

  /* ---- Favvora maydoni atrofidagi binolar ---- */
  {const N=[['HOTEL',5,20,16],['LOKOMOTIV HOTEL',4,34,16],['MILLIY',4,38,18],['MOBIL SAVDO',2,30,14]];W.fx.hot.forEach((s,k)=>{const[t,fl,w,d]=N[k%4],P=at(s),h=fl*3.7+1.4,gl=[],bl=[],rb=[];P.b(w,h,d,0,0,0,white);P.b(w+.9,.8,d+.9,0,h,0,white);const n=Math.round(w/4);for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;if(i%2==(k==2?1:0))bl.push(new T.BoxGeometry(w/n*.72,h-2.4,.25).translate(x,h/2+.5,d/2+.1),new T.BoxGeometry(w/n*.72,h-2.4,.25).translate(x,h/2+.5,-d/2-.1));else for(let f=0;f<fl;f++)gl.push(new T.BoxGeometry(1.5,2,.1).translate(x,f*3.7+2.6,d/2+.05),new T.BoxGeometry(1.5,2,.1).translate(x,f*3.7+2.6,-d/2-.05))}for(let i=0;i<=n;i++)rb.push(new T.BoxGeometry(.35,h,.35).translate(-w/2+i*w/n,h/2,d/2+.12));for(let i=0;i<4;i++)for(let f=0;f<fl;f++)for(const q of[-1,1])gl.push(new T.BoxGeometry(.1,2,1.5).translate(q*(w/2+.05),f*3.7+2.6,-d/2+2+i*(d-4)/3));
     P.add(mm(gl),glassN);P.add(mm(bl),blue);P.add(mm(rb),white);P.word(t,{w:t.length*1.35,h:1.7,fg:'#2f7fe0',em:1.4},0,h+1.8,d/2-.4);P.col(0,0,w/2,d/2,h);P.b(6,.3,3,0,3.3,d/2+1.5,white);P.lamp(-w/4,d/2+4,13);P.lamp(w/4,d/2+4,13);P.floor(w+6,8,0,d/2+4,pav,4)})}
}
