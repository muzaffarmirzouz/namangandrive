// Vokzal oldi: aylana va yo'llar OpenStreetMap bo'yicha. Yodgorlik va binolar: favvora.js.
import * as T from 'three';
import {RAIL} from './data.js';
import {Buf,U,std,cv,tex} from './util.js';
import {fountain} from './park.js';
import {FX,FZ,buildFavvora,yodgorlik,simHarf} from './favvora.js';
export {FX,FZ};
import {parkedCars} from './car.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
export function buildStation(W,{rand,bg,scene,paver,lowQ,asphalt,near}){
  const G=W.station=new T.Group();scene.add(G);
  const col=(x,z,w,d,h,a=0)=>{const o={x,z,w,d,c:Math.cos(a),s:Math.sin(a),h};W.cols.push(o);const r=Math.hypot(w,d);for(let i=Math.floor((x-r)/30);i<=(x+r)/30;i++)for(let j=Math.floor((z-r)/30);j<=(z+r)/30;j++){const k=i*999+j;(bg.get(k)||bg.set(k,[]).get(k)).push(o)}};
  const add=(g,m,x=0,y=0,z=0,p=G,sh=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;p.add(o);return o};
  const stone=std({color:0xe2dac8,roughness:.6}),white=std({color:0xf0ece2,roughness:.55}),grass=std({color:0x4c6a2c,roughness:1}),pave=std({map:paver,roughness:.7},{wet:1}),dark=std({color:0x23272e,roughness:.6}),gold=std({color:0xe0a92e,roughness:.3,metalness:.5});
  /* ---- Favvora maydoni ---- */
  const I=new T.Group();I.position.set(FX,0,FZ);G.add(I);
  add(new T.CylinderGeometry(24.6,24.9,.34,72),stone,0,.17,0,I);add(new T.CylinderGeometry(24.2,24.2,.06,72),grass,0,.35,0,I);
  const pth=[];for(let i=0;i<6;i++)pth.push(new T.BoxGeometry(1.9,.05,10).translate(0,0,19.4).rotateY(i/6*6.283));add(mergeGeometries([new T.RingGeometry(13.4,15.2,64).rotateX(-Math.PI/2).toNonIndexed(),...pth.map(g=>g.toNonIndexed())]),pave,0,.40,0,I,0);
  yodgorlik(I,W,lowQ);const sim=simHarf();W.words.push(sim.material);sim.position.y=.4;sim.rotation.y=Math.PI;I.add(sim);
  const f=fountain(12.9,9,lowQ,{core:0,ring:40});f.position.y=.95;f.children[0].visible=false;I.add(f);W.waters.push(f.userData.water);const j0=fountain(3.4,7,lowQ,{core:1,ring:0,bowl:1});j0.position.y=1.4;j0.children[0].visible=false;I.add(j0);W.waters.push(j0.userData.water);
  // gulzor: chekkada qizil gullar, ichkarida pushti halqa, shakl berilgan archalar
  {const n=lowQ?1700:4600,M=new T.Matrix4,o=new T.InstancedMesh(new T.ConeGeometry(.17,.62,5).translate(0,.3,0),std({roughness:.85}),n),c=new T.Color,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,S=new T.Vector3;let k=0;for(let i=0;i<n*5&&k<n;i++){const a=rand()*6.283,z=rand(),r=z<.62?22.0+rand()*1.9:z<.82?14.9+rand()*.9:16+rand()*5.6,s=a/6.283*6,q=s%1,d=Math.min(q,1-q)*r*1.047;if(d<1.05)continue;if(z>=.82&&Math.sin(a*6)*Math.cos(r)<.35)continue;const h=.7+rand()*.7;M.compose(V.set(Math.sin(a)*r,.36,Math.cos(a)*r),Q.setFromEuler(E.set((rand()-.5)*.4,rand()*6,(rand()-.5)*.4)),S.set(1,h,1));o.setMatrixAt(k,M);o.setColorAt(k,c.set(z<.62?(rand()<.5?'#a8202c':'#c8433a'):z<.82?(rand()<.5?'#e58fae':'#f3c4cf'):(rand()<.5?'#d8b52f':'#7d8f2c')));k++}o.count=k;I.add(o);W.favGul=o;
   const tp=[],bs=[];for(let i=0;i<12;i++){const a=(i+.5)/12*6.283,r=19+(i%3)*1.1,x=Math.sin(a)*r,z=Math.cos(a)*r,q=(R,y,X=x,Z=z)=>bs.push(new T.IcosahedronGeometry(R,2).scale(1,.92,1).translate(X,.36+y,Z));
     // burama archa: pasti spiral, tepasi ustun; yonida shar butalar
     if(i%2==0){for(let j=0;j<26;j++){const t=j/26,b=t*15,k=.46*(1-t*.5);tp.push(new T.IcosahedronGeometry(.5*(1-t*.35),1).translate(x+Math.cos(b)*k,.75+t*2.3,z+Math.sin(b)*k))}tp.push(new T.CylinderGeometry(.3,.4,2.7,9).translate(x,4.3,z),new T.IcosahedronGeometry(.31,1).scale(1,1.5,1).translate(x,5.65,z));q(.85,.62,x+1.9,z-1.1)}
     else{q(.72,.5);q(.8,2.15);tp.push(new T.CylinderGeometry(.07,.09,1.6,6).translate(x,1.2,z));q(.95,.7,x-1.8,z+1.2)}}
   add(mergeGeometries(tp.map(g=>g.index?g.toNonIndexed():g)),std({color:0x3d5a44,roughness:1}),0,0,0,I);add(mergeGeometries(bs),std({color:0x46602a,roughness:1}),0,0,0,I)}
  col(FX,FZ,17.6,17.6,.9);col(FX,FZ,17.6,17.6,.9,Math.PI/4);
  for(let i=0;i<6;i++){const a=i/6*6.283;W.lamps.push({x:FX+Math.cos(a)*15,z:FZ+Math.sin(a)*15,c:i%2?[1,.55,.72]:[1,.8,.55],r:15,hide:1,y:5})}
  /* ---- Vokzal va maydon atrofidagi binolar: favvora.js ---- */
  buildFavvora(W,{rand,scene,G,paver,asphalt,lowQ,near});
  {const a=28*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
   // oldidagi maydon
   const p=add(new T.PlaneGeometry(92,15).rotateX(-Math.PI/2),pave,259+17*s,-.012,858+17*c,G,0);p.rotation.y=a;const u=p.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*23,u.getY(i)*3.7);pave.polygonOffset=true;pave.polygonOffsetFactor=1;pave.polygonOffsetUnits=1;
   const L=[];for(let i=0;i<13;i++)if(rand()<.6){const q=-42+i*5.4,x=259+q*c+21.5*s,z=858-q*s+21.5*c;L.push({t:['sedan','lux','hatch','van','gentra','matiz'][rand()*6|0],x,z,h:-a+(rand()<.5?0:Math.PI),c:rand()});col(x,z,2.2,.85,1.5,a)}G.add(parkedCars(L))}
  /* ---- Temir yo'l, platforma, poyezd ---- */
  {const v=[];for(let i=0;i<RAIL.length;i+=2)v.push(new T.Vector3(RAIL[i],0,-RAIL[i+1]));const c=new T.CatmullRomCurve3(v,false,'centripetal'),L=c.getLength(),n=Math.round(L/6),p=c.getSpacedPoints(n),bal=new Buf,rl=[],sl=[],nr=p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z);return[(b.x-a.x)/l,(b.z-a.z)/l]}),P=(i,o,y)=>[p[i].x-nr[i][1]*o,y,p[i].z+nr[i][0]*o];
   for(let i=0;i<n;i++)bal.quad(P(i,8,0),P(i+1,8,0),P(i+1,-9,0),P(i,-9,0),[0,1,0],[4,i,4,i+1,0,i+1,0,i]);const bm=std({color:0x6f675c,roughness:1,map:asphalt});bm.polygonOffset=true;bm.polygonOffsetFactor=.5;add(bal.geo(),bm,0,.02,0,G,0);
   const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,S1=new T.Vector3(1,1,1),tr=[-6,0,5.2],ns=Math.floor(L/(lowQ?1.6:.8)),sm=new T.InstancedMesh(new T.BoxGeometry(.24,.12,2.6),std({color:0x8b857a,roughness:.95}),ns*3);let k=0;for(let j=0;j<ns;j++){const q=c.getPointAt((j+.5)/ns),i=Math.min(n,Math.round((j+.5)/ns*n)),[dx,dz]=nr[i];Q.setFromEuler(E.set(0,Math.atan2(-dz,dx),0));for(const o of tr){M.compose(V.set(q.x-dz*o,.09,q.z+dx*o),Q,S1);sm.setMatrixAt(k++,M)}}sm.frustumCulled=false;G.add(sm);
   const rb=new Buf;for(let i=0;i<n;i++)for(const o of tr)for(const s of[-.76,.76]){const a=P(i,o+s-.04,.28),b=P(i+1,o+s-.04,.28),d=P(i,o+s+.04,.28),e=P(i+1,o+s+.04,.28),A=P(i,o+s-.04,.1),B=P(i+1,o+s-.04,.1),D=P(i,o+s+.04,.1),F=P(i+1,o+s+.04,.1);rb.quad(d,e,b,a,[0,1,0]);rb.quad(D,F,e,d,[-nr[i][1],0,nr[i][0]]);rb.quad(B,A,a,b,[nr[i][1],0,-nr[i][0]])}add(rb.geo(),std({color:0x9aa0a6,roughness:.3,metalness:.9,side:2}),0,0,0,G,0);
   // platforma va soyabon
   const at=(d,o)=>{const u=Math.max(0,Math.min(1,d/L)),q=c.getPointAt(u),t=c.getTangentAt(u);return{x:q.x-t.z*o,z:q.z+t.x*o,a:Math.atan2(-t.z,t.x)}},mid=L*.80;for(let i=-9;i<=5;i++){const q=at(mid+i*22,11.4),o=add(new T.BoxGeometry(22.2,.9,4.6),stone,q.x,.35,q.z);o.rotation.y=q.a;if(i%2==0){const s=add(mergeGeometries([new T.CylinderGeometry(.13,.16,4,8).translate(0,2.7,0),new T.BoxGeometry(18,.16,4.2).translate(0,4.75,0)]),dark,q.x,.3,q.z);s.rotation.y=q.a;W.lamps.push({x:q.x,z:q.z,c:[.9,.94,1],r:13,hide:1,y:5})}col(q.x,q.z,11.1,2.3,.9,q.a)}
   // poyezd: o'zimizning rang
   const tx=tex(cv(1024,128,(g,w,h)=>{g.fillStyle='#eef1f2';g.fillRect(0,0,w,h);g.fillStyle='#1f6f8b';g.fillRect(0,84,w,44);g.fillStyle='#d81b52';g.fillRect(0,78,w,6);for(let i=0;i<13;i++){g.fillStyle='#10202b';g.beginPath();g.roundRect(48+i*73,24,50,36,7);g.fill()}g.fillStyle='#c7ccd0';g.fillRect(8,20,28,96);g.fillRect(w-36,20,28,96)}),{clamp:1}),em=tex(cv(1024,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let i=0;i<13;i++){g.fillStyle='#ffdca0';g.beginPath();g.roundRect(48+i*73,24,50,36,7);g.fill()}}),{clamp:1});
   const sm2=W.train=std({map:tx,emissive:0xffffff,emissiveMap:em,emissiveIntensity:.7,roughness:.35}),rf=std({color:0xaab0b4,roughness:.5,metalness:.4}),wg=new T.BoxGeometry(23.4,3.1,3),mats=[rf,rf,rf,dark,sm2,sm2];for(let i=0;i<9;i++){const q=at(mid-150+i*24.4,5.2),o=new T.Mesh(wg,mats);o.position.set(q.x,2.6,q.z);o.rotation.y=q.a;o.castShadow=true;G.add(o);const u=add(mergeGeometries([new T.CylinderGeometry(1.5,1.5,23.2,16,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateX(-Math.PI/2).scale(1,.42,1).translate(0,4.12,0),new T.BoxGeometry(20,.5,2.2).translate(0,.85,0),...[-8,8].map(x=>new T.BoxGeometry(3.4,.7,2.3).translate(x,.5,0))].map(g=>g.index?g.toNonIndexed():g)),dark,q.x,0,q.z);u.rotation.y=q.a;col(q.x,q.z,11.7,1.6,4,q.a)}}
  W.stationUpdate=(x,z)=>{G.visible=Math.hypot(x-300,z-900)<900;const q=U.fasl.value.x>.45;W.favGul.visible=!q;sim.visible=q}}
