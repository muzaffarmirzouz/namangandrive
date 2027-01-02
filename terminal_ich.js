// Yangi terminalning ichi: zal, galereya, ro'yxatdan o'tish stoykalari, kutish zali va odamlar. O'yinchi yaqinlashganda yuklanadi, uzoqlashsa olib tashlanadi.
// Mahalliy o'qlar terminal.js dagi bilan bir xil; yurib bo'lmaydigan joylar ham o'sha yerda (TOSIQ).
import * as T from 'three';
import {U,std,cv,tex,rng} from './util.js';
import {word} from './joylar.js';
import {makePerson} from './people.js';
import {styuardessa} from './ayol.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {TF,CHQ,EN,ESH,ESHB,OYN,TOSIQ,tasma,oraliq} from './terminal.js';
const PI=Math.PI,abs=Math.abs,nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal'&&k!='uv')g.deleteAttribute(k);return g};
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z),cyl=(a,b,h,x,y,z,n=14)=>new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z);
const uvQ=(g,k)=>{g=nq(g);const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const X=abs(n.getX(i)),Y=abs(n.getY(i)),Z=abs(n.getZ(i));if(Y>X&&Y>Z)u.setXY(i,p.getX(i)/k,p.getZ(i)/k);else if(X>Z)u.setXY(i,p.getZ(i)/k,p.getY(i)/k);else u.setXY(i,p.getX(i)/k,p.getY(i)/k)}return g};
export const G0=5.4,GV=-27,MEZ=[0,-5.2];// galereya osti balandligi, devori, styuardessa turgan joy
const SL=.29,gal=t=>[G0+t*Math.cos(SL),GV-t*Math.sin(SL)];

export function ichYasa({scene,low,X}){
  const g=new T.Group();g.position.set(TF.x,0,TF.z);g.rotation.y=TF.a;g.name='terminal ichi';
  // xona ichi: kunduzi ham soyada qoladi, shuning uchun har sirtning o'z yorug'i bor. kun/tun - shu yorug'likning kuchi
  const YR=[],mt=(o,kun=.3,tun=.3,em=null)=>{const m=std({roughness:.6,...o,emissive:em||o.color||0xffffff,emissiveMap:o.em||o.map||null,em:undefined},{ns:1});YR.push([m,kun,tun]);return m};
  const M={
   pol:mt({color:0xd9cbb8,roughness:.17,metalness:.05,map:tex(cv(512,512,(g,w)=>{g.fillStyle='#e8dfd2';g.fillRect(0,0,w,w);const r=rng(5);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=`rgba(${r()<.5?'255,250,240':'150,128,100'},${.05+r()*.10})`;g.fillRect(i*128,j*128,128,128)}for(let i=0;i<2600;i++){g.fillStyle=`rgba(${r()<.5?'120,96,70':'255,255,250'},.16)`;g.fillRect(r()*w,r()*w,1.5,1.5)}g.fillStyle='rgba(110,92,72,.55)';for(let i=0;i<4;i++){g.fillRect(i*128,0,1.6,w);g.fillRect(0,i*128,w,1.6)}}))},.20,.16),
   oq:mt({color:0xf3ece0,roughness:.55},.30,.26,0xffe4c4),yog:mt({color:0xb9824c,roughness:.5,map:tex(cv(256,256,(g,w)=>{const r=rng(8);g.fillStyle='#d8b48c';g.fillRect(0,0,w,w);for(let i=0;i<16;i++){g.fillStyle=`rgba(${r()<.5?'120,70,30':'255,225,180'},${r()*.22})`;g.fillRect(i*16,0,16,w);g.fillStyle='rgba(60,34,14,.55)';g.fillRect(i*16,0,1.4,w)}}))},.26,.34),
   ship:(()=>{const D=512,chz=(f)=>(g,w)=>{f(g,w);g.lineCap='round';const L=[[0,0,w,w],[w,0,0,w]];for(const[c,l]of f.q)for(const q of L)for(const[a,b]of[[0,0],[-w,0],[w,0],[0,-w],[0,w]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(q[0]+a,q[1]+b);g.lineTo(q[2]+a,q[3]+b);g.stroke()}const n=12;for(let i=0;i<n;i++)for(const s of[0,1]){const x=(i+.5)/n*w,y=s?w-x:x;g.fillStyle=f.n;g.beginPath();g.arc(x,y,f.r,0,7);g.fill()}};
     const a=(g,w)=>{g.fillStyle='#a79c8d';g.fillRect(0,0,w,w);g.fillStyle='#6a6053';for(let y=0;y<w;y+=8)g.fillRect(0,y,w,3.4)};a.q=[['#b9b0a2',66],['#2f1e14',58]];a.n='#fff3d8';a.r=4.4;const b=(g,w)=>{g.fillStyle='#9c8c76';g.fillRect(0,0,w,w);g.fillStyle='#5d5144';for(let y=0;y<w;y+=8)g.fillRect(0,y,w,3.4)};b.q=[['#c4b295',66],['#3a2414',58]];b.n='#ffe2ac';b.r=5.5;return mt({color:0xffffff,roughness:.7,side:2,map:tex(cv(D,D,chz(a))),em:tex(cv(D,D,chz(b)))},.34,.42,0xffffff)})(),
   pol2:mt({color:0x8c847a,roughness:.7},.2,.2),pul:mt({color:0xe9edf0,roughness:.35,metalness:.25},.16,.14),qora:mt({color:0x1b1d22,roughness:.45,metalness:.2},.12,.1),kul:mt({color:0x8f959c,roughness:.35,metalness:.5},.14,.12),
   cha:mt({color:0xffe6b8,roughness:.5},2.0,2.4),chm:mt({color:0x23262c,roughness:.55},.10,.08),bar:mt({color:0x3e7a35,roughness:.9,side:2},.22,.16),
   uya:mt({color:0xffffff,roughness:.6,map:tex(cv(512,256,(g,w,h)=>{g.fillStyle='#f4efe6';g.fillRect(0,0,w,h);const R=32;for(let i=-1;i<12;i++)for(let j=-1;j<6;j++){const x=i*R*1.5,y=(j+(i&1?.5:0))*R*1.732;g.fillStyle='#4a5a70';g.beginPath();for(let k=0;k<6;k++)g[k?'lineTo':'moveTo'](x+R*.68*Math.cos(k*PI/3),y+R*.68*Math.sin(k*PI/3));g.fill()}}))},.35,.45),
   oyn:std({color:0xbcd6dc,roughness:.06,metalness:.1,transparent:true,opacity:.22,depthWrite:false,side:2},{ns:1})};
  // ekranlar va do'konlar: bitta rasmda
  const ekr=tex(cv(1024,512,(g,w,h)=>{g.fillStyle='#0b1d3a';g.fillRect(0,0,w,h);const F='Arial,Helvetica,sans-serif',R=[['08:30','TOSHKENT','A1','Ro‘yxat'],['11:45','MOSKVA','A2','Kutilmoqda'],['15:20','ISTANBUL','B1','Kutilmoqda'],['18:05','TOSHKENT','A1','Kutilmoqda'],['22:10','SANKT-PETERBURG','B2','Kutilmoqda']].map(q=>[q[0],q[1],q[2],q[3]]);
    for(const[y0,t]of[[0,'JO‘NAB KETISH  /  DEPARTURES'],[256,'YETIB KELISH  /  ARRIVALS']]){g.fillStyle='#123a78';g.fillRect(0,y0,640,44);g.fillStyle='#ffd257';g.font='700 27px '+F;g.textBaseline='middle';g.fillText(t,16,y0+23);R.forEach((q,i)=>{const y=y0+66+i*38;g.fillStyle=i&1?'#0d2547':'#10305e';g.fillRect(0,y-19,640,36);g.fillStyle='#f4f7ff';g.font='600 24px '+F;g.fillText(q[0],16,y);g.fillText(q[1],110,y);g.fillText(q[2],400,y);g.fillStyle=i?'#9fd0ff':'#7fe08a';g.fillText(y0?['Keldi','Kutilmoqda'][i?1:0]:q[3],470,y)})}
    // o'ng tomonda: do'kon va stoyka yozuvlari
    const B=[['RO‘YXATDAN O‘TISH','#15181d','#ffd257'],['UZBEKISTAN AIRPORTS','#15181d','#f2e3b8'],['QAHVAXONA','#5b2f18','#ffe7c2'],['SOVG‘ALAR','#0f5d4e','#fff'],['MA’LUMOT','#1557a8','#fff'],['CHIQISH 1   GATE 1','#15181d','#ffd257'],['CHIQISH 2   GATE 2','#15181d','#ffd257'],['BAGAJ  /  BAGGAGE','#15181d','#ffd257']];B.forEach(([t,b,f],i)=>{const y=i*64;g.fillStyle=b;g.fillRect(640,y,384,64);g.fillStyle=f;g.font='700 34px '+F;const k=Math.min(1,350/g.measureText(t).width);g.save();g.translate(832,y+34);g.scale(k,1);g.textAlign='center';g.fillText(t,0,0);g.restore();g.textAlign='left'})}),{clamp:1});
  M.ekr=mt({map:ekr,roughness:.3},.85,.8,0xffffff);
  const q={},P=(m,...A)=>{(q[m]??=[]).push(...A)},ekran=(x0,y0,x1,y1,w,h,u,y,v,ry=0)=>{const e=new T.PlaneGeometry(w,h),t=e.attributes.uv;for(let i=0;i<t.count;i++)t.setXY(i,(t.getX(i)?x1:x0)/1024,1-(t.getY(i)?y0:y1)/512);P('ekr',e.rotateY(ry).translate(u,y,v))},yozuv=(i,w,h,u,y,v,ry=0)=>ekran(642,i*64+1,1022,i*64+63,w,h,u,y,v,ry);
  /* ---------- Zal: pol, ship, old ustunlar va egma fermalar ---------- */
  P('pol',uvQ(new T.PlaneGeometry(125.4,CHQ-.3).rotateX(-PI/2).translate(0,.035,-CHQ/2),6));
  P('ship',nq(tasma(oraliq(-62.7,62.7,42),u=>[[u,OYN(u)-.35,-.2],[u,OYN(u)-.35,-46]],12.6,10.5)));
  const truba=(p,r,n=12)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),n,r,low?5:7);
  for(const s of[-1,1])for(let i=0;i<5;i++){const u=s*(9+i*12),h=OYN(u)-.4;P('oq',cyl(.52,.52,h,u,0,-3.2,low?12:20));P('pul',truba([[u,.1,-1.0],[u,h*.3,-1.5],[u,h*.62,-1.75],[u,h*.86,-1.5],[u,h,-.7]],.13),truba([[u,.1,-.55],[u,h*.5,-.5],[u,h,-.45]],.10,4));for(let k=1;k<(low?5:8);k++){const y=h*k/(low?5:8);P('pul',new T.CylinderGeometry(.055,.055,2.5,5).rotateX(PI/2).translate(u,y,-1.75))}}
  for(const s of[-1,1]){P('oq',box(.25,OYN(62.6),30,s*62.6,0,-12.2));const e=new T.PlaneGeometry(24,8.2);e.attributes.uv.array.forEach((v,i,a)=>{a[i]=v*(i&1?1.5:2.2)});P('uya',e.rotateY(-s*PI/2).translate(s*62.4,10.2,-13))}
  /* ---------- Galereya: qiya oq devor, yumaloq burchakli deraza o'yiqlari, orqasida ikki qavat ---------- */
  {const h=new T.Shape(),X=oraliq(-62.6,62.6,60),T1=u=>(OYN(u)-.3-G0)/Math.cos(SL);h.moveTo(-62.6,0);h.lineTo(62.6,0);for(const u of X.slice().reverse())h.lineTo(u,T1(u));
   const oyiq=(u,w,t0,t1,k)=>{const p=new T.Path(),Q=[[u-w/2,t0],[u+w/2,t0],[u+w/2+k,t1],[u-w/2+k,t1]],r=.9;Q.forEach((a,i)=>{const b=Q[(i+1)%4],c=Q[(i+3)%4],f=(x,y)=>{const L=Math.hypot(y[0]-x[0],y[1]-x[1]);return[x[0]+(y[0]-x[0])*r/L,x[1]+(y[1]-x[1])*r/L]},i1=f(a,c),i2=f(a,b);p[i?'lineTo':'moveTo'](...i1);p.quadraticCurveTo(...a,...i2)});p.closePath();h.holes.push(p)};
   for(const s of[-1,1]){for(const[u,w]of[[10.5,12],[25.5,13],[40.5,12],[54.5,10]])oyiq(s*u,w,.55,4.7,s*1.3);for(const[u,w]of[[8,7],[18.5,9],[30.5,10],[43,10],[55,8]])oyiq(s*u,w,6.9,10.2,s*1.1)}
   P('oq',new T.ExtrudeGeometry(h,{depth:.55,bevelEnabled:false,curveSegments:low?3:6}).rotateX(-SL).translate(0,G0,GV-.5));
   P('oq',box(125,.75,.9,0,G0-.75,GV-.1));
   for(const[y,v0,v1]of[[G0,GV-.6,-44],[11.3,GV-2.4,-44]]){P('pol2',box(125,.05,v0-v1,0,y+.02,(v0+v1)/2));P('yog',uvQ(box(125,.3,v0-v1,0,y-.32,(v0+v1)/2),4));for(let v=v0-3;v>v1+2;v-=3.4)P('cha',box(110,.04,.12,0,y-.37,v));const[,z]=gal((y-G0)/Math.cos(SL)+.6);P('oyn',new T.PlaneGeometry(124,1.05).translate(0,y+.62,z-.9));P('kul',box(124,.06,.06,0,y+1.14,z-.9))}
   P('yog',uvQ(box(125,16.5,.3,0,G0,-44),4));for(const s of[-1,1])for(let i=0;i<5;i++)for(const y of[G0,11.3])P('oq',cyl(.42,.42,5.6,s*(6+i*12.5),y,-38,10))}
  /* ---------- Galereya osti: do'konlar va kutish zaliga o'tish ---------- */
  for(const s of[-1,1]){P('oq',box(EN-7,G0-.7,.7,s*(EN+7)/2,0,GV-.5));const D=[[14.5,2],[27,3],[40.5,4],[54,7]];for(const[u,i]of D){P('qora',box(10.6,3.3,.12,s*u,.15,GV-.1));P('yog',uvQ(box(10.2,2.35,.1,s*u,.25,GV-.02),4));yozuv(i,7,.62,s*u,3.1,GV+.04);P('cha',box(9.8,.07,.08,s*u,2.66,GV+.06));for(let k=0;k<5;k++)P(k%2?'pul':'oq',box(1.5,.05,.35,s*u-4+k*2,.9+((k*7)%3)*.5,GV+.16),box(.35,.4,.25,s*u-4.3+k*2,.95+((k*7)%3)*.5,GV+.16))}
    P('qora',box(.5,4.1,.6,s*7.1,0,GV+.1))}
  P('qora',box(14.7,1.0,.6,0,3.7,GV+.1));{const a=word('JO‘NAB KETISH  /  DEPARTURES',{w:13,h:.95,fg:'#ffd257',em:1.1,font:'700 150px Arial,Helvetica,sans-serif'});a.position.set(0,4.2,GV+.42);a.castShadow=false;g.add(a)}
  /* ---------- Ro'yxatdan o'tish orollari ---------- */
  for(const s of[-1,1]){const c=s*26,v=-15.5;P('kul',box(17.4,.95,5,c,3.15,v));for(const u of[-8.3,8.3])for(const z of[-2.1,2.1])P('kul',box(.28,3.2,.28,c+u,0,v+z));const a=word('NAMANGAN INTERNATIONAL AIRPORT',{w:10.5,h:.72,fg:'#ffffff',em:1.1,font:'700 150px Arial,Helvetica,sans-serif'});a.position.set(c,3.62,v+2.53);g.add(a);
    for(let i=0;i<5;i++){const u=c-6.8+i*3.4;P('oq',box(2.2,1.08,.7,u,0,v+1.7));P('yog',uvQ(box(2.3,.06,.9,u,1.08,v+1.7),4));P('chm',box(.95,.28,3.4,u+1.55,0,v+.2));P('qora',box(.55,.36,.05,u-.4,1.2,v+1.5));P('chm',box(.6,.95,.6,u,0,v+.55));if(i==2)yozuv(1,2.6,.56,u,2.78,v+2.3);else if(i==0||i==4)yozuv(0,2.6,.56,u,2.78,v+2.3);else ekran(0,0,640,256,2.3,.9,u,2.62,v+2.3)}P('kul',box(16.8,2.6,.16,c,0,v-2.1))}
  /* ---------- Eskalatorlar ---------- */
  for(const s of[-1,1])for(const z of[-19.5,-21.7]){const u0=s*41.6,u1=s*56.4,N=26;for(let i=0;i<N;i++){const t=i/(N-1),u=u0+(u1-u0)*(.1+.8*t);P('chm',box(.62,.2,1.1,u,Math.max(.02,G0*t-.2),z))}
    for(const e of[-.72,.72]){const h=new T.Shape();h.moveTo(u0,0);h.lineTo(u0+s*1.5,0);h.lineTo(u1-s*1.2,G0-.55);h.lineTo(u1,G0-.55);h.lineTo(u1,G0+.1);h.lineTo(u1-s*1.4,G0+.1);h.lineTo(u0+s*1.3,.28);h.lineTo(u0,.28);P('oq',new T.ExtrudeGeometry(h,{depth:.14,bevelEnabled:false}).translate(0,0,z+e-.07));const r=new T.Shape();r.moveTo(u0,.28);r.lineTo(u0+s*1.3,.28);r.lineTo(u1-s*1.4,G0+.1);r.lineTo(u1,G0+.1);r.lineTo(u1,G0+1.0);r.lineTo(u1-s*1.5,G0+1.0);r.lineTo(u0+s*1.2,1.15);r.lineTo(u0,1.15);P('oyn',new T.ShapeGeometry(r).translate(0,0,z+e));P('chm',truba([[u0,1.15,z+e],[u0+s*1.2,1.17,z+e],[u1-s*1.5,G0+1.02,z+e],[u1,G0+1.02,z+e]],.055,16))}}
  for(const s of[-1,1]){P('oq',box(3.6,.4,10.2,s*58.1,G0-.42,-22.4));P('oyn',new T.PlaneGeometry(9.2,1.05).rotateY(PI/2).translate(s*59.8,G0+.55,-22.4))}
  /* ---------- Uchish jadvali, o'rindiqlar, gultuvaklar ---------- */
  P('qora',box(.34,3.9,.3,-9.4,0,-8.5),box(5.6,1.95,.24,-9.4,2.55,-8.5));for(const[y,ry]of[[1,0],[-1,PI]])for(const k of[0,1])ekran(0,k*256,640,k*256+250,2.55,1.5,-9.4+y*(k?1.38:-1.38),3.5,-8.5+y*.13,ry);
  P('oq',box(3,1.05,.6,9.4,0,-22));P('yog',uvQ(box(3.2,.07,.8,9.4,1.05,-22),4));yozuv(4,2.4,.5,9.4,.6,-21.68);yozuv(4,2.4,.55,9.4,2.6,-22);P('kul',cyl(.04,.04,1.6,8.3,1.1,-22,6),cyl(.04,.04,1.6,10.5,1.1,-22,6));
  for(const[u,v,w,d,h]of TOSIQ){if(h!=.9||w<7)continue;const n=Math.floor((w-2.3)/.66),x0=u-w/2;for(let i=0;i<n;i++){const x=x0+.4+i*.66;for(const z of[-.28,.28]){P('chm',box(.58,.07,.5,x,.42,v+z*1.02),new T.BoxGeometry(.58,.5,.06).rotateX(z>0?-.14:.14).translate(x,.74,v+z*.12))}}P('kul',box(n*.66,.06,.1,x0+.1+n*.33,.34,v));for(const k of[.06,.94])P('kul',box(.08,.36,.9,x0+.1+n*.66*k,0,v));
    const x=u+w/2-1.0;P('yog',uvQ(box(1.9,.62,1.05,x,0,v),4));P('bar',...Array.from({length:low?7:13},(_,i)=>{const a=i*2.4,l=.55+((i*37)%10)*.05;return new T.ConeGeometry(.11,l,4).translate(0,l/2,0).rotateZ(.45+((i*13)%7)*.08).rotateY(a).translate(x+Math.cos(i*1.7)*.55,.6,v+Math.sin(i*2.9)*.22)}))}
  /* ---------- Kutish zali ---------- */
  {const H=G0-.35;for(const s of[-1,1]){P('oq',box(.4,H,CHQ-27.6,s*34,0,-53));P('yog',uvQ(box(.1,1.3,CHQ-29,s*33.75,.1,-53),4));for(const v of[-34,-48,-62]){P('oq',cyl(.45,.45,H,s*19,0,v,14))}for(const v of[-37,-50,-63])ekran(0,s>0?0:256,640,s>0?250:506,4.6,2.1,s*33.7,3.2,v,-s*PI/2);yozuv(s>0?5:6,4.6,.72,s*8.6,3.9,-CHQ+1.1);P('qora',box(4.9,.95,.16,s*8.6,3.42,-CHQ+1))}
   P('oq',box(68,.25,CHQ-44,0,H+.02,-61));for(let v=-31;v>-77;v-=5)P('cha',box(60,.05,.2,0,H-.04,v));P('oq',box(56,G0-H+.3,.4,0,H-.1,-CHQ+.5))}
  for(const k in q){const o=new T.Mesh(mergeGeometries(q[k].map(nq)),M[k]);o.receiveShadow=k=='pol';o.name='ich '+k;if(k=='oyn')o.renderOrder=3;g.add(o);q[k]=null}
  /* ---------- Shaffof oyna: ichkaridan tashqari, tashqaridan zal ko'rinadi ---------- */
  // uzoqdan oyna tashqi suratdagidek ko'k, yaqinlashgan sari tiniqlashadi
  const on=std({map:X.oyS,roughness:.08,metalness:.35,transparent:true,opacity:.9,depthWrite:false,side:2},{ns:1});
  const onE=std({color:0x2f4d80,roughness:.06,metalness:.25,transparent:true,opacity:.6,depthWrite:false,side:2},{ns:1});
  /* ---------- Odamlar ---------- */
  const O=[],odam=(o,u,v,h,ps,sp=0,yo=0)=>{const m=makePerson(o);m.userData.tirik=1;m.position.set(u,ps=='sit'?-.02:.03,v);m.rotation.y=h;g.add(m);const a={m,u,v,h,ps,sp,yo,t:0};if(sp){const s=new T.Mesh(mergeGeometries([nq(box(.24,.55,.38,-.42,.06,.3)),nq(box(.03,.5,.2,-.42,.6,.3))]),M.chm);m.add(s);a.u0=u;a.v0=v}O.push(a);return a};
  const sit=-PI/2;/* old tomoni +x: rotation.y=-PI/2 bo'lsa v tomonga qaraydi */
  odam({top:'#3b4a63'},-24.3,-6.1,sit,'sit');odam({top:'#7c3b3b',dress:'#5a3350'},-22.4,-6.1,sit,'sit');odam({top:'#1d2b44',pants:'#1d2b44'},-26,-12.4,PI/2,'idle');odam({top:'#e9ecef',pants:'#1f2937'},24.5,-12.3,PI/2,'phone');odam({top:'#33405a'},12,-14,PI*.9,'walk',1.25,16);
  if(!low){odam({dress:'#274b6e'},-16,-24,PI*.1,'walk',1.15,20);odam({top:'#5d6b4a'},33,-6.1,sit,'sit');odam({top:'#2c2f36'},-5.6,-19.5,0,'gap');odam({top:'#c9ccd1',pants:'#2b3038'},-4.6,-19.5,PI,'tingla');odam({top:'#465a78'},13.3,-35.7,sit,'sit');odam({top:'#8a5a3a'},-12,-46.4,PI/2,'sit');odam({top:'#39424f'},20,-58,PI/2,'walk',1.2,14)}
  for(const a of O)a.m.userData.pose(a.sp?'walk':a.ps,a.sp,.4);
  const mez=styuardessa();mez.position.set(MEZ[0],.03,MEZ[1]);mez.rotation.y=sit;g.add(mez);O.push({m:mez,ps:'idle',mez:1});
  let op=.94;
  const I={g,on,onE,O,mez,
    /** ichk: o'yinchi bino ichida, u v: o'yinchining mahalliy joyi, gap: styuardessa gapiryapti */
    tick(dt,ichk,u,v,gap){const n=U.night.value;for(const[m,a,b]of YR)m.emissiveIntensity=a+(b-a)*n;const uz=Math.hypot(Math.max(0,Math.abs(u)-EN),Math.max(0,v,-CHQ-v)),w=ichk?.13:(.56+.38*Math.min(1,Math.max(0,(uz-6)/34)))*(1-n)+.22*n;op+=(w-op)*Math.min(1,dt*3);on.opacity=op;onE.opacity=Math.min(op,.6);
      for(const a of O){const m=a.m;if(a.mez){const d=Math.hypot(u-m.position.x,v-m.position.z),h=d<14?Math.atan2(-(v-m.position.z),u-m.position.x):sit;let e=h-m.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));m.rotation.y+=e*Math.min(1,dt*3.5);m.userData.pose(gap?'gap':'idle',0,dt);continue}
        if(!a.sp){m.userData.pose(a.ps,0,dt);continue}
        // yo'lovchi: yo'lagi bo'ylab borib keladi, oldida odam bo'lsa to'xtab turadi
        const p=m.position,ox=u-p.x,oz=v-p.z,old_=ox*Math.cos(m.rotation.y)-oz*Math.sin(m.rotation.y),tur=Math.hypot(ox,oz)<1.5&&old_>0;if(!tur){p.x+=Math.cos(m.rotation.y)*a.sp*dt;p.z-=Math.sin(m.rotation.y)*a.sp*dt;if(Math.hypot(p.x-a.u0,p.z-a.v0)>a.yo&&(a.q=(a.q||0)-dt)<0){a.q=3;a.bur=PI}}if(a.bur>0){const d=Math.min(a.bur,dt*2.6);a.bur-=d;m.rotation.y+=d}m.userData.pose(tur?'idle':'walk',tur?0:a.sp,dt)}},
    off(){scene.remove(g);g.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose();else if(o.isMesh){o.geometry.dispose();for(const t of['map','emissiveMap'])o.material[t]?.dispose()}});for(const k in M){for(const t of['map','emissiveMap'])M[k][t]?.dispose();M[k].dispose()}on.dispose();onE.dispose()}};
  scene.add(g);I.tick(.016,false,0,40,0);return I}
