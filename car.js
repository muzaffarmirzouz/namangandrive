// Mashinalar: hammasi kod bilan chizilgan o'z modellarimiz. Old tomoni +x, o'ng tomoni +z.
import {shut as shutD} from './eshik.js';
import * as T from 'three';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {faraNur} from './effekt.js';
import {simp} from './engil.js';
import {yumshoq,U,SF,MOB,std0 as std,lit0 as lit,clamp,sm,cv,tex} from './util.js';

import {model,hasHi,hiGeo} from './models.js';
import {plate,plateOl,plateQo,atlas,atlasM,quads,raqamOrni,katak,xizmat,N_} from './raqam.js';
const curve=pts=>x=>{let i=0;while(i<pts.length-2&&x>pts[i+1][0])i++;const [a,b]=[pts[i],pts[i+1]];return a[1]+(b[1]-a[1])*sm(a[0],b[0],x)};
export const SPECS={
 sedan:{L:4.48,W:1.70,wx:[1.36,-1.24],r:.315,R:.385,top:[[-2.24,.90],[-2.0,.985],[-1.2,1.0],[.9,.95],[1.5,.88],[2.05,.76],[2.24,.68]],gh:{f0:1.0,f1:.28,r0:-1.62,r1:-.98,y:1.43,in:.19},win:[[.10,.40],[.44,.74],[.78,.93]]},
 lux:{L:4.68,W:1.80,wx:[1.42,-1.34],r:.335,R:.405,top:[[-2.34,.90],[-2.12,1.02],[-1.3,1.05],[.9,.99],[1.6,.91],[2.15,.78],[2.34,.66]],gh:{f0:1.18,f1:.24,r0:-1.86,r1:-.96,y:1.45,in:.21},win:[[.10,.42],[.46,.74],[.77,.90]]},
 hatch:{L:3.55,W:1.52,wx:[1.12,-1.14],r:.29,R:.355,top:[[-1.78,.92],[-1.6,.98],[.7,.96],[1.2,.90],[1.6,.76],[1.78,.66]],gh:{f0:1.02,f1:.38,r0:-1.70,r1:-1.36,y:1.50,in:.15},win:[[.10,.42],[.46,.76],[.80,.94]]},
 van:{L:3.5,W:1.44,wx:[1.12,-1.12],r:.28,R:.345,top:[[-1.75,1.02],[1.2,1.02],[1.6,.98],[1.75,.88]],gh:{f0:1.60,f1:1.12,r0:-1.70,r1:-1.62,y:1.86,in:.09},win:[[.08,.30],[.35,.62],[.67,.94]]},
 suv:{L:4.5,W:1.82,wx:[1.38,-1.32],r:.36,R:.435,top:[[-2.25,1.04],[-2.0,1.10],[1.0,1.08],[1.6,1.02],[2.1,.92],[2.25,.80]],gh:{f0:1.12,f1:.46,r0:-2.08,r1:-1.74,y:1.70,in:.17},win:[[.10,.38],[.42,.68],[.72,.93]]}};

function shell(S,hi){
  const {L,W}=S,r=.34,hl=L/2,hw=W/2,yt=curve(S.top),yb0=S.r*.72;
  // reja chizig'i: old markazdan o'ng tomonga aylanib
  const P0=(hw-r)+Math.PI*r/2+(L-2*r)+Math.PI*r/2+(hw-r);
  const plan=q=>{const s=q<0?-1:1;let t=Math.abs(q),x,z,nx,nz;const a=hw-r,b=a+Math.PI*r/2,c=b+L-2*r,d=c+Math.PI*r/2;
    if(t<a){x=hl;z=t;nx=1;nz=0}else if(t<b){const k=(t-a)/r;x=hl-r+Math.cos(k)*r;z=hw-r+Math.sin(k)*r;nx=Math.cos(k);nz=Math.sin(k)}
    else if(t<c){x=hl-r-(t-b);z=hw;nx=0;nz=1}else if(t<d){const k=(t-c)/r+Math.PI/2;x=-hl+r+Math.cos(k)*r;z=hw-r+Math.sin(k)*r;nx=Math.cos(k);nz=Math.sin(k)}else{x=-hl;z=Math.max(0,a-(t-d));nx=-1;nz=0}
    const e=Math.abs(x)/hl;x-=Math.sign(x)*.07*(z/hw)**2*sm(.7,1,e);z*=1-.075*e**3;return[x,z*s,nx,nz*s]};
  const yb=(x,nz)=>{let y=yb0;if(Math.abs(nz)>.6)for(const w of S.wx){const d=Math.abs(x-w);if(d<S.R)y=Math.max(y,S.r+Math.sqrt(S.R*S.R-d*d))}return y};
  const inset=(y,t)=>{const k=clamp((y-(t-.13))/.13,0,1);let i=.09*(1-Math.sqrt(1-k*k*.98));i+=.10*Math.max(0,1-(y-yb0)/.22)**2;i+=.018*sm(t-.30,t-.20,y);i-=.012*Math.exp(-(((y-t+.32)/.05)**2));return i};
  const pt=(q,y,o=0)=>{const p=plan(q),i=inset(y,yt(p[0]))-o;return[p[0]-p[2]*i,y,p[1]-p[3]*i]};
  const patch=(q0,q1,y0,y1,o=.006,n=8,m=2)=>grid((u,v)=>{const q=q0+(q1-q0)*u;const y=typeof y0=='function'?y0(q)+(y1(q)-y0(q))*v:y0+(y1-y0)*v;return pt(q,y,o)},n,m);
  const qx=(x)=>(hw-r)+Math.PI*r/2+(hl-r-x);
  // kuzov devori + ustki qopqoq
  const qs=[];const nC=hi?9:5;for(let i=0;i<=nC;i++)qs.push((hw-r)*i/nC*.999);for(let i=1;i<=(hi?9:5);i++)qs.push(hw-r+Math.PI*r/2*i/(hi?9:5));
  const xs=new Set();for(let x=hl-r;x>-hl+r;x-=hi?.07:.2)xs.add(+x.toFixed(3));for(const w of S.wx){for(let i=0;i<=(hi?16:8);i++)xs.add(+(w+S.R*Math.cos(Math.PI*i/(hi?16:8))*.9999).toFixed(4));xs.add(w+S.R+.002);xs.add(w-S.R-.002)}
  [...xs].filter(x=>Math.abs(x)<hl-r).sort((a,b)=>b-a).forEach(x=>qs.push(qx(x)));
  for(let i=0;i<=(hi?9:5);i++)qs.push(P0-(hw-r)-Math.PI*r/2*(1-i/(hi?9:5)));for(let i=1;i<=nC;i++)qs.push(P0-(hw-r)*(1-i/nC));
  const all=[...qs.slice(1).reverse().map(q=>-q),...qs],nv=hi?16:9,nk=hi?7:4,pos=[],idx=[];
  for(const q of all){const p=plan(q),t=yt(p[0]),b=yb(p[0],p[3]);
    for(let j=0;j<=nv;j++){const v=j/nv,vv=v<.6?v/.6*.7:.7+.3*(1-(1-(v-.6)/.4)**1.8);pos.push(...pt(q,b+(t-b)*vv))}
    const e=pt(q,t);const sx=clamp(p[0],-hl+hw*.9,hl-hw*.9);
    for(let k=1;k<=nk;k++){const f=k/nk,x=e[0]+(sx-e[0])*f,z=e[2]*(1-f);pos.push(x,yt(x)+.045*(1-(1-f)**2),z)}}
  const st=nv+1+nk;for(let i=0;i<all.length-1;i++)for(let j=0;j<st-1;j++){const a=i*st+j,b=a+st;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  return{g,pt,patch,qx,yt,yb0,P0,plan}}
function grid(f,n,m){const p=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.push(...f(i/n,j/m));for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;ix.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
const flip=g=>{const i=g.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}g.computeVertexNormals();return g};
const bx=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
const clean=a=>mergeGeometries(a.map(g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal')g.deleteAttribute(k);return g}));

function greenhouse(S,sh,hi){
  const G=S.gh,wb=S.W/2-.085,wr=wb-G.in,n=hi?12:5,yb=x=>sh.yt(x)-.02;
  const xf=v=>G.f0+(G.f1-G.f0)*v,xr=v=>G.r0+(G.r1-G.r0)*v,wz=v=>wb+(wr-wb)*(v**1.25);
  const Y=(x0,v)=>{const b=yb(x0);return b+(G.y-b)*v};
  const side=(s,o=0)=>(u,v)=>{const x=xf(v)+(xr(v)-xf(v))*u;return[x,Y(xf(0)+(xr(0)-xf(0))*u,v),s*(wz(v)+o+.025*Math.sin(Math.PI*u)*v)]};
  const front=(o=0)=>(u,v)=>{const z=(u*2-1);return[xf(v)+.10*(1-z*z)+o,Y(xf(0),v)+o*.6,z*wz(v)]};
  const rear=(o=0)=>(u,v)=>{const z=(u*2-1);return[xr(v)-.08*(1-z*z)-o,Y(xr(0),v)+o*.6,z*wz(v)]};
  const roof=(u,w)=>{const z=w*2-1,x0=xf(1)+.10*(1-z*z),x1=xr(1)-.08*(1-z*z);const e=Math.sin(Math.PI*u);return[x0+(x1-x0)*u,G.y+.05*(1-z*z*z*z)*(.35+.65*Math.sqrt(e)),z*(wr+.025*Math.sin(Math.PI*u))]};
  const sub=(f,u0,u1,v0,v1)=>(u,v)=>f(u0+(u1-u0)*u,v0+(v1-v0)*v);
  const paint=[flip(grid(side(1),n,4)),grid(side(-1),n,4),grid(front(),n,4),flip(grid(rear(),n,4)),flip(grid(roof,n*2,n))];
  const glass=[grid(sub(front(.008),.06,.94,.05,.93),n,4),flip(grid(sub(rear(.008),.08,.92,.12,.90),n,4))],trim=[];
  for(const[a,b]of S.win){glass.push(flip(grid(sub(side(1,.007),a,b,.10,.88),4,3)),grid(sub(side(-1,.007),a,b,.10,.88),4,3))}
  const A=S.win[0][0]-.02,Z=S.win[S.win.length-1][1]+.02;trim.push(flip(grid(sub(side(1,.004),A,Z,.055,.925),n,3)),grid(sub(side(-1,.004),A,Z,.055,.925),n,3),grid(sub(front(.004),.03,.97,.01,.97),n,3),flip(grid(sub(rear(.004),.05,.95,.07,.95),n,3)));
  const ck=grid(sub(front(.016),.08,.92,.08,.90),n,4);{const nx=n+1,uv=[];for(let j=0;j<=4;j++)for(let i=0;i<=n;i++)uv.push(i/n,j/4);ck.setAttribute('uv',new T.Float32BufferAttribute(uv,2))}
  return{paint,glass,trim,ck}}

export function wheelGeo(r,hi){const n=hi?30:14,w=.19;const pts=[[r*.66,-w/2],[r*.93,-w/2],[r,-w/2+.03],[r,w/2-.03],[r*.93,w/2],[r*.66,w/2]].map(p=>new T.Vector2(...p));
  const tire=new T.LatheGeometry(pts,n).rotateX(Math.PI/2);const rim=[new T.TorusGeometry(r*.655,.018,6,n).translate(0,0,w/2-.01),new T.CylinderGeometry(r*.15,r*.17,.05,12).rotateX(Math.PI/2).translate(0,0,w/2-.03)];
  const k=hi?10:5;for(let i=0;i<k;i++){const a=i/k*6.283+(i%2?.13:-.13)*(hi?1:0);rim.push(new T.BoxGeometry(r*.55,r*.10,.03).translate(r*.38,0,w/2-.035).rotateZ(a))}
  const back=[new T.CylinderGeometry(r*.655,r*.655,.02,n).rotateX(Math.PI/2).translate(0,0,.0),new T.CylinderGeometry(r*.4,r*.4,.03,n).rotateX(Math.PI/2).translate(0,0,.02)];
  return{tire:clean([tire]),rim:clean(rim),back:clean(back)}}

const cache={};
function parts(type,hi){const key=type+hi;if(cache[key]&&!(hi&&cache[key].model&&!cache[key].full))return cache[key];{const m=model(type,hi);if(m){m.full=!hi||hasHi(type);const g=m.G,N=null;return cache[key]=Object.assign(m,{paint:g.paint,dark:g.dark,glass:g.glass,chrome:N,head:g.head,tail:g.tail,ind:g.ind,rev:N,W:{wheel:g.wheel},yf:m.meta.head[1]+.14,yr:m.meta.tail[1]+.14})}}const S=SPECS[type],sh=shell(S,hi),gh=greenhouse(S,sh,hi),{patch,qx,P0,pt}=sh,hw=S.W/2,yf=sh.yt(S.L/2-.1),yr=sh.yt(-S.L/2+.05);
  const paint=[sh.g,...gh.paint],dark=[...gh.trim],glass=[...gh.glass],head=[],tail=[],chrome=[],ind=[],rev=[];
  const both=f=>{f(1);f(-1)};const pq=(q0,q1,...a)=>q0<q1?patch(q0,q1,...a):patch(q1,q0,...a);const n=hi?10:4;
  const h0=yf-.20,h1=yf-.045;
  both(s=>{dark.push(pq(s*(hw*.52),s*(hw+.13),h0-.015,h1+.012,.004,n,2));head.push(pq(s*(hw*.56),s*(hw*.93),h0+.005,h1,.012,n,2));ind.push(pq(s*(hw*.955),s*(hw+.10),h0+.01,h1-.01,.012,n,2));
    const t0=yr-.27,t1=yr-.07;dark.push(pq(s*(P0-hw*.50),s*(P0-hw-.15),t0-.012,t1+.012,.004,n,2));tail.push(pq(s*(P0-hw*.72),s*(P0-hw-.14),t0,t1,.012,n,2));rev.push(pq(s*(P0-hw*.53),s*(P0-hw*.70),t0,t1,.012,4,2));
    // eshik choklari, tutqich, yon chiziq
    const G=S.gh,x0=G.f0+(G.r0-G.f0)*.02,xm=G.f0+(G.r0-G.f0)*.42,xe=S.wx[1]+S.R+.10;
    if(hi)for(const x of[x0,xm,xe])dark.push(pq(s*qx(x+.004),s*qx(x-.004),sh.yb0+.09,sh.yt(x)-.05,.0025,1,8));
    const m0=S.wx[0]-S.R-.05,m1=S.wx[1]+S.R+.05;dark.push(pq(s*qx(m0),s*qx(m1),.50,.545,.012,8,2),pq(s*qx(m0),s*qx(m1),sh.yb0-.005,sh.yb0+.075,.010,8,2));
    for(const x of[xm+.13,xe+.10]){const p=pt(s*qx(x),sh.yt(x)-.17,.018);chrome.push(bx(.15,.028,.022,...p))}
    const mp=[G.f0-.17,sh.yt(G.f0)+.10,s*(hw+.06)];paint.push(new T.SphereGeometry(1,hi?14:7,hi?10:5).scale(.085,.075,.115).translate(...mp));dark.push(bx(.05,.03,.12,mp[0],mp[1]-.05,s*(hw-.03)),bx(.012,.10,.16,mp[0]-.075,mp[1],mp[2]));
    for(const w of S.wx){dark.push(new T.TorusGeometry(S.R+.002,.013,5,hi?22:10,Math.PI*1.06).rotateZ(-.03*Math.PI).translate(w,S.r,s*(hw*(1-.075*(w/(S.L/2))**3)-.02)))}});
  dark.push(patch(-hw*.50,hw*.50,h0+.0,h1-.01,.005,n,2),patch(-hw*.62,hw*.62,.27,.37,.006,n,2),patch(P0-hw*.7,P0+hw*.7>P0?P0-.001:P0,.26,.33,.006,n,2),patch(-P0+.001,-P0+hw*.7,.26,.33,.006,n,2));
  for(let i=0;i<3;i++)chrome.push(patch(-hw*.48,hw*.48,h0+.02+i*.045,h0+.032+i*.045,.013,n,1));
  if(hi)dark.push(patch(-hw*1.12,hw*1.12,.44,.448,.003,n*2,1),patch(P0-hw*1.1,P0-.001,.52,.528,.003,n,1),patch(-P0+.001,-P0+hw*1.1,.52,.528,.003,n,1));
  // ostki qism va g'ildirak uyalari
  dark.push(bx(S.L*.93,.16,S.W*.74,0,sh.yb0+.06,0));for(const w of S.wx)dark.push(bx(S.R*2.1,S.R*1.15,S.W*.70,w,S.r+.12,0));
  dark.push(new T.CylinderGeometry(.028,.028,.16,8).rotateZ(Math.PI/2).translate(-S.L/2+.02,.24,hw*.55));
  for(const s of[-1,1])dark.push(bx(.02,.015,.52,S.gh.f0-.07,sh.yt(S.gh.f0)+.035,s*.33));
  const W=wheelGeo(S.r,hi);return cache[key]={crack:gh.ck,S,yf,yr,paint:clean(paint),dark:clean(dark),glass:clean(glass),head:clean(head),tail:clean(tail),chrome:clean(chrome),ind:clean(ind),rev:clean(rev),W}}

const M={vdark:std({vertexColors:true,roughness:.42,metalness:.25,envMapIntensity:.8,side:2}),vwheel:std({vertexColors:true,roughness:.45,metalness:.35,side:2}),dark:std({color:0x0b0c0e,roughness:.55,side:2}),chrome:std({color:0xd6dadf,roughness:.18,metalness:1,side:2}),glass:std({color:0x05070a,roughness:.04,metalness:.3,envMapIntensity:1.6,side:2}),tire:std({color:0x101113,roughness:.9}),rim:std({color:0xb9bec5,roughness:.28,metalness:.9}),back:std({color:0x1b1c1f,roughness:.6,metalness:.4})};
const shTex=tex(cv(128,64,(g,w,h)=>{g.filter='blur(7px)';g.fillStyle='#000';g.beginPath();g.roundRect(15,13,w-30,h-26,10);g.fill()}),{clamp:1});
export const shMat=new T.MeshBasicMaterial({map:shTex,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
export const glowTex=tex(cv(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.12,'rgba(255,255,255,.55)');r.addColorStop(.4,'rgba(255,255,255,.13)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}),{clamp:1});
const beamTex=tex(cv(256,128,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=(y/h-.5)*2,sp=.16+.8*u,k=Math.exp(-((v/sp)**2)*2.6)*sm(0,.12,u)*(1-sm(.35,1,u))*(1-.25*u);const i=(y*w+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=k*150}g.putImageData(im,0,0)}),{clamp:1});
// raqam joyi: [old, orqa], har biri [balandlik, markazdan masofa, qiyalik]
const rJoy=P=>P.rj||[[.43,P.S.L/2+.01,0],[.62,P.S.L/2+.01,0]];
let rqI=0;const rqM=std({color:0x111214,roughness:.6});

let ckT;const crackTex=()=>ckT??=tex(cv(512,256,(g,w,h)=>{const cx=210,cy=120;g.strokeStyle='rgba(235,245,250,.9)';for(let i=0;i<22;i++){let a=i/22*6.283+Math.random()*.2,x=cx,y=cy;g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);const n=3+Math.random()*4;for(let k=0;k<n;k++){a+=(Math.random()-.5)*.5;x+=Math.cos(a)*(12+k*9);y+=Math.sin(a)*(12+k*9);g.lineTo(x,y)}g.stroke()}for(const r of[14,30,52]){g.lineWidth=1.2;g.beginPath();for(let i=0;i<=22;i++){const a=i/22*6.283,q=r*(.8+Math.random()*.4);g[i?'lineTo':'moveTo'](cx+Math.cos(a)*q,cy+Math.sin(a)*q)}g.stroke()}}),{clamp:1});
// Evakuator: kabina, suriladigan va qiyalanadigan platforma, chig'ir arqoni. Mahalliy o'q: old +x, platforma orqada.
const TXT='EVAKUATOR XIZMATI 24/7',towSign=(w,h,bg,fg,fs)=>std({map:tex(cv(1024,Math.round(1024*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let f=fs;do{g.font=`900 ${f}px "Arial Black",Arial,sans-serif`;f-=2}while(g.measureText(TXT).width>W*.94);g.fillText(TXT,W/2,H*.54)}),{clamp:1}),roughness:.45});
export const TOW={PX:-3.0,Y:1.0,T0:-3.9,H:1.9,SL:2.7};
export function makeTow(){
  const g=new T.Group(),G=hiGeo('evak'),yel=std({color:0xf4b400,roughness:.32,metalness:.15}),stl=std({color:0x3a3f46,roughness:.5,metalness:.5}),dk=std({color:0x15171a,roughness:.7}),al=std({map:tex(cv(256,256,(q,W)=>{q.fillStyle='#8d9298';q.fillRect(0,0,W,W);for(let y=0;y<8;y++)for(let x=0;x<8;x++){q.save();q.translate(x*32+16,y*32+16);q.rotate((x+y)%2?.785:-.785);q.fillStyle='#c3c8cd';q.fillRect(-9,-3,18,5);q.fillStyle='#6f747a';q.fillRect(-9,2,18,2);q.restore()}})),roughness:.42,metalness:.45});al.map.repeat.set(7,2.6);
  const add=(ge,m,p=g)=>{const o=new T.Mesh(ge,m);o.castShadow=o.receiveShadow=true;p.add(o);return o},hm=new T.MeshStandardMaterial({color:0xcfd6dd,emissive:0xfff0d8,emissiveIntensity:0,roughness:.1}),tm=new T.MeshStandardMaterial({color:0x7d0a0c,emissive:0xff1410,emissiveIntensity:0,roughness:.2}),am=new T.MeshStandardMaterial({color:0xb35a10,emissive:0xff8a00,emissiveIntensity:0,roughness:.3}),cab=new T.Group();cab.position.x=3.15;g.add(cab);
  if(G){add(G.paint,yel,cab);add(G.dark,M.vdark,cab);add(G.glass,M.glass,cab);add(G.head,hm,cab);add(G.ind,am,cab)}else add(bx(1.7,1.8,1.95,0,1.35,0),yel,cab);
  // rama va g'ildiraklar
  add(mergeGeometries([bx(6.3,.18,.12,-.7,.66,.42),bx(6.3,.18,.12,-.7,.66,-.42),bx(.12,.14,.9,-3.8,.66,0),bx(.12,.14,.9,-1.2,.66,0),bx(.12,.14,.9,1.2,.66,0),bx(.9,.42,.34,.95,.62,.78),bx(.5,.34,.34,.05,.60,-.78),bx(.14,.10,2.0,-3.78,.50,0),bx(.10,.24,.10,-3.75,.56,.7),bx(.10,.24,.10,-3.75,.56,-.7),bx(.30,.14,.94,-3.0,.80,0)]),stl);
  for(const q of[-1,1]){add(bx(1.05,.05,.52,-1.9,.92,q*.78),dk);add(bx(.05,.12,.34,-3.86,.52,q*.78),tm)}
  const ax=[],W=G?G.wheel:null,wh=(x,z)=>{const a=new T.Group();for(const s of[-1,1])for(const k of z){const w=new T.Mesh(W||new T.CylinderGeometry(.405,.405,.23,20).rotateX(Math.PI/2),W?M.vwheel:M.tire);w.castShadow=true;w.position.z=s*k;if(s<0)w.rotation.y=Math.PI;a.add(w)}a.position.set(x,.405,0);g.add(a);ax.push(a)};wh(3.06,[.84]);wh(-1.9,[.88,.64]);
  // platforma: old bitta boshi, ikki yon borti, tili
  const piv=new T.Group();piv.position.set(TOW.PX,TOW.Y,0);g.add(piv);const bed=new T.Group();piv.add(bed);const L=TOW.H-TOW.T0,cx=(TOW.H+TOW.T0)/2-TOW.PX;
  add(bx(L,.05,2.14,cx,-.025,0),al,bed);add(mergeGeometries([bx(L-.1,.12,.10,cx,-.11,.55),bx(L-.1,.12,.10,cx,-.11,-.55),...[0,1,2,3,4,5].map(k=>bx(.07,.07,2.1,TOW.T0-TOW.PX+.5+k*.95,-.085,0))]),stl,bed);
  for(const q of[-1,1]){add(bx(L-.3,.30,.05,cx+.1,-.02,q*1.10),yel,bed);const t=add(new T.PlaneGeometry(L-.5,.27),towSign(L-.5,.27,'#f4b400','#14161a',60),bed);t.position.set(cx+.1,-.02,q*1.129);if(q<0)t.rotation.y=Math.PI;for(let k=0;k<5;k++)add(bx(.09,.05,.02,TOW.T0-TOW.PX+.35+k*1.25,-.21,q*1.10),am,bed)}
  add(mergeGeometries([bx(.07,1.0,.08,TOW.H-TOW.PX-.04,.5,.98),bx(.07,1.0,.08,TOW.H-TOW.PX-.04,.5,-.98),bx(.07,.08,2.04,TOW.H-TOW.PX-.04,1.0,0),bx(.05,.05,2.0,TOW.H-TOW.PX-.04,.52,0)]),yel,bed);
  add(new T.CylinderGeometry(.12,.12,.55,16).rotateX(Math.PI/2).translate(TOW.H-TOW.PX-.30,.15,0),stl,bed);add(bx(.34,.10,.72,TOW.H-TOW.PX-.30,.04,0),dk,bed);
  const sb=add(new T.PlaneGeometry(1.9,.36),towSign(1.9,.36,'#14161a','#ffd21f',90),bed);sb.position.set(TOW.H-TOW.PX-.085,.77,0);sb.rotation.y=-Math.PI/2;add(bx(.02,.38,1.92,TOW.H-TOW.PX-.065,.77,0),dk,bed);
  const cs=add(new T.PlaneGeometry(1.5,.20),towSign(1.5,.20,'#14161a','#ffd21f',70),cab);cs.position.set(.505,2.36,0);cs.rotation.y=Math.PI/2;add(bx(.05,.22,1.54,.475,2.36,0),dk,cab);
  const bl=new T.MeshStandardMaterial({color:0x8a4a00,emissive:0xc25a00,emissiveIntensity:2,roughness:.2});add(bx(.24,.05,1.24,.25,2.275,0),dk,cab);for(const q of[-1,1])add(new T.CapsuleGeometry(.055,.40,4,12).rotateX(Math.PI/2).scale(1.6,1,1).translate(.25,2.34,q*.33),bl,cab);
  const rope=add(new T.CylinderGeometry(.012,.012,1,6).translate(0,.5,0),dk);rope.visible=false;
  const sh=new T.Mesh(new T.PlaneGeometry(10.2,3.3),shMat);sh.rotation.x=-Math.PI/2;sh.position.set(-.05,.012,0);sh.renderOrder=5;g.add(sh);
  const gl=[];for(const q of[-1,1]){const x=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffe9c8,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));x.scale.setScalar(1.3);x.position.set(4.15,.82,q*.6);x.visible=false;g.add(x);gl.push(x)}
  // g'ildirak kamarlari: shina ustidan oshib, platformaga tortib bog'lanadi
  const km=std({color:0xe8641b,roughness:.7}),kb=[0,1,2,3].map(()=>{const o=add(new T.BufferGeometry,km);o.visible=false;return o});let ks='';
  const kamar=(n,lx,S)=>{if(n){const k=[S.wx,S.wz,S.r,lx].join();if(k!=ks){ks=k;[[1,-1],[1,1],[0,-1],[0,1]].forEach(([i,q],j)=>{const r=S.r,x=lx+S.wx[i],P=[[-r-.16,.02],[-r*.86,r*1.25],[-r*.42,r*2.0],[r*.42,r*2.0],[r*.86,r*1.25],[r+.16,.02]],G=[];for(let e=0;e<5;e++){const[a,b]=P[e],[c,d]=P[e+1],l=Math.hypot(c-a,d-b);G.push(new T.BoxGeometry(l+.02,.014,.07).rotateZ(Math.atan2(d-b,c-a)).translate(x+(a+c)/2,TOW.Y+(b+d)/2+.012,q*(S.wz+.05)))}for(const e of[-1,1])G.push(new T.BoxGeometry(.12,.05,.10).translate(x+e*(r+.16),TOW.Y+.03,q*(S.wz+.05)));kb[j].geometry.dispose();kb[j].geometry=mergeGeometries(G)})}}for(let j=0;j<4;j++)kb[j].visible=j<n};
  const v3=new T.Vector3,u3=new T.Vector3,UP=new T.Vector3(0,1,0);const st={s:0,a:0};
  // platforma ustidagi balandlik (mahalliy x bo'yicha); undan tashqarida yer
  const surf=x=>{const c=Math.cos(st.a),k=(x-TOW.PX)/c,t0=TOW.T0-TOW.PX-st.s,t1=TOW.H-TOW.PX-st.s;return k<t0||k>t1?0:Math.max(0,TOW.Y+(x-TOW.PX)*Math.tan(st.a))};
  g.userData={type:'evak',kamar,body:cab,S:{W:2.03,dz:1.0},paint:yel,beacon:bl,ax,r:.405,st,surf,set(s,a){st.s=s;st.a=a;bed.position.x=-s;piv.rotation.z=a},winch(){const k=TOW.H-TOW.PX-.30-st.s;return[TOW.PX+Math.cos(st.a)*k-Math.sin(st.a)*.2,TOW.Y+Math.sin(st.a)*k+Math.cos(st.a)*.2]},
    ropeTo(x,y){if(x===null){rope.visible=false;return}const[a,b]=this.winch();rope.visible=true;v3.set(a,b,0);u3.set(x-a,y-b,0);const l=u3.length();rope.position.copy(v3);rope.scale.set(1,l,1);rope.quaternion.setFromUnitVectors(UP,u3.divideScalar(l||1))},
    lights(on,br,ind,rev){hm.emissiveIntensity=on?4:0;for(const x of gl)x.visible=on;tm.emissiveIntensity=br?4:on?1.2:.05;am.emissiveIntensity=ind?3.5:0}};
  return g}
// Zarba: kuzov ezilishi
export {door,shut,doorAt,SLIDE} from './eshik.js';
// Siljish faqat ichkariga va chuqurlashgan sari so'nadi: kuzov, chiroq, bamper birga eziladi, hech narsa bo'rtib chiqmaydi
const joyida=m=>!m.position.x&&!m.position.y&&!m.position.z&&!m.rotation.x&&!m.rotation.y&&!m.rotation.z;
export function dent(o,lx,ly,lz,k,dx,dz){shutD(o);const u=o.userData,S=u.S;if(!S||!u.body)return;const L=(S.L||4.4)/2,B=(S.W||1.7)/2;if(dx===undefined){if(Math.abs(lx)/L>=Math.abs(lz)/B){dx=-Math.sign(lx);dz=0}else{dx=0;dz=-Math.sign(lz)}}
  if(!u.soft){u.soft=[];u.ezik={};for(const m of u.body.children){if(!m.geometry&&!m.isSprite&&!m.userData.ezil)continue;if(m.isMesh&&joyida(m)&&m.geometry.attributes.position.count>3){const g=m.geometry.clone();u.soft.push([m,m.geometry,g]);m.geometry=g}else u.soft.push([m,null,null,m.position.clone()])}}
  const jy=Math.round(dx*2)+','+Math.round((lx*-dz+lz*dx)/.7),nn=u.ezik[jy]=(u.ezik[jy]||0)+1;k/=1+.5*(nn-1);if(k<.008)return;
  const yon=Math.abs(dz)>.7,SM=yon?1.15:1.3,A=(yon?.62:.5)+k*1.5,H=.36+k*.7,wx=Array.isArray(S.wx)?S.wx:[],
    f=(x,y,z)=>{const s=(x-lx)*dx+(z-lz)*dz;if(s>=SM)return 0;const a=((z-lz)*dx-(x-lx)*dz)/A,v=(y-ly)/H,g=a*a+v*v;if(g>7)return 0;const t=1-Math.max(0,s)/SM;let q=k*Math.exp(-g)*t*t*(1+.34*Math.sin(a*A*12+y*5)*Math.sin(y*14+s*7));
      // g'ildirak atrofi kam eziladi, aks holda shina kuzovdan chiqib qoladi
      if(yon)for(const w of wx){const e=(x-w)/.46,j=Math.max(0,y-.62)/.22;q*=1-.82*Math.exp(-e*e-j*j)}return q};
  for(const[m,,g,p0]of u.soft){if(!g){const p=m.position,K=yon?[[-.2,0],[0,0],[.2,0]]:[[0,-.25],[0,-.12],[0,0],[0,.12],[0,.25]];let q=9;for(const y of[-.06,.06])for(const[X,Z]of K)q=Math.min(q,yon?f(p.x+X,p.y+y,lz):f(lx,p.y+y,p.z+Z));q*=.97;p.x+=dx*q;p.z+=dz*q;continue}const P=g.attributes.position,a=P.array,Na=g.attributes.normal,N=Na?.array,fl=N&&!(N instanceof Float32Array)?0:1;let any=false;const e=.012;
    for(let i=0;i<P.count;i++){const j=i*3,x=a[j],y=a[j+1],z=a[j+2],q=f(x,y,z);if(q<.0006)continue;any=true;a[j]=x+dx*q;a[j+2]=z+dz*q;
      if(N&&fl){const gx=(f(x+e,y,z)-q)/e,gy=(f(x,y+e,z)-q)/e,gz=(f(x,y,z+e)-q)/e,b=(dx*N[j]+dz*N[j+2])/Math.max(.35,1+dx*gx+dz*gz),X=N[j]-gx*b,Y=N[j+1]-gy*b,Z=N[j+2]-gz*b,l=Math.hypot(X,Y,Z)||1;N[j]=X/l;N[j+1]=Y/l;N[j+2]=Z/l}}
    if(any){P.needsUpdate=true;if(N&&fl)Na.needsUpdate=true}}
  // raqam ezilgan yuzaning ustida qoladi
  for(const[m,,g]of u.soft)if(g&&m.userData.rj){const L=u.soft.filter(q=>q[2]&&q[0]!=m&&q[0].visible).map(q=>q[2]);quads(m.userData.rj,0,null,m.userData.rj.slice(0,2).map((j,i)=>raqamYuza(L,j,i?-1:1,.5)),g)}}
export function undent(o){shutD(o);const u=o.userData;if(u.soft){for(const[m,g0,g,p]of u.soft){if(g){m.geometry=g0;g.dispose()}else m.position.copy(p)}u.soft=null;u.ezik=null}if(u.crackMesh)u.crackMesh.visible=false}
const axle=P=>P.ax??=mergeGeometries([-1,1].map(s=>{const g=P.W.wheel.clone();if(s<0)g.rotateY(Math.PI);return g.translate(0,0,s*P.S.wz)}));
const four=P=>P.w4??=mergeGeometries(P.S.wx.flatMap(w=>[-1,1].map(s=>{const g=P.W.wheel.clone();if(s<0)g.rotateY(Math.PI);return g.translate(w,P.S.r,s*P.S.wz)})));
const BDG={seal5:[.80,.44,.10],songplus:[.93,.40,.085]};let BM;const bdgM=()=>BM??=(()=>{const f=std({map:tex(cv(256,56,g=>{g.fillStyle='#14171c';g.fillRect(0,0,256,56);g.strokeStyle='#c9ced3';g.lineWidth=5;g.strokeRect(3,3,250,50);g.fillStyle='#e6e9ec';g.font='800 36px Arial,sans-serif';g.textAlign='center';g.fillText('N D',128,41)}),{clamp:1}),roughness:.3,metalness:.4}),k=std({color:0x14171c,roughness:.4});return[f,k,k,k,k,k]})();
const RM={},routeMat=t=>RM[t]??=new T.MeshStandardMaterial({map:tex(cv(128,128,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.strokeStyle='#c8102e';g.lineWidth=9;g.strokeRect(6,6,w-12,w-12);g.fillStyle='#c8102e';g.font='900 104px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,w/2+7)}),{clamp:1}),emissive:0xffffff,emissiveIntensity:.12,roughness:.5,side:2});
const BW=std({color:0xe8edf2,roughness:.2});
// YPX bo'yog'i: haqiqiy YPX Gentrasidagi chiziqlar. Kuzov yuzasidan qirqib olingan qatlam, joylashuvi g'ildiraklarga nisbatan
// Atlas: 0-qator o'ng yon, 1-qator chap yon, pastda yukxona orqasi, kapot va orqa oyna
const DW=2048,DH=1240,SX=1234,S0=-.36,SY=480,Y0=.27,Y1=.90,SHT=(Y1-Y0)*SY|0,ROW=316;
let DM;const decalMat=()=>DM??=(()=>{const m=std({map:tex(cv(DW,DH,(g,W,H)=>{g.clearRect(0,0,W,H);const B='#1f4fc0',R='#d8362a',F='Arial,sans-serif';
  const poly=(X,Y,p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([s,y],i)=>g[i?'lineTo':'moveTo'](X(s),Y(y)));g.fill()};
  const word=(t,x,y,w,h,c,f='900')=>{g.save();g.translate(x,y);g.font=`${f} ${h*1.38|0}px ${F}`;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';const k=w/g.measureText(t).width;g.scale(k,1);if(f=='900'){g.strokeStyle=c;g.lineWidth=h*.05;g.lineJoin='round';g.strokeText(t,0,h*.06)}g.fillText(t,0,h*.06);g.restore()};
  const tel=(x,y,r,c)=>{g.save();g.translate(x,y);g.strokeStyle=g.fillStyle=c;g.lineWidth=r*.15;g.beginPath();g.arc(0,0,r,0,7);g.stroke();g.lineCap='round';g.lineWidth=r*.26;g.rotate(-.62);g.beginPath();g.arc(r*.34,0,r*.56,2.05,4.23);g.stroke();for(const s of[-1,1]){g.beginPath();g.ellipse(r*.10,s*r*.46,r*.26,r*.17,s*.25,0,7);g.fill()}g.restore()};
  const gerb=(x,y,r)=>{const c=(q,k)=>{g.fillStyle=k;g.beginPath();g.arc(x,y,r*q,0,7);g.fill()};c(1,'#1d5a55');c(.95,'#c9a545');c(.90,'#1f6a63');g.fillStyle='#e7cf7a';for(let i=0;i<26;i++){const a=i/26*6.283;g.beginPath();g.arc(x+Math.cos(a)*r*.79,y+Math.sin(a)*r*.79,r*.045,0,7);g.fill()}c(.66,'#d9b957');c(.61,'#7fb7dd');c(.40,'#2f74b8');g.fillStyle='#f3d978';g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,q=r*(i%2?.17:.36);g[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()};
  for(const d of[0,1]){const X=s=>d?W-(s-S0)*SX:(s-S0)*SX,Y=y=>d*ROW+(Y1-y)*SY;
   // orqa keng chiziq va eshikdagi qiya bo'lak
   poly(X,Y,[[-.40,.842],[.262,.792],[.292,.632],[.205,.632],[.190,.682],[-.02,.704],[-.40,.70]],B);
   poly(X,Y,[[.200,.590],[.300,.590],[.362,.405],[.86,.362],[.90,.330],[.60,.336],[.262,.352]],B);
   poly(X,Y,[[.090,.590],[.180,.590],[.203,.500],[.112,.504]],B);poly(X,Y,[[.340,.572],[.525,.560],[.553,.462],[.374,.474]],B);
   // qizil va ko'k ingichka chiziqlar
   poly(X,Y,[[.306,.688],[.80,.664],[.965,.640],[.80,.638],[.306,.660]],R);poly(X,Y,[[.315,.646],[.80,.624],[.955,.602],[.80,.602],[.322,.622]],B);
   const w=(t,s,y,l,h,c,f)=>word(t,X(s),Y(y),l*SX,h*SY,c,f);w('YPX',.108,.742,.128,.090,'#fff');w('102',-.082,.764,.070,.072,'#fff');tel(X(d?-.036:-.143),Y(.764),.036*SY,'#fff');if(d){}
   w('YO‘L PATRUL XIZMATI',.452,.735,.290,.062,B);w('701',.645,.470,.074,.070,B);gerb(X(.695),Y(.700),.112*SY)}
  // yukxona: yuqorida katta YPX, orqa yuzasida YPX 102 va shahar nomi
  const O=2*ROW,K=470;{const X=z=>(z+.85)*K,yd=x=>O+(1-x)*.55*K,yr=v=>O+.57*K+(1-v)*.62*K;word('YPX',X(0),yd(.42),.86*K,.21*K,B);
   word('YPX',X(-.36),yr(.80),.22*K,.066*K,B);word('102',X(.40),yr(.80),.13*K,.06*K,B);tel(X(.29),yr(.80),.036*K,B);word('NAMANGAN VILOYATI IIB YHXB',X(0),yr(.19),1.02*K,.052*K,B,'800')}
  // kapot: ikki chetidagi ko'k chiziq
  {const Q=840,X=z=>Q+(.85-z)*K,Y=x=>O+(1-x)*1.2*K;for(const s of[-1,1])poly(X,Y,[[s*.66,.02],[s*.735,.02],[s*.70,.55],[s*.56,.98],[s*.54,.98],[s*.64,.55]],B)}
  // orqa oyna yozuvi
  word('VATANGA VA XALQGA SADOQAT',1690+165,O+40,300,20,'#fff','800');word('BILAN XIZMAT QILISH BURCHIMIZ',1690+165,O+76,330,20,'#fff','800')}),{clamp:1}),transparent:true,alphaTest:.02,roughness:.35,side:2});m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;return m})();
function decal(P){const S=P.S,[wf,wr]=S.wx,L=S.L/2,ky=S.L>4.7?.965:1,O=2*ROW,K=470,a=[],b=[],u=[];
  // uchburchakni to'rtburchak oyna bo'yicha qirqish
  const cut=(t,f,x0,x1,y0,y1,uv)=>{let q=t.map(v=>({v,c:f(v)}));for(const[i,l,s]of[[0,x0,1],[0,x1,-1],[1,y0,1],[1,y1,-1]]){const o=[];for(let k=0;k<q.length;k++){const A=q[k],B=q[(k+1)%q.length],p=(A.c[i]-l)*s,r=(B.c[i]-l)*s;if(p>=0)o.push(A);if(p>=0!=r>=0){const h=p/(p-r);o.push({v:A.v.map((e,j)=>e+(B.v[j]-e)*h),c:A.c.map((e,j)=>e+(B.c[j]-e)*h)})}}q=o;if(q.length<3)return}
    const put=e=>{const v=e.v,m=Math.hypot(v[3],v[4],v[5])||1;for(let j=0;j<3;j++){a.push(v[j]+v[j+3]/m*.003);b.push(v[j+3]/m)}const w=uv(e.c);u.push(w[0]/DW,1-w[1]/DH)};for(let k=1;k+1<q.length;k++){put(q[0]);put(q[k]);put(q[k+1])}};
  const each=(G,fn)=>{if(!G)return;const g=G.index?G.toNonIndexed():G,p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i+=9){const t=[0,3,6].map(k=>[p[i+k],p[i+k+1],p[i+k+2],n[i+k],n[i+k+1],n[i+k+2]]),m=k=>(t[0][k]+t[1][k]+t[2][k])/3;fn(t,m(0),m(1),m(2),m(3),m(4),m(5))}};
  // yukxona qopqog'i chegarasi va orqa yuzaning balandligi
  let dk=-9,dy=0;each(P.paint,(t,x,y,z,nx,ny)=>{if(ny>.8&&x<wr-.1&&y<1.15&&Math.abs(z)<.45){dk=Math.max(dk,x);dy=Math.max(dy,y)}});const rh=S.L>4.7?.65:.47,d1=dk>-9?dk:-L+.5,ry=dy||.95;
  each(P.paint,(t,x,y,z,nx,ny,nz)=>{const az=Math.abs(z);
    if(Math.abs(nz)>.38&&az>S.W*.36&&y<1.02&&y>.2){const d=z>0?0:1;cut(t,v=>[(v[0]-wr)/(wf-wr),v[1]*ky],S0+.002,S0+DW/SX-.002,Y0+.002,Y1-.002,c=>{const X=(c[0]-S0)*SX;return[d?DW-X:X,d*ROW+(Y1-c[1])*SY]});return}
    if(ny>.62&&x<wr-.05&&y>.8&&az<.8)cut(t,v=>[v[2],(v[0]+L)/(d1+L)],-.62,.62,.02,1,c=>[(c[0]+.85)*K,O+(1-c[1])*.55*K]);
    else if(nx<-.5&&x<-L+.6)cut(t,v=>[v[2],(v[1]-ry+rh)/rh],-.80,.80,.01,.99,c=>[(c[0]+.85)*K,O+.57*K+(1-c[1])*.62*K]);
    else if(ny>.45&&x>wf-.75)cut(t,v=>[v[2]*1.725/S.W,(v[0]-wf+.62)/1.27],-.80,.80,.01,.99,c=>[840+(.85-c[0])*K,O+(1-c[1])*1.2*K])});
  let g0=9,g1=0;each(P.glass,(t,x,y,z,nx)=>{if(nx<-.25&&x<-.6){g0=Math.min(g0,y);g1=Math.max(g1,y)}});if(g1>g0)each(P.glass,(t,x,y,z,nx)=>{if(nx<-.25&&x<-.6)cut(t,v=>[v[2],v[1]],-.52,.52,(g0+g1)/2-.12,(g0+g1)/2+.06,c=>[1855+c[0]*330,O+((g0+g1)/2+.06-c[1])/.18*112])});
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(a,3));q.setAttribute('normal',new T.Float32BufferAttribute(b,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));return q}
// YPX Gentrasida eshik moldingi oq: qora qismlardan ajratib olinadi
function mold(P){const G=P.dark.index?P.dark.toNonIndexed():P.dark,p=G.attributes.position.array,A=[[],[]];for(let i=0;i<p.length;i+=9){const m=k=>(p[i+k]+p[i+k+3]+p[i+k+6])/3,y=m(1),z=Math.abs(m(2)),x=m(0);A[y>.55&&y<.69&&z>P.S.W*.46&&x<P.S.wx[0]-.3&&x>P.S.wx[1]+.2?1:0].push(i/3,i/3+1,i/3+2)}
  return A.map(ix=>{const g=new T.BufferGeometry();for(const k in G.attributes){const a=G.attributes[k],n=a.itemSize,o=new Float32Array(ix.length*n);ix.forEach((v,i)=>{for(let j=0;j<n;j++)o[i*n+j]=a.array[v*n+j]});g.setAttribute(k,new T.BufferAttribute(o,n))}g.userData.keep=1;return g})}
// hamma mashinada bir xil bo'lgan yassi shakllar bitta nusxada turadi
const UG={},umum=(k,f)=>UG[k]??=f();
// do'stning mashinasi ketganda faqat o'ziga tegishli narsalar bo'shatiladi (kuzov shakllari umumiy)
/* Faraning asfaltdagi nuri doim yo'l sathida yotadi. Ilgari u mashinaga qattiq bog'langan tekis varaq edi: mashina yo'lkada,
   ko'prik yoki tepalikda tursa, varaq yerdan 20 sm va undan ham baland ko'tarilib, oyoq va g'ildiraklarning pastini yopib qo'yardi. */
const nurTekis=()=>new T.PlaneGeometry(22,11,12,4).rotateX(-Math.PI/2);
export const YER={sath:null}; // (x,z,y) -> [yo'l sathi, tekismi]; game.js beradi
const nV=new T.Vector3;
function nurYer(o,b){if(!YER.sath)return;const p=o.position,r=o.rotation,u=b.userData;if(Math.abs(p.x-u.x)+Math.abs(p.z-u.z)<.2&&Math.abs(p.y-u.y)<.004&&u.r==r.y&&u.e==r.z)return;u.x=p.x;u.z=p.z;u.y=p.y;u.r=r.y;u.e=r.z;
  const c=Math.cos(r.y),s=-Math.sin(r.y),X=b.position.x,q=[-10,0,10].map(d=>YER.sath(p.x+c*(X+d),p.z+s*(X+d),p.y)),g0=umum('nur',nurTekis);
  if(!r.x&&!r.z&&q.every(e=>!e)){b.geometry=g0;b.position.y=.014-p.y;return}
  const g=u.g??=g0.clone(),A=g.attributes.position,P0=g0.attributes.position,ex=nV.set(1,0,0).applyQuaternion(o.quaternion).y,ez=nV.set(0,0,1).applyQuaternion(o.quaternion).y,ey=nV.set(0,1,0).applyQuaternion(o.quaternion).y;b.position.y=0;
  for(let i=0;i<A.count;i++){const l=P0.getX(i)+X,w=P0.getZ(i);A.setY(i,(YER.sath(p.x+c*l-s*w,p.z+s*l+c*w,p.y)+.014-p.y-ex*l-ez*w)/ey)}A.needsUpdate=true;b.geometry=g}
export function yoqot(o){undent(o);const u=o.userData;if(u.dost){plateQo(u.raqam);u.dost=0}if(u.uzb){plateQo(u.uzb);u.uzb=0}const M_=new Set([u.paint,u.hm,u.tm,u.im,u.rm]);o.traverse(x=>{if(x.isSprite||x==u.beam)M_.add(x.material);if(x==u.beam)x.userData.g?.dispose()});for(const m of M_)m?.dispose()}
// Raqam turadigan joydagi yuza: L - shakllar, j - joy [balandlik, masofa, qiyalik], s - old (1) yoki orqa (-1). Eng tashqi yuza ustidan o'tadigan
// tekislik qaytadi: [surilish, tik qiyaligi, yon qiyaligi]. Shakl soddalashganda yoki ezilganda ham raqam kuzov ichiga kirib ketmaydi
const YU_=5,YV_=3;
export function raqamYuza(L,[y0,x0,q],s,ich=.12){const cs=Math.cos(q*Math.PI/180),sn=Math.sin(q*Math.PI/180),H=new Float32Array(YU_*YV_).fill(-9),U=i=>(i/(YU_-1)-.5)*.5,V=i=>(i/(YV_-1)-.5)*.1,a=[0,0,0],b=[0,0,0],c=[0,0,0];
  for(const g of L){const P=g.attributes.position,I=g.index?g.index.array:null,n=I?I.length:P.count;const o=(i,t)=>{const j=I?I[i]:i,z=P.getZ(j);if(z>.9||z<-.9)return false;const x=s*P.getX(j)-x0;if(x<-.7)return false;const y=P.getY(j)-y0;t[0]=-s*z;t[1]=x*sn+y*cs;t[2]=x*cs-y*sn;return true};
    for(let i=0;i+2<n;i+=3){if(!o(i,a)||!o(i+1,b)||!o(i+2,c))continue;if(a[1]>.06&&b[1]>.06&&c[1]>.06||a[1]<-.06&&b[1]<-.06&&c[1]<-.06||a[0]>.26&&b[0]>.26&&c[0]>.26||a[0]<-.26&&b[0]<-.26&&c[0]<-.26)continue;
      const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-9)continue;
      for(let k=0;k<H.length;k++){const u=U(k%YU_)-c[0],v=V(k/YU_|0)-c[1],e=((b[1]-c[1])*u+(c[0]-b[0])*v)/d,f=((c[1]-a[1])*u+(a[0]-c[0])*v)/d;if(e<-.001||f<-.001||e+f>1.001)continue;const w=e*a[2]+f*b[2]+(1-e-f)*c[2];if(w>H[k]&&w<.16&&w>-ich)H[k]=w}}}
  // chetlari bo'yicha qiyalik, keyin hamma nuqtadan yuqoriga ko'tariladi
  const mx=f=>{let m=-9;H.forEach((h,k)=>{if(f(k%YU_,k/YU_|0)&&h>m)m=h});return m},ch=(p,q,l)=>p<-8||q<-8?0:clamp((p-q)/l,-.45,.45),kv=ch(mx((i,j)=>j==YV_-1),mx((i,j)=>!j),.1),ku=ch(mx(i=>i==YU_-1),mx(i=>!i),.5);let t=-9;H.forEach((h,k)=>{if(h>-8)t=Math.max(t,h-kv*V(k/YU_|0)-ku*U(k%YU_))});return t<-8?[0,0,0]:[t,kv,ku]}
// ramkasi bilan raqam belgisini old va orqaga taqadi; J - [old, orqa]: [balandlik, masofa, qiyalik, yon tomonga siljish]
export function raqamTaq(body,rM,J){for(const s of[1,-1]){const[y,x,q,z=0]=J[s>0?0:1],a=q*Math.PI/180,qoy=(g,m,d,ry)=>{const r=new T.Mesh(g,m);r.rotation.set(0,ry,-s*a,'ZYX');r.position.set(s*(x+Math.cos(a)*d),y-Math.sin(a)*d,z);body.add(r);return r};qoy(umum('rk',()=>new T.BoxGeometry(.016,.13,.538)),rqM,.006,0);(body.userData.rq??=[]).push(qoy(umum('rq',()=>new T.PlaneGeometry(.52,.112)),rM,.0155,s*Math.PI/2))}}
export function makeCar(type,color,{hi=false,police=false,taxi=false,amb=false,route='',name='',raqam,dost=0}={}){
  const P=parts(type,hi||police&&hasHi(type)),S=P.S,o=new T.Group(),body=new T.Group();o.add(body);
  const pm=hi?lit(new T.MeshPhysicalMaterial({color,roughness:.42,metalness:.25,clearcoat:1,clearcoatRoughness:.06,side:2})):std({color,roughness:.28,metalness:.2,side:2});
  const mdl=P.model,add=(g,m,c)=>{if(!g)return;const x=new T.Mesh(g,m);x.castShadow=!!c;body.add(x);return x};
  add(P.paint,pm,1).receiveShadow=hi;add(P.dark,mdl?M.vdark:M.dark,hi);o.userData.oyna=add(P.glass,M.glass);add(P.chrome,M.chrome);
  const hm=new T.MeshStandardMaterial({color:0xcfd6dd,emissive:0xfff0d8,emissiveIntensity:3,roughness:.1}),tm=new T.MeshStandardMaterial({color:0x7d0a0c,emissive:0xff1410,emissiveIntensity:1.2,roughness:.2}),im=new T.MeshStandardMaterial({color:0xb35a10,emissive:0xff8a00,emissiveIntensity:0,roughness:.25}),rm=new T.MeshStandardMaterial({color:0xb9bdc2,emissive:0xffffff,emissiveIntensity:0,roughness:.2});
  add(P.head,hm);add(P.tail,tm);const n0=body.children.length;add(P.ind,im);add(P.rev,rm);
  const wheels=[];
  if(mdl){if(hi)for(const[i,w]of S.wx.entries())for(const s of[-1,1]){const g=new T.Group(),sp=new T.Group();g.position.set(w,S.r,s*S.wz);if(s<0)g.rotation.y=Math.PI;const x=new T.Mesh(P.W.wheel,M.vwheel);x.castShadow=true;sp.add(x);g.add(sp);o.add(g);wheels.push({g,sp,front:!i,s})}else{o.userData.r=S.r;o.userData.ax=S.wx.map((w,i)=>{const a=new T.Mesh(axle(P),M.vwheel);a.position.set(w,S.r,0);o.add(a);return a})}}
  else if(hi)for(const[i,w]of S.wx.entries())for(const s of[-1,1]){const g=new T.Group(),sp=new T.Group();g.position.set(w,S.r,s*(S.W/2-.125));if(s<0)g.rotation.y=Math.PI;for(const[k,m]of[['tire',M.tire],['rim',M.rim],['back',M.back]]){const x=new T.Mesh(P.W[k],m);x.castShadow=k=='tire';sp.add(x)}g.add(sp);o.add(g);wheels.push({g,sp,front:!i,s})}
  else{P.wm??=Object.fromEntries(['tire','rim'].map(k=>[k,mergeGeometries(S.wx.flatMap(w=>[-1,1].map(s=>{const g=P.W[k].clone();if(s<0)g.rotateY(Math.PI);return g.translate(w,S.r,s*(S.W/2-.125))})))]));for(const k of['tire','rim'])o.add(new T.Mesh(P.wm[k],M[k]))}
  o.userData.mayda=body.children.slice(n0).concat(body.children.filter(x=>x.material==M.chrome));const n1=body.children.length;
  const rj=rJoy(P);
  if(hi||police||name){const t=name||(police?xizmat():'50 N 777 DR');o.userData.raqam=t;o.userData.dost=dost;const rM=dost?plateOl(t):plate(t);raqamTaq(body,rM,rj)}
  else{const i=o.userData.rn=(raqam??rqI++)%N_,m=new T.Mesh(quads(rj,i),atlas());m.userData.rj=rj;body.add(m)}
  o.userData.mayda.push(...body.children.slice(n1));
  if(police&&mdl){if(type=='gentra'){P.mold??=mold(P);const d=body.children.find(m=>m.geometry==P.dark);if(d)d.geometry=P.mold[0];add(P.mold[1],pm)}const q=P.dec??=decal(P);const x=new T.Mesh(q,decalMat());x.receiveShadow=true;body.add(x);let ry=0;for(const G of[P.paint,P.glass,P.dark]){const p=G.attributes.position.array;for(let i=0;i<p.length;i+=3)if(Math.abs(p[i]+.30)<.12&&Math.abs(p[i+2])<.2)ry=Math.max(ry,p[i+1])}
    body.add(new T.Mesh(mergeGeometries([bx(.20,.035,1.16,-.30,ry+.055,0),bx(.10,.05,.05,-.30,ry+.02,.48),bx(.10,.05,.05,-.30,ry+.02,-.48)]),M.dark));const cap=(z0,z1)=>new T.CapsuleGeometry(.052,Math.abs(z1-z0)-.08,4,12).rotateX(Math.PI/2).scale(1.55,1,1).translate(-.30,ry+.118,(z0+z1)/2);body.add(new T.Mesh(cap(-.09,.09),BW));
    o.userData.bar=[-1,1].map(s=>{const m=new T.MeshStandardMaterial({color:s<0?0x9a0406:0x0a1c9a,emissive:s<0?0x8c0002:0x000c9c,emissiveIntensity:0,roughness:.15});body.add(new T.Mesh(cap(s*.10,s*.57),m));return m})}
  else if(police){const w=S.W/2;for(const s of[-1,1]){const p=new T.Mesh(new T.PlaneGeometry(1.75,.26),std({map:tex(cv(512,76,(g,W,H)=>{g.fillStyle='#1450b4';g.fillRect(0,0,W,H);g.fillStyle='#d9f23c';g.fillRect(0,H-10,W,10);g.fillStyle='#fff';g.font='800 50px Arial,sans-serif';g.textAlign='center';g.fillText('Y P X',W/2,52)}),{clamp:1}),roughness:.4}));p.position.set(-.02,.72,s*(w+.012));if(s<0)p.rotation.y=Math.PI;body.add(p)}
    body.add(new T.Mesh(bx(.24,.05,1.1,-.35,S.gh.y+.07,0),M.dark));o.userData.bar=[-1,1].map(s=>{const m=new T.MeshStandardMaterial({color:s<0?0x7a0a0a:0x0a1a7a,emissive:s<0?0xff1010:0x1030ff,emissiveIntensity:0});body.add(new T.Mesh(bx(.22,.11,.46,-.35,S.gh.y+.14,s*.29),m));return m})}
  if(amb){const w=S.W/2;for(const s of[-1,1]){const p=new T.Mesh(new T.PlaneGeometry(1.9,.42),std({map:tex(cv(512,112,(g,W,H)=>{g.fillStyle='#d3152b';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='800 62px Arial,sans-serif';g.textAlign='center';g.fillText('TEZ YORDAM 103',W/2,78)}),{clamp:1}),roughness:.4}));p.position.set(-.2,.74,s*(w+.012));if(s<0)p.rotation.y=Math.PI;body.add(p)}o.userData.bar=[-1,1].map(s=>{const m=new T.MeshStandardMaterial({color:0x0a1a7a,emissive:0x1040ff,emissiveIntensity:0});body.add(new T.Mesh(bx(.24,.13,.4,.5,S.gh.y+.13,s*.3),m));return m})}
  if(hi&&P.crack){o.userData.crackMesh=new T.Mesh(P.crack,new T.MeshBasicMaterial({map:crackTex(),transparent:true,depthWrite:false,side:2,opacity:.85}));o.userData.crackMesh.visible=false;body.add(o.userData.crackMesh)}
  if(hi&&BDG[type]){const[y,w,h]=BDG[type];let X=0;for(const k of['paint','dark'])if(P[k]){const p=P[k].attributes.position.array;for(let i=0;i<p.length;i+=3)if(Math.abs(p[i+1]-y)<h&&Math.abs(p[i+2])<.16)X=Math.max(X,p[i])}const b=new T.Mesh(new T.BoxGeometry(.03,h,w),bdgM());b.position.set(X+.008,y,0);body.add(b)}
  if(route){const[x,y,z,t]=[1.44,1.375,.37,-.72];const p=new T.Mesh(umum('yn',()=>new T.PlaneGeometry(.24,.24)),routeMat(route));p.position.set(x,y,z);p.rotation.order='YXZ';p.rotation.y=Math.PI/2;p.rotation.x=t;p.renderOrder=4;body.add(p)}
  if(taxi){const m=new T.MeshStandardMaterial({map:tex(cv(256,80,(g,w,h)=>{g.fillStyle='#ffc526';g.fillRect(0,0,w,h);g.fillStyle='#111';g.font='800 58px Arial,sans-serif';g.textAlign='center';g.fillText('TAKSI',w/2,62)}),{clamp:1}),emissive:0xffb020,emissiveIntensity:.25});const b=new T.Mesh(new T.BoxGeometry(.16,.16,.52),[m,m,M.dark,M.dark,M.dark,M.dark]);b.position.set(-.3,S.gh.y+.13,0);body.add(b);o.userData.sign=b}
  const sh=new T.Mesh(umum('s'+S.L+'/'+S.W,()=>new T.PlaneGeometry(S.L*1.28,S.W*1.62,6,2)),shMat);sh.rotation.x=-Math.PI/2;sh.position.y=.012;sh.renderOrder=5;o.add(sh);
  const beam=new T.Mesh(umum('nur',nurTekis),yumshoq(new T.MeshBasicMaterial({map:beamTex,color:0xffd9a6,transparent:true,opacity:.24,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));beam.position.set(S.L/2+10.4,.004,0);beam.renderOrder=6;o.add(beam);
  let hz=null;if(SF&&(hi||!MOB)){const q=mdl?P.meta.head:[S.L/2,P.yf-.14,S.W*.37];hz=faraNur(q[1],q[2],q[0]+.05);hz.visible=false;o.add(hz)}
  const gl=[];for(const f of[1,-1])for(const s of[-1,1]){const m=new T.SpriteMaterial({map:glowTex,color:f>0?0xffdfb4:0xff2418,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false});const x=new T.Sprite(m);x.scale.setScalar(f>0?1.0:.75);if(mdl){const q=f>0?P.meta.head:P.meta.tail;x.position.set(q[0]+f*.12,q[1],s*q[2])}else x.position.set(f*(S.L/2+.05),(f>0?P.yf:P.yr)-.14,s*S.W*.37);x.userData.f=f;o.add(x);gl.push(x)}
  // orqa chiroqlarning asfaltdagi qizil shu'lasi
  let rg=null;if(hi){rg=new T.Mesh(new T.PlaneGeometry(3.6,3.4,3,2),new T.MeshBasicMaterial({map:glowTex,color:0xff2015,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));rg.rotation.x=-Math.PI/2;rg.position.set(-S.L/2-.45,.03,0);rg.renderOrder=6;rg.visible=false;o.add(rg)}
  // burilish va avariya chiroqlari: to'rt burchakda, oldida ham orqasida ham
  const bk=[];for(const f of[1,-1])for(const s of[-1,1])for(const[z,c,op]of[[.95,0xff8a00,.9],[.26,0xffd08a,1]]){const b=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false}));b.scale.setScalar(z);if(mdl){const q=f>0?P.meta.head:P.meta.tail;b.position.set(f*Math.max(S.L/2+.05,Math.abs(q[0])+.1),q[1],s*Math.max(q[2],S.W*.32))}else b.position.set(f*(S.L/2+.08),(f>0?P.yf:P.yr)-.16,s*S.W*.43);b.userData.s=s;b.visible=false;b.renderOrder=7;o.add(b);bk.push(b)}
  Object.assign(o.userData,{type,S,body,wheels,paint:pm,hm,tm,im,rm,beam,gl});
  o.userData.nur=()=>{if(beam.visible)nurYer(o,beam)};
  o.userData.lights=(on,brake,blinkL,rev)=>{hm.emissiveIntensity=on?3:0;tm.emissiveIntensity=brake?5:on?1.3:.05;rm.emissiveIntensity=rev?2.5:0;const bb=blinkL===true?3:+blinkL||0;im.emissiveIntensity=bb==3?4:0;tm.emissive.setHex(bb==3?0xff7a00:0xff1410);if(bb==3)tm.emissiveIntensity=5.5;for(const b of bk)b.visible=!!(bb&(b.userData.s<0?1:2));beam.visible=on&&!hi;o.userData.nur();if(hz)hz.visible=!!on&&U.night.value>0;for(const g of gl){g.visible=on||(brake&&g.userData.f<0);g.material.opacity=g.userData.f>0?.42:brake?.85:.42;if(g.userData.f<0)g.scale.setScalar(brake?1.35:1.05)}if(rg){const n=U.night.value>0;rg.visible=n&&on||!!brake;rg.material.opacity=n?(brake?.30:.13):.08}};
  return o}

// Turargohdagi mashinalar: har bir tur bitta chizishda
// shakli bir marta yasaladi: hamma turargoh bitta nusxani ishlatadi, xotiraga bir marta yoziladi
const PKG=new Map;
export function parkedCars(L){const G=new T.Group(),C=[0xf2f2ee,0xf2f2ee,0xe4e4df,0xb9bec4,0x7f868e,0x17181b,0x23415f,0x6d1420],by={};for(const l of L)(by[l.t]??=[]).push(l);const M4=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,v=new T.Vector3,one=new T.Vector3(1,1,1),c=new T.Color;
  for(const t in by){const P=parts(t,false),S=P.S,l=by[t];if(!P.model)P.wm??=Object.fromEntries(['tire','rim'].map(k=>[k,mergeGeometries(S.wx.flatMap(w=>[-1,1].map(s=>{const g=P.W[k].clone();if(s<0)g.rotateY(Math.PI);return g.translate(w,S.r,s*(S.W/2-.125))})))]));
    const D=new T.Color(0xd6dadf),R=new T.Color(0x8d0d10),G5=new T.Color(0x05070a),E=(h,r,m)=>{const c=new T.Color(h);return[[c.r,c.g,c.b],0,r,m]};
    {let g=PKG.get(t);if(!g)PKG.set(t,g=birga([[P.paint,[1,1,1],1,.3,.2],...(P.model?[[P.dark,'v',0,.42,.25],[four(P),'v',0,.45,.35]]:[[P.dark,...E(0x0b0c0e,.55,0)],[P.wm.tire,...E(0x101113,.9,0)],[P.wm.rim,...E(0xb9bec5,.28,.9)]]),[P.glass,[G5.r,G5.g,G5.b],0,.04,.3],[P.head,[D.r,D.g,D.b],0,.18,1],[P.tail,[R.r,R.g,R.b],0,.3,0]]));const o=new T.InstancedMesh(g,PKM(),l.length);l.forEach((k,i)=>{M4.compose(v.set(k.x,0,k.z),q.setFromEuler(e.set(0,-k.h,0)),one);o.setMatrixAt(i,M4);o.setColorAt(i,c.setHex(C[k.c*C.length|0]))});o.computeBoundingSphere();G.add(o)}}{const Q=[];for(const t in by){const P=parts(t,false),S=P.S;for(const k of by[t]){M4.compose(v.set(k.x,0,k.z),q.setFromEuler(e.set(0,-k.h,0)),one);Q.push(quads(rJoy(P),Math.abs(k.x*7.3+k.z*3.1|0)%N_,M4))}}if(Q.length){const m=new T.Mesh(mergeGeometries(Q),atlas());m.geometry.computeBoundingSphere();G.add(m)}}return G}
// Uzoqdagi va ko'cha chetidagi mashinalar: har bir tur bitta chizishda (kuzov rangi nusxa rangidan)
function flat(list){let n=0;for(const[g]of list)n+=(g.index?g.index.count:g.attributes.position.count);const p=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let k=0;for(const[g,c]of list){const a=g.attributes,ix=g.index,m=ix?ix.count:a.position.count;for(let i=0;i<m;i++,k+=3){const j=ix?ix.getX(i):i;p[k]=a.position.getX(j);p[k+1]=a.position.getY(j);p[k+2]=a.position.getZ(j);N[k]=a.normal.getX(j);N[k+1]=a.normal.getY(j);N[k+2]=a.normal.getZ(j);if(c=='v'&&a.color){C[k]=a.color.getX(j);C[k+1]=a.color.getY(j);C[k+2]=a.color.getZ(j)}else{const q=c=='v'?[.05,.05,.055]:c;C[k]=q[0];C[k+1]=q[1];C[k+2]=q[2]}}}const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(p,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('color',new T.BufferAttribute(C,3));return o}
// bir turdagi mashinaning hamma qismi (kuzov, qora qismlar, oyna, chiroqlar) bitta shaklda; kd - qism turi: 1 kuzov, 0 qora, 2 oyna, 3 old, 4 orqa chiroq
let PKm;const PKM=()=>PKm??=std({vertexColors:true,roughness:.42,metalness:.2,side:2},{vHead:'attribute vec4 kd;varying vec2 vK;',vMain:'\n vK=kd.yz/255.;\n#ifdef USE_INSTANCING_COLOR\n if(kd.x<.5)vColor=color;\n#endif\n',fHead:'varying vec2 vK;',rough:'roughnessFactor=vK.x;',metal:'metalnessFactor=vK.y;'});
function birga(list){let nv=0,ni=0;const R=list.map(([g,c,k,r=.42,mt=.2])=>{const n=g.attributes.position.count,ix=g.index?g.index.array:null,m=new Int32Array(n).fill(-1),I=[],V=[];for(let i=0,e=ix?ix.length:n;i<e;i++){const j=ix?ix[i]:i;if(m[j]<0){m[j]=V.length;V.push(j)}I.push(m[j])}nv+=V.length;ni+=I.length;return{g,c,k,r,mt,I,V}}),p=new Float32Array(nv*3),N=new Int8Array(nv*4),C=new Float32Array(nv*3),K=new Uint8Array(nv*4),X=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let v=0,x=0;const nb=q=>Math.max(-127,Math.min(127,Math.round(q*127)));
  for(const{g,c,k,r,mt,I,V}of R){const P=g.attributes.position,O=g.attributes.normal,L=g.attributes.color;for(const i of I)X[x++]=v+i;for(const j of V){p[v*3]=P.getX(j);p[v*3+1]=P.getY(j);p[v*3+2]=P.getZ(j);N[v*4]=nb(O.getX(j));N[v*4+1]=nb(O.getY(j));N[v*4+2]=nb(O.getZ(j));const q=c=='v'?L?[L.getX(j),L.getY(j),L.getZ(j)]:[.05,.05,.055]:c;C[v*3]=q[0];C[v*3+1]=q[1];C[v*3+2]=q[2];K[v*4]=k;K[v*4+1]=Math.round(r*255);K[v*4+2]=Math.round(mt*255);v++}}
  const o=new T.BufferGeometry;o.setAttribute('position',new T.BufferAttribute(p,3));o.setAttribute('normal',new T.BufferAttribute(N,4,true));o.setAttribute('color',new T.BufferAttribute(C,3));o.setAttribute('kd',new T.BufferAttribute(K,4));o.setIndex(new T.BufferAttribute(X,1));o.userData.keep=o.userData.nf=1;return o}
// yq - yaqindagi mashinalarni to'liq shaklda chizadigan yordamchi (yaqin.js)
export function makeFleet(scene,types,cap,shadow,RU=110){let yq=null;const mt=std({vertexColors:true,roughness:.42,metalness:.2,side:2},{vHead:'attribute vec4 kd,io;varying vec2 vK;',vMain:'\n vK=vec2(kd.x,io.w);if(kd.x==1.)vColor=io.xyz;',fHead:'varying vec2 vK;',rough:'roughnessFactor=vK.x>.5&&vK.x<1.5?.28:vK.x>1.5&&vK.x<2.5?.04:.42;',emis:'if(vK.x>1.5&&vK.x<2.5)metalnessFactor=.3;if(vK.x>2.5&&vK.y>.5){diffuseColor.rgb=vec3(0.);totalEmissiveRadiance=vK.x<3.5?vec3(4.,3.6,3.):vec3(1.3,.05,.04);}'}),F={},M4=new T.Matrix4,q=new T.Quaternion,e=new T.Euler(0,0,0,'YZX'),v=new T.Vector3,one=new T.Vector3(1,1,1),sc=new T.Vector3,c=new T.Color,N=cap*4,GL=new T.Color(0x05070a),sim=g=>g.attributes.position.count>900&&simp(g,.075)||g;
  for(const t of new Set(types)){const P=parts(t,false),S=P.S;if(!P.model)P.wm??=Object.fromEntries(['tire','rim'].map(k=>[k,mergeGeometries(S.wx.flatMap(w=>[-1,1].map(s=>{const g=P.W[k].clone();if(s<0)g.rotateY(Math.PI);return g.translate(w,S.r,s*(S.W/2-.125))})))]));
    const pt=sim(P.paint),g=birga([[pt,[1,1,1],1],...(P.model?[[sim(P.dark),'v',0],[sim(four(P)),'v',0]]:[[sim(P.dark),[.02,.02,.022],0],[sim(P.wm.tire),[.012,.012,.013],0],[sim(P.wm.rim),[.4,.4,.42],0]]),[sim(P.glass),[GL.r,GL.g,GL.b],2],[P.head,[.75,.78,.8],3],[P.tail,[.30,.012,.014],4]]),np=pt.index?pt.index.count:pt.attributes.position.count,io=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);io.setUsage(T.DynamicDrawUsage);g.setAttribute('io',io);
    const mk=(g,io,np)=>{const a=new T.InstancedMesh(g,mt,cap);a.frustumCulled=false;a.count=0;a.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(a);a.castShadow=shadow;
      // soyaga faqat kuzovi tushadi
      a.onBeforeShadow=()=>g.setDrawRange(0,np);a.onAfterShadow=()=>g.setDrawRange(0,Infinity);return{a,io,n:0}},k1=mk(g,io,np);
    // uzoqdagisi: soddaroq shakl, farqi bir pikselga yetmaydi
    let k2=null;{const u=simp(g,.21);if(u&&u.index.count<g.index.count*.6){const io2=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);io2.setUsage(T.DynamicDrawUsage);u.setAttribute('io',io2);u.userData.nf=1;k2=mk(u,io2,0);k2.a.castShadow=false}}
const J=rJoy(P),rq=k=>k&&[0,1].map(i=>raqamOrni(J[i],i?-1:1,raqamYuza([k.a.geometry],J[i],i?-1:1)));F[t]={k1,k2,r1:rq(k1),r2:rq(k2),S,h:P.model?P.meta.head:[S.L/2+.05,P.yf-.14,S.W*.37],t:P.model?P.meta.tail:[-S.L/2-.05,P.yr-.14,S.W*.37]}}
  const sh=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shMat,cap*2);sh.frustumCulled=false;sh.renderOrder=5;sh.count=0;scene.add(sh);let ns=0,np=0;
  const pg=new T.BufferGeometry(),pp=new Float32Array(N*3),pc=new Float32Array(N*3);pg.setAttribute('position',new T.BufferAttribute(pp,3).setUsage(T.DynamicDrawUsage));pg.setAttribute('color',new T.BufferAttribute(pc,3).setUsage(T.DynamicDrawUsage));const pts=new T.Points(pg,new T.PointsMaterial({map:glowTex,size:1.5,vertexColors:true,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));pts.frustumCulled=false;pts.renderOrder=7;scene.add(pts);
  // raqamlari: hammasi bitta chizishda, har nusxa umumiy rasmdan o'z katagini oladi
  const RN=types.length?cap*6:0,rg_=new T.PlaneGeometry(.52,.112),ro=new T.InstancedBufferAttribute(new Float32Array(RN*2),2).setUsage(T.DynamicDrawUsage);{const[w,h]=katak(0),A=rg_.attributes.uv;for(let i=0;i<4;i++)A.setXY(i,A.getX(i)*w,A.getY(i)*h)}rg_.setAttribute('ro',ro);
  const rm=new T.InstancedMesh(rg_,std(...atlasM(atlas().map,{vHead:'attribute vec2 ro;',vMain:'\n vMapUv+=ro;'})),RN);rm.frustumCulled=false;rm.count=0;rm.visible=false;rm.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(rm);let rn=0;const M5=new T.Matrix4,RU2=RU*RU;
  const yuk=(a,n)=>{a.clearUpdateRanges();a.addUpdateRange(0,n);a.needsUpdate=true};
  let CX=0,CZ=0,DF=1e9;
  const X={yaqin(q){yq=q},begin(x=0,z=0,d=1e9){CX=x;CZ=z;DF=d*d;yq?.boshla();for(const t in F){F[t].k1.n=0;if(F[t].k2)F[t].k2.n=0}ns=np=rn=0},
    add(t,x,y,z,h,roll,pitch,col,on,brk,no=-1,uz=0){const f=F[t];if(!f)return;const D2=(x-CX)**2+(z-CZ)**2;if(yq&&!uz&&no>=0&&yq.qosh(D2,t,x,y,z,h,roll,col,on,brk,no))return;const w=f.k2&&D2>DF?f.k2:f.k1;if(w.n>=cap)return;M4.compose(v.set(x,y,z),q.setFromEuler(e.set(roll,-h,pitch)),one);M4.toArray(w.a.instanceMatrix.array,w.n*16);if(no>=0&&D2<RU2&&rn<RN-1){const q=katak(no);for(const r of w==f.k2?f.r2:f.r1){M5.multiplyMatrices(M4,r).toArray(rm.instanceMatrix.array,rn*16);ro.array[rn*2]=q[2];ro.array[rn++*2+1]=q[3]}}c.setHex(col);const A=w.io.array,k=w.n++*4;A[k]=c.r;A[k+1]=c.g;A[k+2]=c.b;A[k+3]=on?1:0;if(ns<cap*2){M4.compose(v.set(x,y+.014,z),q,sc.set(f.S.L*1.28,1,f.S.W*1.62));sh.setMatrixAt(ns++,M4)}
      if(on){const C=Math.cos(h),s=Math.sin(h);for(const[o,k,r,g,b]of[[f.h,.12,.9,.8,.66],[f.t,-.12,brk?.8:.34,.05,.03]])for(const w of[-1,1]){if(np>=N)break;const X=o[0]+k,Z=w*o[2];pp[np*3]=x+C*X-s*Z;pp[np*3+1]=y+o[1];pp[np*3+2]=z+s*X+C*Z;pc[np*3]=r;pc[np*3+1]=g;pc[np*3+2]=b;np++}}},
    end(){yq?.tugat(([t,x,y,z,h,roll,col,on,brk,no])=>X.add(t,x,y,z,h,roll,0,col,on,brk,no,1));for(const t in F)for(const w of[F[t].k1,F[t].k2]){if(!w)continue;const{a,io,n}=w;a.count=n;a.visible=n>0;if(n){yuk(a.instanceMatrix,n*16);yuk(io,n*4)}}rm.count=rn;rm.visible=rn>0;if(rn){yuk(rm.instanceMatrix,rn*16);yuk(ro,rn*2)}sh.count=ns;sh.visible=ns>0;if(ns)yuk(sh.instanceMatrix,ns*16);pg.setDrawRange(0,np);pts.visible=np>0;if(np){yuk(pg.attributes.position,np*3);yuk(pg.attributes.color,np*3)}}};return X}
