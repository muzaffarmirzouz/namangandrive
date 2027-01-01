// Qamoqxona: sud hukmidan keyin o'yinchi shu yerda haqiqiy soat bo'yicha o'tiradi. Yo'lak va to'rt kishilik kamera alohida sahnada,
// yorug'lik va soyalar ochilishda har bir nuqta uchun nurlar bilan hisoblab qo'yiladi. Shaharda yangi bino yo'q.
// Ayol personaj uchun alohida qamoqxona (ay): o'z kameralari (net.js AYQ), o'z bezagi, yozuvi va nazoratchi ayoli bor. Hofiz o'rnida radio turadi. Xotirada faqat bitta qamoqxona bo'ladi.
// Kameradagi boshqa mahkumlar haqiqiy o'yinchilar: bir kamerada ko'pi bilan to'rt kishi, ular bir-birini ko'radi va eshitadi.
import * as T from 'three';
import {cv,tex,rng,clamp,lerp,sm,std0} from './util.js';
import {makePerson} from './people.js';import {qahramon,nazoratchiAyol} from './ayol.js';
import {QJ,AYQ,kamera,maxsus} from './net.js';
import {QAM,HOF} from './gaplar.js';
import {makeHofiz} from './gitara.js';
const OZ=5000,H=3,SIG=4,E=Math.PI/2;
export const daq=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
/* Kamera ichi: x -2.1..2.1, z -6 (deraza) .. 0 (eshik). Yo'lak: z .3 .. 2.7 */
const X0=-2.1,X1=2.1,Z0=-6,DX0=.35,DX1=1.25,DH=2.02,YZ0=.3,YZ1=2.7,YX=8.8;
// o'tiradigan joylar: [x, z, qaraydigan tomoni, karavotmi]
const JOY=[[-1.52,-4.3,0,1],[1.52,-4.3,Math.PI,1],[-1.52,-5.15,0,1],[1.52,-5.15,Math.PI,1],[1.12,-2.32,0,0],[1.12,-2.84,0,0]];
// hofiz deraza oldida, eshikka qarab o'tiradi
const HX=0,HZ=-5.0;
// ayollar kamerasida shu yerda tokcha ustida radio
const RZ=-5.42;
// qo'shiqlari: f - fayl, n - nomi, d - davomiyligi (soniya), z - maromi (bir zarb, soniya). Yangisi faqat oxiriga qo'shiladi: tartib raqami kameradoshlarga uzatiladi
const QOSH=[{f:'onajon',n:'Mahmud Qarshi: Ox onajon',d:209,z:.5085},{f:'onajon1990',n:'Majit Qarshi: Ox onajon',d:216.5,z:.4635},{f:'jononajon',n:'Buxarskiy: Jon onajon',d:238.7,z:.5315}],QU=i=>`./qoshiq/${QOSH[i].f}.mp3`;
// karavotlar: [x, to'shak balandligi]. 0, 1 - pastki, 2, 3 - yuqori
const KAR=[[-1.67,.50],[1.67,.50],[-1.67,1.50],[1.67,1.50]];

function kameraYasa(low,vaqt,ay){
  const S=new T.Scene,G=new T.Group;S.background=new T.Color(0x050605);G.position.z=OZ;S.add(G);
  const occ={k:[],y:[]},ish=[],cols=[],kun=vaqt=='kun'?1:0,kech=vaqt=='kech'?1:0;
  /* ---------- Yorug'lik ---------- */
  const nur={k:[{p:[0,2.86,-2.9],u:[.42,0,0],v:[0,0,.10],n:[0,-1,0],c:[1.0,.94,.78],i:3.3,g:.55}],y:[]};
  for(const x of[-6.6,-2.2,2.2,6.6])nur.y.push({p:[x,2.86,1.5],u:[.42,0,0],v:[0,0,.10],n:[0,-1,0],c:[.90,1,.95],i:2.9,g:.5});
  if(kun||kech)nur.k.push({p:[0,2.12,-5.96],u:[.5,0,0],v:[0,.32,0],n:[0,-.12,.99],c:kun?[.78,.92,1.15]:[1.15,.66,.36],i:kun?3.4:1.7,g:0});
  else nur.k.push({p:[0,2.12,-5.96],u:[.5,0,0],v:[0,.32,0],n:[0,-.12,.99],c:[.42,.55,.95],i:.5,g:0});
  const FON={k:kun?[.155,.168,.170]:kech?[.150,.135,.118]:[.112,.112,.106],y:[.135,.150,.142]};
  const toq=(L,x,y,z,dx,dy,dz,m)=>{ // nur yo'lidagi eng yaqin to'siq (0..1), yo'q bo'lsa 1
    let r=1;for(let i=0;i<L.length;i++){const b=L[i];let a=.004,c=r;let t0,t1;
      if(Math.abs(dx)<1e-9){if(x<b[0]||x>b[1])continue}else{t0=(b[0]-x)/dx;t1=(b[1]-x)/dx;if(t0>t1){const q=t0;t0=t1;t1=q}if(t0>a)a=t0;if(t1<c)c=t1;if(a>c)continue}
      if(Math.abs(dy)<1e-9){if(y<b[2]||y>b[3])continue}else{t0=(b[2]-y)/dy;t1=(b[3]-y)/dy;if(t0>t1){const q=t0;t0=t1;t1=q}if(t0>a)a=t0;if(t1<c)c=t1;if(a>c)continue}
      if(Math.abs(dz)<1e-9){if(z<b[4]||z>b[5])continue}else{t0=(b[4]-z)/dz;t1=(b[5]-z)/dz;if(t0>t1){const q=t0;t0=t1;t1=q}if(t0>a)a=t0;if(t1<c)c=t1;if(a>c)continue}
      if(m)return 0;if(a<r)r=a}return r};
  // yarim shar bo'ylab tekis tarqalgan yo'nalishlar
  const NA=low?9:16,YON=[...Array(NA)].map((_,i)=>{const u=(i+.5)/NA,r=Math.sqrt(u),f=i*2.39996;return[r*Math.cos(f),r*Math.sin(f),Math.sqrt(1-u)]}),NM=low?[[0,0]]:[[-.6,0],[.6,0],[0,0]];
  const soya=(q,x,y,z,nx,ny,nz)=>{const L=occ[q],F=FON[q];x+=nx*.012;y+=ny*.012;z+=nz*.012;
    let tx=Math.abs(ny)>.9?1:0,ty=Math.abs(ny)>.9?0:1,k=tx*nx+ty*ny,ax=tx-nx*k,ay=ty-ny*k,az=-nz*k;const l=Math.hypot(ax,ay,az);ax/=l;ay/=l;az/=l;const bx=ny*az-nz*ay,by=nz*ax-nx*az,bz=nx*ay-ny*ax;
    let ao=0;for(const[u,v,w]of YON)ao+=Math.min(1,toq(L,x,y,z,(ax*u+bx*v+nx*w)*1.15,(ay*u+by*v+ny*w)*1.15,(az*u+bz*v+nz*w)*1.15)*1.05);ao/=NA;ao=.16+.84*ao;
    let r=F[0]*ao,g=F[1]*ao,b=F[2]*ao;
    for(const s of nur[q]){let e=0;for(const[a,c]of NM){const dx=s.p[0]+s.u[0]*a-x,dy=s.p[1]+s.v[1]*c-y,dz=s.p[2]+s.v[2]*c-z,d2=dx*dx+dy*dy+dz*dz,d=Math.sqrt(d2)+1e-4,cp=(dx*nx+dy*ny+dz*nz)/d;if(cp<=0)continue;const cs=-(dx*s.n[0]+dy*s.n[1]+dz*s.n[2])/d,k=cs>0?s.g+(1-s.g)*cs:s.g*.5;if(k<=0)continue;if(!toq(L,x,y,z,dx*.985,dy*.985,dz*.985,1))continue;e+=cp*k/(d2+.35)}
      e*=s.i/NM.length;r+=s.c[0]*e;g+=s.c[1]*e;b+=s.c[2]*e}
    return[r,g,b]};
  /* ---------- Yig'uvchi: yuzalar mayda to'rga bo'linadi, yorug'lik oxirida hisoblanadi ---------- */
  const yuz=(q,m,c,o,u,v,n,uv,st=low?.26:.17)=>ish.push([q,m,c,o,u,v,n,uv,st]);
  // quti: t - rasm o'lchami (metr), tashla - ko'rinmaydigan tomonlari
  const quti=(q,m,c,x0,x1,y0,y1,z0,z1,{t=1,tashla='',soyasiz=0,st}={})=>{if(!soyasiz)occ[q].push([x0,x1,y0,y1,z0,z1]);const w=x1-x0,h=y1-y0,d=z1-z0,has=k=>!tashla.includes(k);
    if(has('z'))yuz(q,m,c,[x0,y0,z1],[w,0,0],[0,h,0],[0,0,1],(a,b)=>[(x0+a*w)/t,(y0+b*h)/t],st);if(has('Z'))yuz(q,m,c,[x0,y0,z0],[w,0,0],[0,h,0],[0,0,-1],(a,b)=>[(x0+a*w)/t,(y0+b*h)/t],st);
    if(has('x'))yuz(q,m,c,[x1,y0,z0],[0,0,d],[0,h,0],[1,0,0],(a,b)=>[(z0+a*d)/t,(y0+b*h)/t],st);if(has('X'))yuz(q,m,c,[x0,y0,z0],[0,0,d],[0,h,0],[-1,0,0],(a,b)=>[(z0+a*d)/t,(y0+b*h)/t],st);
    if(has('y'))yuz(q,m,c,[x0,y1,z0],[w,0,0],[0,0,d],[0,1,0],(a,b)=>[(x0+a*w)/t,(z0+b*d)/t],st);if(has('Y'))yuz(q,m,c,[x0,y0,z0],[w,0,0],[0,0,d],[0,-1,0],(a,b)=>[(x0+a*w)/t,(z0+b*d)/t],st)};
  const shakl=(q,m,c,g)=>ish.push([q,m,c,g]);
  const sil=(r,h,x,y,z,n=14,r2=r)=>new T.CylinderGeometry(r2,r,h,n).translate(x,y+h/2,z);
  const truba=(q,m,c,a,b,r=.018,n=7)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),L=A.distanceTo(B),g=new T.CylinderGeometry(r,r,L,n,Math.max(1,Math.round(L/.4)));g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()));const M=A.add(B).multiplyScalar(.5);shakl(q,m,c,g.translate(M.x,M.y,M.z))};
  const sol=(x0,x1,z0,z1,h=3)=>cols.push([x0,x1,z0,z1,h]);
  /* ---------- Kamera qutisi ---------- */
  const W='#ffffff',W4=(a0,l,flip)=>(a,b)=>[(a0+(flip?-a:a)*l)/4,b];
  const devor=(q,m,o,u,n,l,a0,y0=0,y1=H)=>yuz(q,m,W,[o[0],y0,o[1]],[u[0]*l,0,u[1]*l],[0,y1-y0,0],[n[0],0,n[1]],(a,b)=>[(a0+a*l)/4,lerp(y0,y1,b)/H]);
  // yon devorlar
  devor('k','dev',[X0,Z0],[0,1],[1,0],6,.3);devor('k','dev',[X1,Z0],[0,1],[-1,0],6,2.1);
  // deraza devori: tokcha teshigi bilan
  const VX=.56,VY0=1.78,VY1=2.46;for(const[a,b,c,d]of[[X0,-VX,0,H],[VX,X1,0,H],[-VX,VX,0,VY0],[-VX,VX,VY1,H]])devor('k','dev',[a,Z0],[1,0],[0,1],b-a,a+5,c,d);
  const dc='#d9d6cc';yuz('k','suv',dc,[-VX,VY0,Z0],[2*VX,0,0],[0,0,-.34],[0,1,0],(a,b)=>[a,b*.3]);yuz('k','suv',dc,[-VX,VY1,Z0],[2*VX,0,0],[0,0,-.34],[0,-1,0],(a,b)=>[a,b*.3]);yuz('k','suv',dc,[-VX,VY0,Z0],[0,VY1-VY0,0],[0,0,-.34],[1,0,0],(a,b)=>[a*.6,b*.3]);yuz('k','suv',dc,[VX,VY0,Z0],[0,VY1-VY0,0],[0,0,-.34],[-1,0,0],(a,b)=>[a*.6,b*.3]);
  // eshik devori ikki tomondan
  for(const[a,b,c,d]of[[X0,DX0,0,H],[DX1,X1,0,H],[DX0,DX1,DH,H]])devor('k','dev',[a,0],[1,0],[0,-1],b-a,a+9,c,d);
  yuz('k','suv',dc,[DX0,0,0],[0,DH,0],[0,0,.3],[1,0,0],(a,b)=>[a,b*.3]);yuz('k','suv',dc,[DX1,0,0],[0,DH,0],[0,0,.3],[-1,0,0],(a,b)=>[a,b*.3]);yuz('k','suv',dc,[DX0,DH,0],[DX1-DX0,0,0],[0,0,.3],[0,-1,0],(a,b)=>[a,b*.3]);
  yuz('k','pol',W,[X0,0,Z0],[X1-X0,0,0],[0,0,-Z0+.3],[0,1,0],(a,b)=>[a*(X1-X0)/2.2,b*(-Z0+.3)/2.2]);yuz('k','suv','#cfccc0',[X0,H,Z0],[X1-X0,0,0],[0,0,-Z0],[0,-1,0],(a,b)=>[a*1.7,b*2.4]);
  occ.k.push([X0-.4,X0-.004,0,H,Z0,0],[X1+.004,X1+.4,0,H,Z0,0],[X0,X1,-.4,-.004,Z0-.4,.4],[X0,X1,H+.004,H+.4,Z0-.4,.4],[X0,-VX,0,H,Z0-.4,Z0-.004],[VX,X1,0,H,Z0-.4,Z0-.004],[-VX,VX,0,VY0,Z0-.4,Z0-.004],[-VX,VX,VY1,H,Z0-.4,Z0-.004],[X0,DX0,0,H,.004,.3],[DX1,X1,0,H,.004,.3],[DX0,DX1,DH,H,.004,.3],[DX0,DX1,0,DH,.24,.3]);
  sol(X0-.3,X0,Z0,0);sol(X1,X1+.3,Z0,0);sol(X0,X1,Z0-.3,Z0);sol(X0,X1,0,.3);
  // plintus va pol cheti
  for(const s of[-1,1])quti('k','bo','#4b4438',s<0?X0:X1-.018,s<0?X0+.018:X1,0,.09,Z0,0,{tashla:'zZ',soyasiz:1,st:.3});quti('k','bo','#4b4438',X0,X1,0,.09,Z0,Z0+.018,{tashla:'xX',soyasiz:1,st:.3});
  /* ---------- Deraza: xira oyna, panjara, isitgich ---------- */
  {const c=kun?[1.55,1.75,1.95]:kech?[1.75,1.02,.52]:[.05,.075,.15],o=new T.Mesh(new T.PlaneGeometry(2*VX,VY1-VY0),new T.MeshBasicMaterial({color:new T.Color(...c),map:tex(cv(256,160,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#fff');q.addColorStop(1,'#b9bdbd');g.fillStyle=q;g.fillRect(0,0,w,h);const r=rng(5);for(let i=0;i<260;i++){g.fillStyle=`rgba(70,74,70,${r()*.10})`;g.beginPath();g.arc(r()*w,h-r()*r()*h,r()*26,0,7);g.fill()}g.fillStyle='#3a3d3b';g.fillRect(w/2-4,0,8,h);g.fillRect(0,h/2-3,w,6);for(const e of[0,w-7])g.fillRect(e,0,7,h);g.fillRect(0,0,w,7);g.fillRect(0,h-7,w,7)}),{clamp:1})}));o.position.set(0,(VY0+VY1)/2,Z0-.33);G.add(o)}
  for(let i=-3;i<=3;i++)truba('k','bo','#6a6f6b',[i*.15,VY0,Z0-.10],[i*.15,VY1,Z0-.10],.013,8);for(const y of[VY0+.17,(VY0+VY1)/2,VY1-.17])quti('k','bo','#6a6f6b',-VX,VX,y-.012,y+.012,Z0-.106,Z0-.094,{soyasiz:1});
  for(let i=0;i<11;i++)quti('k','bo','#b9b6a6',-.62+i*.115,-.53+i*.115,.17,.74,Z0+.05,Z0+.15,{t:1,soyasiz:i%2,st:.2});truba('k','bo','#b9b6a6',[-.62,.22,Z0+.10],[-2.02,.22,Z0+.10],.02);truba('k','bo','#b9b6a6',[-2.04,.22,Z0+.10],[-2.04,H,Z0+.10],.024);sol(-.68,.72,Z0,Z0+.17,.8);
  if(ay)derazaA();
  /* ---------- Ikki qavatli temir karavotlar ---------- */
  for(const s of[-1,1]){const a=s<0?X0+.05:X1-.83,b=a+.78,z0=-5.76,z1=-3.76,c=ay?'#d6cdbd':'#54676b',kk=ay?'atl':'ady',k1=ay?W:s>0?'#8f9aa6':'#a89a86',k2=ay?W:s>0?'#a89a86':'#8f9aa6';
    for(const x of[a+.02,b-.02])for(const z of[z0,z1]){truba('k','bo',c,[x,0,z],[x,1.86,z],.021,8);shakl('k','bo','#2b2f30',sil(.028,.03,x,0,z,8))}
    for(const y of[.38,1.38]){for(const x of[a+.02,b-.02])quti('k','bo',c,x-.018,x+.018,y,y+.045,z0,z1);for(const z of[z0,z1]){quti('k','bo',c,a,b,y,y+.045,z-.018,z+.018);truba('k','bo',c,[a+.02,y+.36,z],[b-.02,y+.36,z],.015);for(let i=1;i<5;i++)truba('k','bo',c,[lerp(a,b,i/5),y+.04,z],[lerp(a,b,i/5),y+.36,z],.009,5)}
      for(let i=1;i<9;i++)quti('k','bo','#6d6a60',a+.03,b-.03,y+.012,y+.02,lerp(z0,z1,i/9)-.02,lerp(z0,z1,i/9)+.02,{soyasiz:1,tashla:'xXzZ'});
      // to'shak, yostiq, ko'rpa
      quti('k','mat',W,a+.035,b-.035,y+.035,y+.12,z0+.03,z1-.03,{t:.6,st:.14});quti('k','bez','#e6e2d4',a+.13,b-.13,y+.12,y+.20,z0+.08,z0+.42,{t:.5,st:.1});if((s>0)==(y<1)){quti('k',kk,k1,a+.03,b-.03,y+.12,y+.145,z0+.52,z1-.04,{t:1,st:.14});quti('k','bez','#dedacb',a+.03,b-.03,y+.145,y+.158,z0+.50,z0+.72,{t:.5,st:.12})}else quti('k',kk,k2,a+.10,b-.10,y+.12,y+.24,z1-.44,z1-.10,{t:1,st:.1})}
    // narvon, ostidagi sumka va shippak
    const nx=s<0?b+.0:a;for(let i=0;i<4;i++)truba('k','bo',c,[nx,.52+i*.24,z1-.04],[nx,.52+i*.24,z1-.36],.011,6);truba('k','bo',c,[nx,.40,z1-.36],[nx,1.40,z1-.36],.013,6);
    quti('k','bez',ay?s<0?'#7d4f63':'#4f6a78':s<0?'#33404f':'#5a4030',a+.16,b-.12,.0,.26,z0+.5,z0+1.0,{t:.7,st:.12});for(const e of[0,.13])quti('k','bo',ay?s<0?'#c76a86':'#e0d2c4':s<0?'#2f4a78':'#4a4a4a',(s<0?b-.10:a+.02)-.0,(s<0?b-.10:a+.02)+.09,0,.03,-4.55+e,-4.55+e+.09+.0,{st:.1});
    sol(a-.05,b+.02,z0-.03,z1+.03,1.9)}
  /* ---------- Stol, o'rindiq, tokcha ---------- */
  quti('k','yog','#a88a63',1.44,X1-.02,.71,.755,-3.18,-1.98,{t:.8,st:.12});for(const z of[-3.10,-2.06]){quti('k','bo','#4d5a5c',1.50,1.54,0,.71,z-.02,z+.02);quti('k','bo','#4d5a5c',1.50,X1-.02,.66,.71,z-.02,z+.02)}
  quti('k','yog','#a88a63',.98,1.26,.41,.45,-3.18,-1.98,{t:.8,st:.12});for(const z of[-3.05,-2.11]){quti('k','bo','#4d5a5c',1.09,1.15,0,.41,z-.03,z+.03);quti('k','bo','#4d5a5c',1.0,1.24,.0,.012,z-.07,z+.07,{soyasiz:1})}
  sol(1.44,X1,-3.18,-1.98,.8);sol(1.0,1.24,-3.18,-1.98,.5);
  if(ay)stolA();else
  {const al='#b7bcc0';for(const[x,z]of[[1.62,-2.2],[1.58,-2.72],[1.88,-2.42],[1.62,-3.0]]){shakl('k','bo',al,sil(.040,.085,x,.755,z,14));shakl('k','bo','#5a3a20',sil(.034,.002,x,.83,z,12));shakl('k','bo',al,new T.TorusGeometry(.024,.005,5,10,Math.PI).rotateZ(-E).translate(x+.04,.80,z))}
   shakl('k','bo',al,sil(.075,.035,1.80,.755,-2.72,18,.105));shakl('k','bez','#a3713d',new T.SphereGeometry(.10,16,8,0,6.3,0,1.57).scale(1,.62,.72).translate(1.86,.755,-2.12));shakl('k','bo','#a9aeb0',sil(.095,.13,1.93,.755,-3.02,18,.075));shakl('k','bo','#a9aeb0',new T.SphereGeometry(.075,14,6,0,6.3,0,1.57).scale(1,.42,1).translate(1.93,.885,-3.02));shakl('k','bo','#2a2a2a',new T.TorusGeometry(.085,.007,6,16,Math.PI).translate(1.93,.885,-3.02));truba('k','bo','#a9aeb0',[1.86,.81,-3.02],[1.775,.89,-3.02],.013);
   // domino toshlari
   const r=rng(9);for(let i=0;i<9;i++)shakl('k','bo','#e9e6da',new T.BoxGeometry(.022,.008,.045).rotateY(r()*3).translate(1.58+r()*.16,.759,-2.52+r()*.2))}
  quti('k','yog','#8d7350',X1-.24,X1-.004,1.52,1.55,-3.05,-2.1,{t:.8});for(const z of[-2.95,-2.2])quti('k','bo','#4d5a5c',X1-.20,X1-.005,1.44,1.52,z-.012,z+.012,{soyasiz:1});{const L=[['#d9d3bd',.07,.16],['#6f8f7a',.06,.11],['#b04a3a',.08,.07],['#e5e1d6',.05,.14]];L.forEach(([c,w,h],i)=>quti('k','bez',c,X1-.17,X1-.17+w,1.55,1.55+h,-2.92+i*.2,-2.92+i*.2+w,{st:.1}))}
  // hofizning kursisi: deraza oldida
  if(ay)radioA();else{quti('k','yog','#a88a63',HX-.17,HX+.17,.425,.455,HZ-.17,HZ+.17,{t:.8,st:.12});for(const a of[-1,1])for(const b of[-1,1])truba('k','bo','#4d5a5c',[HX+a*.17,0,HZ+b*.17],[HX+a*.14,.425,HZ+b*.14],.011,6);for(const b of[-1,1])truba('k','bo','#4d5a5c',[HX-.155,.18,HZ+b*.155],[HX+.155,.18,HZ+b*.155],.008,5);sol(HX-.30,HX+.42,HZ-.45,HZ+.46,1);}
  /* ---------- Hojatxona burchagi va rakovina ---------- */
  if(ay)xonaA();else{quti('k','kaf',W,X0,-1.05,0,1.32,-1.34,-1.26,{t:.6});sol(X0,-1.05,-1.34,-1.26,1.35);yuz('k','kaf',W,[X0+.006,0,-1.26],[0,0,1.26],[0,1.32,0],[1,0,0],(a,b)=>[a*2.1,b*2.2]);yuz('k','kaf',W,[X0,0,-.006],[1.05,0,0],[0,1.32,0],[0,0,-1],(a,b)=>[a*1.75,b*2.2]);}
  {const c='#dcdcd4';if(!ay){shakl('k','bo',c,sil(.15,.36,-1.72,0,-.60,18,.19).scale(1,1,1));shakl('k','bo',c,new T.TorusGeometry(.165,.032,8,22).rotateX(E).scale(1.18,1,1).translate(-1.72*1,.375,-.60));shakl('k','bo','#4a4e4c',sil(.14,.004,-1.72,.35,-.60,18));quti('k','bo',c,X0+.02,X0+.20,.40,.78,-.80,-.40,{st:.1});truba('k','bo','#8d9290',[X0+.05,.78,-.60],[X0+.05,2.1,-.60],.014);sol(X0,-1.5,-.85,-.35,.8)}
   const z=-1.78;quti('k','bo',c,X0+.004,X0+.40,.74,.80,z-.25,z+.25,{st:.09});quti('k','bo',c,X0+.004,X0+.36,.62,.74,z-.2,z+.2,{st:.1});yuz('k','bo','#8f918b',[X0+.09,.803,z-.18],[.26,0,0],[0,0,.36],[0,1,0],()=>[0,0]);truba('k','bo','#9aa09e',[X0+.01,1.02,z],[X0+.20,1.02,z],.012);truba('k','bo','#9aa09e',[X0+.20,1.025,z],[X0+.20,.93,z],.011);truba('k','bo','#8d9290',[X0+.12,0,z],[X0+.12,.62,z],.025);shakl('k','bo','#7f9a86',new T.BoxGeometry(.07,.025,.045).translate(X0+.32,.815,z+.2));sol(X0,X0+.40,z-.25,z+.25,.85);
   quti('k','bo','#cfd6d8',X0+.003,X0+.012,1.35,1.75,z-.15,z+.15,{st:.1})}
  // arqonda sochiq
  truba('k','bo','#8a8574',[X0,1.92,-3.62],[X0+.95,1.86,-3.62],.004,4);
  /* ---------- Chiroq, kuzatuv kamerasi, karnay ---------- */
  const chiroq=(q,x,z,c)=>{quti(q,'bo','#9da19a',x-.52,x+.52,H-.05,H,z-.12,z+.12,{soyasiz:1});const o=new T.Mesh(new T.BoxGeometry(.94,.05,.15),new T.MeshBasicMaterial({color:new T.Color(...c)}));o.position.set(x,H-.075,z);G.add(o);for(let i=0;i<7;i++)truba(q,'bo','#565a56',[x-.48+i*.16,H-.045,z-.10],[x-.48+i*.16,H-.12,z],.004,4),truba(q,'bo','#565a56',[x-.48+i*.16,H-.12,z],[x-.48+i*.16,H-.045,z+.10],.004,4);truba(q,'bo','#565a56',[x-.5,H-.12,z],[x+.5,H-.12,z],.004,4)};
  chiroq('k',0,-2.9,[2.1,1.98,1.6]);
  {quti('k','bo','#d5d6d2',X1-.16,X1-.02,2.72,2.80,-.26,-.14,{soyasiz:1});shakl('k','bo','#15171a',new T.SphereGeometry(.055,12,8).translate(X1-.13,2.70,-.21));const o=new T.Mesh(new T.SphereGeometry(.008,6,5),new T.MeshBasicMaterial({color:new T.Color(3,.15,.1)}));o.position.set(X1-.165,2.755,-.23);G.add(o);
   quti('k','bo','#c9c3ae',X0+.005,X0+.10,2.35,2.62,-3.0,-2.7,{soyasiz:1});for(let i=0;i<6;i++)quti('k','bo','#3c3a33',X0+.10,X0+.103,2.39+i*.035,2.405+i*.035,-2.96,-2.74,{soyasiz:1})}
  /* ---------- Yo'lak ---------- */
  const EY=[[-7.1,0],[-4.0,0],[4.0,0],[7.1,0],[-5.6,1],[-2.5,1],[.6,1],[3.7,1],[6.8,1]];
  for(const[a,b,c,d]of[[-YX,DX0,0,H],[DX1,YX,0,H],[DX0,DX1,DH,H]])devor('y','yod',[a,YZ0],[1,0],[0,1],b-a,a+20,c,d);devor('y','yod',[-YX,YZ1],[1,0],[0,-1],2*YX,1.3);
  yuz('y','ypo',W,[-YX,0,YZ0],[2*YX,0,0],[0,0,YZ1-YZ0],[0,1,0],(a,b)=>[a*2*YX/1.2,b*(YZ1-YZ0)/1.2],.2);yuz('y','suv','#c4c6bd',[-YX,H,YZ0],[2*YX,0,0],[0,0,YZ1-YZ0],[0,-1,0],(a,b)=>[a*7,b],.24);
  occ.y.push([-YX,YX,-.4,-.004,YZ0-.4,YZ1+.4],[-YX,YX,H+.004,H+.4,YZ0-.4,YZ1+.4],[-YX,YX,0,H,YZ1+.004,YZ1+.4],[-YX,YX,0,H,YZ0-.4,YZ0-.004],[-YX-.4,-YX,0,H,YZ0,YZ1],[YX,YX+.4,0,H,YZ0,YZ1]);
  for(const x of[-6.6,-2.2,2.2,6.6])chiroq('y',x,1.5,[1.85,2.05,1.95]);for(const[y,z,r]of[[2.86,YZ1-.12,.045],[2.74,YZ1-.10,.03],[2.88,YZ0+.10,.035]])truba('y','bo','#a7a596',[-YX,y,z],[YX,y,z],r,10);
  // yo'lakdagi boshqa kameralar eshiklari
  const TQR=ay?'#8d7884':'#5b6c68',ram=(q,x,z,s,c=ay?'#574650':'#3f4c4a')=>{const a=x-.50,b=x+.50,w=(p,n)=>s>0?[p,p+n]:[p-n,p];for(const[u,v,y0,y1]of[[a,a+.06,0,DH+.05],[b-.06,b,0,DH+.05],[a,b,DH-.01,DH+.05]])quti(q,'bo',c,u,v,y0,y1,...w(z,.03),{soyasiz:1})};
  for(const[x,o]of EY){const z=o?YZ1:YZ0,s=o?-1:1,w=(a,b)=>s>0?[z+a,z+b]:[z-b,z-a];ram('y',x,z,s);yuz('y','esh',W,[x-.45,0,z+s*.018],[.9,0,0],[0,DH,0],[0,0,s],(a,b)=>[s>0?a:1-a,b]);quti('y','bo',TQR,x-.19,x+.19,1.05,1.30,...w(.018,.04),{st:.12});quti('y','bo','#2c302f',x+.29,x+.40,.98,1.14,...w(.018,.06),{st:.1});truba('y','bo','#8b8f8c',[x-.12,1.075,z+s*.055],[x+.12,1.075,z+s*.055],.008)}
  if(ay){quti('y','bo','#4a2338',-3.00,-.44,1.99,2.61,YZ0,YZ0+.03,{soyasiz:1,tashla:'Z'});quti('y','bo','#4a2338',-3.32,-3.28,2.32,2.72,.73,2.27,{soyasiz:1});for(const z of[1.0,2.0])truba('y','bo','#8b8f8c',[-3.3,2.72,z],[-3.3,H,z],.008,5);tuvak('y',-2.9,0,.58,.13,.62,low?16:26,51,'','#8a5a6c');tuvak('y',1.85,0,.58,.13,.55,low?16:26,52,'','#8a5a6c');tuvak('y',-.9,0,2.45,.12,.50,low?12:20,53,'#e9a3b6','#8a5a6c')}
  // yo'lak oxiridagi panjara eshiklar
  for(const s of[-1,1]){const x=s*(YX-1.1);for(let i=0;i<=16;i++)truba('y','bo','#4a5452',[x,0,lerp(YZ0+.05,YZ1-.05,i/16)],[x,H,lerp(YZ0+.05,YZ1-.05,i/16)],.012,6);for(const y of[.08,1.05,2.1,2.95])quti('y','bo','#4a5452',x-.02,x+.02,y-.025,y+.025,YZ0,YZ1,{soyasiz:1,st:.3});for(const z of[YZ0,YZ1])yuz('y','yod',W,[s*YX,0,YZ0],[0,0,YZ1-YZ0],[0,H,0],[-s,0,0],(a,b)=>[a*.6,b])}
  /* ---------- Rasmlar ---------- */
  const K=low?.5:1,ras=(w,h,f,o)=>tex(cv(w*K,h*K,(g,a,b)=>{g.save();g.scale(a/w,b/h);f(g,w,h);g.restore()}),o);
  const don=(g,w,h,n,r,c,a,s=2)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${c[i%c.length]},${r()*a})`;const q=.5+r()*s;g.fillRect(r()*w,r()*h,q,q)}};
  const dog=(g,w,h,n,r,c,a,R)=>{for(let i=0;i<n;i++){const x=r()*w,y=r()*h,q=(.25+r()*.75)*R,e=g.createRadialGradient(x,y,0,x,y,q);e.addColorStop(0,`rgba(${c},${a*r()})`);e.addColorStop(1,`rgba(${c},0)`);g.fillStyle=e;for(const o of[-w,0,w])if(x+o+q>0&&x+o-q<w){g.save();g.translate(o,0);g.fillRect(x-q,y-q,2*q,2*q);g.restore()}}};
  // moy bo'yoq surtilgan devor: pasti to'q, tepasi ohak. Ko'chgan bo'yoq, tirnalgan izlar, nam dog'lar
  const devR=(sd,past,chiz,tep,es=1)=>ras(1024,768,(g,w,h)=>{const r=rng(sd),Y=h*(1-1.52/3);g.fillStyle=tep;g.fillRect(0,0,w,h);dog(g,w,Y,26*es,r,'120,104,70',.20,190);dog(g,w,Y,14*es,r,'70,76,66',.16,240);don(g,w,Y,9000,r,['60,56,44','255,255,250'],.13,2);
    for(let i=0;i<16*es;i++){const x=r()*w,l=40+r()*220,q=g.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(96,78,44,.20)');q.addColorStop(1,'rgba(96,78,44,0)');g.fillStyle=q;g.fillRect(x,0,2+r()*9,l)}
    g.fillStyle=past;g.fillRect(0,Y,w,h-Y);dog(g,w,h,0,r,'0,0,0',0,1);g.save();g.beginPath();g.rect(0,Y,w,h-Y);g.clip();g.translate(0,Y);dog(g,w,h-Y,24,r,'255,255,240',.07,200);dog(g,w,h-Y,26,r,'14,20,14',.20,170);don(g,w,h-Y,7000,r,['10,16,12','235,245,230'],.09,2);
    for(let i=0;i<150;i++){g.strokeStyle=`rgba(${r()<.5?'225,232,215':'16,22,18'},${.05+r()*.16})`;g.lineWidth=.6+r()*1.2;const x=r()*w,y=r()*(h-Y),a=(r()-.5)*2.4,l=8+r()*70;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
    // ko'chgan joylar
    for(let i=0;i<46*es;i++){const x=r()*w,y=(r()<.7?1-r()*r()*.45:r())*(h-Y),R=2+r()*r()*r()*34,n=26,f1=r()*6,f2=r()*6,P=[...Array(n)].map((_,j)=>{const a=j/n*6.283,q=R*(1+.30*Math.sin(2*a+f1)+.20*Math.sin(3*a+f2)+(r()-.5)*.26);return[x+Math.cos(a)*q*1.3,y+Math.sin(a)*q]});const path=(d)=>{g.beginPath();P.forEach(([a,b])=>g.lineTo(a+d,b+d));g.closePath()};g.fillStyle='rgba(8,12,9,.55)';path(1.6);g.fill();g.fillStyle=r()<.4?'#8f8a7a':'#a9a594';path(0);g.fill()}
    const q=g.createLinearGradient(0,(h-Y)*.62,0,h-Y);q.addColorStop(0,'rgba(22,20,14,0)');q.addColorStop(1,'rgba(22,20,14,.52)');g.fillStyle=q;g.fillRect(0,0,w,h-Y);g.restore();
    g.fillStyle=chiz;g.fillRect(0,Y-5,w,9);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(0,Y-5,w,1.5);
    // yoriqlar
    for(let i=0;i<5*es;i++){let x=r()*w,y=r()*h*.4;g.strokeStyle='rgba(38,34,26,.50)';g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);for(let j=0;j<14;j++){x+=(r()-.5)*34;y+=6+r()*20;g.lineTo(x,y)}g.stroke()}});
  // atlas ko'rpa, parda va gilam
  function matoA(){const abr=(g,w,h,r,P,nx,ny)=>{for(let j=-1;j<=ny;j++)for(let i=0;i<nx;i++){const x=(i+.5)*w/nx,y=(j+(i%2?.5:0)+.5)*h/ny,X=w/nx*.5,Y=h/ny*.5;P.slice(1).forEach((c,k)=>{const q=1-k*.24;g.fillStyle=c;g.beginPath();for(let n=0;n<=24;n++){const a=n/24*6.283,e=q*(1+.10*Math.sin(n*5.3+i+j)),u=Math.cos(a),v=Math.sin(a),l=1/(Math.abs(u)+Math.abs(v));g.lineTo(x+u*l*X*e*.94,y+v*l*Y*e*.98)}g.fill()})}for(let x=0;x<w;x+=2){g.fillStyle=`rgba(${r()<.5?'255,250,240':'40,10,30'},${r()*.13})`;g.fillRect(x,0,1.3,h)}};
    return{atl:{map:ras(512,512,(g,w,h)=>{const r=rng(61);g.fillStyle='#8f2f4c';g.fillRect(0,0,w,h);abr(g,w,h,r,['','#f0dfc0','#2f6f78','#e7b04a','#b8354f'],4,3);don(g,w,h,3000,r,['40,20,30','255,250,240'],.12,1.6)})},
      par:{map:ras(256,512,(g,w,h)=>{const r=rng(62);g.fillStyle='#f3e6d6';g.fillRect(0,0,w,h);for(let j=0;j<7;j++)for(let i=0;i<4;i++){const x=(i+(j%2?.5:0)+.25)*w/4,y=(j+.5)*h/7;g.fillStyle='#5f8a62';for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*11,y+12,11,4,s*.6,0,7);g.fill()}g.fillStyle=(i+j)%2?'#c9506e':'#d98a4a';for(let k=0;k<5;k++){g.beginPath();g.arc(x+Math.cos(k*1.257)*8,y+Math.sin(k*1.257)*8,6.5,0,7);g.fill()}g.fillStyle='#f5d77a';g.beginPath();g.arc(x,y,5,0,7);g.fill()}for(let y=0;y<h;y+=2){g.fillStyle=`rgba(60,40,30,${r()*.07})`;g.fillRect(0,y,w,1)}})},
      gil:{map:ras(512,736,(g,w,h)=>{const r=rng(63);g.fillStyle='#7c2436';g.fillRect(0,0,w,h);[[10,'#e5d3ae'],[22,'#2f4a66'],[58,'#e5d3ae'],[68,'#7c2436']].forEach(([q,c])=>{g.fillStyle=c;g.fillRect(q,q,w-2*q,h-2*q)});const rb=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y-b);g.lineTo(x+a,y);g.lineTo(x,y+b);g.lineTo(x-a,y);g.fill()};for(let x=40;x<w-20;x+=36)for(const y of[40,h-40])rb(x,y,13,13,'#d9a24a'),rb(x,y,6,6,'#7c2436');for(let y=76;y<h-60;y+=36)for(const x of[40,w-40])rb(x,y,13,13,'#d9a24a'),rb(x,y,6,6,'#7c2436');
        for(const y of[h*.27,h*.5,h*.73]){rb(w/2,y,128,84,'#e5d3ae');rb(w/2,y,112,72,'#2f4a66');rb(w/2,y,80,50,'#b8453c');rb(w/2,y,46,28,'#e5d3ae');rb(w/2,y,22,13,'#2f6f58')}for(const s of[-1,1])for(const y of[h*.16,h*.385,h*.615,h*.84]){rb(w/2+s*118,y,30,24,'#d9a24a');rb(w/2+s*118,y,16,12,'#2f4a66')}for(let y=0;y<h;y+=2){g.fillStyle=`rgba(${r()<.5?'0,0,0':'255,240,220'},${.03+r()*.10})`;g.fillRect(0,y,w,1)}don(g,w,h,5000,r,['20,10,10','255,240,220'],.14,1.6)},{clamp:1})}}}
  const MT={
    dev:{map:ay?devR(3,'#b98a80','#7c4a46','#e9dfcf',.3):devR(3,'#56705f','#33453a','#d8d3c2')},yod:{map:ay?devR(8,'#a88da0','#63475c','#e6dfd6',.3):devR(8,'#5a7484','#30434f','#d6d5cb')},...(ay?matoA():{}),
    suv:{map:ras(512,512,(g,w,h)=>{const r=rng(4);g.fillStyle='#e6e2d6';g.fillRect(0,0,w,h);dog(g,w,h,18,r,'120,104,74',.18,130);don(g,w,h,6000,r,['60,56,44','255,255,250'],.14,2)})},
    pol:{map:ras(1024,1024,(g,w,h)=>{const r=rng(11);g.fillStyle='#8c8779';g.fillRect(0,0,w,h);dog(g,w,h,46,r,'44,40,32',.30,200);dog(g,w,h,24,r,'186,180,164',.22,190);don(g,w,h,26000,r,['30,28,22','214,208,190','96,72,50'],.30,2.4);
      // eskirgan jigarrang bo'yoq qoldiqlari
      dog(g,w,h,54,r,'84,62,46',.50,110);for(let i=0;i<900;i++){const x=r()*w,y=r()*h;g.fillStyle=`rgba(${r()<.6?'84,60,44':'150,142,124'},${.06+r()*.22})`;g.beginPath();g.ellipse(x,y,2+r()*r()*20,1+r()*r()*11,r()*6,0,7);g.fill()}
      for(let i=0;i<8;i++){let x=r()*w,y=r()*h,a=r()*6;g.strokeStyle='rgba(26,23,17,.62)';g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);for(let j=0;j<16;j++){a+=(r()-.5)*.9;x+=Math.cos(a)*24;y+=Math.sin(a)*24;g.lineTo(x,y)}g.stroke()}g.strokeStyle='rgba(32,29,22,.75)';g.lineWidth=5;g.strokeRect(0,0,w,h)})},
    ypo:{map:ras(512,512,(g,w,h)=>{const r=rng(6);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=(i+j)%2?ay?[150,138,122]:[128,120,104]:ay?[112,84,92]:[92,56,46],k=.9+r()*.2;g.fillStyle=`rgb(${v.map(q=>q*k|0)})`;g.fillRect(i*w/4,j*h/4,w/4,h/4)}don(g,w,h,9000,r,['20,18,14','220,214,196'],.18,2);dog(g,w,h,12,r,'24,20,14',.34,150);g.strokeStyle='rgba(30,26,20,.8)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.moveTo(0,i*h/4);g.lineTo(w,i*h/4);g.stroke()}})},
    kaf:{map:ras(256,256,(g,w,h)=>{const r=rng(2);g.fillStyle='#b9b6a8';g.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=212+r()*26;g.fillStyle=`rgb(${v},${v+2},${v-8})`;g.fillRect(i*w/4+2,j*h/4+2,w/4-4,h/4-4)}dog(g,w,h,10,r,'110,92,56',.30,70);don(g,w,h,1200,r,['80,70,50'],.25,2)})},
    bo:{map:ras(256,256,(g,w,h)=>{const r=rng(7);g.fillStyle='#f2f2ee';g.fillRect(0,0,w,h);dog(g,w,h,12,r,'70,60,44',.22,70);don(g,w,h,2600,r,['40,36,28','255,255,255'],.18,1.6);for(let i=0;i<34;i++){g.strokeStyle=`rgba(${r()<.4?'122,72,40':'40,40,36'},${.12+r()*.3})`;g.lineWidth=.6+r();const x=r()*w,y=r()*h,a=r()*6.3,l=4+r()*22;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}})},
    esh:{map:ras(460,1030,(g,w,h)=>eshR(g,w,h,ay?'#927c88':'#5d706b'),{clamp:1})},
    yog:{map:ras(512,256,(g,w,h)=>{const r=rng(12);for(let i=0;i<4;i++){const v=200+r()*50;g.fillStyle=`rgb(${v},${v*.93|0},${v*.84|0})`;g.fillRect(0,i*h/4,w,h/4);for(let j=0;j<46;j++){g.strokeStyle=`rgba(70,44,20,${r()*.22})`;g.lineWidth=.6+r()*1.4;const y=(i+r())*h/4;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+(r()-.5)*7,w*.7,y+(r()-.5)*7,w,y);g.stroke()}g.fillStyle='rgba(20,12,6,.8)';g.fillRect(0,i*h/4,w,2)}for(let i=0;i<40;i++){g.strokeStyle=`rgba(40,26,14,${.15+r()*.3})`;g.lineWidth=1;const x=r()*w,y=r()*h,a=r()*6;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*26,y+Math.sin(a)*26);g.stroke()}})},
    mat:{map:ras(256,256,(g,w,h)=>{const r=rng(3);g.fillStyle='#d3cfbf';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'#7c8698':'#8c5a50';g.fillRect(i*w/8+8,0,i%2?9:4,h);g.fillStyle='rgba(60,60,70,.4)';g.fillRect(i*w/8+22,0,1.5,h)}dog(g,w,h,9,r,'100,82,48',.30,70);don(g,w,h,2400,r,['60,54,40','255,255,255'],.14,1.5)})},
    ady:{map:ras(256,256,(g,w,h)=>{const r=rng(13);g.fillStyle='#d8d8d6';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){g.fillStyle=`rgba(30,30,34,${.08+r()*.14})`;g.fillRect(0,y,w,1)}for(let i=0;i<3;i++){g.fillStyle='rgba(40,42,50,.62)';g.fillRect(0,18+i*20,w,9)}don(g,w,h,4200,r,['30,30,34','250,250,250'],.18,1.6)})},
    bez:{map:ras(128,128,(g,w,h)=>{const r=rng(14);g.fillStyle='#f4f3ee';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){g.fillStyle=`rgba(40,36,28,${r()*.10})`;g.fillRect(0,y,w,1)}dog(g,w,h,6,r,'90,78,54',.25,40)})}};
  /* ---------- Ayollar qamoqxonasining o'z jihozlari ---------- */
  // tuvakdagi gul: n - barg soni, g - gullari rangi (yo'q bo'lsa faqat barg)
  function tuvak(q,x,y,z,R,bo,n,sd,g,c='#b5694a'){const r=rng(sd);shakl(q,'bo',c,sil(R*.72,R*1.5,x,y,z,12,R));shakl(q,'bo','#3a2a1e',sil(R*.9,.006,x,y+R*1.46,z,12));
    for(let i=0;i<n;i++){const a=i*2.4+r()*.6,e=.35+r()*.75,h=bo*(.35+.65*r()),l=bo*(.26+r()*.16),k=new T.SphereGeometry(l,6,4).scale(1,.10,.42).translate(l*.8,0,0).rotateZ(e*.8-.1).rotateY(a).translate(x+Math.cos(a)*R*.2,y+R*1.4+h*.72,z-Math.sin(a)*R*.2);shakl(q,'bo',['#4f7d45','#5f9150','#3f6a3c'][i%3],k);if(i%3==0)truba(q,'bo','#5a7a44',[x,y+R*1.4,z],[x+Math.cos(a)*R*.2,y+R*1.4+h*.72,z-Math.sin(a)*R*.2],.004,4)}
    if(g)for(let i=0;i<Math.max(3,n/3|0);i++){const a=i*2.1+r(),d=bo*(.12+r()*.30),X=x+Math.cos(a)*d,Y=y+R*1.4+bo*(.72+r()*.38),Z=z+Math.sin(a)*d;for(let j=0;j<5;j++)shakl(q,'bo',g,new T.SphereGeometry(bo*.085,5,4).translate(X+Math.cos(j*1.257)*bo*.085,Y,Z+Math.sin(j*1.257)*bo*.085));shakl(q,'bo','#f0c94a',new T.SphereGeometry(bo*.06,5,4).translate(X,Y+bo*.04,Z))}}
  // deraza: parda va tokchadagi gullar
  function derazaA(){for(const s of[-1,1]){const g=new T.PlaneGeometry(.46,1.16,low?10:18,4),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),k=1-.34*Math.exp(-Math.pow((y+.16)/.16,2));P.setXYZ(i,(x-s*.23)*k+s*.23,y,Math.sin(x*44)*.022*k)}g.computeVertexNormals();shakl('k','par',W,g.translate(s*(VX+.07),2.10,Z0+.07));quti('k','bo','#c9a24e',s*(VX+.15)-.165,s*(VX+.15)+.165,1.925,1.950,Z0+.040,Z0+.10,{soyasiz:1,st:.1})}
    truba('k','bo','#8a6a3e',[-VX-.36,2.70,Z0+.07],[VX+.36,2.70,Z0+.07],.012,8);for(const s of[-1,1])shakl('k','bo','#c9a24e',new T.SphereGeometry(.022,8,6).translate(s*(VX+.37),2.70,Z0+.07));
    tuvak('k',-.34,VY0,Z0-.045,.042,.20,9,41,'#d8486a');tuvak('k',.02,VY0,Z0-.045,.042,.17,9,42,'#f2ece2');tuvak('k',.36,VY0,Z0-.045,.042,.21,9,43,'#e08a3a');
    yuz('k','gil',W,[-.80,.005,-4.82],[1.60,0,0],[0,0,2.30],[0,1,0],(a,b)=>[a,1-b])}
  // dasturxon, choynak, piyolalar, non va guldasta
  function stolA(){quti('k','atl',W,1.455,X1-.03,.755,.760,-3.02,-2.14,{t:.9,soyasiz:1,st:.12});const o='#f1ede2',k='#2f5a9a';
    {const x=1.80,z=-2.62;shakl('k','bo',o,new T.SphereGeometry(.082,18,12).scale(1,.86,1).translate(x,.835,z));shakl('k','bo',k,new T.SphereGeometry(.0835,18,4,0,6.3,1.25,.42).scale(1,.86,1).translate(x,.835,z));shakl('k','bo',o,sil(.045,.018,x,.895,z,16,.038));shakl('k','bo',k,new T.SphereGeometry(.014,8,6).translate(x,.922,z));truba('k','bo',o,[x-.06,.815,z],[x-.135,.895,z],.013,8);shakl('k','bo',o,new T.TorusGeometry(.042,.008,6,14,Math.PI).rotateZ(-E).translate(x+.072,.84,z))}
    for(const[x,z]of[[1.60,-2.26],[1.56,-2.80],[1.90,-2.36],[1.62,-2.52]]){shakl('k','bo',o,sil(.022,.045,x,.760,z,16,.046));shakl('k','bo',k,sil(.0445,.006,x,.792,z,16,.0465));shakl('k','bo','#8a4a1e',sil(.040,.002,x,.800,z,16))}
    shakl('k','bo',o,sil(.10,.012,1.90,.760,-2.88,20,.125));shakl('k','bez','#b9833f',new T.SphereGeometry(.105,18,8,0,6.3,0,1.57).scale(1,.42,1).translate(1.90,.770,-2.88));shakl('k','bez','#d9ab62',sil(.05,.006,1.90,.800,-2.88,14));
    // yog'och ramkadagi kashta va ip
    shakl('k','bo','#c79a5a',new T.TorusGeometry(.085,.007,6,24).rotateX(E).translate(1.60,.768,-3.09));shakl('k','bez','#f4efe2',sil(.083,.004,1.60,.762,-3.09,22));for(let i=0;i<6;i++)shakl('k','bo',i%2?'#c8405c':'#3f7a58',new T.SphereGeometry(.013,6,4).scale(1,.4,1).translate(1.60+Math.cos(i*1.05)*.04,.768,-3.09+Math.sin(i*1.05)*.04));shakl('k','bo','#c8405c',sil(.018,.035,1.74,.755,-3.11,10));
    // tokchada gul
    tuvak('k',X1-.11,1.55,-2.24,.045,.20,10,44,'#e9a3b6')}
  // radio: eski yog'och qabul qilgich, tagida tokcha, yonida guldon
  function radioA(){quti('k','yog','#a88a63',HX-.32,HX+.32,.60,.635,RZ-.20,RZ+.20,{t:.8,st:.1});quti('k','yog','#8d7350',HX-.29,HX+.29,.20,.23,RZ-.17,RZ+.17,{t:.8,st:.12});for(const a of[-1,1])for(const b of[-1,1])quti('k','yog','#8d7350',HX+a*.285-.02,HX+a*.285+.02,0,.60,RZ+b*.165-.02,RZ+b*.165+.02,{t:.8,st:.2});
    for(const[x,w,h,c]of[[-.22,.035,.20,'#7a3f4c'],[-.18,.03,.22,'#3f5f78'],[-.145,.035,.19,'#c9a860'],[-.105,.03,.21,'#4f7055']])quti('k','bez',c,HX+x,HX+x+w,.23,.23+h,RZ-.12,RZ+.06,{soyasiz:1,st:.1});
    quti('k','bez','#f2ecdf',HX-.26,HX+.26,.635,.639,RZ-.17,RZ+.215,{t:.4,soyasiz:1,st:.1});
    const x0=HX-.24,x1=HX+.12,y0=.639,y1=.875,z0=RZ-.10,z1=RZ+.07;quti('k','yog','#7a4526',x0,x1,y0,y1,z0,z1,{t:.5,st:.06});quti('k','bo','#d9c79c',x0+.02,x1-.13,y0+.03,y1-.03,z1,z1+.004,{soyasiz:1,tashla:'Z',st:.06});for(let i=0;i<9;i++)quti('k','bo','#6a4a2c',x0+.03,x1-.14,y0+.043+i*.0185,y0+.049+i*.0185,z1+.004,z1+.008,{soyasiz:1,tashla:'ZxX',st:.2});
    for(const[y,R]of[[y0+.055,.026],[y0+.115,.016]])shakl('k','bo','#e6d9b8',sil(R,.016,0,0,0,16).rotateX(E).translate(x1-.065,y,z1));for(const x of[x0+.04,x1-.04])shakl('k','bo','#3a2214',sil(.012,.006,x,y0-.002,z1-.03,8));
    truba('k','bo','#b9bcc0',[x1-.02,y1,z0+.03],[x1+.16,y1+.36,z0-.02],.0035,5);
    tuvak('k',HX+.235,.639,RZ+.02,.036,.20,8,45,'#d8486a','#4a78a0');sol(HX-.33,HX+.33,RZ-.22,RZ+.22,1)}
  // yuvinish xonasi: devori baland, eshigi yopiq
  function xonaA(){const X=-1.02,h=2.16;quti('k','kaf',W,X0,X,0,h,-1.36,-1.28,{t:.6});quti('k','kaf',W,X-.08,X,0,h,-1.28,-.92,{t:.6,tashla:'Z'});quti('k','kaf',W,X-.08,X,0,h,-.20,0,{t:.6,tashla:'z'});quti('k','kaf',W,X-.08,X,2.0,h,-.92,-.20,{t:.6,tashla:'zZ'});quti('k','yog','#cdbfa8',X-.06,X-.02,.04,2.0,-.91,-.21,{t:1.1,st:.14});occ.k.push([X0,X-.1,h-.02,h,-1.3,0]);
    for(const[a,b]of[[.22,.92],[1.06,1.84]])for(const z of[-.82,-.30])quti('k','yog','#a8987f',X-.02,X-.012,a,b,z-.008,z+.008,{soyasiz:1,tashla:'X',st:.3});shakl('k','bo','#c9a24e',new T.SphereGeometry(.02,10,8).translate(X+.015,1.0,-.28));sol(X0,X+.02,-1.36,0,2.2);
    yuz('k','suv','#d8d2c4',[X0,h,-1.36],[X-X0,0,0],[0,0,1.36],[0,1,0],(a,b)=>[a,b])}
  // devordagi rasmlar, taqvim va ayollar qamoqxonasi yozuvlari
  function devorA(){const gul=(g,x,y,R,c)=>{g.strokeStyle='#4c8a4a';g.lineWidth=5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+8,y+R*1.6,x-4,y+R*3.4);g.stroke();g.fillStyle=c;for(let i=0;i<6;i++){g.beginPath();g.arc(x+Math.cos(i*1.05)*R*.7,y+Math.sin(i*1.05)*R*.7,R*.48,0,7);g.fill()}g.fillStyle='#f5cf45';g.beginPath();g.arc(x,y,R*.42,0,7);g.fill()},qogoz=(g,w,h,c='#fbf7ea')=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.strokeStyle='rgba(90,70,50,.35)';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);for(const x of[18,w-18]){g.fillStyle='#c8405c';g.beginPath();g.arc(x,16,7,0,7);g.fill()}};
    // bolalar chizgan rasmlar
    yop(.42,.31,(g,w,h)=>{qogoz(g,w,h);g.fillStyle='#bfe0f2';g.fillRect(10,10,w-20,h*.56);g.fillStyle='#9ccf7c';g.fillRect(10,h*.64,w-20,h*.33);g.fillStyle='#f7c93b';g.beginPath();g.arc(w*.84,h*.22,26,0,7);g.fill();g.strokeStyle='#f7c93b';g.lineWidth=5;for(let i=0;i<9;i++){g.beginPath();g.moveTo(w*.84+Math.cos(i*.7)*34,h*.22+Math.sin(i*.7)*34);g.lineTo(w*.84+Math.cos(i*.7)*48,h*.22+Math.sin(i*.7)*48);g.stroke()}g.fillStyle='#e9a06a';g.fillRect(w*.20,h*.40,w*.30,h*.34);g.fillStyle='#c4503c';g.beginPath();g.moveTo(w*.15,h*.41);g.lineTo(w*.35,h*.18);g.lineTo(w*.55,h*.41);g.fill();g.fillStyle='#7a5238';g.fillRect(w*.31,h*.54,w*.08,h*.20);g.fillStyle='#8fc6e8';g.fillRect(w*.23,h*.48,w*.06,h*.09);g.fillRect(w*.42,h*.48,w*.06,h*.09);gul(g,w*.66,h*.60,15,'#e0567a');gul(g,w*.78,h*.64,13,'#8a62c8')},384,X0+.005,1.66,-2.72,E,0,.62);
    yop(.27,.36,(g,w,h)=>{qogoz(g,w,h,'#fdf6f0');gul(g,w*.30,h*.34,24,'#e0567a');gul(g,w*.56,h*.24,28,'#e98a3c');gul(g,w*.76,h*.40,22,'#7a6bd0');g.fillStyle='#4a86b8';g.beginPath();g.moveTo(w*.30,h*.62);g.lineTo(w*.74,h*.62);g.lineTo(w*.66,h*.92);g.lineTo(w*.38,h*.92);g.fill();g.fillStyle='#fff';for(let i=0;i<4;i++){g.beginPath();g.arc(w*(.40+i*.08),h*.76,5,0,7);g.fill()}},256,X0+.005,1.68,-3.16,E,0,.62);
    yop(.30,.42,(g,w,h)=>{g.fillStyle='#fbfaf5';g.fillRect(0,0,w,h);g.fillStyle='#a8405a';g.fillRect(0,0,w,h*.17);g.fillStyle='#fff';g.textAlign='center';g.font='800 34px Arial';g.fillText('YANVAR',w/2,h*.115);g.font='700 19px Arial';for(let i=0;i<31;i++){g.fillStyle=i%7>4?'#c0304c':'#3a3a42';g.fillText(i+1,w*(.10+(i%7)*.133),h*(.29+(i/7|0)*.145))}g.strokeStyle='rgba(60,50,50,.4)';g.lineWidth=3;g.strokeRect(1,1,w-2,h-2)},288,X1-.005,1.92,-1.55,-E,0,.60);
    // yo'lakdagi katta yozuv, shiftga osilgan ko'rsatkich va gullar
    const yozuv=(w,h,a,b)=>(g,W_,H_)=>{g.fillStyle='#6d3350';g.fillRect(0,0,W_,H_);g.strokeStyle='#e9cf94';g.lineWidth=H_*.028;g.strokeRect(H_*.06,H_*.06,W_-H_*.12,H_-H_*.12);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff6e6';g.font=`800 ${H_*(b?.34:.44)}px Arial`;g.fillText(a,W_/2,H_*(b?.40:.53),W_-H_*.5);if(b){g.fillStyle='#e9cf94';g.font=`700 ${H_*.17}px Arial`;g.fillText(b,W_/2,H_*.73,W_-H_*.5)}};
    const taxta=(w,h,x,y,z,ry,a,b)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(cv(low?768:1280,Math.round((low?768:1280)*h/w),yozuv(w,h,a,b)),{clamp:1}),color:new T.Color(.86,.86,.84)}));m.position.set(x,y,z);m.rotation.y=ry;G.add(m)};
    taxta(2.50,.56,-1.72,2.30,YZ0+.034,0,'AYOLLAR QAMOQXONASI','Bu yerda faqat ayollar saqlanadi');for(const s of[-1,1])taxta(1.5,.36,-3.3+s*.021,2.52,1.5,s*E,'AYOLLAR BO‘LIMI')}
  /* ---------- Yorug'likni hisoblash va yig'ish ---------- */
  const q={},col=new T.Color,buf=m=>q[m]??={p:[],c:[],u:[],i:[]};
  const pish=(ish,buf)=>{for(const e of ish){const[z,m,c]=e,B=buf(m),k=B.p.length/3;col.set(c);
    if(e.length==4){const g=e[3],P=g.attributes.position,N=g.attributes.normal,V=g.attributes.uv;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),w=P.getZ(i),s=soya(z,x,y,w,N.getX(i),N.getY(i),N.getZ(i));B.p.push(x,y,w);B.c.push(col.r*s[0],col.g*s[1],col.b*s[2]);B.u.push(V?V.getX(i):0,V?V.getY(i):0)}const I=g.index;if(I)for(let i=0;i<I.count;i++)B.i.push(k+I.getX(i));else for(let i=0;i<P.count;i++)B.i.push(k+i);g.dispose();continue}
    const[,,,o,u,v,n,uv,st]=e,a=Math.max(1,Math.ceil(Math.hypot(...u)/st)),b=Math.max(1,Math.ceil(Math.hypot(...v)/st));
    for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){// chetdagi nuqta qo'shni devor ichida qolmasin
      const f=i/a,h=j/b,x=o[0]+u[0]*f+v[0]*h,y=o[1]+u[1]*f+v[1]*h,w=o[2]+u[2]*f+v[2]*h,fs=clamp(f,.02/a,1-.02/a),hs=clamp(h,.02/b,1-.02/b),s=soya(z,o[0]+u[0]*fs+v[0]*hs,o[1]+u[1]*fs+v[1]*hs,o[2]+u[2]*fs+v[2]*hs,...n);B.p.push(x,y,w);B.c.push(col.r*s[0],col.g*s[1],col.b*s[2]);B.u.push(...uv(f,h))}
    for(let j=0;j<b;j++)for(let i=0;i<a;i++){const t=k+j*(a+1)+i;B.i.push(t,t+1,t+a+2,t,t+a+2,t+a+1)}}};
  const mesh=(B,m,P=G)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(B.p,3));g.setAttribute('color',new T.Float32BufferAttribute(B.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(B.u,2));g.setIndex(B.i);const o=new T.Mesh(g,MM[m]??=new T.MeshBasicMaterial({vertexColors:true,side:2,...MT[m]}));P.add(o);return o},MM={};
  // eshikning o'zi: ovqat tuynugi bilan. Alohida guruh, ochilib-yopiladi
  const ES=new T.Group;ES.position.set(DX1,0,.20);G.add(ES);{const L=[],o0=ish.length,a=DX0+.01,b=DX1-.0,z0=.17,z1=.225,tx=(DX0+DX1)/2,h0=1.05,h1=1.30;
    const ey=(q,z,n)=>{for(const[u,v,c,d]of[[a,b,0,h0],[a,b,h1,DH],[a,tx-.19,h0,h1],[tx+.19,b,h0,h1]])yuz(q,'esh',W,[u,c,z],[v-u,0,0],[0,d-c,0],[0,0,n],(f,h)=>[n<0?1-(u+f*(v-u)-a)/(b-a):(u+f*(v-u)-a)/(b-a),(c+h*(d-c))/DH],.12)};ey('k',z0,-1);ey('y',z1+YZ0-.225,1);
    for(const[x0,x1,y0,y1]of[[a,a+.012,0,DH],[tx-.19,tx-.178,h0,h1],[tx+.178,tx+.19,h0,h1],[tx-.19,tx+.19,h0-.012,h0],[tx-.19,tx+.19,h1,h1+.012]])quti('k','bo','#3f4c4a',x0,x1,y0,y1,z0,YZ0,{soyasiz:1,tashla:'zZ',st:.2});
    // ko'zcha, qulf, tutqich
    shakl('k','bo','#22282a',sil(.026,.02,0,0,0,14).rotateX(E).translate(tx,1.55,z0-.02));shakl('y','bo','#22282a',sil(.032,.03,0,0,0,14).rotateX(E).translate(tx,1.55,YZ0));quti('k','bo','#2f3837',a+.05,a+.17,.96,1.14,z0-.035,z0,{soyasiz:1,st:.1});quti('y','bo','#2f3837',a+.05,a+.17,.96,1.14,YZ0,YZ0+.05,{soyasiz:1,st:.1});truba('y','bo','#8b8f8c',[a+.11,1.22,YZ0+.06],[a+.11,1.50,YZ0+.06],.012);
    const mine=ish.splice(o0),b2={};pish(mine,m=>b2[m]??={p:[],c:[],u:[],i:[]});for(const m in b2){for(let i=0;i<b2[m].p.length;i+=3){b2[m].p[i]-=DX1;b2[m].p[i+2]-=.20}mesh(b2[m],m,ES)}
    // tuynuk qopqog'i pastga ochiladi
    const TQ=new T.Group;TQ.position.set(tx-DX1,h0,.08);ES.add(TQ);const o1=ish.length;quti('k','bo',TQR,tx-.185,tx+.185,h0,h1,z0+.02,z0+.04,{soyasiz:1,st:.1});truba('k','bo','#2f3837',[tx-.1,h1-.04,z0+.005],[tx+.1,h1-.04,z0+.005],.007);const t2=ish.splice(o1),b3={};pish(t2,m=>b3[m]??={p:[],c:[],u:[],i:[]});for(const m in b3){for(let i=0;i<b3[m].p.length;i+=3){b3[m].p[i]-=tx;b3[m].p[i+1]-=h0;b3[m].p[i+2]-=.28}mesh(b3[m],m,TQ)}ES.userData.tq=TQ}
  ram('k',(DX0+DX1)/2,0,-1);ram('y',(DX0+DX1)/2,YZ0,1);
  pish(ish,buf);let uch=0;for(const m in q){uch+=q[m].i.length/3;mesh(q[m],m)}
  /* ---------- Devordagi mayda narsalar ---------- */
  const yop=(w,h,f,px,x,y,z,ry,rx=0,sh=.5,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(cv(px,Math.round(px*h/w),f),{clamp:1}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,color:new T.Color(sh,sh,sh),...o}));m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');m.renderOrder=1;G.add(m);return m};
  if(ay)devorA();else
  // kunlar sanog'i: har beshinchisi chizib qo'yilgan
  yop(.78,.40,(g,w,h)=>{const r=rng(21);g.lineCap='round';for(let k=0;k<11;k++){const x=20+(k%4)*w*.245,y=16+(k/4|0)*h*.32;for(let i=0;i<5;i++){if(k==10&&i>2)break;for(const[c,o]of[['rgba(20,26,20,.75)',1.6],['rgba(226,228,212,.95)',0]]){g.strokeStyle=c;g.lineWidth=2.6+r();g.beginPath();if(i<4){const X=x+i*17+r()*3;g.moveTo(X+o,y+o);g.lineTo(X+r()*5-2+o,y+h*.23+o)}else{g.moveTo(x-9+o,y+h*.20+o);g.lineTo(x+62+o,y+h*.03+o)}g.stroke()}}}},512,X0+.004,1.18,-2.62,E,0,.42);
  // ichki tartib qoidalari
  yop(.34,.46,(g,w,h)=>{const r=rng(22);g.fillStyle='#e8e2cc';g.fillRect(0,0,w,h);g.fillStyle='#22242a';g.textAlign='center';g.font='800 30px Arial';g.fillText('ICHKI TARTIB',w/2,44,w-40);g.fillText('QOIDALARI',w/2,78,w-40);if(ay){g.font='700 17px Arial';g.fillText('AYOLLAR QAMOQXONASI',w/2,100,w-40)}g.fillStyle='#4a4b50';for(let i=ay?1:0;i<17;i++){const y=112+i*21;g.fillRect(26,y,w-60-r()*90,4)}g.strokeStyle='#8a8570';g.lineWidth=5;g.strokeRect(6,6,w-12,h-12);g.fillStyle='rgba(90,70,30,.18)';g.beginPath();g.arc(w*.8,h*.85,46,0,7);g.fill()},384,-.14,1.62,-.006,Math.PI,0,.46);
  // sochiq
  {const m=yop(.42,.62,(g,w,h)=>{g.fillStyle='#c9c4b2';g.fillRect(0,0,w,h);for(let i=0;i<5;i++){g.fillStyle=i%2?'#8d5a56':'#5d7690';g.fillRect(0,h*.72+i*18,w,8)}for(let x=0;x<w;x+=9){g.fillStyle=`rgba(0,0,0,${.05+.10*Math.abs(Math.sin(x*.05))})`;g.fillRect(x,0,5,h)}},256,X0+.50,1.57,-3.615,0,0,.55,{side:2,transparent:false,depthWrite:true})}
  // kamera raqami eshik tepasida
  const rq=document.createElement('canvas');rq.width=256;rq.height=96;const rt=new T.CanvasTexture(rq);rt.colorSpace=T.SRGBColorSpace;const raqam=n=>{const g=rq.getContext('2d');g.fillStyle='#e9e6da';g.fillRect(0,0,256,96);g.strokeStyle='#23303a';g.lineWidth=6;g.strokeRect(5,5,246,86);g.fillStyle='#1c2730';g.textAlign='center';g.textBaseline='middle';g.font='800 52px Arial';g.fillText(n+'-KAMERA',128,52,226);rt.needsUpdate=true};raqam(1);
  {const m=new T.Mesh(new T.PlaneGeometry(.46,.172),new T.MeshBasicMaterial({map:rt,color:new T.Color(.62,.64,.62)}));m.position.set((DX0+DX1)/2,DH+.2,YZ0+.008);G.add(m);EY.forEach(([x,o],i)=>yop(.46,.172,(g,w,h)=>{g.fillStyle='#e9e6da';g.fillRect(0,0,w,h);g.strokeStyle='#23303a';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#1c2730';g.textAlign='center';g.textBaseline='middle';g.font='800 52px Arial';g.fillText((i+101)+'-KAMERA',w/2,h*.54,w-30)},256,x,DH+.2,o?YZ1-.008:YZ0+.008,o?Math.PI:0,0,.55))}
  // kunduzi derazadan tushgan yorug'lik: poldagi panjara soyasi va havodagi nur
  if(kun||kech){const c=kun?new T.Color(1.0,.97,.86):new T.Color(1.15,.60,.26),k=kun?.62:.42;const f=new T.Mesh(new T.PlaneGeometry(1.5,1.9),new T.MeshBasicMaterial({map:tex(cv(256,320,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.filter='blur(5px)';g.fillStyle='#fff';const B=7,p=34,W2=w-2*p;for(let i=0;i<=B;i++){const x=p+i*W2/(B+1);for(const[a,b]of[[.10,.30],[.33,.52],[.55,.72],[.75,.90]])g.fillRect(x+4,h*a,W2/(B+1)-9,h*(b-a))}}),{clamp:1}),color:c.clone().multiplyScalar(k),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));f.rotation.x=-E;f.position.set(.12,ay?.010:.006,-3.95);f.renderOrder=1;G.add(f);
    const g=new T.BufferGeometry,v=[],u=[],id=[];for(let i=0;i<5;i++){const s=-.42+i*.21,k0=v.length/3;v.push(s-.06,VY0+.06,Z0+.02, s+.06,VY1-.06,Z0+.02, s*1.35+.12+.10,.02,-3.1, s*1.35+.12-.10,.02,-4.8);u.push(0,1,1,1,1,0,0,0);id.push(k0,k0+1,k0+2,k0,k0+2,k0+3)}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(id);const n=new T.Mesh(g,new T.MeshBasicMaterial({map:tex(cv(64,64,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#777');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w,h);const e=g.createLinearGradient(0,0,w,0);e.addColorStop(0,'#000');e.addColorStop(.5,'rgba(0,0,0,0)');e.addColorStop(1,'#000');g.fillStyle=e;g.fillRect(0,0,w,h)}),{clamp:1}),color:c.clone().multiplyScalar(.20),transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:2}));n.renderOrder=3;G.add(n)}
  /* ---------- Odamlar uchun chiroqlar va oyoq ostidagi soya ---------- */
  S.add(new T.HemisphereLight(kun?0xe4ecec:kech?0xf0d8c0:0xd8dcd0,0x57523f,kun?1.25:1.0));for(const[x,y,z,c,i,d]of[[0,2.62,-2.9,0xffeec8,13,7],[-2.2,2.6,1.5,0xe8fff4,11,6],[2.2,2.6,1.5,0xe8fff4,11,6],...(kun||kech?[[0,2.1,-5.5,kun?0xcfe4ff:0xffa860,kun?8:5,5]]:[])]){const l=new T.PointLight(c,i,d,1.6);l.position.set(x,y,z+OZ);S.add(l)}
  const st=tex(cv(64,64,(g,w)=>{const e=g.createRadialGradient(w/2,w/2,2,w/2,w/2,w/2);e.addColorStop(0,'rgba(0,0,0,.78)');e.addColorStop(.55,'rgba(0,0,0,.34)');e.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=e;g.fillRect(0,0,w,w)}),{clamp:1}),sm_=new T.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),sg=new T.PlaneGeometry(.95,.95).rotateX(-E);
  const iz=()=>{const m=new T.Mesh(sg,sm_);m.renderOrder=2;m.visible=false;G.add(m);return m};
  // radio shkalasi: chalayotganda yorishadi
  let RD=null;if(ay){RD=new T.Mesh(new T.PlaneGeometry(.085,.055),new T.MeshBasicMaterial({map:tex(cv(128,84,(g,w,h)=>{g.fillStyle='#f3dda6';g.fillRect(0,0,w,h);g.fillStyle='#4a2c16';for(let i=0;i<13;i++)g.fillRect(8+i*9,i%3?34:22,2,i%3?16:28);g.font='700 15px Arial';g.fillText('FM',8,18);g.fillText('100',90,18);g.fillStyle='#c8281e';g.fillRect(62,14,4,62)}),{clamp:1})}));RD.position.set(HX+.055,.639+.175,RZ+.072);G.add(RD)}
  const radio=y=>{RD?.material.color.setScalar(y?1.5:.34)};radio(0);
  const yoqot=()=>{S.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.parent){o.geometry?.dispose();o.material?.map?.dispose?.();o.material?.dispose?.()}})};
  return{S,G,ES,cols,raqam,iz,yoqot,uch,vaqt,ay,radio}}

// temir eshik yuzi: bo'yalgan po'lat, parchinlar, zang
function eshR(g,w,h,c){const r=rng(17);g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<30;i++){const x=r()*w,y=r()*h,R=30+r()*130,e=g.createRadialGradient(x,y,0,x,y,R);e.addColorStop(0,`rgba(${r()<.5?'20,28,26':'190,204,194'},${r()*.16})`);e.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=e;g.fillRect(0,0,w,h)}
  for(let i=0;i<5200;i++){g.fillStyle=`rgba(${r()<.5?'10,14,13':'226,236,228'},${r()*.10})`;g.fillRect(r()*w,r()*h,1.6,1.6)}
  const chok=(x,y,W,H)=>{g.strokeStyle='rgba(12,18,16,.7)';g.lineWidth=5;g.strokeRect(x,y,W,H);g.strokeStyle='rgba(210,224,216,.22)';g.lineWidth=2;g.strokeRect(x+4,y+4,W,H)};chok(26,26,w-52,h*.33);chok(26,h*.62,w-52,h*.33);
  for(const y of[14,h-14])for(let x=16;x<w;x+=36){g.fillStyle='rgba(10,14,13,.6)';g.beginPath();g.arc(x+1.5,y+1.5,6,0,7);g.fill();g.fillStyle='#7d918b';g.beginPath();g.arc(x,y,5,0,7);g.fill()}for(const x of[13,w-13])for(let y=50;y<h-30;y+=40){g.fillStyle='rgba(10,14,13,.6)';g.beginPath();g.arc(x+1.5,y+1.5,6,0,7);g.fill();g.fillStyle='#7d918b';g.beginPath();g.arc(x,y,5,0,7);g.fill()}
  for(let i=0;i<70;i++){g.strokeStyle=`rgba(${r()<.45?'116,64,34':'198,210,202'},${.10+r()*.32})`;g.lineWidth=.8+r()*1.6;const x=r()*w,y=r()*h,a=r()*6.3,l=6+r()*46;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  for(let i=0;i<13;i++){const x=r()*w,y=h-r()*r()*190,l=20+r()*60,q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,'rgba(126,66,30,.55)');q.addColorStop(1,'rgba(126,66,30,0)');g.fillStyle=q;g.fillRect(x,y,3+r()*8,l)}}

export function makeQamoq(D){
  const{ren,rpass,cam,hero,F,snd,toast,$,keys,inp,low,scene,net,gapir,gapda,jim,OV}=D,X={on:false,act:null,b:null,K:null,kam:0,joy:0,eshik:[0,0]},C={x:0,z:-1.4,h:-E,v:0};
  // nazoratchi: erkaklar qamoqxonasida erkak (ovozi bor), ayollarnikida ayol (gapirmaydi, xabari ekranda chiqadi). Hofiz faqat erkaklar kamerasida
  const NZ=[];let naz=null,hof=null,izH=null,izN=null,izG=null;const nazOl=ay=>{const n=NZ[ay]??=ay?nazoratchiAyol():makePerson({officer:1,vest:0,skin:'#b8835f'});n.userData.nb=1;n.visible=false;return n};
  const set=(m,x,z,h,y=.004)=>{m.rotation.order='XYZ';m.position.set(x,y,z+OZ);m.rotation.set(0,-h,0)};
  // karavotda chalqancha yotish: boshi deraza tomonda
  const yotqiz=(m,j,dt)=>{const[x,y]=KAR[j];m.rotation.order='YXZ';m.rotation.set(0,-E,E*.985);m.position.set(x,y+.13,-3.93+OZ);m.userData.pose('lie',0,dt)};
  const sahna=()=>{const v=D.vaqt(),ay=D.ayol?.()?1:0;if(X.K?.vaqt==v&&X.K.ay==ay)return X.K;naz?.removeFromParent();hof?.removeFromParent();X.K?.yoqot();/* ikkita qamoqxona bir vaqtda xotirada turmasin */X.ay=ay;X.K=kameraYasa(low,v,ay);naz=nazOl(ay);X.K.S.add(naz);izH=X.K.iz();izN=X.K.iz();
    if(!ay){hof??=makeHofiz(low);X.K.S.add(hof);izG=X.K.iz();izG.visible=true;izG.scale.setScalar(1.25);izG.position.set(HX,.006,HZ+.12);set(hof,HX,HZ,E)}return X.K};X.sahna=sahna;
  /* ---------- Tovushlar: temir eshik, qulf, kalitlar ---------- */
  const temir=(k=1)=>{snd.burst(95,.7,.75*k,.42,'lowpass');snd.burst(420,1.4,.40*k,.22);for(const[f,l,v]of[[173,.9,.13],[291,.7,.09],[466,.5,.06],[803,.34,.04],[1270,.2,.025]])snd.tone(f*(.98+Math.random()*.04),0,l*(.6+.6*k),v*k,'triangle')},qulf=()=>{for(const t of[0,.16])snd.tone(1450-t*900,t,.05,.10,'square');setTimeout(()=>snd.burst(620,2,.38,.09),170)},kalit=()=>{for(let i=0;i<7;i++)snd.tone(2600+Math.random()*2200,i*.07+Math.random()*.03,.07,.035,'triangle')},girch=()=>{for(let i=0;i<6;i++)snd.tone(210+i*22+Math.random()*30,i*.14,.18,.030,'sawtooth')},taq=()=>{for(let i=0;i<4;i++)setTimeout(()=>{snd.burst(150,.9,.55,.14,'lowpass');snd.tone(232,0,.25,.05,'triangle')},i*190)};
  /* ---------- Kamera va karavot tanlash. Server alohida joy ajratmaydi: hamma bir xil qoida bilan tanlaydi, kim avval joylashgan bo'lsa o'sha qoladi ---------- */
  const DS=new Map;// kameradoshlar: id -> {m, iz}
  const boshqalar=()=>net.on?[...net.pl.values()].filter(p=>p.kl&&p.kl[0]==34&&kamera(p.b[p.b.length-1].x,p.b[p.b.length-1].z)==X.kam):[];
  // har kim faqat o'z qamoqxonasidagi kameralardan tanlaydi
  const bosh=()=>X.ay?AYQ:0,tanla=(bundan=-1)=>{const m=new Map,B=bosh();for(const p of net.hamma())if(p.id!=net.id){const k=kamera(p.x,p.z);if(k>=B&&k<B+AYQ)m.set(k,(m.get(k)||0)+1)}let b=-1,n=0;for(const[k,v]of m)if(k!=bundan&&v<SIG&&(v>n||v==n&&k<b)){b=k;n=v}if(b>=0)return b;let k=B;while(k==bundan||m.has(k))k++;return k};
  const joyla=k=>{X.kam=k;X.eshik=QJ(k);X.eski=0;X.kt=0;X.K.raqam(k%AYQ+1)};
  function tartib(dt){X.kt+=dt;if((X.tt=(X.tt||0)-dt)>0||!net.on)return;X.tt=.4;const L=boshqalar();
    // aloqa endi ulandi: bo'sh kamerada yolg'iz bo'lsam, odam bor kameraga o'taman
    if(!X.xar&&net.far){X.xar=1;if(!L.length&&!X.eski){const k=tanla();if(k!=X.kam)return joyla(k)}}
    const old=p=>(p.kl[8]?1:0)-(X.eski?1:0)||(net.id-p.id),oldin=L.filter(p=>old(p)>0);
    if(oldin.length>=SIG){joyla(tanla(X.kam));X.yot=X.otir=null;toast('Kamera to‘lib qoldi, sizni boshqa kameraga o‘tkazishdi.');return}
    const band=new Set(oldin.map(p=>p.kl[7]|0));if(band.has(X.joy)){X.joy=[0,1,2,3].find(j=>!band.has(j))??0;if(X.yot)X.yot=null}
    if(X.kt>3&&(X.xar||!net.enabled))X.eski=1}
  /* ---------- Qo'shiq: kameradagilarning hammasida bir vaqtda, soat bo'yicha ketadi. X.q - boshlangan payti ----------
     Boshlangan vaqt o'yinchi belgisida uzatiladi (360 soniyalik aylanada), server hech narsa bilmaydi.
     Qaysi qo'shiqligi belgining burchak o'rnida: 1, 2, 3 - hozir aytilayotgani, -1, -2, -3 - oxirgi eshitgani (eski sahifalar bu o'rinni o'qimaydi).
     Navbat: har safar keyingisi, ketma-ket bir xili ham, kameradoshlar hozirgina eshitgani ham takrorlanmaydi. Oxirgisi qurilmada saqlanadi */
  const hoz=()=>performance.now()/1000,kuy=()=>X.q&&(X.st=='ich'||X.st=='suh'&&X.k==6),ch=t=>(t%360+360)%360;
  const N=QOSH.length;X.i=0;try{X.oxi=parseInt(localStorage.getItem('nd_hofiz'))}catch{}if(!(X.oxi>=0&&X.oxi<N))X.oxi=Math.random()*N|0;
  const qi=p=>{const i=Math.round(p.kl[5]||0)-1;return i>0&&i<N?i:0},keyingi=()=>{const b=new Set(boshqalar().map(p=>-Math.round(p.kl[5]||0)-1));for(let k=1;k<N;k++){const i=(X.oxi+k)%N;if(!b.has(i))return i}return(X.oxi+1)%N};
  const boshla=(i=keyingi(),t0=hoz())=>{X.q=t0;X.ol=1;X.i=X.oxi=i;try{localStorage.setItem('nd_hofiz',i)}catch{}D.hofiz.hofizOl(QU(i));if(hoz()-t0<2)toast(QOSH[i].n)},toxta=()=>{X.yoq=X.q;X.q=0;D.hofiz.hofiz(-1)};
  function qoshiq(dt){const t=hoz();
    if(net.on)for(const p of boshqalar()){const v=p.kl[6]||0,i=qi(p),k=v>0?v+i*10:0;if(p.qx===k)continue;p.qx=k;if(!k)continue;const el=ch(t+net.off/1000-(v-.1)*100),s=t-el;/* ikki kishi bir paytda boshqa-boshqa qo'shiq so'rasa, oldin kirganiniki qoladi */if(el<QOSH[i].d-3&&(!X.q||s>=X.q+2||i!=X.i&&s>X.q-2&&p.id<net.id)&&!(X.yoq&&Math.abs(s-X.yoq)<2))boshla(i,s)}
    // oldindan faqat navbatdagi bitta qo'shiq yuklanadi, kameradoshlarniki ma'lum bo'lgach
    if(X.q)D.hofiz.hofizOl(QU(X.i));else if(!X.ol&&X.t>2.5){X.ol=1;D.hofiz.hofizOl(QU(keyingi()))}
    if(X.q&&t-X.q>=QOSH[X.i].d){X.yoq=X.q;X.q=0;D.hofiz.hofiz(-1)}
    // suhbat, nazoratchi yoki kameradosh gapirsa, qo'shiq pasayadi
    if(kuy()){let g=0;for(const p of net.pl.values())if(p.kd&&p.talk&&!net.muted.has(p.id)){g=1;break}X.gt=g?t+.9:X.gt||0;D.hofiz.hofiz(t-X.q,OV.now||gapda()?.22:t<X.gt?.30:1)}else D.hofiz.hofiz(-1);
    // hofizning o'zi: yaqin turgan odamga qaraydi
    X.K.radio(kuy());if(X.ay)return;
    const a=Math.atan2(C.z-HZ,C.x-HX),qr=clamp(Math.atan2(Math.sin(E-a),Math.cos(E-a)),-1.1,1.1);hof.userData.hofiz(X.gp?'gap':kuy()?'chal':'kut',dt,X.q?t-X.q:0,qr,X.otir||X.yot,QOSH[X.i].z)}
  X.belgi=m=>{const k=kuy(),e=maxsus(34,m.x,m.z,0,k?ch(X.q+(net.on?net.off/1000:0))/100+.1:0,X.joy,X.eski?1:0);e[5]=k?X.i+1:-X.oxi-1;return e};
  X.holat=()=>{const u=hero.userData;if(X.st=='yol'&&X.t<8.4)return{x:.8,z:1.2,h:-E,v:0,o:'idle',i:0};if(X.yot)return{x:KAR[X.joy][0],z:-4.6,h:E,v:0,o:'yot',i:0};return{x:C.x,z:C.z,h:C.h,v:X.otir?0:C.v,o:X.otir?'sit':u.ps,i:0}};
  X.dost=(p,dt)=>{const l=p.b[p.b.length-1],T_=p.tag;if(!p.kl||kamera(l.x,l.z)!=X.kam){p.kd?.yo();p.kd=null;T_.visible=false;return}
    const x=p.x-X.eshik[0],z=p.z-X.eshik[1],o=p.o||'idle',v=Math.abs(p.v||0),j=clamp(p.kl[7]|0,0,3);if(z>.1){T_.visible=false;if(p.kd)p.kd.m.visible=p.kd.iz.visible=false;return}
    let d=p.kd;if(!d){const m=qahramon(D.rang(p.id),X.ay?2:1),iz=X.K.iz();m.userData.giveTel();X.K.S.add(m);d=p.kd={m,iz,yo(){DS.delete(p.id);m.removeFromParent();m.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});iz.removeFromParent();p.tag.removeFromParent();if(X.on&&X.st=='ich'&&d.k&&net.on)toast(`${p.n} kameradan chiqdi`)}};DS.set(p.id,d);if(X.st=='ich'&&X.t>3){d.k=1;temir(.7);toast(`${p.n} kamerangizga keldi`);if(!X.ay&&!gapda()&&X.t>12)gapir([QAM.yangi],{fx:'xona',w:.5})}else setTimeout(()=>d.k=1,1500)}
    d.m.visible=true;let hy=1.93;if(o=='yot'){yotqiz(d.m,j,dt);d.iz.visible=false;hy=KAR[j][1]+.55}else{set(d.m,x,z,p.h);d.m.userData.pose(o=='jump'||o=='sit'||o=='beg'||o=='wave'||o=='text'||o=='phone'?o:v>.25?'walk':'idle',v,dt);d.iz.visible=true;d.iz.position.set(x,.007,z);if(o=='sit')hy=1.5}
    d.x=x;d.z=z;d.o=o;const bz=o=='yot'?-5.3:z,bx=o=='yot'?KAR[j][0]:x,R=Math.hypot(cam.position.x-bx,cam.position.y-hy,cam.position.z-bz-OZ),s=Math.max(.13,R/17);if(T_.parent!=X.K.S)X.K.S.add(T_);T_.visible=X.st!='yol';T_.material.depthTest=false;T_.position.set(bx,Math.min(2.75,hy+.49*s),bz+OZ);T_.scale.set(2.7*s,1.316*s,1)};
  /* ---------- Kirish va chiqish ---------- */
  // kirib: 1 - suddan, nazoratchi olib keladi; 0 - o'yinga qayta kirdi, muddat davom etyapti
  X.enter=kirib=>{const K=sahna();X.on=true;X.t=0;X.st=kirib?'yol':'ich';X.sh=0;X.k=0;X.yot=X.otir=null;X.eski=0;X.xar=net.on&&net.far?1:0;X.tuy=0;X.bir=0;X.gp=0;X.q=X.yoq=0;for(const p of net.pl.values())p.qx=undefined;X.ol=0;X.cool=3;X.mt=0;X.w0=X.n0=null;X.joy=Math.random()*4|0;joyla(net.on?tanla():bosh());
    Object.assign(C,kirib?{x:-5.4,z:1.35,h:0,v:0}:{x:.55,z:-2.6,h:E,v:0});F.cy=kirib?-E:-E;F.vy=0;F.lt=0;X.snap=1;K.ES.rotation.y=0;K.ES.userData.tq.rotation.x=0;
    K.S.environment=scene.environment;K.S.environmentIntensity=.10;rpass.scene=K.S;ren.toneMappingExposure=1;K.S.add(hero);hero.visible=true;hero.rotation.set(0,0,0);naz.visible=!!kirib;document.body.classList.add('klub');document.body.classList.toggle('cine',!!kirib);if(!X.ay){OV.pre(QAM);OV.pre(HOF)}
    if(!kirib){C.h=-E;if(!X.ay)gapir([QAM.qayt],{fx:'xona',w:.9});X.tuy=4.5}X.step(.016)};
  X.end=()=>{if(!X.on)return;X.on=false;jim();X.q=0;D.hofiz.hofiz(-1);for(const p of net.pl.values())if(p.kd){p.kd.k=0;p.kd.yo();p.kd=null}hero.rotation.set(0,0,0);hero.rotation.order='XYZ';hero.position.y=0;rpass.scene=scene;ren.toneMappingExposure=D.exp();scene.add(hero);document.body.classList.remove('klub','cine');$('say').hidden=true;D.yoz('','');D.out(X.ozod?1:0);X.ozod=0};
  // muddat ichida personaj almashsa (akkauntdagi tanlov kech kelsa), darrov o'z qamoqxonasiga o'tadi
  X.almash=()=>{if(!X.on||X.K.ay==(D.ayol?.()?1:0))return;jim();D.hofiz.hofiz(-1);for(const p of net.pl.values())if(p.kd){p.kd.k=0;p.kd.yo();p.kd=null}$('say').hidden=true;sahna();X.enter(0)};
  const chiqar=()=>{X.gp=0;X.q=0;X.st='chiq';X.t=0;X.k=0;X.w=[C.x,C.z,C.h];X.yot=X.otir=null;X.act=X.b=null;document.body.classList.add('cine');naz.visible=true;kalit();if(!$('dlg').hidden)$('dlg').hidden=true};
  const mv=(m,w,x,z,v,dt,ps='walk')=>{const dx=x-w[0],dz=z-w[1],d=Math.hypot(dx,dz);if(d<.05)return true;const k=Math.min(d,v*dt),h=Math.atan2(dz,dx);w[0]+=dx/d*k;w[1]+=dz/d*k;w[2]+=Math.atan2(Math.sin(h-w[2]),Math.cos(h-w[2]))*Math.min(1,dt*9);set(m,w[0],w[1],w[2]);m.userData.pose(ps,v,dt);return false};
  const bur=(w,h,dt,k=7)=>{w[2]+=Math.atan2(Math.sin(h-w[2]),Math.cos(h-w[2]))*Math.min(1,dt*k)};
  const taqil=()=>{if(X.cool>0)return;X.cool=7;taq();X.tuy=5.2;if(X.ay){X.tn=((X.tn??0)+1)%2;setTimeout(()=>X.on&&X.st=='ich'&&toast(['Nazoratchi: muddatingiz tugagach, eshikni o‘zim ochaman.','Nazoratchi: biroz sabr qiling, vaqtingiz o‘tyapti.'][X.tn]),900);return}X.tn=((X.tn??(Math.random()*3|0))+1)%QAM.taq.length;setTimeout(()=>{if(X.on&&X.st=='ich')gapir([QAM.taq[X.tn]],{fx:'xona',w:.2})},1300)};
  const cp=new T.Vector3,ct=new T.Vector3,CP=new T.Vector3,CT=new T.Vector3,qoy=fov=>{cp.z+=OZ;ct.z+=OZ;cam.position.copy(cp);cam.up.set(0,1,0);cam.lookAt(ct);CP.copy(cp);CT.copy(ct);if(cam.fov!=fov){cam.fov=fov;cam.updateProjectionMatrix()}};
  const qad=(i,t,f)=>{if(X.k==i&&X.t>=t){X.k++;f()}};
  function yolak(dt,pt){if(X.t<.05)X.w0=null;const t=X.t,ES=X.K.ES,w=X.w0??=[-5.4,1.35,0],n=t<.05?X.n0=[-5.9,1.5,0]:X.n0;
    qad(0,.3,()=>X.ay||gapir([QAM.tur],{fx:'xona',w:2.4}));qad(1,5.0,kalit);qad(2,5.8,qulf);qad(3,6.1,girch);qad(4,7.2,()=>X.ay||gapir([QAM.kir],{fx:'xona'}));qad(5,10.0,()=>{temir(1.1);snd.door(0)});qad(6,10.5,qulf);
    if(t<4.35){mv(hero,w,.02,1.35,1.28,dt,'cuff');n[0]=w[0]-(X.ay?.62:.46);n[1]=w[1]+(X.ay?.30:.14);n[2]=w[2];set(naz,...n);naz.userData.pose(X.ay?'walk':'hold',1.28,dt)}
    else if(t<7.3){if(mv(hero,w,X.ay?-.30:-.12,X.ay?1.12:.86,.9,dt,'cuff')||t>5.2){bur(w,X.ay?-.35:-E,dt);set(hero,...w);hero.userData.pose('cuff',0,dt)}if(mv(naz,n,.62,1.12,1.3,dt)){bur(n,-E,dt);set(naz,...n);naz.userData.pose(t<6.4?'hold':'idle',0,dt)}}
    else{if(t<8.0){mv(hero,w,.80,1.05,1.0,dt,'cuff')}else if(t<10){if(mv(hero,w,.80,-1.35,1.35,dt,t<8.6?'cuff':'walk')){set(hero,...w);hero.userData.pose('idle',0,dt)}}else{bur(w,-E,dt,3);set(hero,...w);hero.userData.pose('idle',0,dt)}if(mv(naz,n,-.45,1.25,1.2,dt)){bur(n,-.75,dt);set(naz,...n);naz.userData.pose(t<9.4?'point':'idle',0,dt)}}
    ES.rotation.y=1.62*sm(6.1,7.2,t)*(1-sm(9.3,10,t));izN.visible=true;izN.position.set(n[0],.007,n[1]);C.x=w[0];C.z=w[1];C.h=w[2];
    if(t<4.35){cp.set(w[0]+(pt?3.4:2.7),1.62,2.15);ct.set(w[0]-.3,1.22,1.36);qoy(pt?56:46)}else if(t<8.15){cp.set(pt?1.9:2.9,1.68,2.45);ct.set(.25,1.12,.35);qoy(pt?66:52)}else{const k=(t-8.15)*.05;cp.set(-.95+k,1.72,-4.35);ct.set(.72,1.12,.1);qoy(pt?66:50)}
    X.act=t<9.2?{t:'O‘tkazib yuborish',f:()=>{jim();X.t=9.25;X.k=5;X.w0=[.8,-1.3,-E];X.n0=[-.45,1.25,-.75]}}:null;
    if(t>11){X.st='suh';X.t=0;X.k=0;X.gp=0;X.snap=1;naz.visible=izN.visible=false;ES.rotation.y=0;Object.assign(C,{x:w[0],z:w[1],h:-E,v:0});F.cy=-E;X.w0=X.n0=null;X.w=[w[0],w[1],-E];X.t2=null}}
  // ayollar kamerasi: radioni o'zi yoqadi
  const chert=()=>{snd.tone(1900,0,.03,.07,'square');snd.burst(1500,2,.16,.05)};
  function radioYoq(dt,pt){const t=X.t,w=X.w,tugat=()=>{if(X.st!='suh')return;X.st='ich';X.t=0;X.snap=0;F.cy=-E;F.vy=0;document.body.classList.remove('cine');if(!X.q)boshla();const m=DS.size;if(net.enabled&&m)setTimeout(()=>X.on&&X.st=='ich'&&toast(`Kamerada yana ${m} kishi bor. Gaplashish uchun mikrofonni yoqing.`),3200)};
    const yo=mv(hero,w,...(w[1]>-3.2?[.35,-3.3]:[.02,RZ+.68]),1.35,dt)&&w[1]<-3.5;if(yo){bur(w,-E,dt);set(hero,...w);hero.userData.pose(X.k<2?'ber':'idle',0,dt);X.t2??=t}else X.t2=null;C.x=w[0];C.z=w[1];C.h=w[2];C.v=yo?0:1.35;
    if(yo&&X.k<6&&t>X.t2+.9){X.k=6;X.t3=t;if(!X.q){chert();boshla()}}
    if(X.k==6&&t>X.t3+4||t>15)return tugat();
    if(X.k<6){const k=Math.min(1,t/5)*.12;cp.set(-.62+k,1.60,pt?-1.9:-2.5);ct.set(.16,1.0,-5.0);qoy(pt?64:50)}else{const k=(t-X.t3)*.03;cp.set(-1.08+k,1.46,-4.46);ct.set(.02,1.12,-5.06);qoy(pt?76:62)}
    X.act={t:'O‘tkazib yuborish',f:tugat}}
  /* ---------- Hofiz bilan suhbat: nega kelganini so'raydi, qahramon javob beradi va qo'shiq so'raydi ---------- */
  function suhbat(dt,pt){const t=X.t,w=X.w,on=D.jami()>7*60e3,ay=(l,f)=>gapir([l],{fx:'xona',w:.25,g:.35,cb:()=>{if(X.on&&X.st=='suh')f()}});
    const yo=mv(hero,w,.80,-3.72,1.35,dt);if(yo){bur(w,Math.atan2(HZ-w[1],HX-w[0]),dt);set(hero,...w);hero.userData.pose(X.k==3||X.k==4?'gap':'idle',0,dt)}C.x=w[0];C.z=w[1];C.h=w[2];C.v=yo?0:1.35;
    const tugat=()=>{if(X.st!='suh')return;X.gp=0;X.st='ich';X.t=0;X.snap=0;F.cy=-E;F.vy=0;document.body.classList.remove('cine');if(!X.q)boshla();const m=DS.size;if(net.enabled&&m)setTimeout(()=>X.on&&X.st=='ich'&&toast(`Kamerada yana ${m} kishi bor. Gaplashish uchun mikrofonni yoqing.`),3200)};
    qad(0,1.5,()=>{X.gp=1;ay(HOF.sav,()=>{X.gp=0;X.k=2;X.t2=X.t})});if(X.k==2&&t>X.t2+.25){X.k=3;ay(on?HOF.on:HOF.bes,()=>{X.k=4;X.t2=X.t;ay(HOF.qosh,()=>{X.k=5;X.t2=X.t})})}
    if(X.k==5&&t>X.t2+.4){X.k=6;X.t2=X.t;if(!X.q)boshla()}
    if(X.k==6&&t>X.t2+4.6)return tugat();
    // tovush yuklanmay qolsa ham sahna turib qolmaydi
    if(t>30)return tugat();
    if(X.k<2){const k=Math.min(1,t/5)*.12;cp.set(-.40+k,1.62,pt?-1.9:-2.35);ct.set(.22,1.04,-4.95);qoy(pt?64:50)}else if(X.k==6){const k=(t-X.t2)*.03;cp.set(-.62+k,1.36,pt?-3.0:-3.42);ct.set(.08,.98,-5);qoy(pt?60:44)}else{cp.set(-.42,1.42,pt?-5.1:-4.95);ct.set(.74,1.38,-3.74);qoy(pt?66:52)}
    X.act={t:'O‘tkazib yuborish',f:()=>{jim();tugat()}}}
  function chiqish(dt,pt){const t=X.t,ES=X.K.ES,w=X.w;qad(0,.7,qulf);qad(1,.9,girch);qad(2,1.5,()=>X.ay?toast('Muddatingiz tugadi, ozodsiz.'):gapir([QAM.chiq],{fx:'xona'}));ES.rotation.y=1.62*sm(.9,2.0,t);const n=[.05,1.05,-E+.5];set(naz,...n);naz.userData.pose(t>1.4&&t<4?'point':'idle',0,dt);izN.visible=true;izN.position.set(n[0],.007,n[1]);
    const yo=t>2.4&&(w[1]<-1.4?mv(hero,w,.4,-1.35,1.3,dt):mv(hero,w,.80,.95,1.3,dt));if(t<=2.4||yo){bur(w,Math.atan2(.5-w[1],.8-w[0]),dt);set(hero,...w);hero.userData.pose('idle',0,dt)}C.x=w[0];C.z=w[1];C.h=w[2];
    cp.set(-1.0,1.72,-4.0);ct.set(.70,1.10,0);qoy(pt?66:52);const ov=X.ay?0:OV.len(QAM.chiq)+2;if(t>Math.max(5.2,Math.min(9,ov))&&!X.sh){X.sh=1;$('fade').classList.add('on');setTimeout(()=>{X.sh=0;X.ozod=1;X.end();$('fade').classList.remove('on')},650)}}
  X.chiqar=chiqar;X.C=C;X.DS=DS;
  X.step=dt=>{X.t+=dt;const pt=innerWidth<innerHeight,dlg=!$('dlg').hidden,ES=X.K.ES,TQ=ES.userData.tq,q=D.qoldi();X.act=X.b=null;hero.visible=true;
    if(X.st!='yol'||X.t>3)tartib(dt);
    D.yoz(`${X.ay?'Ayollar qamoqxonasi, ':''}${X.kam%AYQ+1}-kamera`,X.st=='chiq'?'Muddat tugadi':`Ozod bo‘lishga ${daq(q)} qoldi`);
    if(X.st=='yol')yolak(dt,pt);
    else if(X.st=='suh')X.ay?radioYoq(dt,pt):suhbat(dt,pt);
    else if(X.st=='chiq')chiqish(dt,pt);
    qoshiq(dt);izH.visible=!X.yot;izH.position.set(C.x,.007,C.z);
    X.cool-=dt;X.tuy=Math.max(0,X.tuy-dt);{const k=sm(0,.3,X.tuy)*(X.tuy>4.6?0:1);TQ.rotation.x+=((k?1.45:0)-TQ.rotation.x)*Math.min(1,dt*9);const bor=X.st=='ich'&&X.tuy>0;if(X.st=='ich'){naz.visible=bor;if(bor){set(naz,.80,.98,-E);naz.userData.pose('idle',0,dt);naz.position.y=-.46}}}
    if(X.st!='ich')return;naz.position.y=naz.visible?naz.position.y:0;
    if(q<=0)return chiqar();
    if(q<60e3&&!X.bir&&D.jami()>90e3){X.bir=1;X.tuy=4.5;X.ay?toast('Nazoratchi: bir daqiqadan keyin ozod bo‘lasiz.'):gapir([QAM.bir],{fx:'xona'})}
    /* yurish */
    const jm=Math.hypot(inp.jx||0,inp.jy||0),js=jm>.12,f=js?-(inp.jy||0):(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=js?inp.jx||0:(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),yur=(f||r)&&!dlg;
    const tur=()=>{const j=X.otir||X.yotJ;X.otir=null;X.yot=null;if(j){C.x=j[0]+Math.cos(j[2])*(j[3]?.62:-.62);C.z=j[1];C.h=j[2]}hero.rotation.order='XYZ';X.snap=1};
    if((X.otir||X.yot)&&yur&&(X.mt+=dt)>.25){X.mt=0;tur()}
    if(!X.otir&&!X.yot){X.mt=0;C.v+=((yur?js?.8+jm*.7:1.45:0)-C.v)*Math.min(1,dt*8);if(yur){const w=F.cy+Math.atan2(r,f);C.h+=Math.atan2(Math.sin(w-C.h),Math.cos(w-C.h))*Math.min(1,dt*9)}F.lt=(F.lt||0)-dt;if(yur&&F.lt<0&&f>=0)F.cy+=Math.atan2(Math.sin(C.h-F.cy),Math.cos(C.h-F.cy))*Math.min(1,dt*1.6);
      C.x+=Math.cos(C.h)*C.v*dt;C.z+=Math.sin(C.h)*C.v*dt;const R=.24;for(let i=0;i<3;i++)for(const c of X.K.cols){const a=C.x-c[0]+R,b=c[1]+R-C.x,d=C.z-c[2]+R,e=c[3]+R-C.z;if(a>0&&b>0&&d>0&&e>0){const m=Math.min(a,b,d,e);if(m==a)C.x-=a;else if(m==b)C.x+=b;else if(m==d)C.z-=d;else C.z+=e}}
      for(const d of DS.values()){if(d.o=='yot'||d.x===undefined)continue;const dx=C.x-d.x,dz=C.z-d.z,l=Math.hypot(dx,dz);if(l<.46&&l>.001){C.x+=dx/l*(.46-l);C.z+=dz/l*(.46-l)}}C.x=clamp(C.x,X0+R,X1-R);C.z=clamp(C.z,Z0+R,-R);
      set(hero,C.x,C.z,C.h);hero.userData.pose(C.v>.25?'walk':'idle',C.v,dt)}
    else if(X.otir){C.v=0;[C.x,C.z,C.h]=X.otir;set(hero,C.x,C.z,C.h);hero.userData.pose('sit',0,dt)}
    else{C.v=0;yotqiz(hero,X.joy,dt)}
    /* harakatlar */
    const band=j=>[...DS.values()].some(d=>d.o=='sit'&&Math.hypot(d.x-j[0],d.z-j[1])<.38||d.o=='yot'&&j[3]&&d.m.position.y<1&&Math.sign(d.m.position.x)==Math.sign(j[0]));
    const mik=net.on&&!net.live&&DS.size?{t:'Mikrofonni yoqish',f:()=>D.mik()}:null;
    if(X.yot){X.act={t:'Turish',f:tur};X.b=mik}
    else if(X.otir){X.act={t:'Turish',f:tur};X.b=X.otir[3]?{t:'Yotish',f:()=>{X.yotJ=X.otir;X.otir=null;X.yot=1;X.snap=1;F.cy=E;F.vy=.1}}:mik}
    else{const s=JOY.filter(j=>!band(j)).map(j=>[Math.hypot(C.x-j[0]-Math.cos(j[2])*(j[3]?.5:-.45),C.z-j[1]),j]).sort((a,b)=>a[0]-b[0])[0];if(Math.hypot(C.x-.8,C.z+.35)<.75)X.act={t:'Eshikni taqillatish',f:taqil};else if(X.ay?Math.hypot(C.x-HX,(C.z-RZ-.75)*.8)<.80:0)X.act=X.q?{t:'Radioni o‘chirish',f:()=>{chert();toxta()}}:{t:'Radioni yoqish',f:()=>{X.yoq=0;for(const p of net.pl.values())p.qx=undefined;chert();if(!boshqalar().some(p=>p.kl[6]>0))boshla()}};else if(!X.ay&&Math.hypot(C.x-HX,(C.z-HZ-1.0)*.8)<.90)X.act=X.q?{t:'Qo‘shiqni to‘xtatish',f:toxta}:{t:'Qo‘shiq so‘rash',f:()=>{if(gapda())return;X.yoq=0;for(const p of net.pl.values())p.qx=undefined;if(!boshqalar().some(p=>p.kl[6]>0))D.hofiz.hofizOl(QU(keyingi()));gapir([HOF.qosh],{fx:'xona',cb:()=>{if(X.on&&X.st=='ich'&&!X.q)boshla()}})}};else if(s&&s[0]<.8)X.act={t:'O‘tirish',f:()=>{X.otir=s[1];X.snap=1;F.cy=s[1][2];F.vy=0;F.lt=3}};X.b=mik}
    /* kamera */
    if(X.yot){const[x,y]=KAR[X.joy],cv=Math.cos(F.vy||0);cp.set(x-Math.sign(x)*.10,y+.36,-5.25+OZ);ct.set(cp.x+Math.cos(F.cy)*cv,cp.y+Math.sin(F.vy||0),cp.z+Math.sin(F.cy)*cv);hero.visible=false;CP.copy(cp);CT.copy(ct)}
    else{const ca=Math.cos(F.cy),sa=Math.sin(F.cy),yo=X.otir?.62:1,sol=(x,z)=>{for(const c of X.K.cols)if(c[4]>1.7&&x>c[0]-.1&&x<c[1]+.1&&z>c[2]-.1&&z<c[3]+.1)return 1;return 0};let d=.06;for(;d<(X.otir?2.6:1.95);d+=.08)if(sol(C.x-ca*(d+.08)-sa*.18,C.z-sa*(d+.08)+ca*.18))break;const yq=d<.7,vy=F.vy||0,tez=performance.now()-(F.ms??-1e4)<300;if(yq){d=X.otir?-.06:-.04}
      cp.set(C.x-ca*d-(yq?0:sa*.18),clamp((yq?X.otir?1.20:1.62:1.50+d*.10)-(yq?0:d*Math.sin(vy)),.5,2.5),C.z-sa*d+(yq?0:ca*.18)+OZ);ct.set(C.x+ca*2.2,(yq?cp.y-.12:1.22*(X.otir?.86:1))+(vy>0?vy*3.4:yq?vy*2.4:0),C.z+sa*2.2+OZ);const k=X.snap?1:1-Math.exp(-dt*(tez?26:11));CP.lerp(cp,k);CT.lerp(ct,k==1?1:1-Math.exp(-dt*(tez?32:14)));hero.visible=Math.hypot(CP.x-C.x,CP.z-OZ-C.z)>.58}
    X.snap=0;cam.position.copy(CP);cam.up.set(0,1,0);cam.lookAt(CT);const fov=pt?78:68;if(cam.fov!=fov){cam.fov=fov;cam.updateProjectionMatrix()}};
  return X}
