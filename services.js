// Yoqilg'i shoxobchalari, avtomoyka-servis va jarima maydoni. Joylari yo'l bo'yidagi bo'sh yerlardan tanlanadi, nomlari o'yin uchun.
import * as T from 'three';
import {std,cv,tex} from './util.js';
import {parkedCars} from './car.js';
import {word} from './joylar.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
export function buildServices(W,{rand,bg,scene,asphalt}){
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
  {const q=W.sites.filter(s=>s.t=='serv').pop();if(q)q.gta=1}for(const s of W.sites){const b=base(s);W.zones.push({...s,name:{fuel:'Benzin quyish shoxobchasi',serv:s.gta?'GTA Avtomoyka':'Shahar servis',yard:'Jarima maydoni',ev:'Elektr quvvatlash'}[s.t]});
    if(s.t=='fuel'){b.floor(30,24,2);b.add(B(18,.9,10),white,0,5.6,1);b.add(B(18.2,.34,10.2),rose,0,5.35,1);for(const x of[-6,6])for(const z of[-2.4,4.4]){b.add(B(.42,5.2,.42),grey,x,2.6,z);b.col(x,z,.3,.3,5)}
      for(const x of[-5,0,5])for(const z of[-1,3])b.add(B(1.7,.05,.8),lampM,x,5.14,z,0);
      for(const x of[-4,4]){b.add(B(1.1,.2,6.4),white,x,.1,1);for(const z of[-.8,2.8]){b.add(B(.8,1.75,.55),white,x,1.05,z);b.add(B(.62,.42,.58),dark,x,1.5,z);b.add(B(.82,.22,.57),rose,x,.5,z)}b.col(x,1,.6,3.2,2)}
      b.add(B(12,3.6,5),white,0,1.8,-8);b.add(B(12.3,.35,5.3),rose,0,3.7,-8);b.add(B(9.6,2.1,.1),lampM,0,1.6,-5.44,0).material=W.shopGlass??=new T.MeshStandardMaterial({color:0x0d1a22,roughness:.08,emissive:0xffe2b0,emissiveIntensity:.8});b.col(0,-8,6,2.5,4);
      for(const q of[1,-1]){const t=sign('NUR BENZIN','#c3174c','#fff',7,.8,88);b.add(t,0,0,5.66,1+q*5.14,0);if(q<0)t.rotation.y=Math.PI}
      const p=sign('NUR\nAI-92 10 500\nAI-95 13 200','#fbfaf5','#8f0f38',2.4,3.4,150);b.add(p,0,12.5,4.4,10.4,0);b.add(B(2.6,3.6,.2),rose,12.5,4.4,10.28);b.add(B(.3,2.8,.3),grey,12.5,1.4,10.28);
      lampAt(b,0,1,17);lampAt(b,0,-4,11)}
    else if(s.t=='ev'){b.floor(24,16,0);const gm=std({color:0x1c8a5a,roughness:.4});b.add(B(20,.35,6),white,0,4.3,-3.4);b.add(B(20.2,.5,.12),gm,0,4.3,-.35);for(const x of[-9,0,9]){b.add(B(.3,4.2,.3),grey,x,2.1,-5.9);b.col(x,-5.9,.3,.3,4)}
      const mk=std({color:0xe8ece9,roughness:.7});for(let i=0;i<=5;i++)b.add(B(.12,.02,6),mk,-10+i*4,.03,-1.2,0);W.evScr??=new T.MeshStandardMaterial({color:0x06140d,emissive:0x35ff9a,emissiveIntensity:1.6});const dk=[],bd=[],cb=[],sc=[];for(let i=0;i<5;i++){const x=-8+i*4;bd.push(B(.62,1.9,.42).translate(x,1.05,-5));dk.push(B(.72,.14,.52).translate(x,.07,-5),B(.16,.34,.1).translate(x+.36,1.15,-4.85));sc.push(B(.34,.24,.02).translate(x,1.55,-4.78));const c=new T.CatmullRomCurve3([new T.Vector3(x+.38,1.05,-4.82),new T.Vector3(x+.6,.45,-4.6),new T.Vector3(x+.35,.35,-4.55),new T.Vector3(x+.22,1.0,-4.77)]);cb.push(new T.TubeGeometry(c,14,.022,6));b.col(x,-5,.4,.35,2)}
      b.add(mergeGeometries(bd),white,0,0,0);b.add(mergeGeometries(dk),dark,0,0,0);b.add(mergeGeometries(cb),dark,0,0,0,0);b.add(mergeGeometries(sc),W.evScr,0,0,0,0);b.add(B(2.4,2,1.4),grey,10.6,1,-6.6);b.col(10.6,-6.6,1.2,.7,2);
      const t=sign('ELEKTR QUVVATLASH','#12734a','#fff',9,.62,60);b.add(t,-2,4.75,-.26,0);t.position.set(-2,4.78,-.26);const p=sign('EV\n1 kVt 800','#12734a','#fff',1.9,2.4,190);b.add(p,0,9.6,3.2,6.6,0);b.add(B(2.1,2.6,.18),dark,9.6,3.2,6.5);b.add(B(.24,2,.24),grey,9.6,1,6.5);lampAt(b,-5,-2,11,[.9,1,.95]);lampAt(b,5,-2,11,[.9,1,.95])}
    else if(s.t=='serv'&&s.gta){b.floor(34,24,2);const blk=std({color:0x17191d,roughness:.5}),gr=std({color:0x1f6d55,roughness:.6,metalness:.2}),dirt=std({color:0x9a7f55,roughness:1});dirt.color.set(0x7a6748);
      b.add(B(17,4.6,8),blk,-1,2.3,-6);b.add(B(17.6,.5,8.8),dark,-1,4.75,-6);b.add(B(9,3.9,8),white,-14,1.95,-6);b.add(B(9.2,.9,8.4),std({color:0xd9dadc,roughness:.6}),-14,3.7,-6);b.add(B(7.6,2.3,.1),lampM,-14,1.5,-1.95,0).material=W.shopGlass??=new T.MeshStandardMaterial({color:0x0d1a22,roughness:.08,emissive:0xffe2b0,emissiveIntensity:.8});b.col(-5.4,-6,13.2,4,5);
      for(const x of[-6.4,-1,4.4]){b.add(B(4.6,3.5,.1),lampM,x,1.75,-1.94,0).material=W.bay??=new T.MeshStandardMaterial({color:0x26343d,roughness:.4,emissive:0xbfe3ff,emissiveIntensity:.35});for(const q of[-1,1])b.add(B(.2,3.7,.35),grey,x+q*2.4,1.85,-1.85)}
      const t=word('',{w:12,h:1.55,em:1.7,bg:'#14161a',spans:[['AVTO ','#3f9bff'],['GTA ','#ffd21f'],['MOYKA','#3f9bff']]});signs.push(t.material);b.add(t,0,-1,5.75,-1.9,0);
      const p=word('GTA',{w:2.2,h:1.3,bg:'#1b1c12',fg:'#ffd21f',em:1});signs.push(p.material);b.add(p,0,-11,2.6,9.6,0);const p2=p.clone();p2.rotation.y=Math.PI;b.add(p2,0,-11,2.6,9.44,0);b.add(B(2.4,3.2,.12),blk,-11,1.7,9.52);
      const F=[];for(let i=0;i<34;i++)F.push(B(.2,3.3,.12).translate(8+i*.32,1.65,i%2?-1.9:-2));b.add(mergeGeometries(F),gr,0,0,0);b.col(13.4,-2,5.6,.3,3);
      const hg=new T.SphereGeometry(1,26,12,0,6.2832,0,Math.PI/2),hp=hg.attributes.position;for(let i=0;i<hp.count;i++){const k=1+.16*Math.sin(hp.getX(i)*9+hp.getZ(i)*7);hp.setXYZ(i,hp.getX(i)*24*k,hp.getY(i)*9*k,hp.getZ(i)*8*k)}hg.computeVertexNormals();b.add(hg,dirt,4,-.2,-19);
      for(const x of[-14,-6.4,-1,4.4])lampAt(b,x,1.5,9,[.9,.96,1]);lampAt(b,12,6,12)}
    else if(s.t=='serv'){b.floor(30,24,2);b.add(B(24,6,8),white,0,3,-6);b.add(B(24.4,1.5,8.4),blue,0,6.4,-6);b.col(-10.6,-6,1.6,4,6);b.col(10.6,-6,1.6,4,6);b.col(-3.6,-6,.5,4,6);b.col(3.6,-6,.5,4,6);b.col(0,-10,12,.4,6);
      for(const x of[-7,0,7]){b.add(B(5.6,4.4,.1),dark,x,2.2,-1.94,0);b.add(B(5.2,4.1,.12),lampM,x,2.1,-1.9,0).material=W.bay??=new T.MeshStandardMaterial({color:0x26343d,roughness:.4,emissive:0xbfe3ff,emissiveIntensity:.35});b.add(B(.3,4.6,.5),x?grey:rose,x-2.8,2.3,-1.8)}
      const t=sign('SHAHAR SERVIS','#123f86','#ffffff',18,1.25,62);b.add(t,0,0,6.4,-1.76,0);for(const x of[-7,0,7])lampAt(b,x,1.5,9,[.86,.95,1]);
      for(const[i,x]of[-1.9,1.9].entries()){const r=new T.Mesh(new T.CylinderGeometry(.75,.75,3.4,18),i?blue:rose);b.add(r,0,7+x,1.8,-1.2)}}
    else{b.floor(34,26,0);for(let i=-17;i<=17;i+=3.4)for(const z of[-13,13]){if(z>0&&Math.abs(i)<5)continue;b.add(B(.09,2.2,.09),grey,i,1.1,z)}for(const z of[-13,13])for(const y of[.5,1.25,2]){if(z<0)b.add(B(34,.06,.05),grey,0,y,z);else for(const q of[-1,1])b.add(B(12,.06,.05),grey,q*11,y,z)}for(const x of[-17,17]){for(const y of[.5,1.25,2])b.add(B(.05,.06,26),grey,x,y,0);for(let z=-13;z<=13;z+=3.7)b.add(B(.09,2.2,.09),grey,x,1.1,z)}
      b.col(0,-13,17,.2,2);b.col(-17,0,.2,13,2);b.col(17,0,.2,13,2);b.col(-11,13,6,.2,2);b.col(11,13,6,.2,2);
      b.add(B(3,2.8,3),white,8,1.4,10.5);b.add(B(3.3,.25,3.3),blue,8,2.9,10.5);b.add(B(2.2,1,.08),lampM,8,1.8,12.03,0).material=W.shopGlass??lampM;b.col(8,10.5,1.5,1.5,3);
      const t=sign('JARIMA MAYDONI','#123f86','#fff',9,1.1,84);b.add(t,0,0,4.7,13.1,0);b.add(B(9.2,1.3,.14),dark,0,4.7,13);for(const x of[-4.6,4.6])b.add(B(.2,5.3,.2),grey,x,2.65,13);
      const L=[];for(let i=0;i<9;i++)if(i!=4){const p=b.L(-13.5+i*3.3,-8.5);L.push({t:['sedan','lux','hatch','van','suv'][i%5],x:p[0],z:p[1],h:-s.a-Math.PI/2,c:rand()});b.col(-13.5+i*3.3,-8.5,.9,2.2,1.5)}G.add(parkedCars(L));lampAt(b,0,0,20);lampAt(b,-9,-6,14);lampAt(b,9,-6,14);
      W.yard={...s,slot:b.L(-.3,-6),out:b.L(2.6,-1),booth:b.L(5.4,10.5),h:-s.a-Math.PI/2+Math.PI}}}
}
