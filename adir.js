// Pahlavon chorrahasi atrofidagi adirlar. Balandliklar: Copernicus DEM (Open-Meteo orqali), yo'llarga moslab silliqlangan.
import * as T from 'three';
import {std,rng} from './util.js';
import {RES} from './data.js';
import {TH,TB} from './relyef.js';
import {mahK} from './mahalla.js';
import {tepa,zinaYer,yonYol,pahDaraxt} from './pahlavon.js';
import {OCHIQ as OCHIQ_} from './pahmetan.js';
import {qirH,ROYOLD,QURYER} from './pahkocha.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const OCHIQ=[...OCHIQ_,...ROYOLD,...QURYER];
const E=`504 510 514 522 522 524 518 518 522 532 546 546 549 549 549 550 549 547 547 538 532 532 533 547 555 555 555 552
501 505 508 512 512 514 515 515 526 543 545 545 546 548 548 548 547 547 547 543 530 530 537 547 548 548 547 546
496 499 503 505 505 507 513 513 525 533 535 535 541 545 545 544 544 543 543 539 535 535 528 529 541 541 544 543
492 493 497 499 499 500 505 505 518 522 526 526 531 536 536 537 535 534 534 533 528 528 519 529 542 542 542 536
492 491 493 494 494 494 496 496 504 514 519 519 525 533 533 534 533 526 526 524 520 520 517 525 533 533 530 525
491 491 490 490 490 489 492 492 496 505 513 513 517 527 527 531 533 527 527 523 516 516 516 513 522 522 516 527
490 490 489 489 489 488 489 489 490 494 502 502 506 512 512 523 522 515 515 513 511 511 514 509 515 515 525 526
490 488 489 488 488 488 487 487 487 487 492 492 496 501 501 504 506 517 517 516 510 510 507 509 515 515 519 521
504 489 488 488 488 487 487 487 487 487 487 487 496 493 493 490 500 514 514 520 513 513 496 501 511 511 516 518
527 507 487 487 487 487 487 487 487 487 496 496 488 482 482 482 483 490 490 502 506 506 492 496 508 508 515 518
530 526 505 487 487 487 487 487 487 497 486 486 479 479 479 479 480 480 480 484 488 488 489 503 515 515 512 514
526 525 523 507 507 487 492 492 498 484 478 478 477 476 476 476 477 479 479 480 482 482 485 494 506 506 502 507`.split('\n').map(l=>l.split(' ').map(Number));
// satr: y=625,525,...,-375 (100 m), ustun: x=-2750..-1400 (50 m)
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const EB=E.map(r=>r.map((v,i)=>(r[Math.max(0,i-1)]+2*v+r[Math.min(27,i+1)])/4));
const dem=(x,y)=>{const u=Math.min(26.999,Math.max(0,(x+2750)/50)),v=Math.min(10.999,Math.max(0,(625-y)/100)),i=u|0,j=v|0,a=u-i,b=sm(0,1,v-j);return(EB[j][i]*(1-a)+EB[j][i+1]*a)*(1-b)+(EB[j+1][i]*(1-a)+EB[j+1][i+1]*a)*b};
export const demF=(x,y)=>{const k=sm(0,150,Math.min(x+2750,-1400-x,625-y,y+375));return k>0?[dem(x,y),k]:null};
const X0=-2740,X1=-1440,Z0=-640,Z1=350,G=10,NX=(X1-X0)/G+1,NZ=(Z1-Z0)/G+1;
const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=sm(0,1,x-i),b=sm(0,1,y-j);return(h2(i,j)*(1-a)+h2(i+1,j)*a)*(1-b)+(h2(i,j+1)*(1-a)+h2(i+1,j+1)*a)*b},fb=(x,y)=>ns(x,y)*.55+ns(x*2.1,y*2.1)*.28+ns(x*4.3,y*4.3)*.17;
const segD=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length;i+=2){const k=(i+2)%P.length,ax=P[i],az=-P[i+1],bx=P[k]-ax,bz=-P[k+1]-az,t=Math.max(0,Math.min(1,((x-ax)*bx+(z-az)*bz)/(bx*bx+bz*bz)));m=Math.min(m,Math.hypot(x-ax-t*bx,z-az-t*bz))}return m},inS=(P,x,z)=>{let c=false;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2){const a=-P[i+1],b=-P[j+1];if(a>z!=b>z&&x<(P[j]-P[i])*(z-a)/(b-a)+P[i])c=!c}return c};
export function planAdir(W,{roads,skip}){
  const RD=roads.flatMap(r=>r.pts.filter((p,i)=>i%4==0&&p.x>X0-120&&p.x<X1+120&&p.z>Z0-120&&p.z<Z1+120).map(p=>[p.x,p.z,r.hw])),fx=W.fix.filter(f=>!skip.includes(f)&&Math.hypot(f.x-W.fx.hill.x,f.z-W.fx.hill.z)>14&&f.x>X0-60&&f.x<X1+60&&f.z>Z0-60&&f.z<Z1+60),H=new Float32Array(NX*NZ);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*G,z=Z0+j*G;if(W.inPark(x,z)||inS(RES,x,z))continue;const mk=mahK(x,z);if(mk<=0)continue;
    let d=1e9;for(const[a,b,hw]of RD)d=Math.min(d,Math.hypot(a-x,b-z)-hw);if(d<9)continue;
    let k=sm(8,33,d)*sm(3,34,segD(RES,x,z))*sm(0,70,Math.min(x-X0,X1-x,z-Z0,Z1-z));for(const f of fx){if(k<=0)break;k*=sm(f.r+1,f.r+26,Math.hypot(f.x-x,f.z-z))}for(const[a,b,r]of OCHIQ)k*=sm(r,r+24,Math.hypot(a-x,b-z));k*=mk;if(k<=0)continue;
    const rel=Math.max(tepa(x,z),Math.min(21,(dem(x,-z)-TB-TH(x,z))*.8+2.6));if(rel>0)H[j*NX+i]=Math.max(0,(rel+(fb(x/38,z/38)-.45)*Math.min(5,rel*.7))*k)}
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const n=j*NX+i;const x=X0+i*G,z=Z0+j*G;H[n]=Math.max(zinaYer(x,z,H[n]&&H[n]*yonYol(x,z)),qirH(x,z))}
  const hy=(x,z)=>{const u=(x-X0)/G,v=(z-Z0)/G;if(u<0||v<0||u>=NX-1||v>=NZ-1)return 0;const i=u|0,j=v|0,a=u-i,b=v-j,n=j*NX+i;return a+b<1?H[n]+(H[n+1]-H[n])*a+(H[n+NX]-H[n])*b:H[n+NX+1]+(H[n+NX]-H[n+NX+1])*(1-a)+(H[n+1]-H[n+NX+1])*(1-b)};
  W.hill=hy;W.hillMin=(x,z,w,d,a)=>{if(x<X0||x>X1||z<Z0||z>Z1)return 0;const c=Math.cos(a),s=Math.sin(a);let m=1e9;for(const u of[-.5,0,.5])for(const v of[-.5,0,.5])m=Math.min(m,hy(x+u*w*c+v*d*s,z-u*w*s+v*d*c));return Math.max(0,m-.05)};W.hillG=H;W.fx.hill.y=Math.max(0,Math.min(...[0,1,2,3,4,5,6,7].map(k=>hy(W.fx.hill.x+Math.cos(k*.785)*30,W.fx.hill.z+Math.sin(k*.785)*30)))-1.5)}

export function buildAdir(W,{scene,R,at,S,near,ground,lowQ}){
  const H=W.hillG,p=[],n=[],c=[],uv=[],id=[],map=new Map(),hh=(i,j)=>H[Math.min(NZ-1,Math.max(0,j))*NX+Math.min(NX-1,Math.max(0,i))];let mx=0;
  const vt=(i,j)=>{const k=j*NX+i;if(map.has(k))return map.get(k);const x=X0+i*G,z=Z0+j*G,h=H[k],gx=(hh(i+1,j)-hh(i-1,j))/(2*G),gz=(hh(i,j+1)-hh(i,j-1))/(2*G),l=Math.hypot(gx,1,gz),st=Math.hypot(gx,gz);mx=Math.max(mx,h);p.push(x,h-(h<.01?.12:.03),z);n.push(-gx/l,1/l,-gz/l);uv.push(x/50,z/50);
    const f=fb(x/22,z/22),g=Math.min(1,Math.max(0,(f-.36)*3.2))*(1-sm(.22,.45,st)),t=.92+f*.35;c.push((1.42*(1-g)+.86*g)*t,(1.24*(1-g)+.98*g)*t,(.92*(1-g)+.56*g)*t);map.set(k,map.size);return map.size-1};
  for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){if(!(hh(i,j)||hh(i+1,j)||hh(i,j+1)||hh(i+1,j+1)))continue;const a=vt(i,j),b=vt(i+1,j),d=vt(i,j+1),e=vt(i+1,j+1);id.push(a,d,b,b,d,e)}
  const g=new T.BufferGeometry();for(const[k,v,s]of[['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,s));g.setIndex(id);const o=new T.Mesh(g,std({map:ground,roughness:1,vertexColors:true},{gr:1}));o.receiveShadow=true;o.castShadow=true;scene.add(o);W.adirMax=mx;
  // yonbag'irdagi qarag'ay qatorlari va buta
  const r=rng(303),bosh=(x,z)=>near(x,z).d>8&&!W.bNear(x,z).some(b=>{const dx=x-b.x,dz=z-b.z;return Math.abs(dx*b.c-dz*b.s)<b.w+2.5&&Math.abs(dx*b.s+dz*b.c)<b.d+2.5}),free=(x,z)=>bosh(x,z)&&!OCHIQ.some(([a,b,r])=>(a-x)**2+(b-z)**2<r*r)&&!W.fix.some(f=>(f.x-x)**2+(f.z-z)**2<f.r*f.r*.7),L=[],B=[];
  for(const[id,a,b,sd]of[['B',S('B',-2030,30),S('B',-1770,82),1],['A',S('A',-1790,98),S('A',-2010,57),1],['GN',R.GN.pts[0].s+26,S('GN',-2387,330),1],['GN',R.GN.pts[0].s+26,S('GN',-2387,330),-1],['A',S('A',-2100,8),S('A',-2280,-190),1]])for(const q of[13,19.5,26,32.5])for(let s=Math.min(a,b);s<Math.max(a,b);s+=(id=='GN'?11:5.4)*(lowQ?1.7:1)){const k=at(R[id],s+r()*2,sd*(R[id].hw+q+r()*1.6)),h=W.hill(k.x,k.z);if(h>.6&&free(k.x,k.z))L.push([k.x,h-.1,k.z,.6+r()*.65,r()*6])}
  const L2=pahDaraxt(W,bosh,lowQ);L.push(...L2);
  for(let i=0;i<(lowQ?500:1500);i++){const x=X0+r()*(X1-X0),z=Z0+r()*(Z1-Z0),h=W.hill(x,z);if(h>1&&free(x,z))B.push([x,h,z,.35+r()*.8,r()*6])}
  const pine=mergeGeometries([0,1,2,3].map(i=>new T.ConeGeometry(1.75-i*.36,2.3,7).rotateY(i).translate(0,2.1+i*1.25,0).toNonIndexed())),tk=new T.CylinderGeometry(.13,.2,1.6,6).translate(0,.8,0),bu=new T.IcosahedronGeometry(.8,0).scale(1,.62,1).translate(0,.3,0),M4=new T.Matrix4,V=new T.Vector3,C=new T.Color;
  const ins=(l,ge,m,f)=>{const t=new Map();for(const q of l){const k=Math.floor(q[0]/260)+','+Math.floor(q[2]/260);(t.get(k)||t.set(k,[]).get(k)).push(q)}for(const a of t.values()){const i=new T.InstancedMesh(ge,m,a.length);a.forEach(([x,y,z,s,ro],k)=>{i.setMatrixAt(k,M4.makeRotationY(ro).scale(V.set(s,s,s)).setPosition(x,y,z));if(f)i.setColorAt(k,f(k))});i.castShadow=!lowQ;i.computeBoundingSphere();scene.add(i)}};
  ins(L,pine,std({color:0x3c5c33,roughness:1,flatShading:true}));ins(L,tk,std({color:0x5b4a3a,roughness:1}));ins(L2,new T.CylinderGeometry(.19,.225,.75,6,1,true).translate(0,.45,0),std({color:0xe9e6dc,roughness:1}));ins(B,bu,std({roughness:1,flatShading:true}),k=>C.setHex([0x6f7440,0x87804a,0x57683a][k%3]));}
