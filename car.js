// Mashinalar: hammasi kod bilan chizilgan o'z modellarimiz. Old tomoni +x, o'ng tomoni +z.
import {shut as shutD} from './eshik.js';
import * as T from 'three';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {faraNur} from './effekt.js';
import {U,SF,MOB,std0 as std,lit0 as lit,clamp,sm,cv,tex} from './util.js';

import {model,hasHi,hiGeo} from './models.js';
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
const shMat=new T.MeshBasicMaterial({map:shTex,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});
export const glowTex=tex(cv(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.12,'rgba(255,255,255,.55)');r.addColorStop(.4,'rgba(255,255,255,.13)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)}),{clamp:1});
const beamTex=tex(cv(256,128,(g,w,h)=>{const im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=(y/h-.5)*2,sp=.16+.8*u,k=Math.exp(-((v/sp)**2)*2.6)*sm(0,.12,u)*(1-sm(.35,1,u))*(1-.25*u);const i=(y*w+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=k*150}g.putImageData(im,0,0)}),{clamp:1});
const plate=t=>new T.MeshStandardMaterial({map:tex(cv(256,56,(g,w,h)=>{g.fillStyle='#f4f5f2';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(3,3,w-6,h-6);g.fillStyle='#111';g.font='700 38px Arial,sans-serif';g.textBaseline='middle';g.fillText('50',14,30);g.fillRect(64,4,3,h-8);g.fillText(t,80,30)}),{clamp:1}),roughness:.5});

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
  const v3=new T.Vector3,u3=new T.Vector3,UP=new T.Vector3(0,1,0);const st={s:0,a:0};
  // platforma ustidagi balandlik (mahalliy x bo'yicha); undan tashqarida yer
  const surf=x=>{const c=Math.cos(st.a),k=(x-TOW.PX)/c,t0=TOW.T0-TOW.PX-st.s,t1=TOW.H-TOW.PX-st.s;return k<t0||k>t1?0:Math.max(0,TOW.Y+(x-TOW.PX)*Math.tan(st.a))};
  g.userData={type:'evak',body:cab,S:{W:2.03,dz:1.0},paint:yel,beacon:bl,ax,r:.405,st,surf,set(s,a){st.s=s;st.a=a;bed.position.x=-s;piv.rotation.z=a},winch(){const k=TOW.H-TOW.PX-.30-st.s;return[TOW.PX+Math.cos(st.a)*k-Math.sin(st.a)*.2,TOW.Y+Math.sin(st.a)*k+Math.cos(st.a)*.2]},
    ropeTo(x,y){if(x===null){rope.visible=false;return}const[a,b]=this.winch();rope.visible=true;v3.set(a,b,0);u3.set(x-a,y-b,0);const l=u3.length();rope.position.copy(v3);rope.scale.set(1,l,1);rope.quaternion.setFromUnitVectors(UP,u3.divideScalar(l||1))},
    lights(on,br,ind,rev){hm.emissiveIntensity=on?4:0;for(const x of gl)x.visible=on;tm.emissiveIntensity=br?4:on?1.2:.05;am.emissiveIntensity=ind?3.5:0}};
  return g}
// Zarba: kuzov ezilishi
export {door,shut,doorAt,SLIDE} from './eshik.js';
export function dent(o,lx,ly,lz,k){shutD(o);const u=o.userData;if(!u.soft){u.soft=[];u.body.children.forEach(m=>{if(!m.geometry||Array.isArray(m.material))return;const n=m.geometry.attributes.position.count;if(m==u.crackMesh||n<60||m.material.map)return;const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();u.soft.push([m,m.geometry,g]);m.geometry=g})}
  const L=Math.hypot(lx,lz)||1,nx=-lx/L,nz=-lz/L,R=1.25;for(const[,,g]of u.soft){const p=g.attributes.position,a=p.array,N=g.attributes.normal.array;for(let i=0;i<a.length;i+=9){let t=false;for(let v=0;v<9;v+=3){const x=a[i+v],y=a[i+v+1],z=a[i+v+2],d=Math.hypot(x-lx,(y-ly)*.8,z-lz);if(d<R){const w=(1-d/R)**1.4*k*(.55+.75*Math.abs(Math.sin(x*6+y*8)*Math.cos(z*6.5+y*5)));a[i+v]+=nx*w;a[i+v+2]+=nz*w;a[i+v+1]+=Math.sin(x*7+z*6)*w*.2;t=true}}
      if(t){const ax=a[i+3]-a[i],ay=a[i+4]-a[i+1],az=a[i+5]-a[i+2],bx1=a[i+6]-a[i],by=a[i+7]-a[i+1],bz=a[i+8]-a[i+2];let X=ay*bz-az*by,Y=az*bx1-ax*bz,Z=ax*by-ay*bx1;const l=Math.hypot(X,Y,Z);if(l>1e-7)for(let v=0;v<9;v+=3){let q=[N[i+v]*.45+X/l*.55,N[i+v+1]*.45+Y/l*.55,N[i+v+2]*.45+Z/l*.55],m=Math.hypot(...q)||1;N[i+v]=q[0]/m;N[i+v+1]=q[1]/m;N[i+v+2]=q[2]/m}}}p.needsUpdate=true;g.attributes.normal.needsUpdate=true}}
export function undent(o){shutD(o);const u=o.userData;if(u.soft){for(const[m,g0,g]of u.soft){m.geometry=g0;g.dispose()}u.soft=null}if(u.crackMesh)u.crackMesh.visible=false}
const axle=P=>P.ax??=mergeGeometries([-1,1].map(s=>{const g=P.W.wheel.clone();if(s<0)g.rotateY(Math.PI);return g.translate(0,0,s*P.S.wz)}));
const four=P=>P.w4??=mergeGeometries(P.S.wx.flatMap(w=>[-1,1].map(s=>{const g=P.W.wheel.clone();if(s<0)g.rotateY(Math.PI);return g.translate(w,P.S.r,s*P.S.wz)})));
const BDG={seal5:[.80,.44,.10],songplus:[.93,.40,.085]};let BM;const bdgM=()=>BM??=(()=>{const f=std({map:tex(cv(256,56,g=>{g.fillStyle='#14171c';g.fillRect(0,0,256,56);g.strokeStyle='#c9ced3';g.lineWidth=5;g.strokeRect(3,3,250,50);g.fillStyle='#e6e9ec';g.font='800 36px Arial,sans-serif';g.textAlign='center';g.fillText('N D',128,41)}),{clamp:1}),roughness:.3,metalness:.4}),k=std({color:0x14171c,roughness:.4});return[f,k,k,k,k,k]})();
const RM={},routeMat=t=>RM[t]??=new T.MeshStandardMaterial({map:tex(cv(128,128,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.strokeStyle='#c8102e';g.lineWidth=9;g.strokeRect(6,6,w-12,w-12);g.fillStyle='#c8102e';g.font='900 104px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,w/2+7)}),{clamp:1}),emissive:0xffffff,emissiveIntensity:.12,roughness:.5,side:2});
const BW=std({color:0xe8edf2,roughness:.2});
// YPX bo'yog'i: kuzov yuzasiga yopishgan qatlam (yon chiziq va kapot yozuvi)
let DM;const decalMat=()=>DM??=(()=>{const m=std({map:tex(cv(2048,1024,(g,W,H)=>{g.clearRect(0,0,W,H);const Y=y=>(1.05-y)/.85*512;
  g.fillStyle='#1450b4';g.beginPath();g.moveTo(0,Y(.785));g.lineTo(560,Y(.80));g.lineTo(720,Y(.90));g.lineTo(1500,Y(.90));g.lineTo(1660,Y(.80));g.lineTo(2048,Y(.76));g.lineTo(2048,Y(.67));g.lineTo(1600,Y(.66));g.lineTo(1480,Y(.575));g.lineTo(620,Y(.575));g.lineTo(500,Y(.66));g.lineTo(0,Y(.69));g.fill();
  g.strokeStyle='#d9f23c';g.lineWidth=9;g.beginPath();g.moveTo(0,Y(.67));g.lineTo(492,Y(.64));g.lineTo(612,Y(.555));g.lineTo(1488,Y(.555));g.lineTo(1608,Y(.64));g.lineTo(2048,Y(.65));g.stroke();
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 150px Arial,sans-serif';g.fillText('YPX',1065,Y(.735));g.font='800 74px Arial,sans-serif';g.fillText('102',1420,Y(.735));g.fillText('102',710,Y(.735));
  g.fillStyle='#1450b4';g.font='900 300px Arial,sans-serif';g.fillText('YPX',1024,800)}),{clamp:1}),transparent:true,alphaTest:.02,roughness:.35,side:2});m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;return m})();
function decal(P){const g=P.paint.index?P.paint.toNonIndexed():P.paint,p=g.attributes.position.array,n=g.attributes.normal.array,a=[],b=[],u=[],L=P.S.L;for(let i=0;i<p.length;i+=9){const nz=(n[i+2]+n[i+5]+n[i+8])/3,ny=(n[i+1]+n[i+4]+n[i+7])/3,x=(p[i]+p[i+3]+p[i+6])/3,y=(p[i+1]+p[i+4]+p[i+7])/3,z=(p[i+2]+p[i+5]+p[i+8])/3,sd=Math.abs(nz)>.45&&Math.abs(z)>.45&&y<1.0&&y>.42&&Math.abs(z)<P.S.W/2+.01,hd=ny>.8&&x>.9&&x<1.95&&Math.abs(z)<.6;if(!sd&&!hd)continue;for(let j=i;j<i+9;j+=3){a.push(p[j]+n[j]*.002,p[j+1]+n[j+1]*.002,p[j+2]+n[j+2]*.002);b.push(n[j],n[j+1],n[j+2]);if(sd){const t=p[j]/L+.5;u.push(z>0?t:1-t,.5+Math.min(1,Math.max(0,(p[j+1]-.20)/.85))*.5)}else u.push(.5-p[j+2]/1.9,(1.93-p[j])/1.05*.5)}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(a,3));q.setAttribute('normal',new T.Float32BufferAttribute(b,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));return q}
export function makeCar(type,color,{hi=false,police=false,taxi=false,amb=false,route='',name='N 777 DR'}={}){
  const P=parts(type,hi||police&&hasHi(type)),S=P.S,o=new T.Group(),body=new T.Group();o.add(body);
  const pm=hi?lit(new T.MeshPhysicalMaterial({color,roughness:.42,metalness:.25,clearcoat:1,clearcoatRoughness:.06,side:2})):std({color,roughness:.28,metalness:.2,side:2});
  const mdl=P.model,add=(g,m,c)=>{if(!g)return;const x=new T.Mesh(g,m);x.castShadow=!!c;body.add(x);return x};
  add(P.paint,pm,1).receiveShadow=hi;add(P.dark,mdl?M.vdark:M.dark,hi);add(P.glass,M.glass);add(P.chrome,M.chrome);
  const hm=new T.MeshStandardMaterial({color:0xcfd6dd,emissive:0xfff0d8,emissiveIntensity:3,roughness:.1}),tm=new T.MeshStandardMaterial({color:0x7d0a0c,emissive:0xff1410,emissiveIntensity:1.2,roughness:.2}),im=new T.MeshStandardMaterial({color:0xb35a10,emissive:0xff8a00,emissiveIntensity:0,roughness:.25}),rm=new T.MeshStandardMaterial({color:0xb9bdc2,emissive:0xffffff,emissiveIntensity:0,roughness:.2});
  add(P.head,hm);add(P.tail,tm);add(P.ind,im);add(P.rev,rm);
  const wheels=[];
  if(mdl){if(hi)for(const[i,w]of S.wx.entries())for(const s of[-1,1]){const g=new T.Group(),sp=new T.Group();g.position.set(w,S.r,s*S.wz);if(s<0)g.rotation.y=Math.PI;const x=new T.Mesh(P.W.wheel,M.vwheel);x.castShadow=true;sp.add(x);g.add(sp);o.add(g);wheels.push({g,sp,front:!i,s})}else{o.userData.r=S.r;o.userData.ax=S.wx.map((w,i)=>{const a=new T.Mesh(axle(P),M.vwheel);a.position.set(w,S.r,0);o.add(a);return a})}}
  else if(hi)for(const[i,w]of S.wx.entries())for(const s of[-1,1]){const g=new T.Group(),sp=new T.Group();g.position.set(w,S.r,s*(S.W/2-.125));if(s<0)g.rotation.y=Math.PI;for(const[k,m]of[['tire',M.tire],['rim',M.rim],['back',M.back]]){const x=new T.Mesh(P.W[k],m);x.castShadow=k=='tire';sp.add(x)}g.add(sp);o.add(g);wheels.push({g,sp,front:!i,s})}
  else{P.wm??=Object.fromEntries(['tire','rim'].map(k=>[k,mergeGeometries(S.wx.flatMap(w=>[-1,1].map(s=>{const g=P.W[k].clone();if(s<0)g.rotateY(Math.PI);return g.translate(w,S.r,s*(S.W/2-.125))})))]));for(const k of['tire','rim'])o.add(new T.Mesh(P.wm[k],M[k]))}
  if(hi||police){for(const s of[1,-1]){const p=new T.Mesh(new T.PlaneGeometry(.52,.112),plate(police?'YPX 01':name));p.rotation.y=s*Math.PI/2;if(mdl)p.position.set(s*(P.px[s>0?0:1]+.012),P.meta.py[s>0?0:1],0);else p.position.set(s*(S.L/2+.022),s>0?.43:.62,0);body.add(p)}}
  if(police&&mdl){const q=P.dec??=decal(P);const x=new T.Mesh(q,decalMat());x.receiveShadow=true;body.add(x);let ry=0;{const p=P.paint.attributes.position.array;for(let i=0;i<p.length;i+=3)if(Math.abs(p[i]+.30)<.12&&Math.abs(p[i+2])<.2)ry=Math.max(ry,p[i+1])}
    body.add(new T.Mesh(mergeGeometries([bx(.20,.035,1.16,-.30,ry+.055,0),bx(.10,.05,.05,-.30,ry+.02,.48),bx(.10,.05,.05,-.30,ry+.02,-.48)]),M.dark));const cap=(z0,z1)=>new T.CapsuleGeometry(.052,Math.abs(z1-z0)-.08,4,12).rotateX(Math.PI/2).scale(1.55,1,1).translate(-.30,ry+.118,(z0+z1)/2);body.add(new T.Mesh(cap(-.09,.09),BW));
    o.userData.bar=[-1,1].map(s=>{const m=new T.MeshStandardMaterial({color:s<0?0x9a0406:0x0a1c9a,emissive:s<0?0x8c0002:0x000c9c,emissiveIntensity:0,roughness:.15});body.add(new T.Mesh(cap(s*.10,s*.57),m));return m})}
  else if(police){const w=S.W/2;for(const s of[-1,1]){const p=new T.Mesh(new T.PlaneGeometry(1.75,.26),std({map:tex(cv(512,76,(g,W,H)=>{g.fillStyle='#1450b4';g.fillRect(0,0,W,H);g.fillStyle='#d9f23c';g.fillRect(0,H-10,W,10);g.fillStyle='#fff';g.font='800 50px Arial,sans-serif';g.textAlign='center';g.fillText('Y P X',W/2,52)}),{clamp:1}),roughness:.4}));p.position.set(-.02,.72,s*(w+.012));if(s<0)p.rotation.y=Math.PI;body.add(p)}
    body.add(new T.Mesh(bx(.24,.05,1.1,-.35,S.gh.y+.07,0),M.dark));o.userData.bar=[-1,1].map(s=>{const m=new T.MeshStandardMaterial({color:s<0?0x7a0a0a:0x0a1a7a,emissive:s<0?0xff1010:0x1030ff,emissiveIntensity:0});body.add(new T.Mesh(bx(.22,.11,.46,-.35,S.gh.y+.14,s*.29),m));return m})}
  if(amb){const w=S.W/2;for(const s of[-1,1]){const p=new T.Mesh(new T.PlaneGeometry(1.9,.42),std({map:tex(cv(512,112,(g,W,H)=>{g.fillStyle='#d3152b';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='800 62px Arial,sans-serif';g.textAlign='center';g.fillText('TEZ YORDAM 103',W/2,78)}),{clamp:1}),roughness:.4}));p.position.set(-.2,.74,s*(w+.012));if(s<0)p.rotation.y=Math.PI;body.add(p)}o.userData.bar=[-1,1].map(s=>{const m=new T.MeshStandardMaterial({color:0x0a1a7a,emissive:0x1040ff,emissiveIntensity:0});body.add(new T.Mesh(bx(.24,.13,.4,.5,S.gh.y+.13,s*.3),m));return m})}
  if(hi&&P.crack){o.userData.crackMesh=new T.Mesh(P.crack,new T.MeshBasicMaterial({map:crackTex(),transparent:true,depthWrite:false,side:2,opacity:.85}));o.userData.crackMesh.visible=false;body.add(o.userData.crackMesh)}
  if(hi&&BDG[type]){const[y,w,h]=BDG[type];let X=0;for(const k of['paint','dark'])if(P[k]){const p=P[k].attributes.position.array;for(let i=0;i<p.length;i+=3)if(Math.abs(p[i+1]-y)<h&&Math.abs(p[i+2])<.16)X=Math.max(X,p[i])}const b=new T.Mesh(new T.BoxGeometry(.03,h,w),bdgM());b.position.set(X+.008,y,0);body.add(b)}
  if(route){const[x,y,z,t]=[1.44,1.375,.37,-.72];const p=new T.Mesh(new T.PlaneGeometry(.24,.24),routeMat(route));p.position.set(x,y,z);p.rotation.order='YXZ';p.rotation.y=Math.PI/2;p.rotation.x=t;p.renderOrder=4;body.add(p)}
  if(taxi){const m=new T.MeshStandardMaterial({map:tex(cv(256,80,(g,w,h)=>{g.fillStyle='#ffc526';g.fillRect(0,0,w,h);g.fillStyle='#111';g.font='800 58px Arial,sans-serif';g.textAlign='center';g.fillText('TAKSI',w/2,62)}),{clamp:1}),emissive:0xffb020,emissiveIntensity:.25});const b=new T.Mesh(new T.BoxGeometry(.16,.16,.52),[m,m,M.dark,M.dark,M.dark,M.dark]);b.position.set(-.3,S.gh.y+.13,0);body.add(b);o.userData.sign=b}
  const sh=new T.Mesh(new T.PlaneGeometry(S.L*1.28,S.W*1.62),shMat);sh.rotation.x=-Math.PI/2;sh.position.y=.012;sh.renderOrder=5;o.add(sh);
  const beam=new T.Mesh(new T.PlaneGeometry(22,11),new T.MeshBasicMaterial({map:beamTex,color:0xffe3bb,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-7}));beam.rotation.x=-Math.PI/2;beam.position.set(S.L/2+10.4,.03,0);beam.renderOrder=6;o.add(beam);
  let hz=null;if(SF&&(hi||!MOB)){const q=mdl?P.meta.head:[S.L/2,P.yf-.14,S.W*.37];hz=faraNur(q[1],q[2],q[0]+.05);hz.visible=false;o.add(hz)}
  const gl=[];for(const f of[1,-1])for(const s of[-1,1]){const m=new T.SpriteMaterial({map:glowTex,color:f>0?0xffe9c8:0xff2418,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false});const x=new T.Sprite(m);x.scale.setScalar(f>0?1.25:.75);if(mdl){const q=f>0?P.meta.head:P.meta.tail;x.position.set(q[0]+f*.12,q[1],s*q[2])}else x.position.set(f*(S.L/2+.05),(f>0?P.yf:P.yr)-.14,s*S.W*.37);x.userData.f=f;o.add(x);gl.push(x)}
  // orqa chiroqlarning asfaltdagi qizil shu'lasi
  let rg=null;if(hi){rg=new T.Mesh(new T.PlaneGeometry(3.6,3.4),new T.MeshBasicMaterial({map:glowTex,color:0xff2015,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-7}));rg.rotation.x=-Math.PI/2;rg.position.set(-S.L/2-.45,.03,0);rg.renderOrder=6;rg.visible=false;o.add(rg)}
  // burilish va avariya chiroqlari: to'rt burchakda, oldida ham orqasida ham
  const bk=[];for(const f of[1,-1])for(const s of[-1,1])for(const[z,c,op]of[[.95,0xff8a00,.9],[.26,0xffd08a,1]]){const b=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false}));b.scale.setScalar(z);if(mdl){const q=f>0?P.meta.head:P.meta.tail;b.position.set(f*Math.max(S.L/2+.05,Math.abs(q[0])+.1),q[1],s*Math.max(q[2],S.W*.32))}else b.position.set(f*(S.L/2+.08),(f>0?P.yf:P.yr)-.16,s*S.W*.43);b.userData.s=s;b.visible=false;b.renderOrder=7;o.add(b);bk.push(b)}
  Object.assign(o.userData,{type,S,body,wheels,paint:pm,hm,tm,im,rm,beam,gl});
  o.userData.lights=(on,brake,blinkL,rev)=>{hm.emissiveIntensity=on?4.5:0;tm.emissiveIntensity=brake?5:on?1.3:.05;rm.emissiveIntensity=rev?2.5:0;const bb=blinkL===true?3:+blinkL||0;im.emissiveIntensity=bb==3?4:0;tm.emissive.setHex(bb==3?0xff7a00:0xff1410);if(bb==3)tm.emissiveIntensity=5.5;for(const b of bk)b.visible=!!(bb&(b.userData.s<0?1:2));beam.visible=on&&!hi;if(hz)hz.visible=!!on&&U.night.value>0;for(const g of gl){g.visible=on||(brake&&g.userData.f<0);g.material.opacity=g.userData.f>0?.5:brake?.85:.42;if(g.userData.f<0)g.scale.setScalar(brake?1.35:1.05)}if(rg){const n=U.night.value>0;rg.visible=n&&on||!!brake;rg.material.opacity=n?(brake?.30:.13):.08}};
  return o}

// Turargohdagi mashinalar: har bir tur bitta chizishda
export function parkedCars(L){const G=new T.Group(),C=[0xf2f2ee,0xf2f2ee,0xe4e4df,0xb9bec4,0x7f868e,0x17181b,0x23415f,0x6d1420],by={};for(const l of L)(by[l.t]??=[]).push(l);const M4=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,v=new T.Vector3,one=new T.Vector3(1,1,1),c=new T.Color;
  for(const t in by){const P=parts(t,false),S=P.S,l=by[t];if(!P.model)P.wm??=Object.fromEntries(['tire','rim'].map(k=>[k,mergeGeometries(S.wx.flatMap(w=>[-1,1].map(s=>{const g=P.W[k].clone();if(s<0)g.rotateY(Math.PI);return g.translate(w,S.r,s*(S.W/2-.125))})))]));
    for(const[g,m]of P.model?[[P.paint,std({roughness:.3,metalness:.2,side:2})],[P.dark,M.vdark],[P.glass,M.glass],[four(P),M.vwheel],[P.head,M.chrome],[P.tail,std({color:0x8d0d10,roughness:.3,side:2})]]:[[P.paint,std({roughness:.3,metalness:.2,side:2})],[P.dark,M.dark],[P.glass,M.glass],[P.wm.tire,M.tire],[P.wm.rim,M.rim],[P.head,M.chrome],[P.tail,std({color:0x8d0d10,roughness:.3,side:2})]]){const o=new T.InstancedMesh(g,m,l.length);l.forEach((k,i)=>{M4.compose(v.set(k.x,0,k.z),q.setFromEuler(e.set(0,-k.h,0)),one);o.setMatrixAt(i,M4);if(g==P.paint)o.setColorAt(i,c.setHex(C[k.c*C.length|0]))});o.computeBoundingSphere();G.add(o)}}return G}
// Uzoqdagi va ko'cha chetidagi mashinalar: har bir tur bitta chizishda (kuzov rangi nusxa rangidan)
function flat(list){let n=0;for(const[g]of list)n+=(g.index?g.index.count:g.attributes.position.count);const p=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let k=0;for(const[g,c]of list){const a=g.attributes,ix=g.index,m=ix?ix.count:a.position.count;for(let i=0;i<m;i++,k+=3){const j=ix?ix.getX(i):i;p[k]=a.position.getX(j);p[k+1]=a.position.getY(j);p[k+2]=a.position.getZ(j);N[k]=a.normal.getX(j);N[k+1]=a.normal.getY(j);N[k+2]=a.normal.getZ(j);if(c=='v'&&a.color){C[k]=a.color.getX(j);C[k+1]=a.color.getY(j);C[k+2]=a.color.getZ(j)}else{const q=c=='v'?[.05,.05,.055]:c;C[k]=q[0];C[k+1]=q[1];C[k+2]=q[2]}}}const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(p,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('color',new T.BufferAttribute(C,3));return o}
export function makeFleet(scene,types,cap,shadow){const mp=std({roughness:.28,metalness:.2,side:2}),mt=std({vertexColors:true,roughness:.42,metalness:.2,side:2}),ml=new T.MeshBasicMaterial({vertexColors:true}),F={},M4=new T.Matrix4,q=new T.Quaternion,e=new T.Euler(0,0,0,'YZX'),v=new T.Vector3,one=new T.Vector3(1,1,1),sc=new T.Vector3,c=new T.Color,N=cap*4;
  for(const t of new Set(types)){const P=parts(t,false),S=P.S;if(!P.model)P.wm??=Object.fromEntries(['tire','rim'].map(k=>[k,mergeGeometries(S.wx.flatMap(w=>[-1,1].map(s=>{const g=P.W[k].clone();if(s<0)g.rotateY(Math.PI);return g.translate(w,S.r,s*(S.W/2-.125))})))]));
    const g=flat([[P.dark,P.model?'v':[.02,.02,.022]],...(P.model?[[four(P),'v']]:[[P.wm.tire,[.012,.012,.013]],[P.wm.rim,[.4,.4,.42]]]),[P.head,[.75,.78,.8]],[P.tail,[.30,.012,.014]]]),l=flat([[P.head,[4,3.6,3]],[P.tail,[1.3,.05,.04]]]);
    const mk=(g,m)=>{const o=new T.InstancedMesh(g,m,cap);o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o);return o};const a=mk(P.paint,mp),d=mk(g,mt),w=mk(P.glass,M.glass),b=mk(l,ml);a.castShadow=shadow;a.setColorAt(0,c.set(0xffffff));F[t]={a,b,d,w,n:0,nl:0,S,h:P.model?P.meta.head:[S.L/2+.05,P.yf-.14,S.W*.37],t:P.model?P.meta.tail:[-S.L/2-.05,P.yr-.14,S.W*.37]}}
  const sh=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shMat,cap*2);sh.frustumCulled=false;sh.renderOrder=5;sh.count=0;scene.add(sh);let ns=0,np=0;
  const pg=new T.BufferGeometry(),pp=new Float32Array(N*3),pc=new Float32Array(N*3);pg.setAttribute('position',new T.BufferAttribute(pp,3).setUsage(T.DynamicDrawUsage));pg.setAttribute('color',new T.BufferAttribute(pc,3).setUsage(T.DynamicDrawUsage));const pts=new T.Points(pg,new T.PointsMaterial({map:glowTex,size:1.5,vertexColors:true,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));pts.frustumCulled=false;pts.renderOrder=7;scene.add(pts);
  return{begin(){for(const t in F)F[t].n=F[t].nl=0;ns=np=0},
    add(t,x,y,z,h,roll,pitch,col,on,brk){const f=F[t];if(!f||f.n>=cap)return;M4.compose(v.set(x,y,z),q.setFromEuler(e.set(roll,-h,pitch)),one);f.a.setMatrixAt(f.n,M4);f.d.setMatrixAt(f.n,M4);f.w.setMatrixAt(f.n,M4);f.a.setColorAt(f.n++,c.setHex(col));if(ns<cap*2){M4.compose(v.set(x,y+.014,z),q,sc.set(f.S.L*1.28,1,f.S.W*1.62));sh.setMatrixAt(ns++,M4)}
      if(on){M4.compose(v.set(x,y,z),q,one);f.b.setMatrixAt(f.nl++,M4);const C=Math.cos(h),s=Math.sin(h);for(const[o,k,r,g,b]of[[f.h,.12,.9,.8,.66],[f.t,-.12,brk?.8:.34,.05,.03]])for(const w of[-1,1]){if(np>=N)break;const X=o[0]+k,Z=w*o[2];pp[np*3]=x+C*X-s*Z;pp[np*3+1]=y+o[1];pp[np*3+2]=z+s*X+C*Z;pc[np*3]=r;pc[np*3+1]=g;pc[np*3+2]=b;np++}}},
    end(){for(const t in F){const f=F[t];for(const[o,n]of[[f.a,f.n],[f.d,f.n],[f.w,f.n],[f.b,f.nl]]){o.count=n;o.visible=n>0;if(n){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}}}sh.count=ns;sh.visible=ns>0;sh.instanceMatrix.needsUpdate=true;pg.setDrawRange(0,np);pts.visible=np>0;pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true}}}
