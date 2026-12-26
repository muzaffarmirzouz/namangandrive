// Sardoba bozori (Alisher Navoiy ko'chasi). Chegarasi va qatorlari OpenStreetMap bo'yicha, ko'rinishi o'zimiz chizgan o'xshatma.
import * as T from 'three';
import {std,cv,tex,rng} from './util.js';
import {word} from './joylar.js';
import {fac} from './mashhur.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
export const SPOLY=[2042,-1650,2254,-1650,2254,-1690,2228,-1718,2210,-1772,2042,-1774];
const nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);return g};
export function buildSardoba(W,{scene,paver,lowQ}){const G=new T.Group();scene.add(G);W.sard=G;W.moreTrees??=[];const r=rng(906),q={},P=(m,...a)=>(q[m]??=[]).push(...a);
  // x: sharq, y: shimol; quti: [x0,x1,y0,y1] h balandlik, b asos
  const B=(x0,x1,y0,y1,h,b=0)=>new T.BoxGeometry(x1-x0,h,y1-y0).translate((x0+x1)/2,b+h/2,-(y0+y1)/2),C=(r1,r2,h,x,y,b=0,n=16)=>new T.CylinderGeometry(r1,r2,h,n).translate(x,b+h/2,-y);
  const col=(x0,x1,y0,y1,h)=>W.bAdd({x:(x0+x1)/2,z:-(y0+y1)/2,w:(x1-x0)/2,d:(y1-y0)/2,c:1,s:0,h}),lamp=(x,y,R=14)=>W.lamps.push({x,z:-y,c:[1,.88,.66],r:R,hide:1,y:5});
  const sign=(t,o,x,b,y,ry=Math.PI)=>{const m=word(t,o);m.position.set(x,b,-y);m.rotation.y=ry;G.add(m);W.words.push(m.material)};
  const tint=(g,c)=>{g=nq(g);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g},goods=(g,c)=>P('goods',tint(g,c));
  const M={cream:std({color:0xe6cf96,roughness:.75}),trim:std({color:0xf3ead2,roughness:.65}),pave:std({map:paver,roughness:.75,color:0xd8d4cc},{wet:1}),steel:std({color:0x9aa2a8,roughness:.4,metalness:.5}),roofG:std({color:0x3f7f63,roughness:.45,metalness:.25,side:2}),roofW:std({color:0xdfe5e4,roughness:.5,metalness:.1,side:2}),maroon:std({color:0x7a2f35,roughness:.45}),glass:std({color:0x1b3b4d,roughness:.08,metalness:.4}),blue:std({color:0x1f62ad,roughness:.12,metalness:.3}),pink:std({color:0xe3c7b2,roughness:.75}),wood:std({color:0x7a5a3a,roughness:.85}),dark:std({color:0x24282c,roughness:.6}),red:std({color:0xb3372c,roughness:.7,side:2}),sky:std({color:0x2c6fb0,roughness:.7,side:2}),yel:std({color:0xe0a32e,roughness:.7,side:2}),grass:std({color:0x4c6a2c,roughness:1}),goods:std({vertexColors:true,roughness:.8})};
  M.pave.polygonOffset=true;M.pave.polygonOffsetFactor=M.pave.polygonOffsetUnits=1;
  {const g=nq(new T.PlaneGeometry(208,122).rotateX(-Math.PI/2)),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*52,u.getY(i)*30);g.translate(2147,.015,1711.5);P('pave',g);const f=nq(new T.PlaneGeometry(30,11).rotateX(-Math.PI/2)),v=f.attributes.uv;for(let i=0;i<v.count;i++)v.setXY(i,v.getX(i)*7.5,v.getY(i)*2.75);f.translate(2079,.05,1655);P('pave',f)}
  /* darvoza: uch ravoq, qo'shaloq ustunlar */
  {const x=2079,y=-1656,s=new T.Shape(),H=11.4;s.moveTo(-13.4,0);s.lineTo(13.4,0);s.lineTo(13.4,H-1.4);s.lineTo(6.2,H-1.4);s.lineTo(6.2,H+1.7);s.lineTo(-6.2,H+1.7);s.lineTo(-6.2,H-1.4);s.lineTo(-13.4,H-1.4);s.lineTo(-13.4,0);
   for(const[c,w,h]of[[0,8,8.6],[-8.7,5,6.9],[8.7,5,6.9]]){const p=new T.Path();p.moveTo(c-w/2,0);p.lineTo(c-w/2,h-w/2);p.absarc(c,h-w/2,w/2,Math.PI,0,true);p.lineTo(c+w/2,0);p.lineTo(c-w/2,0);s.holes.push(p)}
   P('cream',new T.ExtrudeGeometry(s,{depth:3.4,bevelEnabled:false,curveSegments:18}).translate(x,0,-y-1.7));
   for(const[c,w,h]of[[0,8,8.6],[-8.7,5,6.9],[8.7,5,6.9]])for(const f of[-1.74,1.74]){P('trim',new T.TorusGeometry(w/2+.22,.2,8,28,Math.PI).translate(x+c,h-w/2,-y+f));P('trim',new T.BoxGeometry(.9,1.1,.35).translate(x+c,h+.25,-y+f))}
   for(const u of[-12.6,-5.1,5.1,12.6])for(const f of[-1,1]){for(const e of[-.42,.42]){if(Math.abs(u)>12&&e*u>0)continue;P('trim',C(.3,.34,6.6,x+u+e,y+f*2.15,1.2))}P('trim',B(x+u-1,x+u+1,y+f*2.15-.55,y+f*2.15+.55,1.2),B(x+u-1.05,x+u+1.05,y+f*2.15-.6,y+f*2.15+.6,.5,7.8))}
   P('trim',B(x-13.9,x+13.9,y-2.7,y+2.7,.55,H-2.4),B(x-13.7,x+13.7,y-2.2,y+2.2,.45,H-1.4),B(x-6.6,x+6.6,y-2.2,y+2.2,.45,H+1.6));for(const u of[-12.6,-9.5,9.5,12.6])P('cream',C(.34,.42,1.1,x+u,y,H-.95),new T.SphereGeometry(.5,14,10).translate(x+u,H+.5,-y));
   for(const f of[1,-1]){const yy=y+f*1.76,ry=f>0?Math.PI:0;sign('SARDOBA',{w:9.4,h:1.35,fg:'#6b3d12',em:.9},x,H+.75,yy,ry);sign('SAVDO MAJMUASI',{w:9.8,h:.95,fg:'#6b3d12',em:.8},x,H-.42,yy+f*.02,ry)}
   for(const[a,b]of[[-13.4,-11.2],[-6.2,-4],[4,6.2],[11.2,13.4]])col(x+a,x+b,y-2.6,y+2.6,10);for(const u of[-8.7,0,8.7]){lamp(x+u,y+5,15);lamp(x+u,y-6,13)}}
  /* savdo qatorlari: g'arbiy va janubiy qanot */
  const wing=(x0,x1,y0,y1,f,s,seed,nm)=>{const w=x1-x0,d=y1-y0,h=f*3.7+.5,A=fac(s,Math.max(3,Math.round(w/3.6)),f,seed),D=fac(s,Math.max(3,Math.round(d/3.6)),f,seed+4);W.jwin.push(A,D);const o=new T.Mesh(B(x0,x1,y0,y1,h),[D,D,M.steel,M.steel,A,A]);o.castShadow=o.receiveShadow=true;G.add(o);col(x0,x1,y0,y1,h);P('trim',B(x0-.4,x1+.4,y0-.4,y1+.4,.5,h-.1),B(x0-.2,x1+.2,y0-.2,y1+.2,.3,3.6))};
  wing(2048,2064,-1764,-1667,2,'cream',31);wing(2068,2194,-1766,-1750,2,'cream',37);wing(2171,2203,-1712,-1661,3,'cream',43);
  const NM=['GILAM','KIYIM','OYOQ KIYIM','PARDA','IDISH','KOSMETIKA','ATIR','MATO','SUMKA','O‘YINCHOQ'],NC=['#b3261e','#1d5f9c','#2f7d32','#a5561a','#7a1f4a'];
  const shop=(x,y,ry,i)=>{const m=word(NM[i%NM.length],{w:3.1,h:.62,fg:'#fff',bg:NC[i%5],em:.7});m.position.set(x,3.15,-y);m.rotation.y=ry;G.add(m);W.words.push(m.material)};
  if(!lowQ){for(let i=0;i<9;i++)shop(2064.12,-1674-i*9,Math.PI/2,i);for(let i=0;i<11;i++)shop(2076+i*10.6,-1749.88,Math.PI,i+3);for(let i=0;i<4;i++)shop(2170.88,-1667-i*11,-Math.PI/2,i+6)}
  for(let i=0;i<11;i++){const y=-1671-i*8.4,k=['red','sky','yel'][i%3];P(k,new T.BoxGeometry(2.2,.08,6).rotateZ(-.18).translate(2065.2,2.85,-y))}for(let i=0;i<14;i++){const x=2074+i*8.6,k=['sky','yel','red'][i%3];P(k,new T.BoxGeometry(6,.08,2.2).rotateX(-.18).translate(x,2.85,1748.8))}
  sign('SARDOBA SAVDO MARKAZI',{w:22,h:1.7,fg:'#7a2f35',em:1},2187,12.7,-1660.5);
  /* yopiq rastalar: tunuka tom va ustunlar */
  const box=(x,y,k)=>{P('wood',B(x-.6,x+.6,y-.42,y+.42,.32,.82));const c=[[.75,.10,.07],[.86,.42,.05],[.16,.36,.10],[.80,.62,.10],[.45,.10,.20],[.55,.62,.20],[.88,.80,.55],[.60,.30,.12]][k%8];if(lowQ){goods(B(x-.55,x+.55,y-.38,y+.38,.18,1.12),c);return}for(let a=0;a<4;a++)for(let b=0;b<3;b++)goods(new T.IcosahedronGeometry(.13,0).translate(x-.42+a*.28+(b%2)*.06,1.2+r()*.05,-(y-.26+b*.26)),c.map(v=>v*(.8+r()*.4)))};
  const sack=(x,y,k)=>{const c=[[.78,.55,.14],[.62,.16,.08],[.35,.22,.10],[.80,.74,.55],[.25,.30,.12],[.70,.35,.10]][k%6];goods(new T.CylinderGeometry(.34,.30,.62,10).translate(x,.31,-y),[.72,.66,.52]);goods(new T.ConeGeometry(.33,.30,10).translate(x,.76,-y),c)};
  const non=(x,y)=>{P('wood',B(x-.7,x+.7,y-.45,y+.45,.85));for(let a=0;a<3;a++)for(let b=0;b<4;b++)goods(new T.CylinderGeometry(.2,.2,.055,12).translate(x-.46+a*.46,.89+b*.06,-(y+(b%2)*.04)),[.82-b*.03,.52,.22])};
  const table=(x0,x1,y)=>{P('trim',B(x0,x1,y-.5,y+.5,.08,.74));for(let x=x0+.3;x<x1;x+=3)P('steel',B(x,x+.08,y-.4,y+.4,.74));col(x0,x1,y-.5,y+.5,1)};
  const hall=(x0,x1,y0,y1,nv,mat,kind)=>{const L=x1-x0,D=(y1-y0)/nv;for(let v=0;v<nv;v++){const y=y0+D*(v+.5);P(mat,new T.CylinderGeometry(D/2+.15,D/2+.15,L+2,18,1,true,0,Math.PI).rotateZ(Math.PI/2).scale(1,.42,1).translate((x0+x1)/2,5.1,-y));if(v%2==0)for(let x=x0+7;x<x1-4;x+=13)P('glass',new T.BoxGeometry(3,.1,1.4).translate(x,5.12+(D/2+.15)*.42,-y))}
    for(let v=0;v<=nv;v++){const y=y0+D*v;P('steel',B(x0-1,x1+1,y-.09,y+.09,.22,4.95));for(let x=x0;x<=x1+.1;x+=(x1-x0)/8){P('steel',C(.11,.13,5,x,y,0,10));if(!lowQ)col(x-.15,x+.15,y-.15,y+.15,5)}}
    for(let v=0;v<nv;v++){const y=y0+D*(v+.5);for(let s=0;s<3;s++){const a=x0+2+s*(L/3),b=a+L/3-4;if(kind==0){table(a,b,y);let k=r()*8|0;for(let x=a+.7;x<b-.4;x+=1.32){box(x,y,r()<.3?k=r()*8|0:k)}}else{for(let x=a+.5;x<b;x+=.85){sack(x,y+.5,r()*6|0);sack(x,y-.4,r()*6|0)}col(a,b,y-.8,y+.85,.9)}}}
    for(let x=x0+8;x<x1;x+=17)for(let y=y0+6;y<=y1;y+=11)lamp(x,y,12)};
  hall(2094,2160,-1715,-1688,3,'roofG',0);hall(2094,2160,-1740,-1723,2,'roofW',1);
  /* darvoza oldi va ichkari maydon: soyabonli savdo */
  const umb=(x,y,k)=>{P(['red','sky','yel','roofG'][k%4],new T.ConeGeometry(1.75,.62,8,1,true).translate(x,2.75,-y));P('steel',C(.03,.03,2.7,x,y,0,6));if(k%3==0)non(x,y+.5);else{P('trim',B(x-1.1,x+1.1,y,y+.9,.8));box(x-.55,y+.45,k);box(x+.6,y+.45,k+3)}col(x-1.1,x+1.1,y,y+.95,1)};
  for(let i=0;i<9;i++)umb(2099+i*7,-1681,i);for(let i=0;i<7;i++){umb(2069.6,-1675-i*10,i+1);umb(2088.4,-1682-i*9,i+2)}for(let i=0;i<8;i++)umb(2104+i*11,-1744.6,i+3);
  for(const[x,y]of[[2079,-1675],[2079,-1700],[2079,-1725],[2100,-1676],[2125,-1676],[2150,-1676],[2110,-1719],[2145,-1719],[2110,-1745],[2150,-1745],[2183,-1745]])lamp(x,y,16);
  /* burchakdagi olti qavatli savdo markazi */
  {const x0=2217,x1=2247,y0=-1675,y1=-1656,A=fac('cream',8,4,71),D=fac('cream',5,4,73);W.jwin.push(A,D);const o=new T.Mesh(B(x0,x1,y0,y1,13.6,8.4),[D,D,M.steel,M.steel,A,A]);o.castShadow=o.receiveShadow=true;G.add(o);col(x0,x1,y0,y1,22);
   P('maroon',B(x0-.5,x1+.5,y0-.5,y1+.5,8.4));for(const f of[0,1]){for(let i=0;i<7;i++)P('glass',B(x0+1.2+i*4.1,x0+4.5+i*4.1,y1+.5,y1+.6,2.7,.7+f*4));for(let i=0;i<4;i++)for(const X of[x0-.6,x1+.5])P('glass',B(X,X+.1,y0+1.4+i*4.5,y0+4.9+i*4.5,2.7,.7+f*4))}
   P('trim',B(x0-.8,x1+.8,y0-.8,y1+.8,.5,8.2),B(x0-.8,x1+.8,y0-.8,y1+.8,.7,21.8),B(x0-.6,x1+.6,y0-.6,y1+.6,.3,4.2));const s=new T.Shape();s.moveTo(-3.2,0);s.lineTo(3.2,0);s.lineTo(3.2,11);s.absarc(0,11,3.2,0,Math.PI,false);s.lineTo(-3.2,0);P('blue',new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false,curveSegments:20}).rotateY(Math.PI).translate((x0+x1)/2,8.6,-y1));P('trim',B(2227.6,2236.4,y1-.2,y1+.4,2.6,22.4));for(let j=0;j<4;j++)for(const u of[-11.5,-6.6,6.6,11.5]){const X=(x0+x1)/2+u;P('pink',B(X-1.6,X+1.6,y1,y1+1.1,.95,9+j*3.4))}
   sign('SARDOBA SAVDO MARKAZI',{w:19,h:1.6,fg:'#fff',em:1.3},(x0+x1)/2,7.4,y1+.62);for(const x of[2222,2232,2242])lamp(x,y1+5,15)}
  const flush=g=>{for(const k in q){const o=new T.Mesh(mergeGeometries(q[k].map(nq)),M[k]);o.castShadow=k!='pave'&&k!='goods';o.receiveShadow=true;g.add(o);delete q[k]}};flush(G);
  /* Alisher Navoiy aylanasi */
  {const x=653,y=-1636;P('trim',C(12,12.2,.3,x,y,0,48));P('grass',C(11.6,11.6,.08,x,y,.28,48));P('pave',nq(new T.RingGeometry(5.2,6.6,40).rotateX(-Math.PI/2)).translate(x,.37,-y));P('trim',C(2.6,3,.7,x,y,.3,24),C(1.7,1.9,.5,x,y,1,24));P('blue',new T.SphereGeometry(1.5,28,16,0,6.2832,0,Math.PI/2).scale(1,1.15,1).translate(x,1.5,-y));for(let i=0;i<90;i++){const a=i/90*6.283,R=i%2?9.6:4.2;goods(new T.IcosahedronGeometry(.26,0).translate(x+Math.cos(a)*R,.5,-y+Math.sin(a)*R),[[.75,.10,.25],[.90,.62,.10],[.85,.80,.85]][i%3])}for(let i=0;i<8;i++){const a=i*.785;W.moreTrees.push([x+Math.cos(a)*8,-y+Math.sin(a)*8,2,.55]);lamp(x+Math.cos(a)*11,y+Math.sin(a)*11,11)}W.bAdd({x,z:-y,w:8.4,d:8.4,c:1,s:0,h:1});W.bAdd({x,z:-y,w:8.4,d:8.4,c:.707,s:.707,h:1})}
  flush(scene);
  // xaridorlar yo'laklari
  const way=a=>{const v=[];for(let i=0;i<a.length;i+=2)v.push(new T.Vector3(a[i],0,-a[i+1]));const c=new T.CatmullRomCurve3(v,false,'centripetal'),n=Math.max(4,Math.round(c.getLength()/3)),p=c.getSpacedPoints(n),L=c.getLength();return{id:'bozor',park:1,mk:1,hw:-1.4,len:L,step:L/n,pts:p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z);return{x:q.x,z:q.z,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l,s:i*L/n}})}};
  W.mk={x:2130,z:1705,ways:[way([2079,-1652,2079,-1700,2079,-1746]),way([2082,-1677,2120,-1677,2166,-1677]),way([2086,-1719,2120,-1719,2166,-1719]),way([2086,-1746.6,2130,-1746.6,2190,-1746.6]),way([2166,-1680,2166,-1745]),way([2096,-1706,2128,-1706,2158,-1706]),way([2096,-1697.5,2128,-1697.5,2158,-1697.5]),way([2096,-1731.5,2158,-1731.5])]};
  W.sardUpdate=(x,z)=>{G.visible=Math.hypot(x-2140,z-1700)<900}}
