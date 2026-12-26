// Asosiy chorrahalar: Islom Karimov / Kosonsoy / Oromgox va Islom Karimov / G'irvonsoy. Hammasi o'zimiz chizgan, o'xshatma.
import * as T from 'three';
import {std,cv,tex,rng} from './util.js';
import {word} from './joylar.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal'&&k!='uv')g.deleteAttribute(k);return g};
const mg=a=>mergeGeometries(a.map(nq));
const box=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y+h/2,z);

// joylar: [x,z,burilish,eni,chuqurligi,qavat,uslub]
export const JB=[
 {x:20,z:-39,a:-.10,w:30,d:20,f:8,k:'tower'},
 {x:75,z:-22,a:-.32,w:60,d:15,f:6,k:'red'},{x:131,z:3,a:-.49,w:58,d:15,f:6,k:'red'},{x:188,z:36,a:-.55,w:56,d:16,f:8,k:'grey'},
 {x:18,z:46,a:-.10,w:44,d:13,f:5,k:'yel'},{x:71,z:59,a:-.33,w:50,d:13,f:5,k:'yel'},
 {x:-2094,z:-133,a:.35,w:54,d:14,f:6,k:'pale'},{x:-2148,z:-108,a:.62,w:46,d:14,f:6,k:'pale'}];
export const JFIX=[...JB.flatMap(b=>[-1,-.33,.33,1].map(k=>({x:b.x+Math.cos(b.a)*k*(b.w/2-5),z:b.z-Math.sin(b.a)*k*(b.w/2-5),r:15}))),{x:-2086,z:-88,r:36},{x:-2122,z:-62,r:22},{x:-2102,z:-42,r:15},{x:-2066,z:-62,r:20}];

const ST={tower:['#e9dfc8','#cbb994','#fff8e8'],red:['#c9a66a','#8e3a2a','#efe2c0'],grey:['#b9b3a7','#8f8a80','#e6e2d8'],yel:['#d9c184','#b99c5c','#efe3bd'],pale:['#d8d2c2','#aaa492','#f1ede2']};
function facade(k,n,f,seed){const c=ST[k],r=rng(seed),cw=64,ch=80,X=n*cw,Y=f*ch,L=document.createElement('canvas');L.width=X;L.height=Y;const l=L.getContext('2d');l.fillStyle='#000';l.fillRect(0,0,X,Y);
  const C=cv(X,Y,g=>{g.fillStyle=c[0];g.fillRect(0,0,X,Y);for(let i=0;i<X*Y/900;i++){g.fillStyle=r()<.5?'rgba(0,0,0,.035)':'rgba(255,255,255,.04)';g.fillRect(r()*X,r()*Y,3+r()*26,2+r()*20)}
    for(let i=0;i<n;i++)for(let j=0;j<f;j++){const x=i*cw,y=j*ch,gr=j==f-1;
      if(k=='red'&&(i>>1)%2){g.fillStyle=c[1];g.fillRect(x,y,cw,ch)}if(k=='grey'&&i%3==1){g.fillStyle=c[1];g.fillRect(x,y,cw,ch)}
      if(gr){g.fillStyle='#22282e';g.fillRect(x+3,y+14,cw-6,ch-14);g.fillStyle=['#a33124','#1d5f8c','#2f6b3c','#c08a22','#333'][(i*7+seed)%5];g.fillRect(x+3,y+4,cw-6,13);g.fillStyle='rgba(180,205,220,.25)';g.fillRect(x+6,y+22,cw-14,30);if(r()<.6){l.fillStyle='#ffd9a0';l.fillRect(x+6,y+22,cw-14,38)}continue}
      const bal=(k=='yel'||k=='pale')&&i%3==1,wx=x+(bal?6:15),ww=bal?cw-12:34,wy=y+17,wh=46;
      g.fillStyle=c[2];g.fillRect(wx-4,wy-4,ww+8,wh+8);g.fillStyle=['#2c3a46','#33424e','#26323c','#4b5b66'][r()*4|0];const arch=k=='tower'||k=='red'&&j<2;g.beginPath();if(arch){g.moveTo(wx,wy+wh);g.lineTo(wx,wy+16);g.arc(wx+ww/2,wy+16,ww/2,Math.PI,0);g.lineTo(wx+ww,wy+wh)}else g.rect(wx,wy,ww,wh);g.fill();
      if(r()<.3){g.fillStyle='rgba(235,225,205,.55)';g.fillRect(wx+2,wy+8,ww/2-3,wh-10)}g.fillStyle='rgba(255,255,255,.85)';g.fillRect(wx+ww/2-1.5,wy+4,3,wh-4);g.fillRect(wx,wy+wh*.38,ww,2.5);
      if(bal){g.fillStyle=c[1];g.fillRect(wx-4,wy+wh-16,ww+8,20);g.fillStyle='rgba(0,0,0,.2)';for(let q=0;q<ww;q+=7)g.fillRect(wx+q,wy+wh-13,2,14)}else if(r()<.22){g.fillStyle='#d9dbdb';g.fillRect(x+cw-17,wy+30,14,11);g.fillStyle='#777';g.beginPath();g.arc(x+cw-10,wy+35.5,4,0,7);g.fill()}
      if(r()<.35){l.fillStyle=['#ffd08a','#ffe2b0','#cfe0ff'][r()*3|0];l.fillRect(wx,wy+3,ww,wh-3)}
      g.fillStyle='rgba(0,0,0,.13)';g.fillRect(x,y+ch-3,cw,3)}});
  const m=std({map:tex(C,{clamp:1}),roughness:.8,emissive:0xffffff,emissiveMap:tex(L,{clamp:1}),emissiveIntensity:0});return m}

export function buildJunctions(W,{scene,near,at,R,project,bg,lowQ}){
  const G=new T.Group();scene.add(G);W.jwin=[];
  const mesh=(g,m,sh=1)=>{const o=new T.Mesh(g,m);o.castShadow=!!sh;o.receiveShadow=true;G.add(o);return o};
  const col=(x,z,w,d,h,a=0)=>{const o={x,z,w,d,c:Math.cos(a),s:Math.sin(a),h};W.cols.push(o);const r=Math.hypot(w,d);for(let i=Math.floor((x-r)/30);i<=(x+r)/30;i++)for(let j=Math.floor((z-r)/30);j<=(z+r)/30;j++){const k=i*999+j;(bg.get(k)||bg.set(k,[]).get(k)).push(o)}};
  const white=std({color:0xe9e6dd,roughness:.6}),conc=std({color:0xb9b7b0,roughness:.85}),roof=std({color:0x6e6257,roughness:.9}),redR=std({color:0x7a3a2c,roughness:.8}),steel=std({color:0x7d848a,roughness:.45,metalness:.6}),dark=std({color:0x23272b,roughness:.5}),brick=std({color:0x9a4a34,roughness:.85}),grass=std({color:0x4f7a34,roughness:1}),soil=std({color:0x8b7a4e,roughness:1});
  /* binolar */
  JB.forEach((b,i)=>{const fh=3.25,h=b.f*fh+.6,g=new T.Group();g.position.set(b.x,0,b.z);g.rotation.y=b.a;G.add(g);const add=(ge,m,sh=1)=>{const o=new T.Mesh(ge,m);o.castShadow=!!sh;o.receiveShadow=true;g.add(o);return o};
    const n=Math.max(4,Math.round(b.w/3.4)),ns=Math.max(3,Math.round(b.d/3.4)),A=facade(b.k,n,b.f,i*13+5),B=facade(b.k,ns,b.f,i*17+3);W.jwin.push(A,B);const top=b.k=='red'?redR:roof;add(new T.BoxGeometry(b.w,h,b.d).translate(0,h/2,0),[B,B,top,top,A,A]);
    const tr=[box(b.w+.8,.5,b.d+.8,0,h,0),box(b.w+.3,.22,b.d+.3,0,3.4,0)];
    if(b.k=='red'){const s=new T.CylinderGeometry(1,1.35,2.4,4,1).rotateY(Math.PI/4);s.scale(b.w/1.92,1,b.d/1.92);add(s.translate(0,h+1.7,0),redR)}
    if(b.k=='tower'){tr.push(box(b.w*.72,3.4,b.d*.72,0,h+.5,0),box(b.w*.76,.5,b.d*.76,0,h+3.9,0));for(let q=0;q<=6;q++)tr.push(box(.55,h-3.4,.5,-b.w/2+q*b.w/6,3.4,b.d/2+.15),box(.55,h-3.4,.5,-b.w/2+q*b.w/6,3.4,-b.d/2-.15));const c=facade('tower',8,b.f+1,77);W.jwin.push(c);const o=add(new T.CylinderGeometry(6,6,h+2.6,28,1,true).translate(-b.w/2+1.5,(h+2.6)/2,b.d/2-1.5),c);tr.push(new T.CylinderGeometry(6.5,6.5,.6,28).translate(-b.w/2+1.5,h+2.8,b.d/2-1.5));add(new T.SphereGeometry(5.6,24,10,0,6.284,0,1.571).scale(1,.5,1).translate(-b.w/2+1.5,h+3.1,b.d/2-1.5),std({color:0x5d6a70,roughness:.4,metalness:.4}))}
    if(b.k=='yel'||b.k=='pale')for(let q=0;q<n;q++)if(q%3==1)for(let f=1;f<b.f;f++)for(const s of[1,-1])tr.push(box(b.w/n*.92,.95,1.0,-b.w/2+(q+.5)*b.w/n,f*fh+.45,s*(b.d/2+.5)));
    add(mg(tr),b.k=='yel'?std({color:0xcdb67c,roughness:.8}):white);col(b.x,b.z,b.w/2,b.d/2,h,b.a);
    const pv=new T.Mesh(new T.PlaneGeometry(b.w+9,b.d+9).rotateX(-Math.PI/2).translate(0,.01,0),std({color:0x8f8c85,roughness:.9,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));pv.receiveShadow=true;g.add(pv)});

  /* reklama taxtalari: [x,z,qarash burchagi,...] */
  const board=(x,z,a,w,h,y,draw,px=0,em=.5)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=a;G.add(g);const add=(ge,m)=>{const o=new T.Mesh(ge,m);o.castShadow=true;g.add(o);return o};if(px)add(box(w*.42,y,.9,0,0,-.1),white);else add(new T.CylinderGeometry(.2,.26,y,12).translate(0,y/2,0),steel);add(box(w+.5,h+.5,.5,0,y-.05,-.05),px?white:dark);const m=new T.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:tex(cv(1024,Math.round(1024*h/w),draw),{clamp:1}),emissiveIntensity:em});for(const s of[1,-1]){const p=add(new T.PlaneGeometry(w,h).translate(0,0,.23),m);p.position.y=y+h/2+.2;p.position.z=s<0?-.1:0;if(s<0)p.rotation.y=Math.PI}W.words.push(m);m.userData.em=em;col(x,z,px?w*.22:.4,.5,y,a)};
  const tx=(g,t,s,x,y,c,al='center')=>{g.font=`800 ${s}px Arial,sans-serif`;g.textAlign=al;g.fillStyle=c;g.fillText(t,x,y)};
  // G'irvonsoy: oq ustundagi katta ekran
  board(-2099,-39,1.05,11,5.2,5.2,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#0b2a5c');q.addColorStop(1,'#0f8fb8');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.10)';for(let i=0;i<7;i++){g.beginPath();g.arc(w*.85,h*.5,40+i*46,0,7);g.lineWidth=10;g.strokeStyle='rgba(255,255,255,.09)';g.stroke()}tx(g,'NAMANGAN',150,w*.5,h*.46,'#fff');tx(g,'GULLAR SHAHRI',84,w*.5,h*.70,'#ffd84a');g.fillStyle='#fff';g.fillRect(0,h*.84,w,h*.16);tx(g,'NAMANGANLIKLAR.UZ',50,w*.5,h*.955,'#123f86')},1,.75);
  // Kosonsoy chorrahasi: ekran va taxtalar
  board(24,-14.5,-.9+Math.PI*0,5.2,3.4,4.2,(g,w,h)=>{g.fillStyle='#1c1550';g.fillRect(0,0,w,h);g.fillStyle='#e23b72';g.beginPath();g.arc(w*.8,h*.5,h*.42,0,7);g.fill();tx(g,'NAMCITY',120,50,h*.42,'#fff','left');tx(g,'GAMES',120,50,h*.66,'#ffd94a','left');tx(g,'Kosonsoy ko‘chasi',52,50,h*.86,'#cfd6ff','left')},0,.8);
  board(36,30.5,-Math.PI/2-.3,6,3,5.4,(g,w,h)=>{g.fillStyle='#f4f8fb';g.fillRect(0,0,w,h);g.fillStyle='#1f8fcf';g.fillRect(0,0,w,h*.2);g.fillStyle='#d3202c';g.beginPath();const x=w*.86,y=h*.55,s=54;g.moveTo(x,y+s);g.bezierCurveTo(x-2*s,y-s*.3,x-s,y-s*1.4,x,y-s*.45);g.bezierCurveTo(x+s,y-s*1.4,x+2*s,y-s*.3,x,y+s);g.fill();tx(g,'YURAK MARKAZI',92,w*.42,h*.56,'#d3202c');tx(g,'Sog‘lig‘ingiz — boyligingiz',48,w*.42,h*.80,'#1c4f86')},0,.45);
  board(-62,-15.5,1.35,5.6,2.8,4.6,(g,w,h)=>{g.fillStyle='#12306e';g.fillRect(0,0,w,h);g.fillStyle='#f0b429';g.beginPath();g.arc(w*.14,h*.5,h*.27,0,7);g.fill();tx(g,'NAMANGAN DRIVE',84,w*.60,h*.48,'#fff');tx(g,'namangandrive.uz',64,w*.60,h*.74,'#ffd76a')},0,.55);

  /* ikkala chorraha: tumba, panjara, gul, bayroq */
  const J2=[{x:-16,z:4,r:25},{x:-2062,z:-16,r:25}],ped=[],pil=[],rail=[],bush=[],flo=[],pot=[],potS=[],curb=[],bed=[],flag=[],pole=[],tul=[],tulB=[];const far=(x,z,j,m=0)=>Math.hypot(x-j.x,z-j.z)>j.r+m;
  const pair=[];for(const j of J2){const sa=project(R.A,j.x,j.z).s;for(let k=-95;k<=95;k+=3){const a=at(R.A,sa+k,0),q=project(R.B,a.x,a.z),b=at(R.B,q.s,0),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;if(!far(mx,mz,j,2))continue;const gp=Math.hypot(a.x-b.x,a.z-b.z)-10.8;if(gp<1||near(mx,mz).d<.35)continue;pair.push({x:mx,z:mz,dx:a.dx,dz:a.dz,k,j,gp})}}
  // orolcha uchlari: qizil-oq ustuncha va ko'k strelka
  const blueT=std({map:tex(cv(128,256,g=>{g.fillStyle='#1457c0';g.beginPath();g.arc(64,192,60,0,7);g.fill();g.fillRect(6,4,116,116);g.fillStyle='#fff';g.beginPath();g.moveTo(64,16);g.lineTo(110,108);g.lineTo(18,108);g.fill();g.fillStyle='#111';g.beginPath();g.arc(63,46,7,0,7);g.fill();g.fillRect(56,54,14,26);g.fillRect(44,86,40,5);g.fillRect(36,97,56,5);g.save();g.translate(64,192);g.rotate(Math.PI*.75);g.fillStyle='#fff';g.fillRect(-9,-14,18,46);g.beginPath();g.moveTo(-26,-10);g.lineTo(0,-40);g.lineTo(26,-10);g.fill();g.restore()}),{clamp:1}),transparent:true,alphaTest:.4,roughness:.4,emissive:0xffffff,emissiveIntensity:.05,side:2}),rw=std({map:tex(cv(64,256,g=>{for(let i=-2;i<9;i++){g.fillStyle=i%2?'#d01f26':'#f4f4f2';g.beginPath();g.moveTo(0,i*36);g.lineTo(64,i*36-30);g.lineTo(64,i*36+6);g.lineTo(0,i*36+36);g.fill()}}),{clamp:1}),roughness:.5});
  for(const j of J2)for(const s of[-1,1]){const l=pair.filter(p=>p.j==j&&Math.sign(p.k)==s).sort((a,b)=>Math.abs(a.k)-Math.abs(b.k));if(!l.length)continue;const p=l[0],a=Math.atan2(-p.dz,p.dx),g=new T.Group();g.position.set(p.x,.3,p.z);g.rotation.y=a;const b=new T.Mesh(new T.BoxGeometry(.24,1.5,.34),rw);b.position.y=.75;b.castShadow=true;g.add(b);for(const q of[1,-1]){const t=new T.Mesh(new T.PlaneGeometry(.72,1.44),blueT);t.rotation.y=q*Math.PI/2;t.position.set(q*.15,2.25,0);g.add(t)}const c=new T.Mesh(new T.CylinderGeometry(.04,.04,3,6),steel);c.position.y=1.5;g.add(c);G.add(g);
    l.forEach((p,i)=>{const a=Math.atan2(-p.dz,p.dx);if(i>1&&i%3==0){pot.push(new T.CylinderGeometry(.42,.3,.62,8).translate(p.x,.61,p.z));potS.push([p.x,1.08,p.z,.42])}if(i%8==5){pole.push(new T.CylinderGeometry(.05,.07,6.4,8).translate(p.x,3.4,p.z));flag.push([p.x,p.z,a])}})}
  // yo'lka chetidagi g'isht ustunli panjara, gulzor va gullagan butalar
  const side=(id,j,s0,s1,sd,o={})=>{const r=R[id],m=project(r,j.x,j.z).s;let last=null,i=0;for(let k=s0;k<=s1;k+=2.4,i++){const p=at(r,m+k,sd*(r.hw+4.35)),bad=near(p.x,p.z,id).d<4.2||near(p.x,p.z).d<4||W.sites.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<20)||W.show(p);if(bad){last=null;continue}const a=Math.atan2(-p.dz,p.dx);
      if(last){const L=Math.hypot(p.x-last.x,p.z-last.z),X=(p.x+last.x)/2,Z=(p.z+last.z)/2,an=Math.atan2(-(p.z-last.z),p.x-last.x);for(const y of[.35,1.0])rail.push(new T.BoxGeometry(L,.05,.05).rotateY(an).translate(X,y,Z));for(let q=-L/2+.16;q<L/2;q+=.32)rail.push(new T.BoxGeometry(.025,.85,.025).translate(X+Math.cos(an)*q,.62,Z-Math.sin(an)*q))}
      if(i%2==0){pil.push(new T.BoxGeometry(.48,1.25,.48).rotateY(a).translate(p.x,.72,p.z));ped.push(new T.BoxGeometry(.6,.1,.6).rotateY(a).translate(p.x,1.39,p.z))}last=p;
      const q=at(r,m+k+1.1,sd*(r.hw+5.7));if(i%4==1&&near(q.x,q.z).d>4.2)bush.push([q.x,q.z,1+((i*7)%5)*.13,i]);const f=at(r,m+k,sd*(r.hw+3.65));for(let u=0;u<4;u++)flo.push([f.x+p.dx*u*.6+Math.sin(i*3+u)*.12,f.z+p.dz*u*.6,(i+u)%5])}};
  const[M,Q]=J2;side('A',M,18,88,1);side('B',M,20,74,1);side('B',M,-92,-22,1);side('O',M,26,70,1);side('K',M,14,60,-1);side('A',Q,20,96,1);side('B',Q,-100,-24,1);side('B',Q,24,90,1);side('A',Q,-96,-22,1);
  // gulzor burchaklar va lola shaklidagi bezak ustunlar
  const corner=(x,z,r,t)=>{for(let k=0;k<12&&near(x,z).d<r+.6;k++){const j=Math.abs(x)<900?M:Q,d=Math.hypot(x-j.x,z-j.z);x+=(x-j.x)/d;z+=(z-j.z)/d}curb.push(new T.CylinderGeometry(r+.22,r+.28,.3,26).translate(x,.15,z));bed.push(new T.CylinderGeometry(r,r,.34,26).translate(x,.17,z));const n=Math.round(r*r*7);for(let i=0;i<n;i++){const a=i*2.4,q=Math.sqrt((i+.5)/n)*r*.93;flo.push([x+Math.cos(a)*q,z+Math.sin(a)*q,(q/r*3|0)%5,.32])}
    pole.push(new T.CylinderGeometry(.07,.1,9,8).translate(x,4.5,z));if(t)tulB.push([x,z]);col(x,z,.2,.2,8)};
  corner(12,-17,3,1);corner(-52,30,2.6,1);corner(16,31,2.8,1);corner(-64,-6,2.2,0);corner(-2100,-26,3.2,1);corner(-2030,-54,3,1);corner(-2078,24,2.8,1);corner(-2020,-3,2.4,1);
  for(const[x,z]of tulB)for(const[y0,sc]of[[4.4,1],[6.2,.8]])for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,P=(u,v)=>new T.Vector3(x+Math.cos(a)*u*sc,y0+v*sc,z+Math.sin(a)*u*sc),c=new T.CatmullRomCurve3([P(.08,0),P(.75,.45),P(.62,1.25),P(.95,1.9),P(.28,1.25),P(.08,1.75)]);tul.push(new T.TubeGeometry(c,16,.028,4))}
  const m1=(a,m,s)=>{if(a.length)mesh(mg(a),m,s)};m1(pil,brick);m1(ped,conc);m1(rail,dark,0);m1(pot,std({color:0x8b9197,roughness:.8}));m1(pole,steel);m1(curb,white);m1(bed,grass);
  const tm=new T.MeshStandardMaterial({color:0xf2f2ee,emissive:0xffe2b0,emissiveIntensity:.05,roughness:.4});if(tul.length)mesh(mg(tul),tm,0);W.tulM=tm;
  // gul va butalar (instans)
  const M4=new T.Matrix4,C=new T.Color,inst=(g,m,n,f,sh)=>{const o=new T.InstancedMesh(g,m,n);o.castShadow=!!sh;for(let i=0;i<n;i++)f(o,i);o.frustumCulled=false;G.add(o)};const FC=[0xe8482c,0xf2b21c,0xd8408c,0xffffff,0xf07a1e];
  for(const s of J2){const L=flo.filter(f=>Math.hypot(f[0]-s.x,f[1]-s.z)<160);if(L.length)inst(new T.IcosahedronGeometry(.17,0),std({roughness:.9}),L.length,(o,i)=>{const[x,z,c,y]=L[i],k=.8+(i%5)*.12;o.setMatrixAt(i,M4.makeScale(k,k*.9,k).setPosition(x,(y||.16)+.08,z));o.setColorAt(i,C.setHex(i%3==2?0x4d8a35:FC[c]))})}
  const r=rng(31),lump=(n,sx,sy,cy,s)=>{const a=[];for(let i=0;i<n;i++){const t=r()*6.28,u=r()*2-1,h=Math.sqrt(1-u*u),q=Math.cbrt(r());a.push(new T.IcosahedronGeometry(s*(.7+r()*.6),0).translate(Math.cos(t)*h*sx*q,cy+u*sy*q,Math.sin(t)*h*sx*q))}return mg(a)};
  inst(lump(lowQ?26:46,.95,.85,1.55,.27),std({roughness:.95}),bush.length,(o,i)=>{const[x,z,s,k]=bush[i];o.setMatrixAt(i,M4.makeRotationY(k).scale(new T.Vector3(s,s,s)).setPosition(x,.1,z));o.setColorAt(i,C.setHex(k%8==1?0xd0608f:0x4c7a36))},1);
  inst(lump(14,.36,.3,0,.17),std({roughness:.95}),potS.length,(o,i)=>{const[x,y,z]=potS[i];o.setMatrixAt(i,M4.makeRotationY(i).setPosition(x,y+.1,z));o.setColorAt(i,C.setHex(i%2?0xd8408c:0x5a8f3a))},1);
  // tik bayroqlar (moviy-oq-yashil)
  const ft=tex(cv(64,192,g=>{g.fillStyle='#1f9fd0';g.fillRect(0,0,64,64);g.fillStyle='#fff';g.fillRect(0,64,64,64);g.fillStyle='#1f9a48';g.fillRect(0,128,64,64);g.fillStyle='#d3202c';g.fillRect(0,61,64,4);g.fillRect(0,127,64,4)}),{clamp:1}),fm=std({map:ft,roughness:.8,side:2});
  const fl=[];for(const[x,z,a]of flag)for(const s of[-1,1])fl.push(new T.PlaneGeometry(.62,1.9).rotateY(a+Math.PI/2).translate(x+Math.sin(a)*s*.42,5.2,z+Math.cos(a)*s*.42));m1(fl,fm);
  // qarag'ayli qiyalik va zina
  {const cx=-2086,cz=-88,rx=36,rz=22,h=11,rot=.42,c=Math.cos(rot),s=Math.sin(rot),g=new T.SphereGeometry(1,40,16,0,6.2832,0,Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),q=X*X+Z*Z;p.setXYZ(i,X*rx,Math.min(1,1.3*(1-q))*h-.05,Z*rz)}g.computeVertexNormals();const o=mesh(g,soil);o.position.set(cx,0,cz);o.rotation.y=rot;
   const H=(u,v)=>Math.max(0,Math.min(1,1.3*(1-(u/rx)**2-(v/rz)**2)))*h,wp=(u,v)=>[cx+u*c+v*s,cz-u*s+v*c];col(cx,cz,rx*.86,rz*.8,h,rot);
   const st=[];for(let i=0;i<30;i++){const v=rz*.98-i*.62;st.push(new T.BoxGeometry(3.2,.24,.66).translate(3,H(3,v)+.12,v))}const so=mesh(mg(st),conc);so.position.set(cx,0,cz);so.rotation.y=rot;
   const pine=mg([0,1,2,3].map(i=>new T.ConeGeometry(1.75-i*.36,2.3,7).rotateY(i).translate(0,2.1+i*1.25,0))),tk=new T.CylinderGeometry(.13,.2,1.6,6).translate(0,.8,0),L=[];for(let i=0;i<(lowQ?70:130);i++){const t=r()*6.28,q=Math.sqrt(r())*.95,u=Math.cos(t)*q*rx,v=Math.sin(t)*q*rz;if(Math.abs(u-3)<3&&v>-2)continue;const[x,z]=wp(u,v);if(near(x,z).d<5)continue;L.push([x,H(u,v)-.1,z,.75+r()*.7,r()*6])}
   for(const[ge,m]of[[pine,std({color:0x3c5c33,roughness:1,flatShading:true})],[tk,std({color:0x5b4a3a,roughness:1})]])inst(ge,m,L.length,(o,i)=>{const[x,y,z,s,a]=L[i];o.setMatrixAt(i,M4.makeRotationY(a).scale(new T.Vector3(s,s,s)).setPosition(x,y,z))},1)}
}
