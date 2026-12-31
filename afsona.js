// Afsonalar vodiysi kirishidagi binolar, suratlarga qarab chizilgan: to'lqinsimon panjara soyabon, uzun oynali pavilyon,
// Zeyd Sushi, S-Fit va mehmonxona binosi, avtoturargoh, Korzinka hamda orqadagi ko'p qavatli uylar.
// Koordinatalar: x sharq, y shimol. Hammasi bitta-ikkita materialga yig'iladi, telefon uchun yengil.
import * as T from 'three';
import {std,cv,lcv,tex,rng} from './util.js';
import {lattice,beam} from './joylar.js';
import {TH} from './relyef.js';
import {parkedCars} from './car.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {buildRopara} from './ropara.js';
const PI=Math.PI;
// kirish o'qi: X tomoshabinning o'ng qo'li (shimoli-g'arb), Z ko'cha tomon
export const KIR0=[-1742.2,-346.6],KA=2.147,kirL=(X,Z)=>[KIR0[0]+X*Math.cos(KA)+Z*Math.sin(KA),KIR0[1]+X*Math.sin(KA)-Z*Math.cos(KA)];
const quti=(a)=>a.flatMap(([X,Z])=>kirL(X,Z)),PAV=quti([[.5,-6],[-37,-6],[-37,-15],[.5,-15]]),ZEYD=quti([[6,-6],[28,-6],[28,-20],[6,-20]]);
const GARB=[-1722,-371,-1721.5,-384,-1725,-402,-1731,-421,-1736,-440,-1739,-456],SHARQ=[-1687,-371,-1677,-383,-1667,-397,-1657,-413,-1647,-429],UY=[-1664,-458,-1654,-469,-1642,-484,-1631,-499,-1620,-515,-1610,-530];
const KN=[-.586,.81],KU=[-.81,-.586],KM=[-1587.5,-507.5],kz=(u,v)=>[KM[0]+KU[0]*u+KN[0]*v,KM[1]+KU[1]*u+KN[1]*v];// Korzinka: u o'ngga, v old tomonga
// yo'lni ichkariga siljitib eni W bo'lgan yopiq shakl (yo'nalish bo'yicha o'ng tomonga)
const kes=(p,s0)=>{const o=[];let s=0;for(let i=0;i<p.length-2;i+=2){const L=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]);if(s+L>s0){const t=Math.max(0,(s0-s)/L);if(!o.length)o.push([p[i]+(p[i+2]-p[i])*t,p[i+1]+(p[i+3]-p[i+1])*t]);o.push([p[i+2],p[i+3]])}s+=L}return o};
const lenta=(p,W,s0=0,bul=0)=>{const o=kes(p,s0),n=o.length,d=o.map((_,i)=>{const a=o[Math.max(0,i-1)],b=o[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]}),ich=o.map((q,i)=>[q[0]+d[i][1]*W,q[1]-d[i][0]*W]),f=[];if(bul)for(let i=1;i<7;i++){const t=i/7,k=4*t*(1-t)*bul;f.push([ich[0][0]+(o[0][0]-ich[0][0])*t-d[0][0]*k,ich[0][1]+(o[0][1]-ich[0][1])*t-d[0][1]*k])}return{p:[...o,...ich.reverse(),...f],n}};
const tek=a=>a.flat(),yassi=(p,W)=>tek(lenta(p,W).p);
// shakllar (xarita va yo'lak uchun)
export const AFX=[PAV,ZEYD,yassi(GARB,-16),yassi(SHARQ,15),yassi(UY,15),tek([kz(-18,0),kz(18,0),kz(18,-26),kz(-18,-26)]),tek([kz(-10,-40),kz(38,-40),kz(38,-54),kz(-10,-54)])];
const LOT=[-1676,-377,-1650,-409,-1626,-440,-1602,-471,-1578,-502,-1600,-522,-1614,-534,-1666,-462,-1642,-436,-1684,-372];
const ich_=(p,x,y)=>{let r=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>y)!=(p[j+1]>y)&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])r=!r;return r};
const chek=(p,x,y,m)=>{if(ich_(p,x,y))return true;for(let i=0,n=p.length;i<n;i+=2){const ax=p[i],ay=p[i+1],bx=p[(i+2)%n]-ax,by=p[(i+3)%n]-ay,t=Math.max(0,Math.min(1,((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by)));if(Math.hypot(x-ax-t*bx,y-ay-t*by)<m)return true}return false};
export const afBand=(x,y,m=2)=>x>-1790&&x<-1535&&y<-325&&y>-590&&(AFX.some(p=>chek(p,x,y,m))||chek(LOT,x,y,m));
export const AFIX=[[-1712,-390,20],[-1728,-425,20],[-1672,-392,16],[-1654,-425,18],[-1652,-448,16],[-1655,-478,18],[-1630,-505,18],[-1632,-460,14],[-1612,-488,16],[-1585,-515,20],[-1577,-549,20],[-1612,-574,18]].map(([x,y,r])=>({x,z:-y,r}));

export function buildAfsona(W,{scene,at,R,lowQ,mob}){
  const G=new T.Group;scene.add(G);const q=new Map,r=rng(77),C=new T.Color,vc=std({vertexColors:true,roughness:.6,side:2}),MT=std({vertexColors:true,roughness:.38,metalness:.45});
  const nq=g=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count;for(const k of Object.keys(g.attributes))if(!/^(position|normal|uv)$/.test(k))g.deleteAttribute(k);if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));return g};
  // joriy bino markazi: ko'cha qiya, bino esa tekis turadi
  let O=[0,0],XOM=0;const tekis=g=>{if(XOM)return g;const p=g.attributes.position,H=TH(O[0],-O[1]);for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+H-TH(p.getX(i),p.getZ(i)));return g};
  const add=(m,...a)=>{const l=q.get(m)||q.set(m,[]).get(m);for(const g of a)l.push(tekis(nq(g)))};
  const bo=(c,m,...a)=>{C.set(c);for(let g of a){g=nq(g);const n=g.attributes.position.count,k=new Float32Array(n*3);for(let i=0;i<n;i++)k.set([C.r,C.g,C.b],i*3);tekis(g);g.setAttribute('color',new T.BufferAttribute(k,3));(q.get(m)||q.set(m,[]).get(m)).push(g)}};
  const p=(c,...a)=>bo(c,vc,...a),tm=(c,...a)=>bo(c,MT,...a);
  const box=(w,h,d,x,y,Y,a=0)=>new T.BoxGeometry(w,h,d).rotateY(a).translate(x,Y+h/2,-y),cyl=(a,b,h,x,y,Y,n=8)=>new T.CylinderGeometry(a,b,h,n).translate(x,Y+h/2,-y);
  const tosiq=(x,y,w,d,a,h)=>W.bAdd({x,z:-y,w:w/2,d:d/2,c:Math.cos(a),s:Math.sin(a),h});
  const shape=(P,s=4)=>{const S=new T.Shape(P.map(v=>new T.Vector2(v[0],v[1]))),g=new T.ShapeGeometry(S),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/s,u.getY(i)/s);return g.rotateX(-PI/2)};
  const qir=P=>{let s=0;const n=P.length;P.forEach((a,i)=>{const b=P[(i+1)%n];s+=a[0]*b[1]-b[0]*a[1]});s=Math.sign(s);return P.map((a,i)=>{const b=P[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6,dx=(b[0]-a[0])/L,dy=(b[1]-a[1])/L;return{a,b,L,dx,dy,nx:dy*s,ny:-dx*s,an:Math.atan2(dy,dx),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}})};
  // bir devor bo'lagi, yuzi (nx,ny) tomonga; u0..u1, v0..v1 tekstura
  const dv=(e,y0,y1,u0=0,u1=1,v0=0,v1=1)=>{let A=e.a,B=e.b;if(e.dy*e.nx-e.dx*e.ny<0){[A,B]=[B,A];[u0,u1]=[u1,u0]}const g=new T.BufferGeometry,P=[A[0],y0,-A[1],B[0],y0,-B[1],B[0],y1,-B[1],A[0],y0,-A[1],B[0],y1,-B[1],A[0],y1,-A[1]];g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Array(6).fill([e.nx,0,-e.ny]).flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute([u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1],2));return g};

  /* ---- fasad rasmlari: 4 ustun, 4 qavat, takrorlanadi ---- */
  const fas=(tur,seed)=>{const c={krem:['#d9cfae','#ece4c9','#3d3a35'],kul:['#8d8d88','#a7a7a1','#55565a'],oq:['#cfd0cb','#eceee9','#8b9298']}[tur],s=rng(seed),N=512,k=128,L=lcv(N,N),D=cv(N,N,g=>{const l=L.getContext('2d');l.fillStyle='#000';l.fillRect(0,0,N,N);g.fillStyle=c[0];g.fillRect(0,0,N,N);for(let i=0;i<500;i++){g.fillStyle=s()<.5?'rgba(0,0,0,.03)':'rgba(255,255,255,.05)';g.fillRect(s()*N,s()*N,8+s()*40,3+s()*20)}
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*k,y=j*k,bal=tur=='krem'?i==1:tur=='kul'?i%2==0:i==2,ww=tur=='kul'?(bal?92:52):bal?66:54,wh=bal?98:80,wx=x+(k-ww)/2,wy=y+20;g.fillStyle=c[1];g.fillRect(wx-7,wy-7,ww+14,wh+12);const h=g.createLinearGradient(0,wy,0,wy+wh);h.addColorStop(0,'#53636f');h.addColorStop(1,'#1a2229');g.fillStyle=h;g.fillRect(wx,wy,ww,wh);if(s()<.35){g.fillStyle='rgba(232,226,208,.45)';g.fillRect(wx+3,wy+3,ww*.4,wh-6)}g.fillStyle=tur=='oq'?'#f4f5f2':'#2c2e31';g.fillRect(wx+ww/2-2,wy,4,wh);g.fillRect(wx,wy+wh*.3,ww,3);
      if(bal){g.fillStyle='#22252a';g.fillRect(wx-12,wy+wh*.56,ww+24,5);for(let b=0;b<=ww+20;b+=8)g.fillRect(wx-11+b,wy+wh*.56,2.4,wh*.42);g.fillStyle=c[1];g.fillRect(wx-14,wy+wh-3,ww+28,8)}
      if(s()<.4){l.fillStyle=['#ffd49a','#ffe7c2','#dfe8ff'][s()*3|0];l.fillRect(wx,wy,ww,wh);l.fillStyle='#000';l.fillRect(wx+ww/2-2,wy,4,wh);if(bal)l.fillRect(wx-12,wy+wh*.56,ww+24,5)}
      g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x,y+k-4,k,4);if(tur!='kul'){g.fillStyle=c[1];g.fillRect(x-5,y,10,k);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x+5,y,3,k)}else if(i==3){g.fillStyle=c[2];g.fillRect(x+k-14,y,14,k)}}});
    const m=std({map:tex(D),roughness:.78,emissive:0xffffff,emissiveMap:tex(L,{dep:D}),emissiveIntensity:0});(W.jwin??=[]).push(m);return m};
  const FK=fas('krem',5),FU=fas('kul',6),FO=fas('oq',7),OY=std({color:0x1c252b,roughness:.12,metalness:.35,emissive:0x6b4d28,emissiveIntensity:0});W.jwin.push(OY);
  /* ---- yozuvlar: hammasi bitta rasmda ---- */
  const ER={},yoz=(n,x,y,w,h)=>ER[n]=[x/2048,1-(y+h)/1024,(x+w)/2048,1-y/1024];
  yoz('zband',0,0,2048,150);yoz('zold',0,150,2048,345);yoz('sfit',0,495,2048,130);yoz('kband',0,625,2048,97);yoz('hotel',0,722,72,302);yoz('sotuv',80,722,150,240);yoz('kdoira',240,722,240,240);yoz('kbaner',490,722,330,150);yoz('ekran',830,722,330,220);yoz('dori',1170,722,400,90);yoz('trip',1170,820,400,80);yoz('kor',1590,722,440,120);yoz('hot2',1590,850,120,170);
  const at_=tex(cv(2048,1024,g=>{const F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},t=(s,x,y,f,c,al='center',mw)=>{g.font=f;g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y,mw)},AR='"Arial Black",Arial,sans-serif';F('#000',0,0,2048,1024);
    // Zeyd: qizil peshtoq
    F('#b01f2b',0,0,2048,150);F('#7d1620',0,140,2048,10);t('ZEYD COIN',70,80,'700 56px Arial,sans-serif','#f3efe6','left');t('CHEESE',480,80,'700 56px Arial,sans-serif','#f3efe6','left');g.fillStyle='#e9d9a8';g.beginPath();g.arc(435,78,28,0,7);g.fill();t('B',435,80,'800 36px Arial','#b01f2b');
    t('ZEYD',1000,80,'800 122px '+AR,'#d8d0b4','center',430);t('SUSHI',1690,80,'800 122px '+AR,'#d8d0b4','center',520);g.fillStyle='#dfe3c4';g.beginPath();g.arc(1330,75,70,0,7);g.fill();g.strokeStyle='#4b5a3e';g.lineWidth=5;g.beginPath();g.arc(1330,75,61,0,7);g.stroke();g.fillStyle='#2c3326';g.beginPath();g.moveTo(1278,72);g.quadraticCurveTo(1330,18,1382,72);g.quadraticCurveTo(1330,60,1278,72);g.fill();g.beginPath();g.ellipse(1330,94,24,22,0,0,7);g.fill();
    // Zeyd: old devor
    F('#57524c',0,150,2048,345);F('#20282e',20,165,250,325);F('#d99a1e',285,160,160,120);t('YANGI TAOM',365,200,'800 24px Arial','#7a1010');t('MAZALIROQ!',365,235,'800 24px Arial','#7a1010');F('#e08a28',455,160,150,120);t('PITSA',530,220,'800 34px Arial','#fff');F('#efe3cf',300,290,130,200);t('Cheese',365,340,'700 30px Georgia,serif','#c2571a');F('#c9601d',330,370,70,110);
    F('#b3202b',620,158,430,332);F('#8d1620',760,290,8,200);F('#8d1620',905,290,8,200);t('Muhabbat uchun ♥',835,215,'italic 700 38px Georgia,serif','#fff');t('SUSHI',690,330,'800 32px Arial','#fff');t('by ZEYD',690,365,'700 24px Arial','#fff');g.fillStyle='#e9d9a8';g.beginPath();g.arc(836,350,36,0,7);g.fill();t('ZEYD',836,430,'800 32px Arial','#e9d9a8');g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(980,410,48,0,7);g.stroke();t('15%',980,412,'800 44px Arial','#fff');
    for(let i=0;i<4;i++){const x=1065+i*245;F('#7d7c78',x,160,232,330);for(let y=164;y<490;y+=11)F(y%22?'#6b6a66':'#8c8b86',x,y,232,4)}F('#3a2f22',1420,270,210,222);g.strokeStyle='#c9a24a';g.lineWidth=12;g.beginPath();g.moveTo(1436,490);g.lineTo(1436,360);g.arc(1525,360,89,PI,0);g.lineTo(1614,490);g.stroke();F('#ffd98a',1468,360,114,130);
    // S-Fit: dumaloq soyabon peshtoqi
    F('#17191c',0,495,2048,130);t('S·FIT',560,570,'italic 800 62px Arial','#eef2f6');g.strokeStyle='#eef2f6';g.lineWidth=11;g.beginPath();g.moveTo(520,535);g.lineTo(560,506);g.lineTo(600,535);g.stroke();t('AFSONA RESIDENCE',1560,572,'700 56px Georgia,serif','#dfe3e6');g.lineWidth=5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(1150,556+i*10);g.lineTo(1235,544+i*10);g.stroke()}t('OK',150,565,'800 74px '+AR,'#38b44a');
    // Korzinka
    F('#c4202c',0,625,2048,97);t('korzinka',1560,674,'800 78px Arial','#fff');const sav=(x,y,k)=>{g.strokeStyle='#fff';g.lineWidth=7*k;g.beginPath();g.moveTo(x-34*k,y-24*k);g.lineTo(x-20*k,y-24*k);g.lineTo(x-8*k,y+12*k);g.lineTo(x+26*k,y+12*k);g.lineTo(x+34*k,y-14*k);g.lineTo(x-14*k,y-14*k);g.stroke();g.fillStyle='#fff';for(const q of[-2,20]){g.beginPath();g.arc(x+q*k,y+26*k,6*k,0,7);g.fill()}};sav(1360,670,.9);
    F('#0f3a34',0,722,72,302);[...'HOTEL'].forEach((c,i)=>t(c,36,766+i*54,'700 50px Georgia,serif','#e8e2c8'));F('#123f39',80,722,150,240);t('SOTUV',155,830,'800 34px Arial','#efe9d4');t('OFISI',155,870,'800 34px Arial','#efe9d4');F('#c9a24a',130,750,50,40);
    F('#c4202c',240,722,240,240);sav(360,842,2.3);F('#f3d9d6',490,722,330,150);t('korzinka',655,755,'800 34px Arial','#c4202c');F('#e0762c',520,790,110,46);F('#5c8f3a',520,782,110,12);F('#d9a23c',680,790,110,46);F('#2f6f9f',645,782,22,70);
    {const h=g.createLinearGradient(0,722,0,942);h.addColorStop(0,'#2357b8');h.addColorStop(.42,'#5d8fe0');h.addColorStop(.46,'#7a2a1e');h.addColorStop(1,'#a03a22');g.fillStyle=h;g.fillRect(830,722,330,220);t('AFSONA',995,850,'800 60px '+AR,'#fff')}
    F('#1d4f9c',1170,722,400,90);t('DORIXONA',1390,768,'800 56px Arial','#fff','center',320);F('#fff',1190,752,46,14);F('#fff',1206,736,14,46);F('#202a4c',1170,820,400,80);t('TRIP TOUR',1370,861,'800 52px Arial','#fff');F('#c4202c',1590,722,440,120);t('korzinka',1810,782,'800 92px Arial','#fff','center',410);F('#123f39',1590,850,120,170);t('HOTEL',1650,935,'700 30px Georgia,serif','#efe9d4')}),{clamp:1});
  const YM=new T.MeshStandardMaterial({map:at_,emissive:0xffffff,emissiveMap:at_,emissiveIntensity:.3,roughness:.5});YM.userData.em=.62;W.words.push(YM);
  const belgi=(n,w,h,x,y,Y,nx,ny)=>{const e=ER[n],g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,e[0]+(e[2]-e[0])*u.getX(i),e[1]+(e[3]-e[1])*u.getY(i));add(YM,g.rotateY(Math.atan2(nx,-ny)).translate(x,Y+h/2,-y))};

  /* ---- bino yig'uvchi: P yopiq shakl, f(i) - oynali tomonmi ---- */
  const KAR=0x3b3833,TOM=0x7d7f80;
  const bino=(P,y0,y1,{m=FK,f=()=>1,c=0xd9cfae,kar=KAR,k=3.4,tsh=1,kh=.7}={})=>{const E=qir(P),n=E.length;let i=0;while(i<n){if(!f(i,E[i])){p(c,dv(E[i],y0,y1));i++;continue}let j=i,L=0;while(j<n&&f(j,E[j])&&(j==i||Math.abs(E[j].dx*E[j-1].dx+E[j].dy*E[j-1].dy)>.8))L+=E[j++].L;const N=Math.max(1,Math.round(L/k))/4/L,fl=Math.max(1,Math.round((y1-y0)/3.3))/4;let s=0;for(;i<j;i++){add(m,dv(E[i],y0,y1,s*N,(s+E[i].L)*N,0,fl));s+=E[i].L}}
    if(kar!==null)for(const e of E)p(kar,box(e.L+.35,kh,.6,e.x+e.nx*.12,e.y+e.ny*.12,y1-kh*.55,e.an));p(TOM,shape(P).translate(0,y1,0));if(tsh)for(const e of E)if(e.L>1)tosiq(e.x-e.nx*.4,e.y-e.ny*.4,e.L,.8,e.an,y1);return E};
  // birinchi qavat: qora oyna, ustunlar, poydevor
  const dokon=(E,h,c=0xcfc6a8,o=0x23292e)=>{for(const e of E){if(e.L<.3)continue;p(0x8f8c84,box(e.L+.1,2.6,.3,e.x,e.y,-2.3,e.an));add(OY,dv(e,.3,h));const n=Math.max(1,Math.round(e.L/5));for(let i=0;i<=n;i++)p(c,box(.7,h,.34,e.a[0]+e.dx*e.L*i/n,e.a[1]+e.dy*e.L*i/n,0,e.an));if(!lowQ)p(o,box(e.L,.12,.12,e.x+e.nx*.05,e.y+e.ny*.05,h*.7,e.an));p(c,box(e.L+.1,.5,.4,e.x,e.y,h-.25,e.an))}};

  /* ---- 1. to'lqinsimon panjara soyabon ---- */
  {O=KIR0;const KL=(X,Z)=>kirL(X,Z),c2=t=>Math.cos(PI*t/2)**2,H=(t,w)=>6.7+8.1*c2(t)*(.78+.22*w*w),XZ=(t,w)=>KL(16.4*t,1.5+w*8.8*(1-.32*t*t)),f=d=>(u,v)=>{const t=2*u-1,w=2*v-1,[x,y]=XZ(t,w);return[x,H(t,w)-d*(.35+.65*c2(t*.92)),-y]};
   const nx=lowQ?12:18,nz=lowQ?4:6;tm(0xdfe3e0,lattice(f(0),f(1.35),nx,nz,.06));
   // parda: yarim shaffof, och sarg'ish
   {const g=new T.PlaneGeometry(1,1,28,10),a=g.attributes.position,F=f(-.1);for(let i=0;i<a.count;i++){const v=F(a.getX(i)+.5,a.getY(i)+.5);a.setXYZ(i,...v)}tekis(g);g.computeVertexNormals();const m=std({color:0xd8d3b0,emissive:0x5a543c,emissiveIntensity:.55,roughness:.6,side:2,transparent:true,opacity:.72});m.depthWrite=false;const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;o.renderOrder=3;G.add(o)}
   for(const X of[-8.6,8.6])for(const Z of[-3.8,6.8]){const[x,y]=KL(X,Z);tm(0xe3e6e4,cyl(.26,.34,4.4,x,y,0,10));tm(0xc9cdca,cyl(.55,.6,.25,x,y,0,10));for(const[a,b]of[[-4.9,-1],[4.9,-1],[-2.2,1.1],[2.2,1.1]]){const X1=X+a,Z1=Z+b*(Z>0?-1:1)*2.2,t=X1/16.4,w=(Z1-1.5)/(8.8*(1-.32*t*t)),q=XZ(t,w),h=H(t,w)-1.1*(.35+.65*c2(t*.92));tm(0xe3e6e4,beam([x,4.2,-y],[q[0],h,-q[1]],.12))}tosiq(x,y,.9,.9,0,4.4)}
   // chetidagi osma chiroqlar
   const L=[],F=f(1.7);for(let i=1;i<26;i++)for(const v of[0,1]){const a=F(i/26,v);L.push(new T.OctahedronGeometry(.13).translate(...a))}const lm=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffe9bd,emissiveIntensity:0,roughness:.4});lm.userData.em=2.4;W.words.push(lm);add(lm,...L);for(const[X,Z]of[[0,3],[-11,4],[11,4]]){const[x,y]=KL(X,Z);W.lamps.push({x,z:-y,c:[1,.88,.66],r:19,hide:1,y:7})}}

  /* ---- 2. uzun oynali pavilyon (chapda) ---- */
  {const o=[],b=[],n=12;for(let i=0;i<=n;i++){const X=.5-37.5*i/n,k=1.3*Math.sin(PI*i/n);o.push(kirL(X,-6-k));b.push(kirL(X,-15-k))}const P=[...o,...b.slice().reverse()],E=qir(P);O=kirL(-14,-10);p(0x4b4a48,...E.map(e=>dv(e,3.75,5.3)));p(0x34363a,shape(P).translate(0,5.3,0),shape(P).translate(0,3.75,0));p(0xb4afa6,shape(P).translate(0,.14,0));for(const e of E)p(0x9c988f,box(e.L+.1,2.4,.3,e.x,e.y,-2.2,e.an),box(e.L+.1,.5,.24,e.x,e.y,.1,e.an));
   for(const e of E){tm(0x2b2e31,box(e.L,.13,.14,e.x,e.y,2.55,e.an),box(e.L,.13,.14,e.x,e.y,3.1,e.an));const k=Math.max(1,Math.round(e.L/1.7));for(let i=0;i<k;i++)tm(0x2b2e31,box(i?.1:.3,3.8,i?.12:.3,e.a[0]+e.dx*e.L*i/k,e.a[1]+e.dy*e.L*i/k,0,e.an));if(e.L>1)tosiq(e.x,e.y,e.L,.5,e.an,3.6)}
   // ichidagi peshtaxtalar
   for(const X of[-7,-15,-24]){const[x,y]=kirL(X,-12);p(0x8a6b45,box(4,1.1,.8,x,y,.14,KA))}}

  /* ---- 3. Zeyd Sushi (o'ngda) ---- */
  {const c=kirL(17,-13),n=[Math.sin(KA),-Math.cos(KA)],F=(X,Z,h,w,d,y0,col)=>{const[x,y]=kirL(X,Z);p(col,box(w,h,d,x,y,y0,KA))};O=c;F(17,-13,6.1,22,14,-2.2,0x57524c);F(17,-13,1.75,22.5,14.5,3.72,0xb01f2b);F(17,-13,.12,22.7,14.7,5.45,0x6e141d);F(17,-13,.2,22.3,14.3,3.55,0x2a2623);
   {const[x,y]=kirL(17,-5.95);belgi('zold',21.9,3.55,x,y,.05,...n)}{const[x,y]=kirL(17,-5.7);belgi('zband',22.4,1.64,x,y,3.77,...n)}
   F(17,-4.6,.45,22,2.6,-.1,0x8d5a4b);for(const X of[12,22])F(X,-12,1.1,1.8,1.6,5.5,0xb9bdc0);const[x,y]=kirL(17,-13);tosiq(x,y,22,14,KA,5.4);const l=kirL(17,-2);W.lamps.push({x:l[0],z:-l[1],c:[1,.62,.46],r:16,hide:1,y:4})}

  /* ---- 4. S-Fit va mehmonxona: ikki egri korpus ---- */
  {O=[-1704,-374];const korpus=(yol,W0,T_)=>{let y=4.3;T_.forEach(([s0,y1],k)=>{const{p:P,n}=lenta(yol,W0,s0,k==2?1:2.3),E=qir(P);if(!k)dokon(E,4.3);bino(P,y,y1,{f:i=>i<n-1||i>=n&&i<2*n-1,tsh:!k});const old=E.slice(2*n-1);for(const i of[1,5]){const e=old[i];if(e&&k)p(0x2a3036,box(1.3,1.7,.12,e.x+e.nx*.05,e.y+e.ny*.05,y+(y1-y)*.25,e.an))}y=y1})};
   korpus(GARB,-16,[[0,10.6],[4.5,13.9],[10,17.2]]);korpus(SHARQ,15,[[0,10.6],[4.5,13.9],[10,17.2]]);
   // o'rtadagi past qism
   const M=[[-1706,-374],[-1698.5,-379.5],[-1703,-394],[-1706,-394]];dokon(qir(M).slice(0,1),4.3);bino(M,4.3,9.2,{f:()=>0,tsh:1});
   // dumaloq qora soyabon
   const A=[-1723.5,-372],B=[-1686,-370],n=lowQ?12:20,nn=[-.053,.9986],P=[];for(let i=0;i<=n;i++){const t=i/n,k=9.4*(1-(2*t-1)**2)**.8;P.push([A[0]+(B[0]-A[0])*t+nn[0]*k,A[1]+(B[1]-A[1])*t+nn[1]*k])}const Q=[...P,[-1690,-378],[-1720,-378]];p(0x202327,shape(Q).translate(0,6.9,0),shape(Q).translate(0,4.55,0));let L=0,s=0;for(let i=0;i<n;i++)L+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);const e0=ER.sfit;
   for(let i=0;i<n;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l,e={a,b,dx,dy,nx:-dy,ny:dx},u=t=>e0[0]+(e0[2]-e0[0])*(1-t/L);add(YM,dv(e,4.5,6.95,u(s),u(s+l),e0[1],e0[3]));s+=l;const an=Math.atan2(dy,dx);tm(0x24272b,box(l,.07,.07,(a[0]+b[0])/2,(a[1]+b[1])/2,7.9,an),box(l,.05,.05,(a[0]+b[0])/2,(a[1]+b[1])/2,7.45,an),box(.07,1,.07,a[0],a[1],6.95,an))}
   for(const i of[3,.32*n|0,n>>1,.68*n|0,n-3]){const a=P[i];for(const k of[-1.6,1.6])tm(0x34383c,beam([a[0]-nn[0]*4.6,0,-(a[1]-nn[1]*4.6)],[a[0]-nn[0]*1.2+k,4.6,-(a[1]-nn[1]*1.2)],.1));tosiq(a[0]-nn[0]*4.6,a[1]-nn[1]*4.6,.4,.4,0,4)}
   for(const k of[1,-1])belgi('hotel',1.45,5.9,-1723.1,-372.6+k*.14,7.25,0,k);p(0x0c2c28,box(1.55,6,.24,-1723.1,-372.6,7.2));belgi('hot2',2,2.9,-1708.5,-368.2,.7,0,1);belgi('sotuv',2.1,3.3,-1689.5,-370.2,.6,-.57,.82);
   for(const[x,y]of[[-1712,-360],[-1696,-360]])W.lamps.push({x,z:-y,c:[1,.85,.6],r:17,hide:1,y:5})}

  /* ---- 5. ekranli baland bino ---- */
  {const c=[-1648,-440],N=[.8,.6],a=Math.atan2(-.8,.6),ux=Math.cos(a),uy=Math.sin(a),S=(u,v)=>[c[0]+ux*u+N[0]*v,c[1]+uy*u+N[1]*v];O=c;const K=[S(-7.5,-7.5),S(7.5,-7.5),S(7.5,7.5),S(-7.5,7.5)];dokon(qir(K),4.3,0x5c5a55);bino(K,4.3,27.4,{kh:1.1});const q=S(0,7.75);p(0x1b1d20,box(12.6,8,.3,...S(0,7.65),7.2,a));belgi('ekran',12,7.5,...S(0,7.86),7.45,...N);W.lamps.push({x:q[0]+N[0]*6,z:-(q[1]+N[1]*6),c:[.6,.72,1],r:16,hide:1,y:7})}

  /* ---- 6. to'qqiz qavatli kulrang uy ---- */
  {O=[-1637,-492];const{p:P,n}=lenta(UY,15),E=qir(P);dokon(E,4.4,0x3a3b3d);bino(P,4.4,30.8,{m:FU,c:0x8d8d88,kar:0x4c4d4f,f:()=>1});const e=qir(kes(UY,0)).slice(0,n-1);for(const s of e){p(0x2b2c2f,box(s.L+.4,.5,3,s.x+s.nx*0+.8*1.5*.8,s.y+.6*1.5*.8,4.2,s.an))}for(const k of[.1,.32,.55,.78]){const v=kes(UY,k*88)[0];p(0x9b9c98,box(6,2.6,6,v[0]-6,v[1]-4.5,30.8,-.92))}}

  /* ---- 7. Korzinka: qizil peshtoq, qovurg'ali gumbaz ---- */
  {const a=Math.atan2(KU[1],KU[0]),b=(u,v,w,h,d,y,c)=>p(c,box(w,h,d,...kz(u,v),y,a)),B=(n,w,h,u,y,v=.36)=>belgi(n,w,h,...kz(u,v),y,...KN);O=kz(0,-12);b(0,-13,36,9.2,26,-3.2,0x6f7072);b(0,-13,36.6,1.9,26.6,4.5,0xc4202c);b(0,-13,36.8,.25,26.8,6.3,0x8c1720);B('kband',36.5,1.72,0,4.58);add(OY,...[-12,12].map(u=>new T.PlaneGeometry(9,3.4).rotateY(Math.atan2(KN[0],-KN[1])).translate(kz(u,.04)[0],2.1,-kz(u,.04)[1])));B('kbaner',7.5,3.4,-1,.7,.1);B('dori',5.6,1.25,-14,3.1,.5);B('trip',5,1,-6.6,3.1,.5);
   b(12,1.5,6,.3,3.4,3.7,0xc4202c);b(-11,-1.2,3.4,1,.4,6.4,0x3b3d40);{const[x,y]=kz(-13,-.9);tm(0xc4202c,new T.CylinderGeometry(1.95,1.95,.3,24).rotateX(PI/2).rotateY(Math.atan2(KN[0],-KN[1])).translate(x,8.6,-y))}B('kdoira',2.7,2.7,-13,7.25,-.72);B('kor',7,1.9,-7.4,7,-.9);
   {const[x,y]=kz(3,-10),R0=6.6,h=5.6;tm(0x3f5560,new T.SphereGeometry(1,lowQ?20:32,8,0,2*PI,0,PI/2).scale(R0,h,R0).translate(x,6.4,-y));for(let i=0;i<(lowQ?12:20);i++){const an=i/(lowQ?12:20)*2*PI,w=j=>{const t=j/5*PI/2;return[x+Math.cos(an)*Math.cos(t)*(R0+.06),6.4+Math.sin(t)*(h+.06),-y+Math.sin(an)*Math.cos(t)*(R0+.06)]};for(let j=0;j<5;j++)tm(0xb9a66a,beam(w(j),w(j+1),.07))}tm(0xb9a66a,cyl(.02,.16,2,x,y,12,6))}
   tosiq(...kz(0,-13),36,26,a,6.4);for(const u of[-12,0,12]){const l=kz(u,6);W.lamps.push({x:l[0],z:-l[1],c:[1,.78,.66],r:15,hide:1,y:5})}
   // orqadagi oq uy: ustunlari chiqib turadi
   const bl=(u0,u1,v0,v1)=>[kz(u0,v0),kz(u1,v0),kz(u1,v1),kz(u0,v1)];O=kz(14,-47);const P=bl(-10,38,-40,-54);dokon(qir(P),4,0xb9bbb7);bino(P,4,25.6,{m:FO,c:0xcfd0cb,kar:0xb4b6b2});for(const u of[-8,6.5,21.5,36]){b(u,-40,3,28.5,1.2,0,0xe6e8e4);b(u,-40,3.6,.6,1.8,28.5,0xd2d4d0)}
   // qurilayotgan uy va minora kran
   O=kz(56,-46);const C0=0x9a978f;for(let k=0;k<7;k++)b(56,-46,26,.35,13,k*3.5+3.2,C0);for(let i=0;i<6;i++)for(const v of[-40.5,-51.5])b(44+i*4.8,v,.55,24.8,.55,0,C0);tosiq(...kz(56,-46),26,13,a,24);
   {const s=0xd9a321,[x,y]=kz(47,-36),J=(u)=>[x-KU[0]*u,y-KU[1]*u],Hk=42;for(const i of[-.7,.7])for(const j of[-.7,.7])tm(s,box(.16,Hk,.16,x+i,y+j,0));for(let h=0;h<Hk;h+=lowQ?6:3){tm(s,beam([x-.7,h,-y-.7],[x+.7,h+3,-y-.7],.05),beam([x+.7,h,-y+.7],[x-.7,h+3,-y+.7],.05),beam([x-.7,h,-y+.7],[x-.7,h+3,-y-.7],.05),beam([x+.7,h,-y-.7],[x+.7,h+3,-y+.7],.05))}
    const jib=(u0,u1)=>{const n=Math.round(Math.abs(u1-u0)/2.6);for(let i=0;i<n;i++){const A=J(u0+(u1-u0)*i/n),B2=J(u0+(u1-u0)*(i+1)/n),m=J(u0+(u1-u0)*(i+.5)/n);tm(s,beam([A[0],Hk,-A[1]],[m[0],Hk+1.4,-m[1]],.05),beam([m[0],Hk+1.4,-m[1]],[B2[0],Hk,-B2[1]],.05))}const A=J(u0),B2=J(u1);tm(s,beam([A[0],Hk,-A[1]],[B2[0],Hk,-B2[1]],.1),beam([A[0],Hk+1.4,-A[1]],[B2[0],Hk+1.4,-B2[1]],.07))};jib(0,38);jib(0,-11);tm(s,box(1.5,2.2,1.5,x,y,Hk),beam([x,Hk+2,-y],[x,Hk+7,-y],.12));{const e=J(30),f=J(-10);tm(0x555555,beam([x,Hk+7,-y],[e[0],Hk+1.4,-e[1]],.04),beam([x,Hk+7,-y],[f[0],Hk+1.2,-f[1]],.04));p(0x8f8d86,box(2.4,2.4,1.6,f[0],f[1],Hk-2.4,a));const h=J(22);tm(0x333333,beam([h[0],Hk,-h[1]],[h[0],Hk-9,-h[1]],.03));tm(0xc4202c,box(.5,.7,.5,h[0],h[1],Hk-9.7))}tosiq(x,y,1.8,1.8,0,30)}}

  /* ---- 8. avtoturargoh va mashinalar ---- */
  {const po=(m,f)=>{m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=f;return m},as=po(W.asphalt.clone(),1),chz=po(std({color:0xdcdcd4,roughness:.7}),-1);as.onBeforeCompile=W.asphalt.onBeforeCompile;as.customProgramCacheKey=W.asphalt.customProgramCacheKey;
   const L=[],g=R.H,E=W.kirEshik.s,pt=(s,o)=>{const a=at(g,s,E*(g.hw+o));return[a.x,-a.z]},l0=[],l1=[];for(let s=530;s<=704;s+=6){l0.push(pt(s,8.6));l1.push(pt(s,s<628?24:54))}const lot=[...l0,...l1.reverse()],og=nq(shape(lot,8).translate(0,.03,0));(q.get(as)||q.set(as,[]).get(as)).push(og);
   const ty=['gentra','sedan','matiz','lux','van','suv','hatch','gentra'],qator=(s0,s1,o,b,d)=>{for(let s=s0;s<s1;s+=2.75){const a=at(g,s,E*(g.hw+o)),h=Math.atan2(-a.dx*E,-a.dz*E)+(b?PI:0),X=a.x,Z=a.z,c=Math.cos(PI/2-h);
     {const k=at(g,s-1.37,E*(g.hw+o)),m=new T.PlaneGeometry(.1,4.8).rotateX(-PI/2).rotateY(Math.atan2(k.dz,-k.dx)).translate(k.x,.045,k.z);(q.get(chz)||q.set(chz,[]).get(chz)).push(nq(m))}
     if(r()>d)continue;const z=Math.atan2(a.dz,-a.dx);L.push({t:ty[r()*8|0],x:X,z:Z,h:z+PI/2+(b?PI:0),c:r()});W.bAdd({x:X,z:Z,w:.95,d:2.2,c:Math.cos(z),s:Math.sin(z),h:1.5})}};
   const D=lowQ?.25:mob?.32:.5;qator(540,622,12,0,D);qator(636,696,12,0,D);qator(640,696,24,1,D);qator(640,694,29.2,0,D);qator(646,692,42,1,D);G.add(parkedCars(L));W.afCars=L.length;
   for(const s of[560,600,650,684]){const o=s<630?16:35,[x,y]=pt(s,o);O=[x,y];tm(0x5b6167,cyl(.07,.12,7,x,y,0,8),box(1.6,.12,.3,x,y,7));tosiq(x,y,.3,.3,0,6);W.lamps.push({x,z:-y,c:[1,.9,.72],r:19,hide:1,y:7})}}

  /* ---- 9. yo'l bo'yidagi yosh qarag'aylar ---- */
  {const g=R.H,E=W.kirEshik.s,L=[];for(let s=462;s<700;s+=5.4+r()*2.6){const a=at(g,s,E*(g.hw+5.6+(r()-.5)*.7));if(Math.hypot(a.x-W.kirEshik.x,a.z-W.kirEshik.z)<15)continue;L.push([a.x,a.z,.72+r()*.5,r()*6.3])}const n0=L.length;
   // ko'chaning narigi beti (qarag'aylari ham shu yerda chiziladi)
   buildRopara(W,{p,tm,bo,add,box,cyl,dv,qir,shape,bino,tosiq,G,R,at,lowQ,OY,FK,qar:L,setO:a=>{O=a},xom:v=>{XOM=v}});
   // qarag'ay: to'rtta kesishgan rasm, ignalari yuqoriga qaragan tutam-tutam shoxlar
   const pt=tex(cv(512,512,(c,N)=>{const r=rng(41);c.clearRect(0,0,N,N);c.lineCap='round';const nina=(x,y,a,l,k)=>{for(let i=0;i<k;i++){const b=a+(r()-.5)*2.3,m=l*(.55+r()*.5),v=r();c.strokeStyle=`rgb(${38+v*52|0},${66+v*62|0},${30+v*34|0})`;c.lineWidth=2.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(b)*m,y+Math.sin(b)*m);c.stroke()}};c.strokeStyle='#5b4a38';c.lineWidth=15;c.beginPath();c.moveTo(256,512);c.lineTo(256,130);c.stroke();
     for(let j=0;j<7;j++){const y=440-j*52,L=(j<1?165:215)*(1-j/8.2)+18;for(const s of[-1,1])for(let q=0;q<2;q++){if(q&&j%2)continue;const l=L*(q?.55:1)*(.72+r()*.36),X=256+s*l,Y=y-l*(.34+q*.5)-r()*14;c.strokeStyle='#4f4433';c.lineWidth=5;c.beginPath();c.moveTo(256,y);c.quadraticCurveTo(256+s*l*.6,y-4,X,Y);c.stroke();for(let t=.3;t<=1.01;t+=.175){const x=256+s*l*t,yy=y+(Y-y)*t*t;nina(x,yy,-PI/2+s*.5,40,15)}}}nina(256,96,-PI/2,62,40);nina(256,130,-PI/2,50,40)}),{clamp:1});
   const pt2=tex(cv(512,768,(c,N,Hh)=>{const r=rng(58);c.clearRect(0,0,N,Hh);c.lineCap='round';const nina=(x,y,a,l,k)=>{for(let i=0;i<k;i++){const b=a+(r()-.5)*2.5,m=l*(.5+r()*.5),v=r();c.strokeStyle=`rgb(${34+v*50|0},${58+v*58|0},${30+v*34|0})`;c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(b)*m,y+Math.sin(b)*m);c.stroke()}};c.strokeStyle='#544536';c.lineWidth=12;c.beginPath();c.moveTo(256,768);c.lineTo(256,300);c.stroke();c.lineWidth=6;c.beginPath();c.moveTo(256,300);c.lineTo(258,60);c.stroke();
     for(let j=0;j<12;j++){const y=716-j*52,L=(j<1?120:208*Math.pow(1-j/13,.85))+10;for(const s of[-1,1]){for(let z=0;z<2;z++){if(r()<.2&&j>1)continue;const l=L*(z?.4+r()*.3:.6+r()*.5),X=256+s*l,Y=y-l*(.3+r()*.28);c.strokeStyle='#4a3f31';c.lineWidth=4.5;c.beginPath();c.moveTo(256,y);c.quadraticCurveTo(256+s*l*.6,y-2,X,Y);c.stroke();const n=Math.max(2,Math.round(l/26));for(let t=1;t<=n;t++){const k=.25+.75*t/n;nina(256+s*l*k,y+(Y-y)*k*k-z*22,-PI/2+s*.5,37,17)}}}}for(let y=70;y<330;y+=26)nina(257,y,-PI/2,30,12);nina(258,58,-PI/2,44,18)}),{clamp:1});
   const bm=std({map:pt,color:0x8f9a78,alphaTest:.4,roughness:.95},{sn:.3}),bm2=std({map:pt2,color:0x86917a,alphaTest:.4,roughness:.95},{sn:.3}),kr=mergeGeometries([0,1,2,3].map(i=>{const g=new T.PlaneGeometry(3.6,3.9).translate(0,1.95,0).rotateY(i*PI/4),n=g.attributes.normal,p=g.attributes.position;for(let k=0;k<4;k++){const x=p.getX(k)*.35,z=p.getZ(k)*.35,l=Math.hypot(x,.8,z);n.setXYZ(k,x/l,.8/l,z/l)}const t=g.clone(),ix=t.index.array;for(let k=0;k<ix.length;k+=3){const v=ix[k];ix[k]=ix[k+1];ix[k+1]=v}return mergeGeometries([g,t])}));
   const M4=new T.Matrix4,Q=new T.Quaternion,U=new T.Vector3(0,1,0);for(const[ge,m,L_]of[[kr,bm,L.slice(0,n0)],[kr.clone().scale(1.05,1.36,1.05),bm2,L.slice(n0)]]){const o=new T.InstancedMesh(ge,m,L_.length);L_.forEach(([x,z,s,a,y=0],i)=>o.setMatrixAt(i,M4.compose(new T.Vector3(x,y,z),Q.setFromAxisAngle(U,a),new T.Vector3(s,s,s))));o.castShadow=true;o.computeBoundingSphere();scene.add(o)}
   for(const[x,z]of L)tosiq(x,-z,.3,.3,0,3)}

  for(const[m,l]of q){const o=new T.Mesh(mergeGeometries(l.splice(0)),m);o.receiveShadow=true;o.castShadow=m==vc||m==FK||m==FU||m==FO||m==MT;G.add(o)}
  W.parkNames.push(['S-Fit va Afsona Residence',-1700,378,21,0],['Korzinka',KM[0],-KM[1],15,0])}
