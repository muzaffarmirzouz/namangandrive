// Yoqilg'i shoxobchalari, avtomoyka-servis va jarima maydoni. Joylari yo'l bo'yidagi bo'sh yerlardan tanlanadi, nomlari o'yin uchun.
import * as T from 'three';
import {std,cv,tex} from './util.js';
import {parkedCars} from './car.js';
import {word} from './joylar.js';
import {buildMoyka} from './moyka.js';
import {buildServis} from './servis.js';
import {buildNafis} from './nafis.js';
import {buildPahMetan} from './pahmetan.js';
import {qurYol} from './shoxyol.js';
import {buildMts} from './kosonsoy.js';
import {jarimaBino,YP,YK,YE} from './jarima.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
export function buildServices(W,{rand,bg,scene,asphalt,lowQ}){
  const G=new T.Group();scene.add(G);W.zones=[];
  const col=(x,z,w,d,h,a)=>{const o={x,z,w,d,c:Math.cos(a),s:Math.sin(a),h};W.cols.push(o);const r=Math.hypot(w,d);for(let i=Math.floor((x-r)/30);i<=(x+r)/30;i++)for(let j=Math.floor((z-r)/30);j<=(z+r)/30;j++){const k=i*999+j;(bg.get(k)||bg.set(k,[]).get(k)).push(o)}};
  const white=std({color:0xf1eee6,roughness:.45}),rose=std({color:0xc3174c,roughness:.4}),dark=std({color:0x23272e,roughness:.6}),grey=std({color:0x9da3a8,roughness:.5,metalness:.4}),blue=std({color:0x123f86,roughness:.4}),am=std({map:asphalt,roughness:.8,color:0xb6b7bc},{wet:1});am.polygonOffset=true;am.polygonOffsetFactor=1;
  const lampM=W.canopyLight=new T.MeshStandardMaterial({color:0xffffff,emissive:0xfff3dc,emissiveIntensity:3}),signs=W.svSigns=[];
  const sign=(t,b,f,w,h,fs=78)=>{const m=new T.MeshStandardMaterial({map:tex(cv(1024,Math.round(1024*h/w),(g,W0,H0)=>{g.fillStyle=b;g.fillRect(0,0,W0,H0);g.fillStyle=f;g.font=`800 ${fs}px "Arial Black",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';t.split('\n').forEach((l,i,a)=>g.fillText(l,W0/2,H0/(a.length)*(i+.54)))}),{clamp:1}),emissive:0xffffff,emissiveIntensity:1.1,roughness:.4});m.emissiveMap=m.map;signs.push(m);return new T.Mesh(new T.PlaneGeometry(w,h),m)};
  // mahalliy o'qlar: +z yo'lga qaragan
  const base=s=>{const g=new T.Group();g.position.set(s.x,0,s.z);g.rotation.y=s.a;G.add(g);const c=Math.cos(s.a),n=Math.sin(s.a);return{g,L:(x,z)=>[s.x+x*c+z*n,s.z-x*n+z*c],
    add:(geo,m,x,y,z,sh=1)=>{const o=geo.isMesh?geo:new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;g.add(o);return o},col:(x,z,w,d,h)=>{const p=[s.x+x*c+z*n,s.z-x*n+z*c];col(p[0],p[1],w,d,h,s.a)},floor:(w,d,dz=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),am),u=o.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/8,u.getY(i)*d/8);o.position.set(0,.012,dz);o.receiveShadow=true;g.add(o)}}};
  const B=(w,h,d)=>new T.BoxGeometry(w,h,d);
  const lampAt=(b,x,z,r,c=[1,.93,.8])=>{const p=b.L(x,z);W.lamps.push({x:p[0],z:p[1],c,r,hide:1,y:5})};
  for(const s of W.sites){const b=base(s);W.zones.push({...s,name:{fuel:s.mts?'M.T.S benzin shoxobchasi':'Benzin quyish shoxobchasi',serv:s.gta?'GTA Avtomoyka':'Shahar servis',yard:'Jarima maydoni',mil:'Ichki ishlar bo‘limi',ev:'Elektr quvvatlash',metan:s.nf||s.ro?'METAN':s.af?'Afsona: benzin va metan':'Metan shoxobchasi'}[s.t]});
    qurYol(s,b,am);
    if(s.mts){b.floor(42,30,1);buildMts(W,s,b,{lampM,lampAt})}
    else if(s.t=='fuel'){b.floor(36,28,3);b.add(B(18,.9,11),white,0,5.6,1.5);b.add(B(18.2,.34,11.2),rose,0,5.35,1.5);for(const x of[-6,6])for(const z of[-.95,4.05]){b.add(B(.42,5.2,.42),grey,x,2.6,z);b.col(x,z,.3,.3,5)}
      for(const x of[-5,0,5])for(const z of[-1,3])b.add(B(1.7,.05,.8),lampM,x,5.14,z,0);
      for(const z of[-.95,4.05]){b.add(B(12.6,.2,1),white,0,.1,z);for(const x of[-2.6,3]){b.add(B(.55,1.75,.7),white,x,1.05,z);b.add(B(.57,.42,.72),dark,x,1.5,z);b.add(B(.57,.22,.72),rose,x,.5,z)}b.col(0,z,6.3,.42,2)}
      b.add(B(12,3.6,5),white,0,1.8,-8);b.add(B(12.3,.35,5.3),rose,0,3.7,-8);b.add(B(9.6,2.1,.1),lampM,0,1.6,-5.44,0).material=W.shopGlass??=new T.MeshStandardMaterial({color:0x0d1a22,roughness:.08,emissive:0xffe2b0,emissiveIntensity:.8});b.col(0,-8,6,2.5,4);
      for(const q of[1,-1]){const t=sign('NUR BENZIN','#c3174c','#fff',7,.8,88);b.add(t,0,0,5.66,1.5+q*5.64,0);if(q<0)t.rotation.y=Math.PI}
      const p=sign('NUR\nAI-92 10 500\nAI-95 13 200','#fbfaf5','#8f0f38',2.4,3.4,150);b.add(p,0,0,4.4,13.6,0);b.add(B(2.6,3.6,.2),rose,0,4.4,13.48);b.add(B(.3,2.8,.3),grey,0,1.4,13.48);b.col(0,13.5,.3,.3,3);
      lampAt(b,0,1,17);lampAt(b,0,-4,11)}
    else if(s.t=='ev'){b.floor(32,22,3);const gm=std({color:0x1c8a5a,roughness:.4});b.add(B(20,.35,6),white,0,4.3,-3.4);b.add(B(20.2,.5,.12),gm,0,4.3,-.35);for(const x of[-9,0,9]){b.add(B(.3,4.2,.3),grey,x,2.1,-5.9);b.col(x,-5.9,.3,.3,4)}
      const mk=std({color:0xe8ece9,roughness:.7});for(let i=0;i<=5;i++)b.add(B(.12,.02,6),mk,-10+i*4,.03,-1.2,0);W.evScr??=new T.MeshStandardMaterial({color:0x06140d,emissive:0x35ff9a,emissiveIntensity:1.6});const dk=[],bd=[],cb=[],sc=[];for(let i=0;i<5;i++){const x=-8+i*4;bd.push(B(.62,1.9,.42).translate(x,1.05,-5));dk.push(B(.72,.14,.52).translate(x,.07,-5),B(.16,.34,.1).translate(x+.36,1.15,-4.85));sc.push(B(.34,.24,.02).translate(x,1.55,-4.78));const c=new T.CatmullRomCurve3([new T.Vector3(x+.38,1.05,-4.82),new T.Vector3(x+.6,.45,-4.6),new T.Vector3(x+.35,.35,-4.55),new T.Vector3(x+.22,1.0,-4.77)]);cb.push(new T.TubeGeometry(c,14,.022,6));b.col(x,-5,.4,.35,2)}
      b.add(mergeGeometries(bd),white,0,0,0);b.add(mergeGeometries(dk),dark,0,0,0);b.add(mergeGeometries(cb),dark,0,0,0,0);b.add(mergeGeometries(sc),W.evScr,0,0,0,0);b.add(B(2.4,2,1.4),grey,10.6,1,-6.6);b.col(10.6,-6.6,1.2,.7,2);
      const t=sign('ELEKTR QUVVATLASH','#12734a','#fff',9,.62,60);b.add(t,-2,4.75,-.26,0);t.position.set(-2,4.78,-.26);const p=sign('EV\n1 kVt 800','#12734a','#fff',1.9,2.4,190);b.add(p,0,0,3.2,11.4,0);b.add(B(2.1,2.6,.18),dark,0,3.2,11.3);b.add(B(.24,2,.24),grey,0,1,11.3);lampAt(b,-5,-2,11,[.9,1,.95]);lampAt(b,5,-2,11,[.9,1,.95])}
    else if(s.nf)buildNafis(W,s,b,{lampM,lampAt,sign});
    else if(s.ro)buildPahMetan(W,s,b,{lampM,lampAt,signs,low:lowQ});
    else if(s.t=='metan'){b.floor(68,34,2);const gm=std({color:s.uz?0x2a2d32:s.af?0x48535c:0x1f7fc4,roughness:.4}),yl=std({color:s.uz?0x2a56b8:s.af?0xc9cfd2:0xf2c21a,roughness:.45}),tm=s.uz?std({color:0x33373d,roughness:.55}):white,is=[],pm=[],sc=[],ho=[];b.add(B(40,.9,24),tm,-3,6,-.2);b.add(B(40.3,.42,24.3),gm,-3,5.7,-.2);b.add(B(40.35,.16,24.35),yl,-3,5.42,-.2,0);
      for(const z of[5.4,-.2,-5.8]){is.push(B(34,.22,1.1).translate(-3,.11,z));for(const x of[-20,-3,14]){b.add(B(.46,5.6,.46),grey,x,2.8,z);b.col(x,z,.3,.3,5)}for(const x of[-9.4,-1.6]){pm.push(B(.75,2.05,.62).translate(x,1.2,z));sc.push(B(.46,.34,.64).translate(x,1.72,z));for(const q of[-1,1]){const c=new T.CatmullRomCurve3([new T.Vector3(x+.3,1.75,z+q*.3),new T.Vector3(x+.62,1.1,z+q*.55),new T.Vector3(x+.45,.5,z+q*.5),new T.Vector3(x+.1,1.05,z+q*.36)]);ho.push(new T.TubeGeometry(c,12,.022,5))}}b.col(-3,z,17,.42,1.6)}
      b.add(mergeGeometries(is),yl,0,0,0);b.add(mergeGeometries(pm),white,0,0,0);b.add(mergeGeometries(sc),W.evScr??=new T.MeshStandardMaterial({color:0x06140d,emissive:0x35ff9a,emissiveIntensity:1.6}),0,0,0,0);b.add(mergeGeometries(ho),dark,0,0,0,0);
      for(const x of[-18,-8,2,12])for(const z of[8,2.4,-3,-8.4])b.add(B(2.2,.05,.7),lampM,x,5.18,z,0);
      // kompressor binosi va gaz ballonlari
      b.add(B(30,4,5),tm,-4,2,-15.6);b.add(B(30.4,.5,5.4),gm,-4,4.1,-15.6);b.add(B(7,1.9,.1),W.shopGlass??=new T.MeshStandardMaterial({color:0x0d1a22,roughness:.08,emissive:0xffe2b0,emissiveIntensity:.8}),4,1.7,-13.06,0);b.col(-4,-15.6,15,2.5,4);const cy=[];for(let i=0;i<9;i++)for(const y of[.55,1.45,2.35])cy.push(new T.CylinderGeometry(.38,.38,3.4,12).rotateX(Math.PI/2).translate(16+i*.95,y,-15.4));b.add(mergeGeometries(cy),yl,0,0,0);b.col(20,-15.4,4.4,1.9,3);
      for(const q of[1,-1]){const t=sign(s.af?'AFSONA  BENZIN  METAN':'METAN  AVTOGAZ',s.uz?'#2a2d32':s.af?'#48535c':'#1665a8',s.uz?'#ffffff':s.af?'#ff5a48':'#ffe04a',15,.84,46);b.add(t,0,-3,6,-.2+q*12.03,0);if(q<0)t.rotation.y=Math.PI}const p=sign('METAN\n1 m³\n5 200 so‘m','#ffffff','#1665a8',3,4.2,170);b.add(p,0,-21,5.4,15.2,0);const p2=p.clone();p2.rotation.y=Math.PI;b.add(p2,0,-21,5.4,14.92,0);b.add(B(3.3,4.6,.22),yl,-21,5.4,15.06);b.add(B(.4,3.3,.4),grey,-21,1.6,15.06);b.col(-21,15,.4,.4,4);
      for(const x of[-16,-3,10])lampAt(b,x,0,15);lampAt(b,24,8,14);lampAt(b,-24,8,12);if(!s.uz)W.metan={...s,L:b.L}}
    else if(s.t=='serv'&&s.gta){buildMoyka(W,s,b,{lampAt,signs});buildServis(W,s,b,{lampAt,am})}
    else if(s.t=='serv'){b.floor(30,24,2);b.add(B(24,6,8),white,0,3,-6);b.add(B(24.4,1.5,8.4),blue,0,6.4,-6);b.col(-10.6,-6,1.6,4,6);b.col(10.6,-6,1.6,4,6);b.col(-3.6,-6,.5,4,6);b.col(3.6,-6,.5,4,6);b.col(0,-10,12,.4,6);
      for(const x of[-7,0,7]){b.add(B(5.6,4.4,.1),dark,x,2.2,-1.94,0);b.add(B(5.2,4.1,.12),lampM,x,2.1,-1.9,0).material=W.bay??=new T.MeshStandardMaterial({color:0x26343d,roughness:.4,emissive:0xbfe3ff,emissiveIntensity:.35});b.add(B(.3,4.6,.5),x?grey:rose,x-2.8,2.3,-1.8)}
      const t=sign('SHAHAR SERVIS','#123f86','#ffffff',18,1.25,62);b.add(t,0,0,6.4,-1.76,0);for(const x of[-7,0,7])lampAt(b,x,1.5,9,[.86,.95,1]);
      for(const[i,x]of[-1.9,1.9].entries()){const r=new T.Mesh(new T.CylinderGeometry(.75,.75,3.4,18),i?blue:rose);b.add(r,0,7+x,1.8,-1.2)}}
    else if(s.t=='mil'){b.floor(30,26,0);const cream=std({color:0xe9dfc8,roughness:.7}),nb=std({color:0x2b5d8c,roughness:.5}),win=W.milGlass=new T.MeshStandardMaterial({color:0x101c26,roughness:.12,metalness:.2,emissive:0xffe2b0,emissiveIntensity:.5});
      b.add(B(22,7.2,9),cream,0,3.6,-7);b.add(B(22.5,.5,9.5),nb,0,7.4,-7);b.add(B(22.1,.9,9.1),nb,0,.45,-7);b.add(B(22.06,.16,9.06),white,0,3.65,-7);b.col(0,-7,11,4.5,7.5);
      const wg=[],fr=[];for(let f=0;f<2;f++)for(let i=0;i<8;i++){const x=-9.1+i*2.6;if(!f&&Math.abs(x)<2)continue;wg.push(B(1.4,1.7,.06).translate(x,2.1+f*3.2,-2.47));fr.push(B(1.6,.1,.16).translate(x,1.2+f*3.2,-2.44),B(.07,1.7,.1).translate(x,2.1+f*3.2,-2.45),B(1.6,.1,.16).translate(x,3+f*3.2,-2.44))}b.add(mergeGeometries(wg),win,0,0,0,0);b.add(mergeGeometries(fr),white,0,0,0,0);
      b.add(B(5.2,.28,2.6),nb,0,3.35,-1.3);for(const x of[-2.3,2.3])b.add(B(.24,3.2,.24),white,x,1.6,-.25);b.add(B(2.3,2.5,.08),win,0,1.35,-2.46,0);b.add(B(.08,2.5,.12),white,0,1.35,-2.44,0);b.add(B(5,.16,2.4),grey,0,.08,-1.3);
      const t=sign('ICHKI ISHLAR BO‘LIMI','#123f86','#fff',11,1.05,72);b.add(t,0,0,6.95,-2.2,0);b.add(B(11.2,1.2,.12),dark,0,6.95,-2.28);b.add(B(.09,8.5,.09),grey,8.8,4.25,3);
      const fc=(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#0099b5';g.fillRect(0,0,w,h*.32);g.fillStyle='#1eb53a';g.fillRect(0,h*.68,w,h*.32);g.fillStyle='#ce1126';g.fillRect(0,h*.32,w,h*.02);g.fillRect(0,h*.66,w,h*.02);g.fillStyle='#fff';g.beginPath();g.arc(w*.14,h*.16,h*.12,0,7);g.fill();g.fillStyle='#0099b5';g.beginPath();g.arc(w*.165,h*.16,h*.12,0,7);g.fill();g.fillStyle='#fff';for(const[r,n]of[[0,3],[1,4],[2,5]])for(let i=0;i<n;i++){g.beginPath();g.arc(w*(.40-(n-1)*.04+i*.04),h*(.07+r*.09),h*.022,0,7);g.fill()}};
      b.add(new T.Mesh(new T.PlaneGeometry(2.6,1.3),new T.MeshStandardMaterial({map:tex(cv(512,256,fc),{clamp:1}),side:2,roughness:.8})),0,10.15,7.8,3,0);
      const mk=std({color:0xa9adaa,roughness:.9});for(let i=0;i<=4;i++)b.add(B(.12,.02,5.4),mk,-13.6+i*3.1,.03,4,0);lampAt(b,0,1,15,[.5,.45,.36]);lampAt(b,-9,3,11,[.35,.32,.26]);lampAt(b,9,3,11,[.35,.32,.26]);
      // o'rinlar: chizilgan kataklar va o'ng tomon, keyin old qator (yo'lga yonlama). x=4.2 yo'lagi YPX mashinasi kirishi uchun bo'sh
      const mh=-s.a+Math.PI/2;W.mil={...s,h:mh,joy:[...[-2.75,-5.85,-8.95,-12.05,7.5,10.6,13.5].map(x=>[...b.L(x,4.3),0,0,mh]),...[-12,-6].map(x=>[...b.L(x,11.4),0,1,mh+Math.PI/2]),[...b.L(11.2,11.4),0,1,mh-Math.PI/2]],eshik:()=>b.L((Math.random()-.5)*2.4,.9+Math.random()*.8),yol:(x,z)=>{const c=Math.cos(s.a),n=Math.sin(s.a),X=(x-s.x)*c-(z-s.z)*n;return X>-3.5&&X<8&&(x-s.x)*n+(z-s.z)*c>0}}}
    else{// devor chizig'i jarima.js da: old hovli va orqadagi ikkinchi hovli
      const am2=std({map:asphalt,roughness:.8,color:0xb6b7bc},{wet:1}),ck=std({color:0xd9dbd8,roughness:.9});for(const[m,k]of[[am2,-2],[ck,-4]]){m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=k}// yo'l chetidagi maysa ustida
      {const o=new T.Mesh(new T.ShapeGeometry(new T.Shape(YP.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2),am2),u=o.geometry.attributes.uv,p=o.geometry.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/8,p.getZ(i)/8);o.position.y=.04;o.receiveShadow=true;b.g.add(o)}
      {const fe=[];YP.forEach(([x0,z0],i)=>{const[x1,z1]=YP[(i+1)%YP.length];if(i==YP.length-1)return;/* darvoza */const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/3.5)),bx=!!(x1-x0),mx=(x0+x1)/2,mz=(z0+z1)/2;for(let k=0;k<=n;k++)fe.push(B(.09,2.2,.09).translate(x0+(x1-x0)*k/n,1.1,z0+(z1-z0)*k/n));for(const y of[.5,1.25,2])fe.push(B(bx?L:.05,.06,bx?.05:L).translate(mx,y,mz));b.col(mx,mz,bx?L/2:.2,bx?.2:L/2,2)});b.add(mergeGeometries(fe),grey,0,0,0)}
      {const cz=[];for(const[x,z]of YK)for(const e of[-1.6,1.6])cz.push(B(.10,.02,4.7).translate(x+e,.04,z));const o=b.add(mergeGeometries(cz),ck,0,0,0,0);o.receiveShadow=true}
      // kirish yo'lagi: maydondan yo'lgacha asfalt
      {const r=new T.BoxGeometry(9.2,.19,.8),v=r.attributes.position;for(let i=0;i<v.count;i++)if(v.getY(i)>0&&v.getZ(i)<0)v.setY(i,-.085);for(const[g,z]of[[new T.BoxGeometry(9.2,.19,4.1),16.45],[r,14]]){const o=new T.Mesh(g,am);o.position.set(0,.095,z);o.receiveShadow=true;b.g.add(o)}const q=new T.Mesh(new T.PlaneGeometry(9.2,1.2).rotateX(-Math.PI/2),am);q.position.set(0,.02,13.45);q.receiveShadow=true;b.g.add(q)}
      const t=sign('JARIMA MAYDONI','#123f86','#fff',9,1.1,84);b.add(t,0,0,4.7,13.1,0);b.add(B(9.2,1.3,.14),dark,0,4.7,13);for(const x of[-4.6,4.6])b.add(B(.2,5.3,.2),grey,x,2.65,13);
      // egasi kelmagan mashinalar: orqa hovlining chetida, yo'lni to'smaydi
      const L=YE.map(([x,z],i)=>{const p=b.L(x,z);b.col(x,z,.9,2.2,1.5);return{t:['sedan','lux','hatch','van','suv'][i%5],x:p[0],z:p[1],h:-s.a-Math.PI/2,c:rand()}});for(let i=L.length;i<8;i++)rand();G.add(parkedCars(L));for(const[x,z,r]of[[0,0,20],[-10,-8,14],[12,-6,16],[27,-6,18],[41,-6,18],[41,8,14],[24,9,14],[-6,-23,16],[12,-23,18]])lampAt(b,x,z,r);
      jarimaBino(W,s,b,{sign,lampM,lampAt})}}
}
