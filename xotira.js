// Xotira maydoni: Motamsaro ona haykali, ikki ayvon, granit yo'lak, hovuzlar, archalar va B. Mashrab bo'yidagi yo'lak. Suratlarga qarab chizilgan.
// O'rni OpenStreetMap ishtirokchilari (ODbL) bo'yicha, o'lchamlari suratdan taxminiy. Bu yerda reklama yo'q.
import * as T from 'three';
import {std,cv,tex,rng} from './util.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {PI,HP,GR,nq,box,cyl,beam,joy,tosh,devorAtlas,yozuvAtlas,dastgoh} from './jihoz.js';
const J=joy(1910,-639.6,212.4),B=212.4,AY=[[-18.7,122.4],[18.7,302.4]],AV=16.5,PL=.75,HOV=[[2036,-627],[2076,-592]];
// J mahalliy koordinatasi: +v ko'cha tomon, +u ro'paradan qaraganda o'ng
const UV=(x,z)=>{const a=x-J.x,b=z-J.z;return[a*J.c-b*J.n,a*J.n+b*J.c]};
const GUL=J.L(6.2,58),QOY=J.L(0,5.2);
// baland joylar: haykal supasi, zinasi va ayvonlar poyi
const tepa=(x,z)=>{if(Math.abs(x-J.x)>60||Math.abs(z-J.z)>60)return 0;const[u,v]=UV(x,z),a=Math.abs(u);if(a<13&&v>-7&&v<13)return PL;if(a<5.6&&v>=13&&v<15.1)return PL*(15.1-v)/2.1;const w=Math.abs(v-AV),k=a-14.4;if(w<16.2&&k>0&&k<8.4)return .45*Math.min(1,k/.6);return 0};
const{reg,F,fasM}=devorAtlas(1024,512);
// ayvon ichi: yog'och ustunlar orasida oq mehrob va zarhal xotira kitoblari (ismlari o'qilmaydi)
reg('ayv',0,0,1020,150,32,4.4,(g,o,r)=>{g.fillStyle='#4a2620';g.fillRect(0,0,32,4.4);for(let i=0;i<90;i++){g.fillStyle=r()<.5?'rgba(0,0,0,.10)':'rgba(150,84,60,.12)';g.fillRect(i*.36,0,.1,4.4)}const b=32/9;for(let i=0;i<9;i++){const x=(i+.5)*b;for(const e of[-1.62,-1.2,1.2,1.62]){g.fillStyle=Math.abs(e)>1.5?'#d8cdb8':'#6e3a2c';g.fillRect(x+e-.05,.1,.1,3.3)}
  g.fillStyle='#e9e4d6';g.beginPath();g.moveTo(x-.95,3.1);g.lineTo(x-.95,1.35);g.quadraticCurveTo(x-.95,.75,x,.42);g.quadraticCurveTo(x+.95,.75,x+.95,1.35);g.lineTo(x+.95,3.1);g.fill();g.fillStyle='#cfc4ac';g.fillRect(x-.8,2.9,1.6,.12);g.fillStyle='#b98f2e';g.fillRect(x-.62,1.25,1.24,1.6);g.fillStyle='#d9b04a';g.fillRect(x-.56,1.31,1.12,1.48);g.fillStyle='rgba(96,66,14,.6)';for(let q=0;q<9;q++)g.fillRect(x-.46,1.42+q*.15,.4+(q%3)*.02,.045),g.fillRect(x+.05,1.42+q*.15,.4-(q%2)*.05,.045);
  if(i<8){g.fillStyle='#2a1512';g.fillRect(x+b/2-.3,.5,.6,2.6);g.fillStyle='#7a4634';for(let q=0;q<13;q++)for(let e=0;e<3;e++)g.fillRect(x+b/2-.28+e*.2+(q%2)*.05,.55+q*.2,.1,.1)}}g.fillStyle='#7a2f2a';g.fillRect(0,3.5,32,.9);g.fillStyle='#5a201c';for(let i=0;i<32;i++)g.fillRect(i,3.5,.05,.9)});
// orqa devor: sarg'ish, oq ustunchalar
reg('dev',0,152,1020,100,76,4.6,(g,o,r)=>{tosh(g,76,4.6,'#d2bf7c',r,120);for(let i=0;i<=12;i++){g.fillStyle='#e9e8e2';g.fillRect(i*6.2+.2,0,1.15,4.6);g.fillStyle='rgba(90,90,90,.25)';g.fillRect(i*6.2+.42,0,.04,4.6);g.fillRect(i*6.2+1.1,0,.04,4.6)}g.fillStyle='#efece0';g.fillRect(0,0,76,.5)});
const{y_,Y,yozM,YZ}=yozuvAtlas(1024,512),SE='800 100px Georgia,"Times New Roman",serif';
const zar=(g,s,x,y,z,m)=>{g.font=SE.replace('100px',z+'px');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#4a2c1e';g.fillText(s,x+2,y+3,m);g.fillStyle='#d0a94e';g.fillText(s,x,y,m)};
y_('chap',1000,64,g=>zar(g,'SEN DOIM QALBIMIZDASAN JIGARIM',500,34,48,980));y_('ong',1000,64,g=>zar(g,'YOU ARE ALWAYS IN OUR HEARTS',500,34,48,980));
y_('lavha',560,300,(g)=>{const r=rng(8);g.fillStyle='#7d3f34';g.fillRect(0,0,560,300);for(let i=0;i<2600;i++){g.fillStyle=['rgba(40,18,16,.5)','rgba(196,120,96,.45)','rgba(110,60,50,.6)'][r()*3|0];const s=1+r()*3;g.fillRect(r()*560,r()*300,s,s)}['XOTIRA MAYDONI 2009-2010','YILLARDA O‘ZBEKISTON','RESPUBLIKASINING BIRINCHI','PREZIDENTI ISLOM KARIMOV','TASHABBUSI BILAN YARATILGAN','LOYIHA ASOSIDA BUNYOD','ETILGAN'].forEach((s,i)=>zar(g,s,280,40+i*37,30,520))});

/* Haykal: o'tirgan ona, ro'moli yelkasiga tushgan, qo'llari tizzasida ustma-ust. Balandligi 4.6 m, poyi y=0 */
const lowT=n=>n;
export function haykal(){
  const G=[],sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},g0=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
  // yopiq sirt: f(t,a) -> [x,y,z]
  const sirt=(f,nt,na,tes=0)=>{const p=[],I=[];for(let i=0;i<=nt;i++)for(let j=0;j<=na;j++)p.push(...f(i/nt,j/na*2*PI));for(let i=0;i<nt;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;I.push(a,b,a+1,a+1,b,b+1)}let hj=0;for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3];hj+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c])}if((hj<0)!=!!tes)for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(I);g.computeVertexNormals();
    // chok bilinmasin
    const N=g.attributes.normal;for(let i=0;i<=nt;i++){const a=i*(na+1),b=a+na;for(const q of['X','Y','Z']){const v=N['get'+q](a)+N['get'+q](b);N['set'+q](a,v);N['set'+q](b,v)}}G.push(g)};
  const el=(x,y,z,a,b,c,rx=0,ry=0,rz=0,n=20)=>G.push(new T.SphereGeometry(1,n,Math.round(n*.7)).scale(a,b,c).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z));
  // etak: chapda (ko'ruvchiga) baland tizza, undan o'ngga-pastga yotgan burmalar, o'ng tizza yonga chiqqan. Hammasi bitta mato
  sirt((t,a)=>{const s=Math.sin(a),c=Math.cos(a),y=t*2.62,u=t*2.62,yu=t>.93?Math.sqrt(Math.max(0,1-((t-.93)/.07)**2)):1,f=Math.max(0,c+.25),cx=-.42*sm(.35,.95,t),ex=(1.46-.10*g0(t,.0,.1)-.66*sm(.42,.98,t)),ez=1.22-.42*sm(.35,1,t),T1=.36*g0(s,.80,.42)*g0(u,.78,.46)*Math.max(0,c+.55),T0=.24*g0(s,-.40,.5)*g0(u,2.1,.7)*f,q=u-.95*sm(-.55,.9,-s*1)-.55*s*s,bu=(.085*Math.sin(q*9.5)+.03*Math.sin(q*17+s*2))*sm(-.25,.3,c)*sm(.02,.12,t)*sm(.84,.6,t)*sm(-.9,-.1,s+.25*t),os=.07*g0(t,.02,.05),k=(1+T1+T0+bu+os)*yu;return[cx+s*ex*k,y,.10+c*(c>0?ez:.92)*k]},lowT(46),lowT(84));
  // tuflisi
  el(-.42,.13,1.42,.36,.17,.30);
  // gavda va yelka
  sirt((t,a)=>{const s=Math.sin(a),c=Math.cos(a),y=1.6+t*2.0,w=1.02+.10*g0(t,.42,.3)-.62*sm(.62,1,t),d=.62+.06*g0(t,.4,.4)-.26*sm(.6,1,t),k=t>.98?(1-t)/.02:1;return[s*w*k*(1+.018*Math.sin(a*9)),y,(-.18+c*d*(1+.03*Math.sin(s*11)*(c>0?1:0))+.10*t)*k]},24,48);
  // ko'ylak yoqasi va kiyim cheti
  for(const e of[-1,1]){G.push(new T.TubeGeometry(new T.CatmullRomCurve3([[.05,3.44,.42],[.15,3.0,.60],[.17,2.5,.62],[.16,2.1,.60]].map(([x,y,z])=>new T.Vector3(x*e,y,z))),14,.042,6));el(e*.11,3.44,.40,.15,.07,.05,0,0,e*.7,12)}
  // ro'mol: boshdan yelkaga tushadi, old tomoni ochiq
  sirt((t,a)=>{const th=a-PI,y=4.62-t*1.62,och=.62+.10*Math.sin(t*3),q=th*(1-och/PI*sm(0,.16,t))+0,R=t<.34?Math.sqrt(Math.max(0,1-(1-t/.34)**2))*.52:.52+.62*sm(.30,1,t),D=t<.34?Math.sqrt(Math.max(0,1-(1-t/.34)**2))*.56:.56+.12*sm(.3,1,t),b=1+.035*Math.sin(q*8+t*3)*sm(.3,.7,t);return[Math.sin(q+PI)*-R*b,y,Math.cos(q+PI)*D*b-.02-.20*sm(.3,1,t)+.10*g0(t,.25,.3)]},34,48);
  // ro'mol cheti
  for(const e of[-1,1])G.push(new T.TubeGeometry(new T.CatmullRomCurve3([[0,4.56,.38],[.26,4.44,.42],[.37,4.12,.40],[.38,3.72,.36],[.46,3.38,.34],[.60,3.02,.30]].map(([x,y,z])=>new T.Vector3(x*e,y,z))),22,.062,7));
  // yuz: boshi sal egilgan
  el(0,4.02,.16,.275,.37,.30,.24,0,0,26);el(0,3.97,.45,.036,.10,.048,-.2,0,0,12);el(0,4.13,.40,.20,.032,.045,.1,0,0,14);el(0,3.80,.41,.085,.016,.022,0,0,0,12);el(0,3.73,.315,.13,.09,.08,0,0,0,14);for(const e of[-1,1]){el(e*.125,3.92,.325,.10,.12,.07,0,0,0,14);el(e*.10,4.045,.415,.052,.018,.018,0,0,-e*.10,10)}el(0,3.55,.10,.20,.26,.20);
  // qo'llar: o'ng (ko'ruvchiga) bilagi ko'ndalang, kaftlar chap tizza ustida
  const qo=(P,r0,r1)=>{const c=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),n=22,q=new T.TubeGeometry(c,n,1,14),p=q.attributes.position,v=new T.Vector3,o=new T.Vector3;for(let i=0;i<=n;i++){c.getPointAt(i/n,o);const r=(r0+(r1-r0)*i/n)*(1+.05*Math.sin(i*1.9));for(let j=0;j<=14;j++){const k=i*15+j;v.fromBufferAttribute(p,k).sub(o).multiplyScalar(r).add(o);p.setXYZ(k,v.x,v.y,v.z)}}q.computeVertexNormals();G.push(q)};
  qo([[.98,3.12,-.12],[1.20,2.55,.16],[.92,2.10,.62],[.30,2.26,.98],[-.24,2.60,1.06]],.27,.155);qo([[-.98,3.12,-.12],[-1.14,2.72,.12],[-1.02,2.50,.52],[-.84,2.56,.86]],.26,.16);el(.90,3.08,-.12,.34,.36,.36);el(-.90,3.08,-.12,.34,.36,.36);
  const kaft=(x,y,z,ry,rz)=>{const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(1.0,ry,rz)).setPosition(x,y,z);G.push(new T.SphereGeometry(1,14,10).scale(.19,.075,.20).applyMatrix4(m));for(let i=0;i<4;i++)G.push(new T.CapsuleGeometry(.041,.20,3,8).rotateX(HP).translate(-.12+i*.08,-.02,.25).applyMatrix4(m));G.push(new T.CapsuleGeometry(.042,.15,3,8).rotateX(HP).rotateY(.7).translate(.19,-.02,.06).applyMatrix4(m))};kaft(-.88,2.52,1.00,-.2,.05);kaft(-.46,2.60,1.12,-.45,-.10);
  // yelkadan tushgan yeng cheti
  sirt((t,a)=>{const y=2.0+t*.7,r=.40-.08*t;return[1.18+Math.sin(a)*r*.62,y-Math.sin(a)*.12,.06+Math.cos(a)*r*1.1]},8,18);
  return mergeGeometries(G.map(nq))}

// to'q jigarrang devor oynadek yaltiramasin: yoritilgan derazasiz oddiy material
const fasMat=W=>{const m=fasM(W),i=W.jwin.indexOf(m);if(i>=0)W.jwin.splice(i,1);return std({map:m.map,roughness:.9})};
export function buildXotira(W,X){
  const{R,at,near,project,lowQ}=X,K=dastgoh(W,X,{fas:fasMat(W),yoz:yozM(W),F,Y,YZ}),{asf,may,site,dun,qar,yol,rp,qism,root}=K,FX=9;
  {const h=W.hill;W.hill=(x,z)=>h(x,z)+tepa(x,z)}W.xotira={GUL,QOY,J,hay:J.L(0,0)};
  for(const[u,v,r]of[[0,62,9],[0,74,12],[-14,62,9],[14,62,9],[-26,62,8],[26,62,8]]){const p=J.L(u,v);W.bare.push({x:p[0],z:p[1],r})}
  const tm=(w,f,k)=>{const m=std({map:tex(cv(w,w,(g)=>f(g,w,rng(w+9)))),roughness:.72},{wet:1});m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=k??1;return m},don=(g,w,r,n,A)=>{for(let i=0;i<n;i++){g.fillStyle=A[r()*A.length|0];const s=1+r()*3;g.fillRect(r()*w,r()*w,s,s)}};
  // granit plitalar, qizil granit, kulrang tosh yo'lak, naqshli oq plita, sariq g'isht
  const gra=tm(512,(g,w,r)=>{for(let i=0;i<4;i++)for(let j=0;j<8;j++){const c=134+r()*16|0;g.fillStyle=`rgb(${c+6},${c-3},${c-8})`;g.fillRect(i*128,j*64,128,64)}don(g,w,r,5200,['rgba(80,66,62,.28)','rgba(214,204,196,.22)']);g.strokeStyle='rgba(70,58,54,.55)';g.lineWidth=2;for(let j=0;j<8;j++)for(let i=0;i<4;i++)g.strokeRect(i*128+(j%2)*64,j*64,128,64)}),
   qiz=tm(256,(g,w,r)=>{g.fillStyle='#74382f';g.fillRect(0,0,w,w);don(g,w,r,3400,['rgba(40,18,16,.5)','rgba(190,110,88,.4)','rgba(120,120,116,.35)'])}),
   pus=tm(256,(g,w,r)=>{g.fillStyle='#a9857f';g.fillRect(0,0,w,w);don(g,w,r,2600,['rgba(90,56,52,.28)','rgba(224,196,188,.3)'])}),
   kul=tm(512,(g,w,r)=>{for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const c=128+r()*26|0;g.fillStyle=`rgb(${c},${c-1},${c-7})`;g.fillRect(i*64+(j%2)*32,j*32,64,32)}don(g,w,r,2600,['rgba(60,60,56,.2)','rgba(220,218,208,.18)']);g.strokeStyle='rgba(66,66,60,.6)';g.lineWidth=2.4;for(let j=0;j<16;j++)for(let i=-1;i<8;i++)g.strokeRect(i*64+(j%2)*32,j*32,64,32)}),
   oq=tm(512,(g,w,r)=>{g.fillStyle='#bcb8a9';g.fillRect(0,0,w,w);don(g,w,r,3000,['rgba(110,104,90,.16)','rgba(240,238,228,.2)']);g.strokeStyle='rgba(104,98,84,.62)';for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*128,y=j*128;g.lineWidth=3;g.strokeRect(x,y,128,128);g.lineWidth=2;g.beginPath();if((i+j)%2){for(const e of[32,64,96]){g.moveTo(x+e,y);g.lineTo(x+e,y+(e==64?128:64))}g.moveTo(x,y+64);g.lineTo(x+128,y+64)}else{for(const e of[32,64,96]){g.moveTo(x,y+e);g.lineTo(x+(e==64?128:64),y+e)}g.moveTo(x+64,y);g.lineTo(x+64,y+128)}g.stroke()}}),
   sar=tm(512,(g,w,r)=>{g.fillStyle='#b39a5e';g.fillRect(0,0,w,w);const n=8,b=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=i*b,y=j*b;for(let q=0;q<4;q++){const c=r()*34-17|0;g.fillStyle=`rgb(${186+c},${160+c},${102+c})`;(i+j)%2?g.fillRect(x+q*b/4+1,y+1,b/4-2,b-2):g.fillRect(x+1,y+q*b/4+1,b-2,b/4-2)}if(i%2&&j%2||!(i%2)&&!(j%2)){g.fillStyle='#34383c';g.fillRect(x+b*.24,y+b*.24,b*.52,b*.52)}}don(g,w,r,1800,['rgba(70,56,30,.2)'])}),
   maz=std({color:0x8f675b,roughness:.62,metalness:.22,side:2}),tos=std({color:0x77787a,roughness:.55}),cher=std({map:tex(cv(256,256,(g,w)=>{g.fillStyle='#7a2c2e';g.fillRect(0,0,w,w);for(let j=0;j<8;j++){g.fillStyle='rgba(30,6,8,.45)';g.fillRect(0,j*32,w,4);for(let i=0;i<8;i++){const q=g.createLinearGradient(i*32,0,i*32+32,0);q.addColorStop(0,'rgba(20,4,6,.45)');q.addColorStop(.5,'rgba(190,90,84,.25)');q.addColorStop(1,'rgba(20,4,6,.45)');g.fillStyle=q;g.fillRect(i*32,j*32+4,32,28)}}})),roughness:.5,metalness:.15,side:2}),yog='#7a4a2c',yoq='#5c3420';
  const pl=(S,m,w,d,u,v,h,k)=>S.yer(m,w,d,u,v,h,k);
  // chiroq: qora naqshli ustun, uchta sarg'ish shar
  const FQ='#15181a',fon=(S,u,v,a=0)=>{const c=Math.cos(a),s=Math.sin(a);S.t(FQ,cyl(.30,.34,.16,u,0,v,14),cyl(.19,.27,.22,u,.16,v,14),cyl(.12,.13,1.0,u,.38,v,10),cyl(.15,.15,.1,u,1.36,v,12),cyl(.065,.085,2.5,u,1.44,v,10),cyl(.13,.11,.16,u,3.9,v,12));for(const e of[-1,1]){const q=[];for(let i=0;i<=10;i++){const m=i/10;q.push(new T.Vector3(u+c*e*.62*Math.sin(m*HP),3.45+.72*m+.16*Math.sin(m*PI)*-1,v-s*e*.62*Math.sin(m*HP)))}S.t(FQ,new T.TubeGeometry(new T.CatmullRomCurve3(q),12,.028,5),new T.TorusGeometry(.13,.02,4,12).rotateY(a).translate(u+c*e*.26,3.72,v-s*e*.26),cyl(.09,.05,.12,u+c*e*.62,4.15,v-s*e*.62,10))}S.t(FQ,cyl(.05,.05,.5,u,4.0,v,8));S.n(new T.SphereGeometry(.23,16,12).translate(u,4.68,v),...[-1,1].map(e=>new T.SphereGeometry(.23,16,12).translate(u+c*e*.62,4.45,v-s*e*.62)));S.col(u,v,.4,.4,4);S.lamp(u,v,9,[1,.86,.62],4.2)};
  const quti=(S,u,v)=>{S.t(FQ,box(.05,1.05,.05,u-.62,0,v),box(.05,1.05,.05,u+.62,0,v),box(1.3,.05,.05,u,1.05,v),box(.05,.05,.6,u-.62,0,v),box(.05,.05,.6,u+.62,0,v));S.r('#2f7a35',box(.52,.62,.36,u-.3,.36,v));S.r('#d9b224',box(.52,.62,.36,u+.3,.36,v));S.col(u,v,1.3,.4,1)};
  const skam=(S,u,v,ry=0)=>{S.r('#8d7c62',box(2,.07,.4,0,.44,0).rotateY(ry).translate(u,0,v));for(const e of[-.8,.8])S.r('#8f8d88',box(.12,.44,.34,e,0,0).rotateY(ry).translate(u,0,v))};
  /* ---------- haykal, supa, zina, devorlar ---------- */
  {const S=site(J,900),G='#8d817b',QZ='#6d342c',PU='#a27f79';
   S.m(qiz,box(4.6,2.5,4.2,0,PL,0),box(5.1,.24,4.7,0,PL+2.5,0),box(4.9,.4,4.5,0,PL,0),box(3,.12,.12,0,PL+1.55,2.14),box(2.8,1.0,.1,0,PL+.5,2.14));S.r('#5a3a33',box(4.1,.42,3.7,0,PL+2.74,0));S.r('#d8d4c8',box(1.3,.34,.06,0,PL+.03,2.27));
   const hy=new T.Mesh(haykal(),maz);hy.position.set(0,PL+3.16,-.1);hy.scale.set(1.22,1.2,1.15);hy.castShadow=hy.receiveShadow=true;S.g.add(hy);S.col(0,0,5,4.6,8);
   pl(S,gra,26,20,0,3,PL+.01,4.6);S.r(G,box(11.2,PL,2,0,0,12.05).translate(0,0,-.05));for(const e of[-1,1]){S.r(PU,box(7.4,PL,.5,e*9.3,0,12.75));S.m(pus,box(.5,PL,20,e*12.8,0,3));const s=new T.Shape();s.moveTo(0,0);s.lineTo(2.2,0);s.lineTo(0,PL);S.m(pus,new T.ExtrudeGeometry(s,{depth:6.8,bevelEnabled:false}).rotateY(-HP).translate(e*9.3+3.4,0,13));// zina yonlari
     S.m(qiz,box(.7,PL+.5,1.1,e*5.95,0,12.7),box(.7,.42,2.6,e*5.95,0,14.5));S.m(qiz,box(10.2,1.42,.42,e*7.6,PL,-1.6),box(10.2,.12,.56,e*7.6,PL+1.42,-1.6));S.m(pus,box(10.2,.22,1.3,e*7.6,PL,-.9));S.col(e*7.6,-1.6,10.4,.5,2.2);S.col(e*5.95,13.8,.7,3.4,1.2);S.y(Y(e<0?'chap':'ong',.52,e*7.7,PL+.86,-1.36))}
   for(let i=0;i<5;i++){const h=PL-i*.15,z=13+i*.42;S.r(G,box(11.2,h,.44,0,0,z+.2));S.r('#aca39c',box(11.2,.03,.47,0,h-.015,z+.215));for(const e of[-1,1])S.r(QZ,box(1.2,h-.03,.02,e*3.9,0,z+.43))}
   // mangu olov o'rni: past oval halqa va o'rtasida yulduz
   for(const[a,b,h,c]of[[5.4,2.2,.10,QZ],[5.1,1.95,.13,'#98847c'],[1.5,.9,.17,QZ]])S.r(c,new T.CylinderGeometry(1,1,h,48).scale(a,1,b).translate(0,PL+h/2,8.6));const sh=new T.Shape();for(let i=0;i<10;i++){const q=i*PI/5+HP,r=i%2?.30:.72;sh[i?'lineTo':'moveTo'](Math.cos(q)*r,Math.sin(q)*r)}S.t('#b58a3a',new T.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:false}).rotateX(-HP).translate(0,PL+.17,8.6));
   const om=(c,o)=>new T.MeshBasicMaterial({color:new T.Color(...c),transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending}),fl=new T.Mesh(new T.ConeGeometry(.2,.8,10,1,true).translate(0,.4,0),om([3.2,1.3,.25],.8)),f2=new T.Mesh(new T.ConeGeometry(.1,.5,8,1,true).translate(0,.25,0),om([4,3,1.2],.85));for(const f of[fl,f2]){f.position.set(0,PL+.22,8.6);S.g.add(f)}fl.onBeforeRender=()=>{const t=performance.now()/1000,k=1+.16*Math.sin(t*9)+.09*Math.sin(t*23);fl.scale.set(1+.1*Math.sin(t*13),k,1);f2.scale.y=k};S.lamp(0,8.6,6,[1,.55,.2],1.6);S.lamp(-3,4.5,8,[1,.86,.7],2.4);S.lamp(3,4.5,8,[1,.86,.7],2.4);
   // haykal poyidagi gullar
   for(let i=0;i<7;i++){const u=-1.5+i*.5;gulRasm(S,u,PL+.04,2.75+(i%2)*.16,i)}
   // sariq devor va qizil tom qirrasi
   S.r('#d2bf7c',box(76,4.6,.4,0,0,-15));S.f(F('dev',76,4.6,0,0,-14.77));S.m(cher,(()=>{const g=new T.CylinderGeometry(.02,.8,.55,4,1).rotateY(PI/4).scale(1,1,1);return g.scale(68,1,1).translate(0,4.87,-15)})());S.col(0,-15,76,.6,5);S.done()}
  /* ---------- granit yo'lak, maysalar, oq maydon ---------- */
  {const S=site(J,760);pl(S,gra,11,35.4,0,32.8,.05,4.6);for(const e of[-1,1]){pl(S,qiz,.95,35.4,e*3.95,32.8,.06,2);S.m(qiz,box(.75,.34,36.2,e*5.95,0,33.1),box(.82,.05,36.3,e*5.95,.34,33.1));S.col(e*5.95,33,.7,36,.5)}
   for(const e of[-1,1]){// maysa va hoshiyalar
     pl(S,may,7,22.5,e*10,26.4,.05,6);S.r('#b9b2a4',box(.25,.2,22.5,e*13.6,0,26.4),box(7.3,.2,.25,e*10,0,37.8));S.r('#8a6a50',box(.7,.07,22.3,e*6.75,0,26.4));
     pl(S,kul,7.6,18,e*17.5,41.5,.045,4);pl(S,oq,8,13,e*10.2,44.4,.05,4.4);
     // sariq g'ishtli maydoncha, tosh hoshiya
     pl(S,sar,9,11.5,e*26,42,.055,4);S.r('#3a3d40',box(9.4,.04,.25,e*26,.04,47.8),box(.25,.04,11.8,e*21.4,.04,42));S.r('#a39c92',box(.5,.12,12,e*31,0,42),box(9.6,.1,.5,e*26,0,48.3));
     pl(S,kul,4,34,e*24,17,.045,4);fon(S,e*7.4,19.5,0);fon(S,e*7.4,35.6,0);fon(S,e*15,49,0);fon(S,e*32,49.6,0);quti(S,e*14.6,40.5);skam(S,e*30,52.5);
     for(const v of[17.5,23,29,35])S.r('#22262a',box(.2,.26,.16,e*13.1,.18,v)),S.t('#22262a',cyl(.02,.02,.2,e*13.1,0,v,5))}
   pl(S,oq,68,15,0,57.4,.05,4.4);pl(S,kul,13,9,0,69,.05,4);for(const e of[-1,1])S.r('#b9b2a4',box(27,.2,.25,e*20.5,0,65));
   // granit lavha
   S.r('#1e1d1f',box(1.5,.35,.42,10.4,0,42.6));S.r('#74382f',box(2.7,1.42,.34,10.4,.35,42.6));S.y(Y('lavha',1.4,10.4,1.06,42.78,0,2.66));S.col(10.4,42.6,2.7,.5,1.8);S.lamp(10.4,44.5,5,[1,.88,.7],1.6);
   // yo'lak boshidagi tosh ustunchalar: piyoda o'tadi, mashina o'tmaydi
   for(let u=-4.8;u<5;u+=1.6){S.m(qiz,cyl(.15,.18,.62,u,0,51.4,12),new T.SphereGeometry(.17,12,8).translate(u,.66,51.4));S.col(u,51.4,.2,.2,.8)}
   // gul rastasi
   {const[u,v]=[9.4,59.2];S.r('#6b4a30',box(2.4,.08,.8,u,.62,v),box(2.4,.08,.7,u,.3,v+.55));for(const e of[-1.1,1.1])S.r('#54392a',box(.08,1.0,.08,u+e,0,v-.35),box(.08,.62,.08,u+e,0,v+.3));for(let i=0;i<5;i++)for(let j=0;j<2;j++){const x=u-.95+i*.47,y=j?.38:.7,z=v+(j?.6:0);S.t('#8d9498',cyl(.13,.1,.26,x,y,z,10));gulRasm(S,x,y+.26,z,i+j*3,1)}S.col(u,v+.2,2.5,1.3,1)}
   S.done()}
  /* ---------- ikki ayvon ---------- */
  for(const[u0,b]of AY){const p=J.L(u0,AV),S=site(joy(p[0],-p[1],b),900),w=32,d=7.4;
   S.r('#9a9691',box(w+.8,.3,d+.8,0,0,-.2),box(w,.15,d,0,.3,-.2));pl(S,gra,w,d,0,-.2,.46,4);S.r('#8f8a84',box(w+1.6,.15,.7,0,0,4.1));S.r('#4a2620',box(w-3,4.4,.4,0,.45,-2.6));S.f(F('ayv',w-3,4.4,0,.45,-2.38));S.f(F('dev',w-3,4.4,0,.45,-2.83,PI,0,.38));for(const e of[-1,1]){S.r('#4a2620',box(.3,4.4,2.2,e*(w/2-1.6),.45,-1.6));S.r('#d8cdb8',box(.12,4,.12,e*(w/2-1.45),.45,-.55))}
   const us=new T.LatheGeometry([[.17,0],[.27,.16],[.20,.34],[.15,.42],[.19,.62],[.205,1.2],[.19,2.2],[.16,2.75],[.19,2.85],[.15,2.95],[.24,3.25],[.30,3.4]].map(q=>new T.Vector2(...q)),12),po=[new T.CylinderGeometry(.24,.38,.42,8).translate(0,.21,0),new T.SphereGeometry(.25,12,8).scale(1,.6,1).translate(0,.52,0),box(.78,.14,.78,0,0,0)],ust=(x,z)=>{for(const g of po)S.r('#b2b0aa',g.clone().translate(x,.45,z));S.r('#a8743c',us.clone().translate(x,1.05,z));for(let q=0;q<5;q++)S.r('#7d4f26',new T.TorusGeometry(.2,.018,4,12).rotateX(HP).translate(x,1.75+q*.42,z));S.r(yog,box(1.5,.2,.26,x,4.42,z),box(.26,.2,1.1,x,4.42,z))};
   for(let i=0;i<9;i++)ust(-15.2+i*3.8,2.7);for(const e of[-1,1])ust(e*15.2,-.6);S.r(yoq,box(w+.4,.42,.4,0,4.62,2.7),box(.4,.42,6.4,-15.2,4.62,-.4),box(.4,.42,6.4,15.2,4.62,-.4));for(let x=-16.2;x<16.3;x+=.9)S.r(yog,box(.14,.2,1.5,x,5.04,3.5));S.r('#6a3a28',box(w+2.6,.1,d+2.6,0,5.24,-.3));S.r('#4c2a1c',box(w+2.7,.26,.12,0,5.12,4.75));
   // qizil tunuka tom
   {const a=w/2+1.6,z0=-5.2,z1=4.8,zm=-.2,h=1.75,q=a-4.2,V=[],U=[],f=(...P)=>{for(const[i,j,k]of P.length==4?[[0,1,2],[0,2,3]]:[[0,1,2]])for(const e of[P[i],P[j],P[k]]){V.push(e[0],e[1]+5.34,e[2]);U.push((Math.abs(e[0])>=a-.1&&P.length==3?e[2]:e[0])/2.2,Math.hypot(e[1],e[2]-zm)/2.2)}};f([-a,0,z1],[a,0,z1],[q,h,zm],[-q,h,zm]);f([a,0,z0],[-a,0,z0],[-q,h,zm],[q,h,zm]);f([a,0,z1],[a,0,z0],[q,h,zm]);f([-a,0,z0],[-a,0,z1],[-q,h,zm]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();S.m(cher,g)}
   S.col(0,-2.6,w-3,.5,6);for(let i=0;i<9;i++)S.col(-15.2+i*3.8,2.7,.3,.3,5);for(const u of[-10,0,10])S.lamp(u,1,8,[1,.8,.55],3.6);S.done()}
  /* ---------- hovuzlar ---------- */
  for(const[x,y]of HOV){const S=site(joy(x,y,139),420),w=12.4,d=7.6,k=1.7;const g=new T.CircleGeometry(12.6,48).rotateX(-HP).translate(0,.05,0),p=g.attributes.position,t=g.attributes.uv;for(let i=0;i<p.count;i++)t.setXY(i,p.getX(i)/4,p.getZ(i)/4);S.m(kul,g);S.r('#8a5a4c',new T.TorusGeometry(12.6,.12,4,60).rotateX(HP).translate(0,.04,0));
   const sh=(a,b,q)=>{const s=new T.Shape(),c=[[a-q,b],[a,b-q]];s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.lineTo(a-q,-b+q*.35);s.quadraticCurveTo(a-q*.35,-b+q*.35,a-q*.35,-b+q);s.lineTo(a,-b+q);s.lineTo(a,b-q);s.lineTo(a-q*.35,b-q);s.quadraticCurveTo(a-q*.35,b-q*.35,a-q,b-q*.35);s.lineTo(a-q,b);s.lineTo(-a+q,b);s.lineTo(-a+q,b-q*.35);s.quadraticCurveTo(-a+q*.35,b-q*.35,-a+q*.35,b-q);s.lineTo(-a,b-q);s.lineTo(-a,-b+q);s.lineTo(-a+q*.35,-b+q);s.quadraticCurveTo(-a+q*.35,-b+q*.35,-a+q,-b+q*.35);s.closePath();return s},hal=(a,b,q,t_,h,y,m,c)=>{const s=sh(a,b,q);s.holes.push(new T.Path(sh(a-t_,b-t_,q).getPoints(8)));const e=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:8}).rotateX(-HP).translate(0,y,0);m?S.m(m,e):S.r(c,e)};
   hal(w/2,d/2,k,.5,.62,0,tos);hal(w/2+.05,d/2+.05,k,.62,.05,.62,0,'#1f1f22');hal(w/2+.1,d/2+.1,k,.8,.08,.67,0,'#dcdad3');S.r('#6f6c60',box(w-1,.04,d-3.4,0,.05,0),box(w-3.6,.045,d-1,0,.05,0));
   // uch qavatli tilla favvora
   S.t('#c98a1e',cyl(.05,.07,1.05,0,.08,0,10));for(const[r,y]of[[.62,.42],[.46,.72],[.32,.98]]){S.t('#d6962a',new T.TorusGeometry(r,.035,6,28).rotateX(HP).translate(0,y,0));for(let i=0;i<8;i++){const a=i*PI/4;S.t('#d6962a',beam([0,y-.05,0],[Math.cos(a)*r,y,Math.sin(a)*r],.014,4),cyl(.014,.02,.1,Math.cos(a)*r,y,Math.sin(a)*r,5))}}
   S.col(0,0,w-1.4,d,.8);S.col(0,0,w,d-3,.8);for(const a of[.5,2.2,3.7,5.3])skam(S,Math.cos(a)*11.2,Math.sin(a)*11.2,-a+HP);S.lamp(0,0,9,[1,.9,.75],3);S.done(0)}
  /* ---------- B. Mashrab bo'yidagi yo'lak: kulrang tosh, qizil hoshiya ---------- */
  const r=R.MW,O=r.hw+11,s0=yol('MW',2098,-618),s1=yol('MW',1974,-728);
  const lenta=(o0,o1,m,y,k)=>{for(let a=s0;a<s1;a+=40){const e=Math.min(s1,a+40),c=at(r,(a+e)/2,O),V=[],U=[],I=[];let n=0;for(let s=a;;s=Math.min(e,s+5)){const p=at(r,s,o0),q=at(r,s,o1);V.push(p.x-c.x,y,p.z-c.z,q.x-c.x,y,q.z-c.z);U.push(o0/k,s/k,o1/k,s/k);if(n++)I.push(2*n-4,2*n-3,2*n-2,2*n-3,2*n-1,2*n-2);if(s>=e)break}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];g.setIndex(I);g.computeVertexNormals()}const S=dun(c.x,-c.z,460);S.m(m,g);S.done(0)}};
  lenta(O-3,O+3,kul,.05,4);const gis=tm(256,(g,w,r)=>{for(let j=0;j<8;j++)for(let i=0;i<4;i++){const c=r()*24-12|0;g.fillStyle=`rgb(${146+c},${66+c},${60+c})`;g.fillRect(i*64+1,j*32+1,62,30)}});lenta(O-3.6,O-3,gis,.06,1.2);lenta(O+3,O+3.6,gis,.06,1.2);
  // hovuzlar orasidagi va ko'chadan kiradigan yo'laklar
  const yolak=(a,b,w,m=kul)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),S=site(joy((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],b[1]-a[1])/GR),420);S.yer(m,w,L,0,0,.044,4);S.done(0)};
  {const[A,C]=HOV;yolak(A,C,4.4);for(const h of HOV){const p=project(r,h[0],-h[1]),q=at(r,p.s,r.hw+3);yolak(h,[q.x,-q.z],4)}const p=J.L(30,55);yolak(A,[p[0],-p[1]],4.4)}

  /* ---------- daraxtlar: qirqilgan archa, magnoliya, qayin, yukka ---------- */
  const LS={archa:[],mag:[],qay:[],yuk:[]},ins=(ge,m,L,sh,far)=>{const by=new Map;for(const p of L){const k=Math.round(p[0]/70)+','+Math.round(p[1]/70);(by.get(k)||by.set(k,[]).get(k)).push(p)}const M4=new T.Matrix4,Q=new T.Quaternion,up=new T.Vector3(0,1,0),A=new T.Vector3,V=new T.Vector3;for(const Z of by.values()){const g=new T.Group(),mx=Z.reduce((a,p)=>a+p[0],0)/Z.length,mz=Z.reduce((a,p)=>a+p[1],0)/Z.length;root.add(g);qism.push({g,x:mx,z:mz,far});ge.forEach((q,j)=>{const o=new T.InstancedMesh(q,m[j],Z.length);Z.forEach(([x,z,s],i)=>o.setMatrixAt(i,M4.compose(A.set(x,0,z),Q.setFromAxisAngle(up,x*3.7+z),V.set(s,s*(.92+(i%4)*.06),s))));o.castShadow=sh;o.receiveShadow=true;o.computeBoundingSphere();g.add(o)})}};
  for(const e of[-1,1]){for(const v of[18.2,23.8,29.6,35.2]){const p=J.L(e*(8.7+(v%2)*.3),v);LS.mag.push([...p,.9+rp()*.35])}for(const v of[20.6,27,33.4]){const p=J.L(e*11.9,v);LS.qay.push([...p,.9+rp()*.25])}for(const v of[21.4,26.4,32.6]){const p=J.L(e*10.3,v);LS.yuk.push([...p,.8+rp()*.5])}{const p=J.L(e*12.6,37);LS.qay.push([...p,.85])}
    for(let u=6;u<36;u+=6.5){const p=J.L(e*u,-11+(u%3));LS.qay.push([...p,1.15+rp()*.3])}for(const v of[-10,-3,4,11,18,25,32]){const p=J.L(e*(29.5+(v%2)*2),v);qar(p[0],-p[1],.8+rp()*.3)}}
  // yo'lak va hovuzlar atrofi
  const ochiq=(x,z,m)=>{if(near(x,z).d<4)return 0;const[u,v]=UV(x,z);if(Math.abs(u)<33&&v>-16&&v<75)return 0;for(const[a,b]of HOV)if(Math.hypot(a-x,-b-z)<13.6)return 0;const p=project(r,x,z);if(Math.abs(near(x,z).d-11)<3.6+m&&near(x,z).r==r)return 0;const seg=(A,C,w)=>{const dx=C[0]-A[0],dy=C[1]-A[1],t=Math.max(0,Math.min(1,((x-A[0])*dx+(-z-A[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-A[0]-t*dx,-z-A[1]-t*dy)<w};const e=J.L(30,55);if(seg(HOV[0],HOV[1],3+m)||seg(HOV[0],[e[0],-e[1]],3+m))return 0;for(const w of X.yol||[])for(let i=0;i<w.length-2;i+=2)if(seg([w[i],w[i+1]],[w[i+2],w[i+3]],2.4+m))return 0;return 1};
  for(let s=s0+4;s<s1;s+=lowQ?11:7.5)for(const o of[r.hw+5,O+5.2]){const p=at(r,s+rp()*2,o+rp()*1.2);let k=1;for(const h of HOV)if(Math.hypot(h[0]-p.x,-h[1]-p.z)<13.6||Math.abs(project(r,h[0],-h[1]).s-s)<3.4)k=0;if(k)qar(p.x,-p.z,.8+rp()*.5)}
  for(const[a,b]of HOV)for(let i=0;i<14;i++){const q=i/14*2*PI+.1,x=a+Math.cos(q)*(14.6+(i%2)*2.4),z=-b+Math.sin(q)*(14.6+(i%2)*2.4);if(ochiq(x,z,.6))LS.archa.push([x,z,.85+rp()*.4])}
  for(let i=0;i<(lowQ?170:330);i++){const x=1958+rp()*150,z=570+rp()*160;if(!X.ichda(x,-z)||!ochiq(x,z,.8))continue;const L=[...LS.archa,...LS.mag];if(L.some(q=>Math.hypot(q[0]-x,q[1]-z)<4.2))continue;const k=rp();k<.55?LS.archa.push([x,z,.8+rp()*.5]):k<.85?qar(x,-z,.7+rp()*.45):LS.mag.push([x,z,.6+rp()*.3])}
  const ds=(f,w=256)=>tex(cv(w,w,g=>{g.clearRect(0,0,w,w);f(g,w,rng(17))}),{clamp:1}),oh=std({color:0xe6e2d8,roughness:.95}),po=std({color:0x5c4a3a,roughness:1}),yp=(m,n,f)=>{const G=[],q=rng(n),V=new T.Vector3;for(let i=0;i<n;i++){const o=f(i,q),p=o.attributes.position,N=o.attributes.normal;for(let j=0;j<p.count;j++){V.set(p.getX(j),(p.getY(j)-m)*.6+.8,p.getZ(j)).normalize();N.setXYZ(j,V.x,V.y,V.z)}G.push(nq(o))}return mergeGeometries(G)};
  {// qirqilgan archa: tepasi yumaloq konus, ignali yuzasi
   const g=new T.LatheGeometry([[0,0],[.55,.02],[.86,.35],[.92,.9],[.82,1.8],[.62,2.6],[.36,3.1],[.12,3.28],[0,3.3]].map(q=>new T.Vector2(...q)),lowQ?12:18),p=g.attributes.position,q=rng(4);for(let i=0;i<p.count;i++){const k=1+.05*Math.sin(p.getX(i)*17+p.getY(i)*9)+.04*Math.sin(p.getZ(i)*21-p.getY(i)*7);p.setXYZ(i,p.getX(i)*k,p.getY(i)+.18,p.getZ(i)*k)}g.computeVertexNormals();
   const m=std({map:tex(cv(256,256,(g,w)=>{const r=rng(6);g.fillStyle='#1f2f1c';g.fillRect(0,0,w,w);for(let i=0;i<5200;i++){const v=r();g.strokeStyle=v<.1?'rgba(104,92,48,.7)':`rgba(${36+v*42|0},${58+v*46|0},${30+v*26|0},.85)`;const x=r()*w,y=r()*w,a=r()*7;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*6,y+Math.sin(a)*6);g.stroke()}})),roughness:1},{sn:.35});m.map.repeat.set(3,2);ins([nq(g),nq(cyl(.09,.11,.24,0,0,0,6))],[m,po],LS.archa,true,420);
   // magnoliya: yirik yaltiroq barg
   const mt=ds((g,w,r)=>{for(let i=0;i<46;i++){const a=r()*7,d=r()*88,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,v=r();g.save();g.translate(x,y);g.rotate(r()*7);g.fillStyle=v<.22?'#6a4a2a':`rgb(${30+v*34|0},${50+v*40|0},${28+v*20|0})`;g.beginPath();g.ellipse(0,0,25,10,0,0,7);g.fill();g.strokeStyle='rgba(170,180,130,.45)';g.lineWidth=1.6;g.beginPath();g.moveTo(-24,0);g.lineTo(24,0);g.stroke();g.restore()}}),mm=std({map:mt,alphaTest:.4,side:2,roughness:.55},{sn:.35});
   ins([yp(2,lowQ?18:34,(i,q)=>{const k=(i+.5)/(lowQ?18:34),y=.55+k*3.3,R_=(1-k*.86)*1.05*(.45+q()*.55),a=i*2.4,s=1.5-k*.75;return new T.PlaneGeometry(s,s).rotateZ(q()*6).rotateX(-.5-q()*.9).rotateY(-a+HP).translate(Math.cos(a)*R_,y,Math.sin(a)*R_)}),nq(cyl(.05,.09,3.2,0,0,0,6))],[mm,po],LS.mag,true,460);
   // qayin: oq tana, osilgan ingichka shoxlar
   const qt=ds((g,w,r)=>{for(let i=0;i<60;i++){const x=w*(.04+.92*r()),e=Math.abs(x/w-.5)*2,y0=e*e*90+r()*70,l=Math.min(250-y0,70+r()*150);g.strokeStyle=`rgba(${92+r()*44|0},${70+r()*30|0},${54+r()*22|0},.95)`;g.lineWidth=1.5+r();g.beginPath();g.moveTo(x,y0);const b=(r()-.5)*26;g.quadraticCurveTo(x+b,y0+l*.5,x+b*.6,y0+l);g.stroke();for(let k=0;k<7;k++){const q=.3+k*.1;if(r()<.6){g.fillStyle=r()<.35?'#98834a':'#78604a';g.beginPath();g.ellipse(x+b*q,y0+l*q,2.6,4.6,r(),0,7);g.fill()}}}}),qm=std({map:qt,alphaTest:.3,side:2,roughness:1},{sn:.2}),tt=std({map:tex(cv(64,256,(g,w,h)=>{const r=rng(2);g.fillStyle='#dcdad2';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.fillStyle='rgba(44,38,34,.75)';g.fillRect(r()*w,r()*h,4+r()*20,1.5+r()*3)}})),roughness:.9}),qn=lowQ?12:22;
   ins([yp(5,qn,(i,q)=>{const a=i*2.4,k=i/qn,R_=(.35+q()*1.25)*(1-k*.75),h=2.3+q()*1.3;return new T.PlaneGeometry(2.2-k*.9,h).rotateZ((q()-.5)*.35).rotateY(-a+HP+q()-.5).translate(Math.cos(a)*R_,2.9+k*3.7+q()*.5,Math.sin(a)*R_)}),mergeGeometries([cyl(.05,.13,6.6,0,0,0,7),...[0,1,2,3,4].map(i=>beam([0,3+i*.6,0],[Math.cos(i*2.4)*1.1,4.6+i*.6,Math.sin(i*2.4)*1.1],.025,4))].map(nq))],[qm,tt],LS.qay,true,520);
   // yukka
   const yg=[];for(let i=0;i<44;i++){const a=i*2.4,e=.15+(i/44)*1.25,l=.95;yg.push(new T.ConeGeometry(.035,l,3).translate(0,l/2,0).rotateX(HP-e).rotateY(a).translate(0,.45,0))}yg.push(cyl(.09,.12,.45,0,0,0,6));ins([mergeGeometries(yg.map(nq))],[std({color:0x4a6238,roughness:.8},{sn:.3})],LS.yuk,true,240)}
  for(const[k,rr]of[['archa',.5],['mag',.15],['qay',.15]])for(const[x,z]of LS[k])W.bAdd({x,z,w:rr,d:rr,c:1,s:0,h:3});
  W.xotNames=[['Xotira maydoni',J.L(0,0)[0],J.L(0,0)[1],11.5,1]];K.tugat()}

/* ---------- guldasta ---------- */
const RN_=['#c8232f','#f1ece2','#d8506a','#e2b43a'];
function gulRasm(S,u,y,v,i,tik=0){for(const[c,g]of gulQism(i))S.r(c,tik?g.scale(.8,.8,.8).translate(u,y-.02,v):g.scale(.95,.95,.95).rotateX(HP*.86).translate(u,y+.09,v-.2))}
// tik turgan guldasta: bandlari pastda, gullari tepada
function gulQism(i){const L=[],c=RN_[i%4],q=rng(40+i);L.push(['#3f6a38',new T.CylinderGeometry(.10,.03,.34,8).translate(0,.17,0)],['#e9e4d8',new T.CylinderGeometry(.15,.05,.24,10,1,true).translate(0,.20,0)]);for(let k=0;k<9;k++){const a=k*2.4,r=k?.05+.08*Math.sqrt(k/9):0,x=Math.cos(a)*r,z=Math.sin(a)*r,y=.38+q()*.05-r*.2;L.push([c,new T.IcosahedronGeometry(.045,1).translate(x,y,z)],[c,new T.TorusGeometry(.036,.018,5,9).rotateX(HP).translate(x,y+.012,z)])}return L}
export function guldasta(i=0){const G=[],c=new T.Color;for(const[k,g0]of gulQism(i)){const g=nq(g0),n=g.attributes.position.count,a=new Float32Array(n*3);c.set(k);for(let j=0;j<n;j++){a[j*3]=c.r;a[j*3+1]=c.g;a[j*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(a,3));G.push(g)}return new T.Mesh(mergeGeometries(G),std({vertexColors:true,roughness:.8,side:2}))}

/* ---------- gul qo'yish: belgidan gul olinadi, haykal poyiga qo'yiladi, bosh egib turiladi ---------- */
export function makeXotira({W,F,scene,hero,setObj,goTo,turnTo,toast,snd,saqla,soni}){
  const M=W.xotira,X={on:false,bor:false,t:0,M},hand=hero.userData.bones.find(b=>b.name=='RightHand'),L=M.J.L;let g=null,n=soni()|0,rang=0;
  const qoldi=[],qoy=i=>{const m=guldasta(i),q=(i*7)%12,[x,z]=L(-1.9+q*.345,3.15+(i%3)*.24);m.rotation.order='YXZ';m.rotation.y=Math.atan2(-M.J.n,M.J.c)+PI+(i%5-2)*.14;m.rotation.x=HP*.9;m.position.set(x,PL+.1,z);m.castShadow=true;scene.add(m);qoldi.push(m);if(qoldi.length>12){const e=qoldi.shift();e.removeFromParent();e.geometry.dispose();e.material.dispose()}};for(let i=Math.max(0,n-12);i<n;i++)qoy(i);
  // guldasta qo'lda tik turadi: boshi yuqoriga va biroz oldinga
  const Qh=new T.Quaternion(),Qg=new T.Quaternion(),eu=new T.Euler(),tik=()=>{hero.updateWorldMatrix(true,true);hand.getWorldQuaternion(Qh).invert();hero.getWorldQuaternion(Qg);g.quaternion.copy(Qh.multiply(Qg).multiply(new T.Quaternion().setFromEuler(eu.set(.35,0,0))));const v=new T.Vector3(0,-.10,.06).applyQuaternion(g.quaternion);g.position.copy(v)};
  const ol=()=>{if(X.bor)return;X.bor=true;rang=n%4;g=guldasta(rang);hand.add(g);tik();snd.tone(660,0,.12);toast('Gul oldingiz. Endi yo‘lak bo‘ylab ona haykali oldiga boring.')};
  const tash=()=>{if(g){g.removeFromParent();g.geometry.dispose();g.material.dispose();g=null}X.bor=false};
  const bosh=()=>{if(X.on||!X.bor)return;X.on=true;X.st='bor';X.t=0;X.snap=0;X.w=[F.x,F.z,F.h]};
  X.act=()=>{if(X.on)return null;if(!X.bor&&Math.hypot(F.x-GUL[0],F.z-GUL[1])<2.8)return{t:'Gul olish',f:ol};if(X.bor&&Math.hypot(F.x-QOY[0],F.z-QOY[1])<2.6)return{t:'Ona haykaliga gul qo‘yish',f:bosh};return null};
  X.sahna=dt=>{X.t+=dt;F.v=0;const U=hero.userData,h=Math.atan2(M.hay[1]-X.w[1],M.hay[0]-X.w[0]),y=W.hill(X.w[0],X.w[1]);F.y=y;
    if(X.st=='bor'){const p=L(0,3.9);if(goTo(hero,X.w,...p,1.2,dt,'walk',y)||X.t>5){[X.w[0],X.w[1]]=p;X.st='qoy';X.t=0}}
    else{turnTo(X.w,h,dt,6);setObj(hero,X.w[0],y,X.w[1],X.w[2]);const t=X.t;if(X.st=='qoy'){U.pose(t<.5?'idle':'kneel',0,dt);if(t>1.9&&X.bor){tash();qoy(n++);saqla(n);snd.tone(392,0,.7);snd.tone(494,.35,.9)}if(t>3.0){X.st='tur';X.t=0}}else{U.pose('uzr',0,dt);if(t>5.2){X.on=false;F.cy=F.h;F.snap=true;toast('Gul ona haykali poyiga qo‘yildi. Xotirlash abadiy.')}}}
    F.x=X.w[0];F.z=X.w[1];F.h=X.w[2]};
  // kamera: avval yon tomondan, keyin orqadan haykalga qarab sekin ko'tariladi
  X.cam=(cp,ct,tik)=>{if(!X.on)return 0;const y=W.hill(X.w[0],X.w[1]);if(X.st=='tur'){const k=Math.min(1,X.t/5.2),A=L((tik?1.2:2.4)-k*.6,(tik?13.5:11)+k*1.2),Z=L(0,1.2);cp.set(A[0],y+1.7+k*.5,A[1]);ct.set(Z[0],y+(tik?3.0:3.3)+k*.6,Z[1])}else{const A=L(tik?3.4:4.0,tik?8.4:7.6),Z=L(0,3.2);cp.set(A[0],y+1.55,A[1]);ct.set(Z[0],y+(tik?1.3:1.25),Z[1])}return 1};
  X.kes=()=>{X.on=false};X.tash=tash;
  X.matn=()=>X.bor?['Gulni ona haykaliga qo‘ying',`Haykalgacha ${Math.round(Math.hypot(F.x-QOY[0],F.z-QOY[1]))} m`]:null;
  return X}
