import * as T from 'three';
import {ROADS as RD1,JUNC as JN1,BLD as BD1,BOZOR,PBLD,PARK,RES,LOT,RAIL} from './data.js';
import {ROADS2,BLD2,JUNC2,HX,SOY,HOTEL} from './chorsu_data.js';
import {buildChorsu} from './chorsu.js';
const ROADS=[...RD1,...ROADS2],JUNC=[...JN1,...JUNC2],BLD=[...BD1,...BLD2.map(b=>[b[0],b[1],b[2],b[3],b[4]*180/Math.PI])];
import {Buf,Tiles,tile,U,lit,std,cv,tex,rng,lerp,clamp,sm} from './util.js';
import {glowTex} from './car.js';
import {buildPark} from './park.js';
import {buildStation} from './vokzal.js';
import {buildServices} from './services.js';
import {buildPlaces} from './joylar.js';
import {buildJunctions,JFIX} from './chorraha.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';

/* ---------- Yo'l chiziqlari ---------- */
export const roads=ROADS.map(r=>{const v=[];for(let i=0;i<r.p.length;i+=2)v.push(new T.Vector3(r.p[i],0,-r.p[i+1]));
  const c=new T.CatmullRomCurve3(v,false,'centripetal');c.arcLengthDivisions=v.length*24;const len=c.getLength(),n=Math.round(len/2.5),p=c.getSpacedPoints(n);
  const pts=p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z);return{x:q.x,z:q.z,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l,s:i*len/n}});
  return{...r,pts,len,hw:r.w/2,step:len/n}});
export const R=Object.fromEntries(roads.map(r=>[r.id,r]));
/* ---------- Balandlik: Chorsu ko'prigi va qiya chiqishlar ---------- */
{const lat=(r,x,z)=>{let b=1e9,k=0;r.pts.forEach((p,i)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<b){b=d;k=i}});return Math.sqrt(b)};
 for(const id of['UE','UW']){const r=R[id];r.el=1;for(const p of r.pts)p.e=HX(p.x)}
 for(const r of roads)if(/^L[1-8]$/.test(r.id)){const up=q=>Math.min(lat(R.UE,q.x,q.z),lat(R.UW,q.x,q.z)),N=r.pts.length-1,A=up(r.pts[0])<9,B=up(r.pts[N])<9,on=r.pts.map(q=>up(q)<9.2);r.el=1;
   let i0=0;if(A){while(i0<N&&on[i0+1])i0++;for(let i=0;i<=i0;i++)r.pts[i].e=HX(r.pts[i].x);const h=r.pts[i0].e,n1=Math.max(i0+1,N-Math.ceil(9/r.step));for(let i=i0+1;i<=N;i++){const t=Math.min(1,(i-i0)/(n1-i0));r.pts[i].e=h*(1-t*t*(3-2*t))}}
   else if(B){i0=N;while(i0>0&&on[i0-1])i0--;for(let i=i0;i<=N;i++)r.pts[i].e=HX(r.pts[i].x);const h=r.pts[i0].e,n1=Math.min(i0-1,Math.ceil(9/r.step));for(let i=0;i<i0;i++){const t=Math.max(0,Math.min(1,(i-n1)/(i0-n1)));r.pts[i].e=h*t*t*(3-2*t)}}}}
const EL=roads.filter(r=>r.el);
// (x,z) nuqtadagi yo'l sathi: joriy balandlikka eng yaqin qavat tanlanadi
export function elev(x,z,y=0,m=0){if(x<3270||x>3730||z<150||z>480)return null;let b=null,bd=9;for(const r of EL){let q=1e9,k=0;const P=r.pts;for(let i=0;i<P.length;i+=3){const d=(P[i].x-x)**2+(P[i].z-z)**2;if(d<q){q=d;k=i}}if(q>400)continue;for(let i=Math.max(0,k-3);i<=Math.min(P.length-1,k+3);i++){const d=(P[i].x-x)**2+(P[i].z-z)**2;if(d<=q){q=d;k=i}}
   const p=P[k],f=(x-p.x)*p.dx+(z-p.z)*p.dz,o=-(x-p.x)*p.dz+(z-p.z)*p.dx;if(Math.abs(f)>r.step*1.2)continue;const wR=r.hw+(r.lk?.35:3.3)+m,wL=r.hw+(r.lk?.35:1.6)+m;if(o>wR||o<-wL)continue;const n=P[Math.min(P.length-1,k+1)],a=P[Math.max(0,k-1)],h=f>=0?p.e+(n.e-p.e)*Math.min(1,f/r.step):p.e+(a.e-p.e)*Math.min(1,-f/r.step),edge=!r.lk&&Math.abs(o)>r.hw-.1,d=Math.abs(h-y);if(d>1.7)continue;const D=d+(edge?2:0);if(D<bd){bd=D;b={h,r,o,wR,wL,p,g:(n.e-a.e)/((n.s-a.s)||1)}}}return b}
export const at=(r,s,o=0)=>{const k=clamp(s/r.step,0,r.pts.length-1.001),i=k|0,f=k-i,a=r.pts[i],b=r.pts[i+1],dx=lerp(a.dx,b.dx,f),dz=lerp(a.dz,b.dz,f);return{x:lerp(a.x,b.x,f)-dz*o,z:lerp(a.z,b.z,f)+dx*o,dx,dz,e:lerp(a.e||0,b.e||0,f)}};
const CELL=40,rg=new Map(),K=(x,z)=>(x/CELL|0)*4096+(z/CELL|0)+9e6;
roads.forEach((r,ri)=>r.pts.forEach((p,i)=>{if(i&1)return;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=K(p.x+a*CELL,p.z+b*CELL);let l=rg.get(k);if(!l)rg.set(k,l=[]);if(!l.some(q=>q[0]==ri&&q[1]==i))l.push([ri,i])}}));
const J=JUNC.map(j=>({x:j[0],z:-j[1],r:j[2]}));
// eng yaqin yo'l: d<0 bo'lsa asfalt ustida
export function near(x,z,skip,noJ){let d=1e9,best=null,bi=0;const l=rg.get(K(x,z));if(l)for(const[ri,i]of l){const r=roads[ri];if(r.id==skip)continue;const p=r.pts[i];const ax=x-p.x,az=z-p.z,t=clamp(ax*p.dx+az*p.dz,-r.step,r.step),e=Math.hypot(ax-p.dx*t,az-p.dz*t)-r.hw;if(e<d){d=e;best=r;bi=i}}
  if(!noJ)for(const j of J){const e=Math.hypot(x-j.x,z-j.z)-j.r;if(e<d)d=e}return{d,r:best,i:bi}}
export const inJ=(x,z,m=0)=>J.some(j=>Math.hypot(x-j.x,z-j.z)<j.r+m);
export const project=(r,x,z)=>{let b=1e9,k=0;r.pts.forEach((p,i)=>{const d=(p.x-x)**2+(p.z-z)**2;if(d<b){b=d;k=i}});const p=r.pts[k];return{s:p.s,o:(x-p.x)*-p.dz+(z-p.z)*p.dx,d:Math.sqrt(b)}};

/* ---------- Teksturalar ---------- */
const noise=(g,w,h,n,a,r)=>{for(let i=0;i<n;i++){const v=r()*255|0;g.fillStyle=`rgba(${v},${v},${v},${a})`;g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}};
function asphaltTex(){const r=rng(4);const c=cv(1024,1024,(g,w,h)=>{g.fillStyle='#4b4c4f';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){const x=r()*w,y=r()*h,R=60+r()*200,gr=g.createRadialGradient(x,y,0,x,y,R);const d=r()<.5;gr.addColorStop(0,d?'rgba(20,20,24,.16)':'rgba(130,130,130,.09)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}noise(g,w,h,90000,.10,r);
  g.strokeStyle='rgba(12,12,14,.65)';for(let i=0;i<9;i++){g.lineWidth=1+r()*2;g.beginPath();let x=r()*w,y=r()*h;g.moveTo(x,y);for(let k=0;k<14;k++)g.lineTo(x+=(r()-.5)*60,y+=r()*38);g.stroke()}
  for(let i=0;i<3;i++){g.fillStyle='rgba(22,22,25,.20)';g.fillRect(r()*w,r()*h,70+r()*130,110+r()*170)}});
  const n=cv(512,512,(g,w,h)=>{const im=g.createImageData(w,h),H=new Float32Array(w*h);for(let i=0;i<H.length;i++)H[i]=r();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=(a,b)=>H[((y+b+h)%h)*w+(x+a+w)%w],i=(y*w+x)*4;im.data[i]=128+(q(-1,0)-q(1,0))*46;im.data[i+1]=128+(q(0,-1)-q(0,1))*46;im.data[i+2]=255;im.data[i+3]=255}g.putImageData(im,0,0)});
  return[tex(c),tex(n,{linear:1})]}
const paverTex=()=>{const r=rng(8);return tex(cv(512,512,(g,w,h)=>{const n=16,s=w/n;for(let y=0;y<n*2;y++)for(let x=0;x<n;x++){const v=128+r()*30|0;g.fillStyle=r()<.13?`rgb(${v+16},${v-14},${v-26})`:`rgb(${v+6},${v+2},${v-4})`;g.fillRect(x*s+(y%2?s/2:0),y*s/2,s-1.6,s/2-1.6);if(y%2&&x==n-1)g.fillRect(-s/2,y*s/2,s-1.6,s/2-1.6)}noise(g,w,h,16000,.07,r)}))};
const grassTex=()=>{const r=rng(5);return tex(cv(512,512,(g,w,h)=>{g.fillStyle='#39471f';g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){const k=r();g.strokeStyle=`rgba(${50+k*60|0},${70+k*70|0},${24+k*24|0},.5)`;const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*5,y-3-r()*6);g.stroke()}}))};
const groundTex=()=>{const r=rng(6);return tex(cv(1024,1024,(g,w,h)=>{g.fillStyle='#77705f';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){const x=r()*w,y=r()*h,R=40+r()*140,gr=g.createRadialGradient(x,y,0,x,y,R),q=r();gr.addColorStop(0,q<.42?'rgba(74,84,44,.42)':q<.7?'rgba(120,112,98,.4)':'rgba(60,54,44,.3)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}noise(g,w,h,60000,.09,r)}))};

export function buildWorld(scene,lowQ){
  const rand=rng(77),W={moreTrees:[],keep:[],cols:[],lamps:[],signals:[],roads};
  const [aT,aN]=asphaltTex();
  /* Asfalt, bordyur, yo'lka, chiziqlar */
  const asp=new Buf,walk=new Buf,curb=new Buf,conc=new Buf,my=new Buf,grass=new Buf,mk=new Buf,up=[0,1,0];
  const strip=(B,r,o1,o2,y,i,sc=8)=>{const a=r.pts[i],b=r.pts[i+1],f=(p,o)=>[p.x-p.dz*o,y+(p.e||0),p.z+p.dx*o];B.quad(f(a,o2),f(b,o2),f(b,o1),f(a,o1),up,[o2/sc,a.s/sc,o2/sc,b.s/sc,o1/sc,b.s/sc,o1/sc,a.s/sc])};
  const LKR=roads.filter(r=>r.lk);W.lkNear=(m,r,s)=>LKR.some(k=>k.pts.some(q=>{const x=q.x-m.x,z=q.z-m.z,o=(-x*m.dz+z*m.dx)*s;return Math.abs(x*m.dx+z*m.dz)<3&&o>0&&o<r.hw+4.2+k.hw&&Math.abs((q.e||0)-(m.e||0))<1.5}));
  for(const r of roads){const N=r.pts.length-1,h=r.hw;
    for(let i=0;i<N;i++){strip(asp,r,-h,h,.0,i);const m=at(r,r.pts[i].s+r.step/2);
      for(const s of r.lk?[]:[-1,1]){const inner=r.one&&s<0,w=inner?(r.el&&(m.e||0)>.02?1.35:2.5):3.4,hi=(m.e||0)>2.4,mo=s*(h+w/2),x=m.x-m.dz*mo,z=m.z+m.dx*mo;
        if(!hi&&(near(x,z,r.id).d<(inner?.2:.6)||near(m.x-m.dz*s*(h+.3),m.z+m.dx*s*(h+.3),r.id).d<.4)||r.el&&W.lkNear(m,r,s))continue;
        const p=r.pts[i],q=r.pts[i+1],f=(k,o,y)=>[k.x-k.dz*o*s,y+(k.e||0),k.z+k.dx*o*s],o=h,top=.17;
        strip(curb,r,...(s>0?[h,h+.22]:[-h-.22,-h]),top,i,2);
        const n=[p.dz*s,0,-p.dx*s];s>0?curb.quad(f(q,o,0),f(p,o,0),f(p,o,top),f(q,o,top),n):curb.quad(f(p,o,0),f(q,o,0),f(q,o,top),f(p,o,top),n);
        strip(inner?conc:walk,r,...(s>0?[h+.22,h+w]:[-h-w,-h-.22]),top-.005,i,inner?4:4);
        if(!inner){const e=h+w,n2=[-p.dz*s,0,p.dx*s];s>0?curb.quad(f(p,e,-.05),f(q,e,-.05),f(q,e,top),f(p,e,top),n2):curb.quad(f(q,e,-.05),f(p,e,-.05),f(p,e,top),f(q,e,top),n2)}}
      if(!r.lk&&!(m.e>.05))for(const s of r.one?[1]:[-1,1]){const o=h+6.1,x=m.x-m.dz*s*o,z=m.z+m.dx*s*o;if(near(x,z,r.id).d>4.5&&near(x,z).d>3.4)strip(grass,r,...(s>0?[h+3.4,h+8.8]:[-h-8.8,-h-3.4]),.03,i,4)}
      // chiziqlar
      if(r.lk){strip(mk,r,-h+.2,-h+.33,.012,i);strip(mk,r,h-.33,h-.2,.012,i);continue}const free=(m.e>2.4||r.id[0]=='C'&&near(m.x,m.z,r.id).r?.el||near(m.x,m.z,r.id).d>-.5)&&!inJ(m.x,m.z,2);if(!free)continue;const line=(o,w)=>strip(mk,r,o-w/2,o+w/2,.004,i),yl=(o,w)=>strip(my,r,o-w/2,o+w/2,.004,i),dash=i%4<2;
      if(r.one)yl(-h+.35,.15);else line(-h+.35,.13);line(h-.35,.13);
      if(r.one&&r.lanes==2)dash&&line(0,.14);else if(r.one){for(const o of[-1.7,1.7])dash&&line(o,.14)}else if(r.lanes==4){if('OKQ'.includes(r.id)){yl(-.62,.15);yl(.62,.15)}else{line(-.16,.12);line(.16,.12)}for(const o of[-h/2,h/2])dash&&line(o,.14)}else dash&&line(0,.14)}}
  for(const j of J){const n=40;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,f=t=>[j.x+Math.cos(t)*j.r,-.004,j.z+Math.sin(t)*j.r];const c=[j.x,-.004,j.z],A=f(a),B=f(b);asp.quad(B,A,c,c,up,[B[0]/8,B[2]/8,A[0]/8,A[2]/8,c[0]/8,c[2]/8,c[0]/8,c[2]/8])}}
  // zebra va to'xtash chizig'i
  const S=(id,x,y)=>project(R[id],x,-y).s;
  const zeb=[];const zebra=(id,s,stopDir)=>{const r=R[id],h=r.hw;zeb.push([r,s]);let zi=0;for(let o=-h+.6;o<h-.3;o+=1.05){const a=at(r,s-1.7,o),b=at(r,s+1.7,o),c=at(r,s+1.7,o+.5),d=at(r,s-1.7,o+.5);(zi++%2?mk:my).quad([d.x,.005,d.z],[c.x,.005,c.z],[b.x,.005,b.z],[a.x,.005,a.z],up)}
    for(const dir of[].concat(stopDir)){const q=s-dir*3.1,o0=r.one?-h+.3:dir>0?.3:-h+.3,o1=r.one?h-.3:dir>0?h-.3:-.3,a=at(r,q-.2,o0),b=at(r,q+.2,o0),c=at(r,q+.2,o1),d=at(r,q-.2,o1);mk.quad([d.x,.005,d.z],[c.x,.005,c.z],[b.x,.005,b.z],[a.x,.005,a.z],up)}};
  const sig=(id,x,y,dir,ph,g)=>{const s=S(id,x,y);zebra(id,s,dir);W.signals.push({r:R[id],s:s-dir*3.4,dir,ph,g})};
  sig('A',30,-2,1,0,0);sig('B',-52,-19,1,0,0);sig('O',-74,51,-1,1,0);sig('K',2,96,-1,2,0);
  sig('A',-530,-97,1,0,1);sig('B',-586,-118,1,0,1);sig('T',-554,-134,-1,1,1);
  sig('ME',3012,-526,1,0,3);sig('UW',3112,-499,1,0,3);sig('ME',2380,-478,1,0,4);sig('MW',2470,-429,1,0,4);sig('A',-2022,52,1,0,2);sig('B',-2104,-15,1,0,2);sig('G',-2028,-2,1,1,2);zebra('H',S('H',-2030,-22),[]);zebra('B',S('B',-1200,-76),[]);zebra('A',S('A',-1200,-59),[]);zebra('D',S('D',-985,-535),[]);
  zebra('B',S('B',214,-133),[]);zebra('A',S('A',214,-112),[]);zebra('M',S('M',615,-37),[]);zebra('K',S('K',330,440),[]);zebra('O',S('O',-330,280),[]);
  const mesh=(B,m,ro,cast)=>{const o=new T.Mesh(B.geo?B.geo():B,m);o.receiveShadow=true;o.castShadow=!!cast;if(ro)o.renderOrder=ro;scene.add(o);return o};
  const po=(m,f)=>{m.polygonOffset=true;m.polygonOffsetFactor=f;m.polygonOffsetUnits=f;return m};
  W.asphalt=po(std({map:aT,normalMap:aN,normalScale:new T.Vector2(.16,.16),roughness:.5,color:0xa9abb2},{wet:1,rough:'roughnessFactor*=.62+.75*texture2D(map,vMapUv*.13).g*1.6;'}),-1);
  mesh(asp,W.asphalt,1);mesh(mk,po(std({color:0xd9d9d2,roughness:.5},{wet:1}),-3),2);mesh(my,po(std({color:0xdba51e,roughness:.5},{wet:1}),-3),2);
  for(const r of roads)for(let i=0;i<r.pts.length-1;i++){const m=at(r,r.pts[i].s+r.step/2);
      if('OKQ'.includes(r.id)&&!inJ(m.x,m.z,5)&&!zeb.some(([q,s])=>{if(q!=r)return false;const a=at(r,s,0);return Math.hypot(a.x-m.x,a.z-m.z)<Math.hypot(r.pts[i+1].x-r.pts[i].x,r.pts[i+1].z-r.pts[i].z)/2+2})&&near(m.x,m.z,r.id).d>5){const p=r.pts[i],q=r.pts[i+1],f=(k,o,y)=>[k.x-k.dz*o,y,k.z+k.dx*o];{strip(conc,r,-.24,.24,.36,i,4);for(const s of[-1,1]){const l=Math.hypot(.36,.17),n=[-p.dz*s*.36/l,.17/l,p.dx*s*.36/l],a=[f(p,s*.41,0),f(q,s*.41,0),f(q,s*.24,.36),f(p,s*.24,.36)],u0=p.s/4,u1=q.s/4,U=s>0?[.62,u0,.62,u1,.5,u1,.5,u0]:[.62,u1,.62,u0,.5,u0,.5,u1];s>0?conc.quad(...a,n,U):conc.quad(a[1],a[0],a[3],a[2],n,U)}}W.med=1}
  }
  const cT=tex(cv(512,512,(g,w,h)=>{const r=rng(12);g.fillStyle='#a3a6a7';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const c=135+r()*60|0;g.fillStyle=`rgba(${c},${c+2},${c+3},.35)`;g.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}for(let i=0;i<26;i++){g.fillStyle=`rgba(${196+r()*30|0},${150+r()*20|0},${60+r()*30|0},${.18+r()*.35})`;const x=r()*w,y=r()*h;for(let k=0;k<14;k++)g.fillRect(x+r()*34-17,y+r()*46-23,3+r()*13,2+r()*9)}g.strokeStyle='rgba(60,60,62,.55)';g.lineWidth=3;for(const y of[2,258]){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}}));mesh(conc,po(std({map:cT,roughness:.9}),0),0,1);
  mesh(walk,po(std({map:paverTex(),roughness:.72},{wet:1}),0));mesh(curb,std({color:0x9b9a94,roughness:.8}));mesh(grass,std({map:grassTex(),roughness:1}));
  const gT=groundTex();gT.repeat.set(172,60);const gr=new T.Mesh(new T.PlaneGeometry(8600,3000),po(std({map:gT,roughness:.95}),3));gr.rotation.x=-Math.PI/2;gr.position.set(650,-.03,0);gr.receiveShadow=true;scene.add(gr);

  // bozor oldi maydoni
  {const pz=[[-45,-22],[-95,-68],[-126,-94],[-136,-72],[-128,-12],[-128,14],[-50,0]],sh=new T.Shape(pz.map(p=>new T.Vector2(p[0],-p[1]))),g=new T.ShapeGeometry(sh);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/4,u.getY(i)/4);g.rotateX(-Math.PI/2);mesh(g,po(std({map:paverTex(),roughness:.7},{wet:1}),2)).position.y=-.012;
   const G2=BOZOR,s2=[];for(let i=0;i<G2.length;i+=2)s2.push(new T.Vector2(G2[i],G2[i+1]));const g2=new T.ShapeGeometry(new T.Shape(s2)),u2=g2.attributes.uv;for(let i=0;i<u2.count;i++)u2.setXY(i,u2.getX(i)/7,u2.getY(i)/7);g2.rotateX(-Math.PI/2);mesh(g2,po(std({map:aT,roughness:.9,color:0xc9c0b0}),2)).position.y=-.018}

  /* ---------- Binolar ---------- */
  const tB=new Tiles,tP=new Tiles,tR=new Tiles;const pal=[[.78,.70,.58],[.72,.66,.60],[.82,.77,.68],[.66,.55,.45],[.70,.70,.70],[.80,.72,.62],[.60,.62,.62]],roofC=[[.34,.13,.10],[.16,.26,.20],[.30,.30,.32],[.20,.24,.32],[.38,.24,.16]];
  const inBoz=(x,z)=>{let c=false;const y=-z;for(let i=0,j=BOZOR.length-2;i<BOZOR.length;j=i,i+=2){const xi=BOZOR[i],yi=BOZOR[i+1],xj=BOZOR[j],yj=BOZOR[j+1];if(yi>y!=yj>y&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
  const signs=[];const bg=new Map(),bcell=(x,z)=>(x/30|0)*999+(z/30|0)+5e5;
  const inPark=W.inPark=(x,z)=>{let c=false;const y=-z,P=PARK;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2)if(P[i+1]>y!=P[j+1]>y&&x<(P[j]-P[i])*(y-P[i+1])/(P[j+1]-P[i+1])+P[i])c=!c;return c};
  const inPoly=W.inPoly=(P,x,z)=>{let c=false;const y=-z;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2)if(P[i+1]>y!=P[j+1]>y&&x<(P[j]-P[i])*(y-P[i+1])/(P[j+1]-P[i+1])+P[i])c=!c;return c};
  const railD=(x,z)=>{let m=1e9;for(let i=0;i+3<RAIL.length;i+=2){const ax=RAIL[i],ay=-RAIL[i+1],bx=RAIL[i+2]-ax,by=-RAIL[i+3]-ay,t=Math.max(0,Math.min(1,((x-ax)*bx+(z-ay)*by)/(bx*bx+by*by)));m=Math.min(m,Math.hypot(x-ax-t*bx,z-ay-t*by))}return m};
  W.nope=(x,z,m)=>inPoly(RES,x,z)||inPoly(LOT,x,z)||railD(x,z)<m||Math.hypot(x-374,z-896)<44||Math.hypot(x-256,z-864)<48;
  {const pk=(id,q,d)=>{const r=R[id],a=at(r,q,r.hw+4+d);return{x:a.x,z:a.z,a:Math.atan2(a.dz,-a.dx)}},fx=W.fx={mosque:{x:-1500,z:848,a:Math.atan2(76,-129),r:62},dostlik:{...pk('A',S('A',-205,-38),9),r:17},namcity:{...pk('K',S('K',62,160),16),r:30},gate:{x:-1955,z:308,a:Math.PI+.12,r:30},mall:{x:-1893,z:268,a:Math.PI-.55+1.1,r:36},hill:{x:-1985,z:-142,a:.15,r:52},hot:[]};{const m=fx.mosque;fx.plaza={x:m.x+Math.sin(m.a)*84,z:m.z+Math.cos(m.a)*84,r:50}}
   for(let i=0;i<72&&fx.hot.length<4;i++){const a=i/72*6.283+2.2,d=82+(i%3)*5,x=374+Math.cos(a)*d,z=896+Math.sin(a)*d;let ok=railD(x,z)>30&&Math.hypot(x-259,z-858)>62&&!fx.hot.some(h=>Math.hypot(h.x-x,h.z-z)<52);const fa=Math.atan2(374-x,896-z),c=Math.cos(fa),n=Math.sin(fa);for(let u=-20;u<=20&&ok;u+=8)for(let v=-10;v<=18;v+=7)if(near(x+u*c+v*n,z-u*n+v*c).d<4)ok=false;if(ok)fx.hot.push({x,z,a:fa,r:26})}
   W.fix=[fx.mosque,fx.plaza,{x:-2010,z:-85,r:34},{x:-1945,z:-95,r:24},fx.dostlik,fx.namcity,fx.gate,fx.mall,fx.hill,...fx.hot,...JFIX,...[-26,-9,9,26].map(u=>({x:HOTEL.x+u*Math.cos(HOTEL.a),z:HOTEL.z-u*Math.sin(HOTEL.a),r:13}))]}
  W.show=p=>[[W.fx.dostlik,15],[W.fx.namcity,27]].some(([f,r])=>Math.hypot(f.x-p.x,f.z-p.z)<r+6)||W.sites.some(q=>q.gta&&Math.hypot(q.x-p.x,q.z-p.z)<24);
  const addB=(x,z,w,d,a,far)=>{if(W.fix.some(f=>{const dx=f.x-x,dz=f.z-z,c=Math.cos(a),s=Math.sin(a);return Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-w/2),Math.max(0,Math.abs(dx*s+dz*c)-d/2))<f.r-2}))return;const B=tB.at(x),PL=tP.at(x),RF=tR.at(x);const hx=w/2,hd=d/2,A=w*d,rr=rand();
    // yo'l ustiga chiqib qolgan burchaklarni qisqartirish
    for(let k=0;k<10;k++){let hit=false;const c=Math.cos(a),s=Math.sin(a);for(let u=-1;u<=1;u+=.25)for(const[p,q]of[[u,-1],[u,1],[-1,u],[1,u]]){const X=x+p*w/2*c+q*d/2*s,Z=z-p*w/2*s+q*d/2*c;if(near(X,Z).d<3.6)hit=true}if(!hit)break;w*=.9;d*=.9;if(k==9)return}
    const boz=inBoz(x,z),slim=Math.max(w,d)/Math.min(w,d),big=Math.max(w,d);const n=near(x,z),dr=n.d-Math.min(w,d)/2;
    let st,fl;if(boz){st=3;fl=1}else if(big>36&&Math.min(w,d)>9&&Math.min(w,d)<20&&slim>2.4){st=1;fl=rr<.6?4:5}else if(dr<16&&A>150){st=2;fl=A>700?3:rr<.55?2:1}else if(A>900){st=2;fl=2}else{st=0;fl=1}if(inPark(x,z)){st=2;fl=A>2500?3:rr<.5?2:1}
    if(!boz&&Math.max(w,d)<6)return;const fh=st==2?3.9:st==3?4.2:st==1?3:3.5,h=fl*fh+(st==1?.7:st==2?.5:.2),col=pal[rand()*pal.length|0],seed=rand()*97;
    const vr=st==2?(rr<.34?1:rr<.62?3:rr<.80&&fl>1?2:0):(rand()*4|0);
    B.box(x,-.1,z,w,h+.1,d,a,st==3?[.62,.60,.56]:st==2&&vr==1?[.80,.70,.54]:st==2&&vr==3?[.74,.56,.36]:col,[st+vr*.1,seed,fh,fl]);
    // bo'rtma bezaklar: ustun, belbog', karniz, poydevor
    if(!far&&(st==2||st==1)&&dr<34){const cw=st==2?3.4:3,c=Math.cos(a),s=Math.sin(a),st1=[.86,.80,.68],bk=[.66,.48,.30],pc=vr==3?bk:st1,W2=(u,v,y,bw,bh,bd,cc)=>PL.box(x+u*c+v*s,y,z-u*s+v*c,bw,bh,bd,a,cc);
      for(const[len,dep,sw]of[[w,d,0],[d,w,1]])for(const q of[-1,1]){const V=q*(dep/2),put=(o,out,y,bw,bh,bd,cc)=>sw?W2(q*(dep/2+out),o,y,bd,bh,bw,cc):W2(o,V+q*out,y,bw,bh,bd,cc);
        if(st==2&&vr!=2){if(fl>1){put(0,.16,fh-.12,len+.5,.34,.36,st1);for(let f=2;f<fl;f++)put(0,.08,f*fh-.08,len+.2,.18,.2,st1);const n=Math.floor(len/cw);for(let i=0;i<=n;i+=vr==1?1:2){const o=(sw?(q>0?1:-1):(q>0?-1:1))*(len/2-i*cw);if(Math.abs(o)>len/2)continue;put(o,.11,fh+.2,.46,(fl-1)*fh-.3,.26,pc);put(o,.17,h-.75,.66,.32,.40,st1)}}put(0,.3,h-.36,len+.9,.36,.62,st1);put(0,.10,-.1,len+.24,.55,.22,[.42,.36,.32])}
        else if(st==1)put(0,.08,-.1,len+.16,.9,.18,[.40,.36,.34])}}
    if(st==0||st==3){const rc=roofC[rand()*roofC.length|0],rh=Math.min(w,d)*.22,e=.45,L=w>=d,lw=(L?w:d)/2+e,lh=(L?d:w)/2+e,aa=L?a:a+Math.PI/2,c=Math.cos(aa),s=Math.sin(aa),P=(u,v,y)=>[x+u*c+v*s,h-.12+y,z-u*s+v*c],nn=v=>{const l=Math.hypot(rh,lh);return[v*s*rh/l,lh/l,v*c*rh/l]};
      RF.quad(P(-lw,lh,0),P(lw,lh,0),P(lw,0,rh),P(-lw,0,rh),nn(1),[0,0,lw*2,0,lw*2,lh,0,lh],rc);RF.quad(P(lw,-lh,0),P(-lw,-lh,0),P(-lw,0,rh),P(lw,0,rh),nn(-1),[0,0,lw*2,0,lw*2,lh,0,lh],rc);
      for(const q of[-1,1]){const g=q*(lw-e),nx=[q*c,0,-q*s];q>0?PL.quad(P(g,lh-e,0),P(g,-lh+e,0),P(g,0,rh*.95),P(g,0,rh*.95),nx,0,col):PL.quad(P(g,-lh+e,0),P(g,lh-e,0),P(g,0,rh*.95),P(g,0,rh*.95),nx,0,col)}}
    else{PL.box(x,h-.02,z,w+.5,.32,d+.5,a,col.map(v=>v*.8));if(!far){for(let i=0;i<A/160;i++){const u=(rand()-.5)*w*.7,v=(rand()-.5)*d*.7,c=Math.cos(a),s=Math.sin(a);PL.box(x+u*c+v*s,h+.3,z-u*s+v*c,1.4+rand()*1.6,.8+rand(),1.4,a,[.45,.46,.47])}}}
    if(st==1&&!far){const c=Math.cos(a),s=Math.sin(a);for(const q of[-1,1])for(let u=-w/2+4;u<w/2-3;u+=9)for(let f=1;f<fl;f++){const v=q*(d/2+.55);PL.box(x+u*c+v*s,f*fh+.02,z-u*s+v*c,2.9,1.05,1.1,a,rand()<.5?col.map(k=>k*.88):[.55,.62,.68])}}
    if((st==1||st==2)&&!far){const c=Math.cos(a),s=Math.sin(a);for(let i=0;i<big/7;i++){const L=w>=d,u=(rand()-.5)*big*.9,q=rand()<.5?-1:1,f=1+(rand()*(fl-1)|0);if(fl<2)break;const U2=L?u:q*(w/2+.18),V=L?q*(d/2+.18):u;PL.box(x+U2*c+V*s,f*fh+.45,z-U2*s+V*c,L?.8:.34,.55,L?.34:.8,a,[.86,.86,.84])}}
    W.cols.push({x,z,w:w/2,d:d/2,c:Math.cos(a),s:Math.sin(a),h});const o=W.cols[W.cols.length-1];const R0=Math.hypot(w,d)/2;for(let i=Math.floor((x-R0)/30);i<=(x+R0)/30;i++)for(let j=Math.floor((z-R0)/30);j<=(z+R0)/30;j++){const k=i*999+j;(bg.get(k)||bg.set(k,[]).get(k)).push(o)}
    if((st==2||st==3)&&dr<26&&n.r)signs.push({x,z,w,d,a,fh,st,r:n.r,i:n.i})};
  W.soyD=(x,z)=>{if(x<3150)return 1e9;let m=1e9;for(let i=0;i+3<SOY.length;i+=2){const ax=SOY[i],ay=-SOY[i+1],bx=SOY[i+2]-ax,by=-SOY[i+3]-ay,t=Math.max(0,Math.min(1,((x-ax)*bx+(z-ay)*by)/(bx*bx+by*by)));m=Math.min(m,Math.hypot(x-ax-t*bx,z-ay-t*by))}return m};W.bNear=(x,z)=>bg.get(Math.floor(x/30)*999+Math.floor(z/30))||[];
  for(const[x,y,w,d,a]of BLD)addB(x,-y,w,d,a*Math.PI/180);for(const[x,y,w,d,a]of PBLD)addB(x,-y,w,d,a*Math.PI/180);
  // yoqilg'i, servis va jarima maydoni uchun bo'sh joylar
  W.sites=[];const freeS=(x,z)=>!W.bNear(x,z).some(c=>{const dx=x-c.x,dz=z-c.z;return Math.abs(dx*c.c-dz*c.s)<c.w+1.5&&Math.abs(dx*c.s+dz*c.c)<c.d+1.5});
  const site=(t,ids,ok,w,d)=>{for(const id of ids)for(const r of roads.filter(q=>q.id==id))for(let s=60;s<r.len-60;s+=9)for(const sd of r.one?[1]:[1,-1]){const a=at(r,s,sd*(r.hw+4+d/2));if(!ok(a.x,a.z)||W.sites.some(q=>Math.hypot(q.x-a.x,q.z-a.z)<(q.t==t?500:60)))continue;let good=true;for(let u=-w/2;u<=w/2&&good;u+=w/4)for(let v=-d/2;v<=d/2;v+=d/4){const x=a.x+a.dx*u-a.dz*v,z=a.z+a.dz*u+a.dx*v;if(near(x,z).d<3.3||a.e>.05||W.soyD(x,z)<12||!freeS(x,z)||(inPark(x,z)||W.fix.some(f=>Math.hypot(f.x-x,f.z-z)<f.r)||W.nope(x,z,16))||Math.hypot(x+119,z+34)<46){good=false;break}}if(!good)continue;const nx=a.dz*sd,nz=-a.dx*sd;W.sites.push({t,x:a.x,z:a.z,a:Math.atan2(nx,nz),r:id,s,sd});return}};
  const any=()=>true;site('fuel',['B','A','O','K','M'],(x)=>x>-700,30,24);site('fuel',['A','B','G','H','D'],x=>x<-900,30,24);site('fuel',['Y','X','V','U','Q','I'],any,30,24);site('serv',['K','O','M','P','A','B'],x=>x>-700,30,24);site('serv',['G','D','A','B'],x=>x<-900,34,24);site('yard',['D','S','T','N','M','P','Q','O'],any,34,28);site('fuel',['AE','NN','ME'],any,30,24);site('fuel',['UW','UE','MW'],x=>x>2500,30,24);site('ev',['K','B','A','O'],x=>x>-700&&x<700,24,16);site('ev',['A','B','D'],x=>x<-900,24,16);site('ev',['MW','AW','ME'],any,24,16);site('ev',['UE','UW','CS','CO'],x=>x>2900,24,16);site('mil',['O','K','M','P','Q','S','T','D','N','B','A'],any,30,26);W.zeb=zeb;
  // hovli uylari: xaritadagi zich mahallalar o'rnini to'ldiradi
  for(let gx=-2700;gx<4120;gx+=25)for(let gy=-620;gy<1250;gy+=25){const x=gx+(rand()-.5)*9,z=gy+(rand()-.5)*9,n=near(x,z,0,1);if(n.d<13||rand()<.16||(gx>840&&(n.d>62||gy<60||W.soyD(x,z)<14||x>3315&&x<3625&&z>175&&z<455))||inBoz(x,z)||inPark(x,z)||W.nope(x,z,24)||(z>800&&(x<-380||n.d>90))||(x<-800&&n.d>120)||(x>-2900&&x<-2300&&z>-140&&z<420&&x< -2330&&n.d>60))continue;if(Math.hypot(x+130,z+40)<40||W.sites.some(s=>Math.hypot(x-s.x,z-s.z)<29))continue;if(W.cols.some(c=>Math.abs(c.x-x)<130&&Math.hypot(c.x-x,c.z-z)<Math.max(c.w,c.d)*.9+9))continue;const p=n.r?n.r.pts[n.i]:{dx:1,dz:0};addB(x,z,11+rand()*7,8+rand()*5,Math.atan2(-p.dz,p.dx)+(rand()<.5?0:Math.PI/2),n.d>70)}
  const bHead='varying vec4 vB;varying vec2 vU;',H='float h1(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float bxx(vec2 f,vec2 a,vec2 b,vec2 w){vec2 q=smoothstep(a-w,a+w,f)*(1.-smoothstep(b-w,b+w,f));return q.x*q.y;}';
  const bm=lit(new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),{vHead:'attribute vec4 aB;'+bHead,vMain:'\n vB=aB;vU=uv;',fHead:bHead+H+'float bG;vec3 bE;',
    color:`bG=0.;bE=vec3(0.);if(vB.x>-.5){float st=floor(vB.x+.5),vr=floor(fract(vB.x+.001)*10.+.01),fh=vB.z,sd=floor(vB.y*8.+.5)/8.,cw=st<.5?3.6:st<1.5?3.:st<2.5?3.4:3.2;vec2 c=vec2(vU.x/cw,vU.y/fh),id=floor(c),f=fract(c),w=fwidth(c)*.7+.001;float r=h1(id+sd),r2=h1(id*1.7+sd+9.);
     float in_=step(vU.y,vB.w*fh);bool gs=(st>1.5&&id.y<.5);
     float dv=vr*.25;bool sh=st>1.5&&st<2.5,brk=sh&&vr>2.5,cls=sh&&(vr>.5&&vr<1.5||brk),gls=sh&&vr>1.5&&vr<2.5;
     vec2 a=st<.5?vec2(.27,.30):vec2(.2,.27),b=st<.5?vec2(.73,.76):vec2(.8,.80);if(gs){a=vec2(.05,.06);b=vec2(.95,.70);}
     if(gls&&!gs){a=vec2(.02,.04);b=vec2(.98,.97);}if(cls&&!gs){a=vec2(.27,.16);b=vec2(.73,.88);}float ex=st<.5?step(.38,r2):1.;float fr=bxx(f,a-.025,b+.025,w)*in_*ex,g=bxx(f,a,b,w)*in_*ex;
     if(cls&&!gs){vec2 e=vec2((f.x-.5)/.23,(f.y-.62)/.26);float ar=f.y>.62?1.-smoothstep(1.-w.x*5.,1.+w.x*5.,length(e)):1.;vec2 e2=vec2((f.x-.5)/.275,(f.y-.62)/.31);float ar2=f.y>.62?1.-smoothstep(1.-w.x*5.,1.+w.x*5.,length(e2)):1.;g*=ar;fr=bxx(f,vec2(.225,.12),vec2(.775,.95),w)*in_*ar2;}
     float pil=cls?(1.-smoothstep(.10-w.x,.10+w.x,min(f.x,1.-f.x))):0.;float pan=cls&&!gs?bxx(f,vec2(.27,.03),vec2(.73,.10),w):0.;
     vec2 q=(f-a)/(b-a);float mull=gs?1.-smoothstep(.0,.02+w.x,abs(fract(q.x*2.)-.5)*.5)*.0:1.;float bar=min(smoothstep(.012,.02+w.x,abs(q.x-.5)),st>1.5?smoothstep(.015,.03+w.y,abs(q.y-.74)):1.);
     // devor
     float n=h1(floor(vU*9.))*.05+h1(floor(vU*vec2(1.3,.6))+sd)*.09;diffuseColor.rgb*=.90+n;
     if(st>.5&&st<1.5){float sm_=min(smoothstep(0.,.012+w.y,min(f.y,1.-f.y)),smoothstep(0.,.012+w.x,min(f.x,1.-f.x)));diffuseColor.rgb*=.72+.28*sm_;}
     if(st>1.5&&st<2.5&&id.y>.5)diffuseColor.rgb*=.86+.14*step(.1,f.y);
     if(brk){vec2 bk=vec2(vU.x/.26,vU.y/.085);bk.x+=.5*mod(floor(bk.y),2.);vec2 bf=abs(fract(bk)-.5),bw=fwidth(bk);float mo=1.-smoothstep(.44-bw.x,.47,bf.x)*1.;mo=min(mo,1.-smoothstep(.36-bw.y,.44,bf.y));float fd=1.-smoothstep(.35,1.1,max(bw.x,bw.y));diffuseColor.rgb*=mix(1.,(.62+.38*mo)*(.86+.28*h1(floor(bk))),fd);}
     else if(cls){vec2 bk=vec2(vU.x/1.1,vU.y/.55);bk.x+=.5*mod(floor(bk.y),2.);vec2 bf=abs(fract(bk)-.5),bw=fwidth(bk)+.004;float mo=min(1.-smoothstep(.5-bw.x*1.6,.5,bf.x),1.-smoothstep(.5-bw.y*1.6,.5,bf.y));diffuseColor.rgb*=(.80+.20*mo)*(.93+.12*h1(floor(bk)));}
     if(cls&&!brk){diffuseColor.rgb*=1.-.22*smoothstep(.13+w.x,.10,min(f.x,1.-f.x))*(1.-pil);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.84,.72),pil*.8);
      vec2 o=abs(fract(vec2(f.x*9.,f.y*28.))-.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.42,.52),pan*step(.18,o.x+o.y*.5)*.8);}
     if(st>.5&&st<1.5&&dv<.6){vec3 ac=dv<.2?vec3(.36,.52,.60):dv<.4?vec3(.68,.40,.30):vec3(.74,.62,.36);diffuseColor.rgb=mix(diffuseColor.rgb,ac,step(.5,fract(id.x/4.+.1))*step(fract(id.x/4.+.1),.76)*.65);}
     if(gls&&!gs)diffuseColor.rgb=vec3(.36,.40,.44);
     diffuseColor.rgb*=mix(.6,1.,smoothstep(0.,1.1,vU.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.80,.78),fr*(gs?.0:1.));if(gs)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.10,.11),fr);
     bool shut=gs&&(st>2.5?r<.55:r<.22);
     if(shut){vec3 sc=r2<.33?vec3(.18,.28,.45):r2<.66?vec3(.42,.43,.44):vec3(.20,.36,.28);diffuseColor.rgb=mix(diffuseColor.rgb,sc*(.7+.3*smoothstep(.1,.5,abs(fract(vU.y*7.)-.5)*2.)),g);}
     else{if(gls&&!gs)bar=min(smoothstep(.0,w.x*2.,abs(fract(f.x*2.)-.5)*.5-.01),1.);bG=g*bar;diffuseColor.rgb=mix(diffuseColor.rgb,gls?vec3(.05,.13,.19):vec3(.03,.045,.06),bG);
      float on=step(gs?.18:.56,r2)*night;vec3 lc=r<.6?vec3(1.,.72,.42):r<.85?vec3(1.,.88,.70):vec3(.72,.86,1.);
      float cur=.55+.45*smoothstep(.0,.35,abs(q.x-.5));float inr=gs?(.55+.45*q.y)*(.65+.35*h1(floor(vec2(vU.x*3.,vU.y*2.4))+sd)):mix(.45,1.,q.y)*cur;
      bE=lc*bG*on*inr*(gs?1.15:gls?.34:.62);}
     if(cls&&!gs){float yy=vU.y-fh,cx=min(f.x,1.-f.x),wd=.05+yy*.035;float up=exp(-yy*.20)*exp(-cx*cx/(wd*wd*2.));up+=.10*exp(-yy*.3);bE+=vec3(1.,.56,.22)*diffuseColor.rgb*(1.-bG)*up*2.1*night;}
     }`,rough:'roughnessFactor=mix(roughnessFactor,.08,bG);',emis:'totalEmissiveRadiance+=bE;'});
  const plm=std({vertexColors:true,roughness:.85});for(const b of tB.m.values())mesh(b,bm,0,1);for(const b of tP.m.values())mesh(b,plm,0,1);
  const rT=tex(cv(64,64,(g)=>{for(let x=0;x<64;x++){const v=190+50*Math.sin(x/64*6.283*4)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,0,1,64)}}));const rfm=std({vertexColors:true,map:rT,roughness:.55,metalness:.25,side:2});for(const b of tR.m.values())mesh(b,rfm,0,1);

  /* ---------- Peshlavhalar ---------- */
  const names=[['DORIXONA','#0d9b5c','#fff'],['OSHXONA','#c4271d','#ffe9a8'],['NAMCITY GAMES','#1a0f2e','#ff3d7f'],['NON','#e8a33a','#3a1b05'],['MEVA-SABZAVOT','#2f7d32','#fff'],['KIYIMLAR','#222','#fff'],['TELEFON SERVIS','#1559c7','#fff'],['SARTAROSHXONA','#7a1f4a','#fff'],['CHOYXONA','#0f5a6b','#ffe3a0'],['QURILISH MOLLARI','#d8d3c8','#b3261e'],['GULLAR','#f7dfe7','#c2185b'],['SHIRINLIKLAR','#ff7aa8','#fff'],['AVTO EHTIYOT QISMLAR','#111','#ffd21f'],['MAKTAB BOZORI','#f2b705','#17325c'],['SOMSA','#8a2b12','#fff0c9'],['OPTIKA','#eef3f6','#0b5b8a']];
  const at2=cv(1024,1024,(g)=>names.forEach(([t,b,f],i)=>{const x=(i%2)*512,y=(i>>1)*128;g.fillStyle=b;g.fillRect(x,y,512,128);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(x,y,512,10);g.fillStyle=f;g.font=`800 ${t.length>15?38:t.length>11?48:64}px "Arial Black",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x+256,y+68)}));
  const sT=tex(at2,{clamp:1}),SB=new Buf;let ns=0;
  for(const b of signs){const p=b.r.pts[b.i],dx=p.x-b.x,dz=p.z-b.z,c=Math.cos(b.a),s=Math.sin(b.a),u=dx*c-dz*s,v=dx*s+dz*c;const useW=Math.abs(v)/b.d>Math.abs(u)/b.w,len=useW?b.w:b.d;if(len<5)continue;const q=useW?Math.sign(v):Math.sign(u);
    const cnt=Math.max(1,Math.min(6,len/9|0));for(let k=0;k<cnt;k++){const id=ns++%16,off=((k+.5)/cnt-.5)*len,W2=Math.min(5.6,len/cnt*.85)/2,hh=W2/4,y=b.st==3?3.35:3.18,o=.14;
      const P=(e,yy)=>{const U2=useW?off+e*q:q*(b.w/2+o),V=useW?q*(b.d/2+o):off-e*q;return[b.x+U2*c+V*s,yy,b.z-U2*s+V*c]};const n=useW?[q*s,0,q*c]:[q*c,0,-q*s];const U0=(id%2)/2,V1=1-(id>>1)/8;
      SB.quad(P(-W2,y),P(W2,y),P(W2,y+hh*2),P(-W2,y+hh*2),n,[U0,V1-.125,U0+.5,V1-.125,U0+.5,V1,U0,V1])}}
  W.signMat=std({map:sT,emissive:0xffffff,emissiveMap:sT,emissiveIntensity:.8,roughness:.5});mesh(SB,W.signMat);

  /* ---------- Yangi bozor darvozasi ---------- */
  {const G=new T.Group(),br=std({color:0xb98a5c,roughness:.8}),wh=std({color:0xe9e2d2,roughness:.7}),tl=std({map:tex(cv(256,256,(g)=>{g.fillStyle='#0e6f8c';g.fillRect(0,0,256,256);for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.save();g.translate(x*64+32,y*64+32);for(let k=0;k<8;k++){g.rotate(Math.PI/4);g.fillStyle=k%2?'#f2e7c4':'#17a0b8';g.beginPath();g.moveTo(0,0);g.lineTo(9,14);g.lineTo(0,28);g.lineTo(-9,14);g.fill()}g.fillStyle='#d9a32b';g.beginPath();g.arc(0,0,6,0,7);g.fill();g.restore()}})),roughness:.25});
   const b=(w,h,d,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G.add(o);return o};
   const arch=new T.Shape();arch.moveTo(-9,0);arch.lineTo(-9,11.5);arch.lineTo(9,11.5);arch.lineTo(9,0);arch.lineTo(5.6,0);arch.lineTo(5.6,4.4);arch.bezierCurveTo(5.6,7,2.6,8,0,9.4);arch.bezierCurveTo(-2.6,8,-5.6,7,-5.6,4.4);arch.lineTo(-5.6,0);
   const ag=new T.ExtrudeGeometry(arch,{depth:2.6,bevelEnabled:false,curveSegments:24}).translate(0,0,-1.3);const uv=ag.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/3);const am=new T.Mesh(ag,[tl,br]);am.castShadow=true;G.add(am);
   for(const s of[-1,1]){const t=new T.Mesh(new T.CylinderGeometry(1.35,1.6,13,24),br);t.position.set(s*10.3,6.5,0);t.castShadow=true;G.add(t);for(const y of[4,8,12.4]){const k=new T.Mesh(new T.CylinderGeometry(1.62,1.62,.45,24),tl);k.position.set(s*10.3,y,0);G.add(k)}const d=new T.Mesh(new T.SphereGeometry(1.5,24,14,0,6.3,0,1.6).scale(1,1.35,1),tl);d.position.set(s*10.3,13,0);G.add(d);b(12,3.6,.5,s*17.8,1.8,0,wh);b(12,.4,.8,s*17.8,3.7,0,br)}
   const bt=tex(cv(1024,160,(g,w,h)=>{g.fillStyle='#0b2f45';g.fillRect(0,0,w,h);g.fillStyle='#ffe2a0';g.font='800 112px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText('YANGI BOZOR',w/2,86)}),{clamp:1});const bm2=W.gateMat=new T.MeshStandardMaterial({map:bt,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:1.6});for(const s of[1,-1]){const o=new T.Mesh(new T.PlaneGeometry(12,1.9),bm2);o.position.set(0,10.35,s*1.33);if(s<0)o.rotation.y=Math.PI;G.add(o)}
   G.position.set(-119,0,-34);G.rotation.y=Math.PI/2-.18;scene.add(G);const a=G.rotation.y;for(const s of[-1,1])W.cols.push({x:-119+s*13*Math.cos(a),z:-34-s*13*Math.sin(a),w:6.6,d:1.6,c:Math.cos(a),s:Math.sin(a),h:9});for(const o of W.cols.slice(-2))for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=(Math.floor(o.x/30)+i)*999+Math.floor(o.z/30)+j;(bg.get(k)||bg.set(k,[]).get(k)).push(o)}
   for(const s of[-1,1])W.lamps.push({x:-108+s*3,z:-36+s*11,c:[1,.75,.42],r:20,hide:1,y:5},{x:-135-s*12,z:-40+s*22,c:[1,.8,.5],r:22,hide:1,y:5})}

  buildPark(W,{near,rand,bg,scene,paver:paverTex(),lowQ,asphalt:aT});buildServices(W,{rand,bg,scene,asphalt:aT});buildPlaces(W,{rand,bg,scene,near,asphalt:aT,paver:paverTex(),lowQ});buildStation(W,{rand,bg,scene,paver:paverTex(),lowQ,asphalt:aT});buildJunctions(W,{scene,near,at,R,project,bg,lowQ});buildChorsu(W,{scene,near,at,R,roads,bg,lowQ,mk:W.asphalt});
  /* ---------- Ko'cha chiroqlari ---------- */
  const wm=[1,.64,.32],cw=[1,.86,.68];
  for(const r of roads){const two=r.w>12||r.one;let k=0;for(let s=14;s<r.len-6;s+=two?33:38){for(const sd of r.one?[1]:two?[-1,1]:[k%2?-1:1]){const o=sd*(r.hw+.9),p=at(r,s+(sd<0?16:0),o);if(!(p.e>2.4)&&near(p.x,p.z,r.id).d<.4||inJ(p.x,p.z,-1)||r.lk&&(k++,1))continue;const c=r.one?cw:wm;W.lamps.push({e:p.e||0,x:p.x-p.dz*-sd*2.6,z:p.z+p.dx*-sd*2.6,px:p.x,pz:p.z,a:Math.atan2(-(p.dx*-sd),-p.dz*-sd),c,r:19,y:8.6})}k++}}
  for(const[x,y]of[[-16,28],[8,-2],[-30,-22],[-58,14],[-557,-88],[-540,-122]]){W.lamps.push({x,z:-y,c:cw,r:24,hide:1,y:9})}
  const pl=W.lamps.filter(l=>!l.hide),pole=mergeGeometries([new T.CylinderGeometry(.065,.11,8.6,8).translate(0,4.3,0),new T.CylinderGeometry(.17,.19,.9,8).translate(0,.45,0),new T.CylinderGeometry(.045,.055,2.7,6).rotateZ(Math.PI/2-.10).translate(1.3,8.68,0),new T.BoxGeometry(.72,.09,.26).translate(2.75,8.80,0),new T.CylinderGeometry(.04,.05,1.9,6).rotateZ(-Math.PI/2+.10).translate(-.9,8.66,0),new T.BoxGeometry(.6,.09,.24).translate(-1.95,8.76,0)]);
  const im=(g,m,n,c)=>{const o=new T.InstancedMesh(g,m,n);o.castShadow=!!c;o.frustumCulled=false;scene.add(o);return o},M4=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,V2=new T.Vector3;
  const tiled=(items,parts,place)=>{const g=new Map();items.forEach((it,i)=>{const k=tile(it.x??it.px??it[0]);(g.get(k)||g.set(k,[]).get(k)).push([it,i])});for(const l of g.values())for(const[ge,m,c]of parts){const o=new T.InstancedMesh(ge,m,l.length);o.castShadow=!!c;l.forEach(([it,i],j)=>place(o,it,j,i));o.computeBoundingSphere();scene.add(o);W.inst.push(o)}};W.inst=[];
  const polesOld=0&&im(pole,std({color:0x4a4f55,roughness:.5,metalness:.6}),pl.length,1);W.headMat=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffe0b8,emissiveIntensity:7});tiled(pl,[[pole,std({color:0x4a4f55,roughness:.5,metalness:.6}),1],[new T.BoxGeometry(.6,.03,.2).translate(2.75,8.745,0),W.headMat,0]],(o,l,j)=>{M4.compose(V.set(l.px,.12+(l.e||0),l.pz),Q.setFromEuler(E.set(0,l.a,0)),V2.set(1,1,1));o.setMatrixAt(j,M4)});
  const gp=new T.BufferGeometry();gp.setAttribute('position',new T.Float32BufferAttribute(pl.flatMap(l=>[l.x,8.7+(l.e||0),l.z]),3));gp.setAttribute('color',new T.Float32BufferAttribute(pl.flatMap(l=>l.c),3));W.glow=new T.Points(gp,new T.PointsMaterial({map:glowTex,size:4.2,vertexColors:true,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));W.glow.frustumCulled=false;scene.add(W.glow);
  const lm=cv(4096,1306,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';const k=w/6900;for(const l of W.lamps){const x=(l.x+2800)*k,y=(l.z+900)*k,r=l.r*1.25*k,gr=g.createRadialGradient(x,y,0,x,y,r),c=a=>`rgba(${l.c.map(v=>v*255|0)},${a})`;gr.addColorStop(0,c(.62));gr.addColorStop(.3,c(.40));gr.addColorStop(.62,c(.13));gr.addColorStop(1,c(0));g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}});
  const lt=new T.CanvasTexture(lm);lt.flipY=false;lt.colorSpace=T.NoColorSpace;U.lampMap.value=lt;

  /* ---------- Daraxtlar ---------- */
  const lf=tex(cv(256,256,(g,w,h)=>{const r=rng(3);for(let i=0;i<150;i++){const a=r()*6.283,d=Math.sqrt(r())*104,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,k=r();g.save();g.translate(x,y);g.rotate(r()*6.3);g.fillStyle=`rgb(${46+k*62|0},${72+k*66|0},${22+k*26|0})`;g.beginPath();g.ellipse(0,0,11+r()*8,4.5+r()*4,0,0,7);g.fill();g.restore()}}),{clamp:1});
  const leaf=(seed,n,sx,sy,cy,sz)=>{const r=rng(seed),g=[];for(let i=0;i<n;i++){const a=r()*6.283,u=r()*2-1,q=Math.cbrt(.25+.75*r()),h=Math.sqrt(1-u*u),x=Math.cos(a)*h*sx*q,y=cy+u*sy*q,z=Math.sin(a)*h*sx*q,p=new T.PlaneGeometry(sz,sz).rotateZ(r()*6).rotateX((r()-.5)*2.4).rotateY(r()*6.3).translate(x,y,z),N=p.attributes.normal;for(let k=0;k<4;k++){V.set(p.attributes.position.getX(k),(p.attributes.position.getY(k)-cy)*sx/sy+.6,p.attributes.position.getZ(k)).normalize();N.setXYZ(k,V.x,V.y,V.z)}g.push(p)}return mergeGeometries(g)};
  const lM=std({map:lf,alphaTest:.42,side:2,roughness:.85},{leaf:1});lM.alphaToCoverage=!lowQ;const nL=lowQ?42:80,kinds=[leaf(1,nL,2.5,2.0,5.2,1.75),leaf(2,nL,3.2,2.3,6.0,2.1),leaf(9,nL*.7|0,.95,4.4,6.4,1.35)],tr=[[],[],[]];
  const pt=(x,z,k,s)=>{tr[k].push([x,z,s,rand()*6.3]);W.trees.push([x,z])};W.trees=[];const freeB=(x,z,m)=>!W.bNear(x,z).some(c=>{const dx=x-c.x,dz=z-c.z;return Math.abs(dx*c.c-dz*c.s)<c.w+m&&Math.abs(dx*c.s+dz*c.c)<c.d+m});
  for(const r of roads)for(let s=6;s<r.len;s+=8.5)for(const sd of[-1,1]){if(rand()<.24)continue;const inner=r.one&&sd<0;if(inner)continue;const p=at(r,s+rand()*3,sd*(r.hw+(inner?1.3:4.5+rand()*1.2)));if(p.e>.05||r.lk&&rand()<.5||W.soyD(p.x,p.z)<8||W.show(p)||near(p.x,p.z,r.id).d<(inner?.8:4)||inJ(p.x,p.z,3)||!freeB(p.x,p.z,1.2)||W.nope(p.x,p.z,7)&&!inPoly(LOT,p.x,p.z))continue;if(W.sites.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<21)||Math.hypot(p.x+110,p.z+34)<17||Math.hypot(p.x+2065,p.z-46)<38)continue;const k=r.id=='K'||r.id=='S'?(rand()<.6?2:0):rand()<.5?0:1;pt(p.x,p.z,inner?0:k,(inner?.62:.85)+rand()*.4)}
  for(let i=0;i<420;i++){const x=3320+rand()*310,z=180+rand()*280;if(near(x,z).d>5&&W.soyD(x,z)>9&&freeB(x,z,2))pt(x,z,rand()*3|0,.7+rand()*.6)}for(const[x,z,k,s]of W.moreTrees)pt(x,z,k,s);
  for(const r of W.pways)for(let q=5;q<r.len;q+=9)for(const sd of[-1,1]){if(rand()<.25)continue;const a=at(r,q,sd*(9.5+rand()*3));if(freeB(a.x,a.z,1.6)&&!W.pways.some(o=>o!=r&&o.pts.some(k=>Math.hypot(k.x-a.x,k.z-a.z)<8))&&!W.keep.some(k=>Math.hypot(a.x-k[0],a.z-k[1])<k[2]))pt(a.x,a.z,rand()<.45?2:rand()<.5?0:1,.7+rand()*.4)}
  for(let i=0;i<260;i++){const y=-60-rand()*560,x=-2450+rand()*900,z=-y;if(W.inPark(x,z)&&!W.nope(x,z,9)&&near(x,z).d>7&&freeB(x,z,1.6)&&!W.keep.some(k=>Math.hypot(x-k[0],z-k[1])<k[2])&&!W.pways.some(o=>o.pts.some(k=>Math.hypot(k.x-x,k.z-z)<9)))pt(x,z,rand()*3|0,.7+rand()*.5)}
  for(let i=0;i<900;i++){const x=-2560+rand()*3300,z=-560+rand()*1800;if(near(x,z).d>11&&!W.nope(x,z,9)&&freeB(x,z,1.5)&&!W.keep.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]))pt(x,z,rand()*3|0,.8+rand()*.6)}
  const tk=new T.CylinderGeometry(.10,.20,4.6,7).translate(0,2.3,0),tM=std({color:0x5b4a3a,roughness:.95});const col=new T.Color;tr.forEach((l,k)=>tiled(l,[[tk,tM,1],[kinds[k],lM,1]],(o,[x,z,s,r],j,i)=>{M4.compose(V.set(x,0,z),Q.setFromEuler(E.set(0,r,0)),V2.set(s,s*(.9+.25*((i*7)%5)/5),s));o.setMatrixAt(j,M4);if(o.material==lM){const q=.75+((i*13)%10)/22;o.setColorAt(j,col.setRGB(q*(1+((i*5)%7)/30),q,q*.9))}}));

  /* ---------- Butalar va ko'cha nomlari ---------- */
  {const hd=leaf(21,lowQ?16:30,.62,.42,.48,.62),L=[];for(const r of roads)for(let s=20;s<r.len-20;s+=1.25)for(const sd of r.one?[1]:[-1,1]){if(Math.sin(s*.021+sd*2+r.len)<.45)continue;const p=at(r,s,sd*(r.hw+4.1));if(r.lk||p.e>.05||W.soyD(p.x,p.z)<8||W.show(p)||near(p.x,p.z,r.id).d<4||inJ(p.x,p.z,5)||!freeB(p.x,p.z,.5)||W.nope(p.x,p.z,4)||W.sites.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<22))continue;L.push([p.x,p.z,.8+rand()*.4,rand()*6])}
   tiled(L,[[hd,lM,1]],(o,[x,z,s,r],j)=>{M4.compose(V.set(x,0,z),Q.setFromEuler(E.set(0,r,0)),V2.set(s,s,s));o.setMatrixAt(j,M4);o.setColorAt(j,col.setRGB(.62,.72,.55))});
   for(const r of roads){if(r.id=='Z'||r.lk)continue;const m=std({map:tex(cv(512,96,(g,w,h)=>{g.fillStyle='#0f4fa8';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#fff';g.font=`700 ${r.name.length>20?38:46}px Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(r.name,w/2,h/2+3)}),{clamp:1}),roughness:.4,emissive:0xffffff,emissiveIntensity:.06});for(let s=46;s<r.len-20;s+=430){const p=at(r,s,r.hw+1);if(p.e>.05||near(p.x,p.z,r.id).d<.6)continue;const G=new T.Group();G.position.set(p.x,0,p.z);G.rotation.y=Math.atan2(-p.dz,p.dx);const a=new T.Mesh(new T.CylinderGeometry(.045,.045,3.5,8),std({color:0x8b9197,metalness:.6,roughness:.4}));a.position.y=1.75;G.add(a);for(const q of[1,-1]){const b=new T.Mesh(new T.PlaneGeometry(2.7,.5),m);b.rotation.y=-q*Math.PI/2;b.position.set(-q*.06,3.3,0);G.add(b)}scene.add(G)}}}

  /* ---------- Svetoforlar ---------- */
  const poleM=std({color:0x3b4046,roughness:.5,metalness:.5}),boxM=std({color:0x0c0d0f,roughness:.6}),disc=new T.CircleGeometry(.125,20);
  const nums=[];for(let i=0;i<30;i++)nums.push(tex(cv(64,64,g=>{g.fillStyle='#050505';g.fillRect(0,0,64,64);g.fillStyle='#fff';g.font='700 46px "Courier New",monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(i,32,35)}),{clamp:1}));W.nums=nums;
  for(const g of W.signals){const r=g.r,right=g.dir,h=r.hw,p=at(r,g.s+g.dir*1.2,right*(h+.8)),a=Math.atan2(-g.dir*p.dz,g.dir*p.dx),G=new T.Group();G.position.set(p.x,0,p.z);G.rotation.y=a; // +x = harakat yo'nalishi, chap = -z
    const add=(ge,m,x,y,z)=>{const o=new T.Mesh(ge,m);o.position.set(x,y,z);G.add(o);return o};add(new T.CylinderGeometry(.08,.11,6.2,10),poleM,0,3.1,0).castShadow=true;const al=Math.min(h*(r.one?1.25:.75),7);add(new T.CylinderGeometry(.05,.07,al,8).rotateX(Math.PI/2),poleM,0,6,-al/2);
    g.heads=[];for(const[z,y]of[[0,3.1],[-al+.3,5.9],[-al*.5,5.9]]){add(new T.BoxGeometry(.24,1.02,.36),boxM,-.05,y,z);const L=[0xff2a1c,0xffb01c,0x25ff7a].map((c,i)=>{const m=new T.MeshStandardMaterial({color:0x111111,emissive:c,emissiveIntensity:0});const o=add(disc,m,-.18,y+.31-i*.31,z);o.rotation.y=-Math.PI/2;return m});const nm=new T.MeshBasicMaterial({map:nums[0],color:0x25ff7a});add(new T.BoxGeometry(.2,.42,.42),boxM,-.05,y+.76,z);const t=add(new T.PlaneGeometry(.38,.38),nm,-.16,y+.76,z);t.rotation.y=-Math.PI/2;g.heads.push({L,nm})}
    const gs=new T.Sprite(new T.SpriteMaterial({map:glowTex,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));gs.scale.setScalar(1.5);gs.position.set(-.4,5.9,-al*.5);G.add(gs);g.glow=gs;g.pos=new T.Vector3(p.x+(-al*.5)*Math.sin(a),5.9,p.z+(-al*.5)*Math.cos(a));scene.add(G)}
  const COL=[new T.Color(1,.12,.06),new T.Color(1,.62,.08),new T.Color(.1,1,.42)],HEX=[0xff2a1c,0xffb01c,0x25ff7a],PH=[[20,15,13],[24,13],[22,15],[24,10],[26,9]];
  W.updateSignals=t=>{for(const g of W.signals){const P=PH[g.g],tot=P.reduce((a,b)=>a+b+4,0);let q=t%tot,k=0;while(q>=P[k]+4){q-=P[k]+4;k++}let st,left;if(k==g.ph){st=q<P[k]?2:q<P[k]+3?1:0;left=q<P[k]?P[k]-q:P[k]+3-q}else{st=0;left=0;let j=k,a=P[k]+4-q;for(j=(k+1)%P.length;j!=g.ph;j=(j+1)%P.length)a+=P[j]+4;left=a}
    g.state=st;const c=HEX[st];for(const h of g.heads){h.L.forEach((m,i)=>m.emissiveIntensity=i==(st)?5:.03);const n=Math.min(29,Math.ceil(left));if(h.nm.map!=nums[n])h.nm.map=nums[n];h.nm.color.setHex(c)}g.glow.material.color.setHex(c);g.col=COL[st]}};
  // heads tartibi: 0 qizil,1 sariq,2 yashil = holat raqami bilan bir xil

  /* ---------- Yo'l belgilari ---------- */
  const st=(f)=>std({map:tex(cv(128,128,f),{clamp:1}),transparent:true,alphaTest:.4,roughness:.4,emissive:0xffffff,emissiveIntensity:.05,side:2}),s60=st(g=>{g.fillStyle='#d3151b';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(64,64,48,0,7);g.fill();g.fillStyle='#111';g.font='800 56px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('60',64,68)}),sz=st(g=>{g.fillStyle='#1457c0';g.fillRect(2,2,124,124);g.fillStyle='#fff';g.beginPath();g.moveTo(64,14);g.lineTo(114,108);g.lineTo(14,108);g.fill();g.fillStyle='#111';g.fillRect(58,46,10,30);g.beginPath();g.arc(63,38,8,0,7);g.fill();g.fillRect(44,86,40,5);g.fillRect(36,97,56,5)});
  const post=(r,s,dir,m)=>{const p=at(r,s,dir*(r.hw+.7));if(r.lk||p.e>.05||near(p.x,p.z,r.id).d<.4)return;const G=new T.Group();G.position.set(p.x,0,p.z);G.rotation.y=Math.atan2(-dir*p.dz,dir*p.dx);const a=new T.Mesh(new T.CylinderGeometry(.035,.035,3,6),poleM);a.position.y=1.5;const b=new T.Mesh(new T.PlaneGeometry(.75,.75),m);b.rotation.y=-Math.PI/2;b.position.set(-.05,2.75,0);G.add(a,b);scene.add(G)};
  for(const r of roads)for(let s=70;s<r.len-40;s+=230){post(r,s,1,s60);if(!r.one)post(r,s+60,-1,s60)}for(const g of W.signals)post(g.r,g.s-g.dir*2,g.dir,sz);
  {const ar=st(g=>{g.fillStyle='#1457c0';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(64,64,57,0,7);g.stroke();g.translate(64,64);g.rotate(Math.PI*.75);g.fillStyle='#fff';g.fillRect(-9,-14,18,50);g.beginPath();g.moveTo(-27,-10);g.lineTo(0,-42);g.lineTo(27,-10);g.fill()});
   for(const[r,s0]of zeb){if(!'OKQ'.includes(r.id))continue;for(const d of[-1,1]){const p=at(r,s0+d*4.2,0);if(inJ(p.x,p.z,5)||near(p.x,p.z,r.id).d<5)continue;const G=new T.Group();G.position.set(p.x,.3,p.z);G.rotation.y=Math.atan2(-p.dz,p.dx);const a=new T.Mesh(new T.CylinderGeometry(.04,.04,2.8,6),poleM);a.position.y=1.4;G.add(a);for(const q of[1,-1]){const b=new T.Mesh(new T.PlaneGeometry(.72,.72),q==d?sz:ar);b.rotation.y=q*Math.PI/2;b.position.set(q*.05,2.5,0);G.add(b)}scene.add(G)}}}

  /* ---------- LED ekranlar ---------- */
  W.led=[];const led=(id,s,sd,draw)=>{const r=R[id],p=at(r,s,sd*(r.hw+5.2)),c=cv(768,384,draw),t=tex(c,{clamp:1}),m=new T.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:t,emissiveIntensity:1.0});const G=new T.Group();G.position.set(p.x,0,p.z);G.rotation.y=Math.atan2(-p.dz,p.dx)-Math.PI/2-.0+(sd>0?.35:Math.PI-.35);const a=new T.Mesh(new T.CylinderGeometry(.22,.28,5,12),poleM),b=new T.Mesh(new T.BoxGeometry(7.4,3.9,.4),boxM);a.position.y=2.5;b.position.y=6.8;const f=new T.Mesh(new T.PlaneGeometry(7,3.5),m);f.position.set(0,6.8,.22);G.add(a,b,f);const f2=f.clone();f2.rotation.y=Math.PI;f2.position.z=-.22;G.add(f2);scene.add(G);W.led.push(m)};
  const T1=(g,a,sz,y,c,f='"Arial Black",Arial,sans-serif')=>{g.font=`800 ${sz}px ${f}`;g.fillStyle=c;g.textAlign='center';g.fillText(a,384,y)};
  led('B',S('B',60,-22)-0,1,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#2a0a3e');q.addColorStop(1,'#d3155b');g.fillStyle=q;g.fillRect(0,0,w,h);T1(g,'NAMCITY',118,170,'#fff');T1(g,'GAMES',118,285,'#ffd94a');T1(g,'Yangi bozor  •  Chorsu',34,345,'#fff')});
  led('A',S('A',-350,-68),1,(g,w,h)=>{g.fillStyle='#0a3a86';g.fillRect(0,0,w,h);g.fillStyle='#17a7e0';g.beginPath();g.moveTo(0,h);g.bezierCurveTo(200,200,500,460,w,190);g.lineTo(w,h);g.fill();T1(g,'GTA AVTOMOYKA',78,165,'#fff');T1(g,'Mashinangiz yarqirasin',42,245,'#ffe04a')});
  led('K',120,1,(g,w,h)=>{g.fillStyle='#c91f2e';g.fillRect(0,0,w,h);T1(g,'NAMANGANLIKLAR.UZ',58,175,'#fff');T1(g,'Shahar yangiliklari',44,250,'#ffe6b0')});
  led('B',S('B',-1700,66),1,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#0f766e');q.addColorStop(1,'#f59e0b');g.fillStyle=q;g.fillRect(0,0,w,h);T1(g,'AFSONALAR',96,160,'#fff');T1(g,'VODIYSI',96,260,'#fff');T1(g,'500 metr, chapda G‘irvonsoy',34,335,'#fff')});
  led('O',330,-1,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#fff1f4');q.addColorStop(1,'#ffb3c6');g.fillStyle=q;g.fillRect(0,0,w,h);const r=rng(2);for(let i=0;i<26;i++){g.save();g.translate(r()*w,250+r()*140);for(let k=0;k<6;k++){g.rotate(1.047);g.fillStyle=['#d81b60','#f06292','#fff'][i%3];g.beginPath();g.ellipse(0,20,12,22,0,0,7);g.fill()}g.fillStyle='#ffca28';g.beginPath();g.arc(0,0,9,0,7);g.fill();g.restore()}T1(g,'NAMANGAN',92,120,'#a30f47');T1(g,'gullar shahri',58,190,'#a30f47')});

  /* ---------- Osmon ---------- */
  W.sky=new T.Mesh(new T.SphereGeometry(1500,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new T.Color},mid:{value:new T.Color},hor:{value:new T.Color},sun:{value:new T.Vector3(0,1,0)},sc:{value:new T.Color},st:{value:1},hill:{value:new T.Color}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform vec3 top,mid,hor,sun,sc,hill;uniform float st;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float fb(vec2 p){return n(p)*.5+n(p*2.1)*.25+n(p*4.3)*.13+n(p*9.)*.07;}
   void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.20,y));c=mix(c,top,smoothstep(.12,.7,y));float s=max(dot(v,sun),0.);c+=sc*(pow(s,900.)*6.+pow(s,40.)*.35+pow(s,6.)*.16);
   vec2 q=v.xz/(y+.12);float cl=smoothstep(.46,.85,fb(q*1.6+3.));c=mix(c,hor*1.15+sc*.12,cl*.55*smoothstep(.02,.25,y));
   vec2 g=vec2(atan(v.z,v.x)*150.,v.y*210.);float r=h(floor(g));vec2 f=fract(g)-.5;c+=st*(1.-cl)*step(.9925,r)*smoothstep(.17,.0,length(f))*smoothstep(.05,.3,y)*(.25+2.5*pow(fract(r*777.),3.))*.45;
   float a=atan(v.x,-v.z),m=.035+.055*fb(vec2(a*5.,1.))+.03*n(vec2(a*17.,4.));m*=smoothstep(2.1,.3,abs(a));c=mix(c,hill,smoothstep(m+.003,m-.003,v.y));gl_FragColor=vec4(c,1.);}`}));W.sky.frustumCulled=false;W.sky.renderOrder=-10;scene.add(W.sky);
  W.poleM=poleM;W.free=freeB;return W}
