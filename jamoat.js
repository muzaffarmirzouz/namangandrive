// Jamoat binolari: maktab, shifoxona, institut hovlilari, Chorsu bozori va Motamsaro ona bog'i.
// Bino chizmasi va joyi OpenStreetMap bo'yicha, ko'rinishi o'zimiz chizgan o'xshatma.
import * as T from 'three';
import {std,cv,tex,rng} from './util.js';
import {fac} from './mashhur.js';
import {word} from './joylar.js';
import {JAM,CHB,ONA} from './jamoat_data.js';
import {NNYOP} from './namangoniy.js';
import {MASHYOP} from './mashrab.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const PI=Math.PI,inP=(p,x,y)=>{let r=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const a=p[i],b=p[i+1],c=p[j],d=p[j+1];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const bb=p=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<p.length;i+=2){a=Math.min(a,p[i]);b=Math.max(b,p[i]);c=Math.min(c,p[i+1]);d=Math.max(d,p[i+1])}return[a,b,c,d]};
const area=p=>{let s=0;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)s+=p[j]*p[i+1]-p[i]*p[j+1];return s/2};
const HUD=[...JAM.map(j=>j.p),CHB.p,ONA.p].map(p=>[p,bb(p)]);
// hovli ichida boshqa bino va daraxt qurilmaydi
export const inJam=(x,z)=>{const y=-z;for(const[p,b]of HUD)if(x>b[0]-3&&x<b[1]+3&&y>b[2]-3&&y<b[3]+3&&(inP(p,x,y)||inP(p,x+3,y)||inP(p,x-3,y)||inP(p,x,y+3)||inP(p,x,y-3)))return true;return false};
const edges=p=>{const s=Math.sign(area(p)),o=[];for(let i=0,n=p.length;i<n;i+=2){const ax=p[i],ay=p[i+1],bx=p[(i+2)%n],by=p[(i+3)%n],L=Math.hypot(bx-ax,by-ay);if(L<.4)continue;const dx=(bx-ax)/L,dy=(by-ay)/L;o.push({ax,ay,bx,by,L,dx,dy,nx:dy*s,ny:-dx*s})}return o};
const nq=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!='position'&&k!='normal'&&k!='uv')g.deleteAttribute(k);return g};
export function buildJam(W,{scene,paver,near,lowQ}){
  const G=new T.Group();scene.add(G);const S=[],names=[],r=rng(41);
  /* umumiy materiallar */
  const rep=m=>{for(const t of[m.map,m.emissiveMap])t.wrapS=T.RepeatWrapping;return m},F={};const fc=(s,f)=>F[s+f]??=(()=>{const m=rep(fac(s,8,f,s.length*7+f));W.jwin.push(m);return m})();
  const M={roof:std({color:0x8b8d8c,roughness:.9}),ko:std({color:0x2c6aa0,roughness:.45,metalness:.25}),ya:std({color:0x2f7a55,roughness:.45,metalness:.25}),qi:std({color:0x9a4532,roughness:.55,metalness:.15}),oq:std({color:0xf0eee7,roughness:.6}),tosh:std({color:0xb9b2a3,roughness:.8}),gran:std({color:0x6f6a68,roughness:.35}),dark:std({color:0x182129,roughness:.2,metalness:.3}),temir:std({color:0x9aa3aa,roughness:.4,metalness:.6}),pave:std({map:paver,roughness:.78},{wet:1}),grass:std({map:tex(cv(256,256,g=>{const q=rng(5);g.fillStyle='#4d6530';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){g.fillStyle=['rgba(92,112,52,.5)','rgba(48,66,28,.5)','rgba(120,116,66,.35)','rgba(70,92,40,.5)'][q()*4|0];const s=1+q()*(i%9?3:16);g.fillRect(q()*256,q()*256,s,s)}})),roughness:1},{gr:1}),court:std({color:0x2f7d4f,roughness:.9}),chiz:std({color:0xf3f3ee,roughness:.8}),wood:std({color:0x6b4327,roughness:.7}),bron:std({color:0x5b4a34,roughness:.42,metalness:.65}),olt:std({color:0xc99a3a,roughness:.32,metalness:.6})};
  for(const[k,f]of[['pave',2],['grass',3],['court',1],['chiz',-2]]){M[k].polygonOffset=true;M[k].polygonOffsetFactor=M[k].polygonOffsetUnits=f}
  const bars=tex(cv(64,64,g=>{g.clearRect(0,0,64,64);g.fillStyle='#fff';for(let i=0;i<4;i++)g.fillRect(i*16+6,0,4,64);g.fillRect(0,4,64,5);g.fillRect(0,52,64,5)}));const pan={m:std({map:bars,color:0x3f6f9d,roughness:.5,alphaTest:.4,side:2}),s:std({map:bars,color:0x2f7a55,roughness:.5,alphaTest:.4,side:2}),u:std({map:bars,color:0x30353b,roughness:.5,alphaTest:.4,side:2})};pan.p=pan.u;
  // barcha yozuvlar bitta rasmda
  const NN=[...new Set(JAM.map(j=>j.n).filter(Boolean))],AH=64,at=tex(cv(1024,AH*NN.length,(g,w)=>{NN.forEach((n,i)=>{g.fillStyle='#14458c';g.fillRect(0,i*AH,w,AH);g.strokeStyle='#e9d79a';g.lineWidth=3;g.strokeRect(4,i*AH+4,w-8,AH-8);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='800 40px Archivo,Arial,sans-serif';g.fillText(n,w/2,i*AH+AH/2+2,w-40)})}),{clamp:1}),sm=new T.MeshStandardMaterial({map:at,emissive:0xffffff,emissiveMap:at,emissiveIntensity:.5,roughness:.5});sm.userData.em=.7;W.words.push(sm);
  const sign=(n,w,h,x,y,z,ry)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv,i=NN.indexOf(n),v=1-i/NN.length,dv=1/NN.length;for(let k=0;k<4;k++)u.setXY(k,u.getX(k),v-dv+u.getY(k)*dv);return nq(g.rotateY(ry).translate(x,y,z))};
  const mk=(x,z,far)=>{const g=new T.Group(),q=new Map();G.add(g);S.push({x,z,far,g});return{g,q,add:(m,...a)=>{(q.get(m)||q.set(m,[]).get(m)).push(...a.map(nq))},end:()=>{for(const[m,l]of q){const o=new T.Mesh(mergeGeometries(l.splice(0)),m);o.castShadow=m!=M.pave&&m!=M.grass&&m!=M.court&&m!=M.chiz&&m!=sm;o.receiveShadow=true;g.add(o)}}}};
  const box=(w,h,d,x,y,z,a=0)=>new T.BoxGeometry(w,h,d).rotateY(a).translate(x,y+h/2,z),cyl=(a,b,h,x,y,z,n=12)=>new T.CylinderGeometry(a,b,h,n).translate(x,y+h/2,z);
  const flat=(p,y,m,o,k=5)=>{const s=new T.Shape();for(let i=0;i<p.length;i+=2)s[i?'lineTo':'moveTo'](p[i],p[i+1]);const g=new T.ShapeGeometry(s),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/k,u.getY(i)/k);o.add(m,g.rotateX(-PI/2).translate(0,y,0))};
  const col=(e,h,t=.25)=>W.bAdd({x:(e.ax+e.bx)/2-e.nx*t,z:-((e.ay+e.by)/2-e.ny*t),w:e.L/2,d:t,c:e.dx,s:e.dy,h});
  const quad=(o,m,e,y0,y1,u1,v1)=>{const g=new T.BufferGeometry(),A=[e.ax,-e.ay],B=[e.bx,-e.by],fl=e.dx*e.ny-e.dy*e.nx>0,[P,Q]=fl?[B,A]:[A,B];g.setAttribute('position',new T.Float32BufferAttribute([P[0],y0,P[1],Q[0],y0,Q[1],Q[0],y1,Q[1],P[0],y0,P[1],Q[0],y1,Q[1],P[0],y1,P[1]],3));const n=[e.nx,0,-e.ny];g.setAttribute('normal',new T.Float32BufferAttribute([...n,...n,...n,...n,...n,...n],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,u1,0,u1,v1,0,0,u1,v1,0,v1],2));o.add(m,g)};
  // to'rt burchakli binoga nishab tom
  const hip=(E,h,m,o)=>{const L=E[0].L>=E[1].L?0:1,a=E[L],b=E[(L+1)%4],w=a.L+1.2,d=b.L+1.2,cx=(E[0].ax+E[2].ax)/2,cy=(E[0].ay+E[2].ay)/2,rh=Math.min(3.4,d*.24),k=Math.max(0,w/2-d*.5),P=[[-w/2,0,-d/2],[w/2,0,-d/2],[w/2,0,d/2],[-w/2,0,d/2],[-k,rh,0],[k,rh,0]],T3=[[3,2,5],[3,5,4],[1,0,4],[1,4,5],[0,3,4],[2,1,5]],p=[],u=[];for(const t of T3)for(const i of t){p.push(...P[i]);u.push(P[i][0]/4,P[i][2]/4)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();o.add(m,g.rotateY(Math.atan2(a.dy,a.dx)).translate(cx,h,-cy))};
  JAM.forEach((j,ji)=>{const san=j.n=='SAN’AT MAKTABI',o=mk(j.x,-j.y,lowQ?420:700),pe=edges(j.p),rf=j.n=='39-MAKTAB'?M.qi:[M.ko,M.qi,M.ya][ji%3],busyP=j.b.map(b=>b[1]);
    flat(j.p,.02,M.grass,o);
    if(j.n=='VILOYAT ICHKI ISHLAR BOSHQARMASI'){o.end();return}// bu bino namangoniy.js da
    const yop=j.t=='s'&&j.x==1762?NNYOP:j.n=='DAVLAT PEDAGOGIKA INSTITUTI'?MASHYOP:()=>false;
    let main=null;
    j.b=j.b.filter(([,p])=>{if(p[0]==1632)return false;for(const e of edges(p))for(const t of[0,.25,.5,.75])if(near(e.ax+(e.bx-e.ax)*t,-(e.ay+(e.by-e.ay)*t)).d<1.6)return false;return true});
    j.b.forEach(([lv,p],bi)=>{const A=Math.abs(area(p)),E=edges(p),f=Math.max(1,Math.min(san?2:5,lv||(j.t=='s'?bi<2&&A>420?4:A>380?3:A>170?2:1:j.t=='u'||j.t=='p'?bi==0?4:A>700?3:A>250?2:1:bi==0?3:A>600?2:A>330?2:1))),st=san||j.n=='18-MAKTAB'||j.n=='39-MAKTAB'?'cream':j.t=='s'?'white':j.t=='p'?'white':j.t=='u'?(ji%2?'cream':'white'):['cream','white'][ji%2],H=f*3.5+.5,sq=E.length==4&&A<1300,m=fc(st,f);
      for(const e of E){const n=Math.max(1,Math.round(e.L/3.5));quad(o,m,e,0,H-.5,n/8,1);col(e,H)}
      if(sq){hip(E,H-.45,bi%2?rf:M.roof,o)}else{flat(p,H-.25,M.roof,o);for(const e of E){const a=Math.atan2(e.dy,e.dx);o.add(bi==0?rf:M.oq,box(e.L+.5,.75,.5,(e.ax+e.bx)/2,H-.55,-(e.ay+e.by)/2,a))}}
      if(bi==0){let b=null,m2=1e9;for(const e of E){if(e.L<13)continue;const x=(e.ax+e.bx)/2,y=(e.ay+e.by)/2,d=near(x+e.nx*22,-(y+e.ny*22)).d-e.L*.25;if(inP(p,x+e.nx*9,y+e.ny*9))continue;if(d<m2){m2=d;b=e}}main=b||E[0];
        const e=main,cx=(e.ax+e.bx)/2,cy=(e.ay+e.by)/2,a=Math.atan2(e.nx,-e.ny),LL=(u,v)=>[cx+e.dx*u+e.nx*v,-(cy+e.dy*u+e.ny*v)],B=(m,w,h,d,u,y,v)=>{const[x,z]=LL(u,v);o.add(m,box(w,h,d,x,y,z,Math.atan2(e.dy,e.dx)))};
        const pw=Math.min(12,e.L-2);B(M.tosh,pw+3,.18,6.2,0,0,3);B(M.tosh,pw+1.6,.18,5,0,.18,2.4);B(M.oq,pw,.55,4.6,0,3.7,2.2);B(rf,pw+.4,.22,5,0,4.25,2.3);for(let i=0;i<4;i++){const[x,z]=LL((i/3-.5)*(pw-1),4);o.add(M.oq,cyl(.2,.24,3.4,x,.3,z))}B(M.dark,pw*.55,2.9,.16,0,.36,.1);B(M.oq,.12,2.9,.2,0,.36,.12);
        if(j.n){const w=Math.min(pw*1.25,j.n.length*.52+1.6),[x,z]=LL(0,f>1?.35:4.6);o.add(sm,sign(j.n,w,w/1024*AH*1.35,x,f>1?6.6:4,z,a))}
        // yo'lak: eshikdan darvozagacha pastda chiziladi
        j.cx=cx+e.nx*5;j.cy=cy+e.ny*5}});
    /* darvoza: hovli chetining yo'lga eng yaqin joyi */
    let gt=null,gm=1e9;for(const e of pe)for(let s=6;s<e.L-6;s+=4){const x=e.ax+e.dx*s,y=e.ay+e.dy*s,d=near(x,-y).d;if(d<4.6||busyP.some(p=>inP(p,x-e.nx*7,y-e.ny*7)))continue;const k=d+Math.hypot(x-j.cx,y-j.cy)*.12;if(k<gm){gm=k;gt={x,y,e}}}
    if(j.n=='DAVLAT PEDAGOGIKA INSTITUTI')gt=null;// darvozasi mashrab.js da
    if(gt){const e=gt.e,a=Math.atan2(e.dy,e.dx),ry=Math.atan2(e.nx,-e.ny),X=(u,v=0)=>[gt.x+e.dx*u+e.nx*v,-(gt.y+e.dy*u+e.ny*v)];for(const u of[-4.6,4.6]){const[x,z]=X(u);o.add(M.oq,box(1,4.6,1,x,0,z,a));o.add(rf,box(1.3,.25,1.3,x,4.6,z,a));W.bAdd({x,z,w:.5,d:.5,c:e.dx,s:e.dy,h:4.6})}{const[x,z]=X(0);o.add(M.oq,box(8.4,1.15,.5,x,4.1,z,a));o.add(rf,box(9,.2,.8,x,5.25,z,a))}if(j.n)for(const q of[1,-1]){const[x,z]=X(0,q*.28);o.add(sm,sign(j.n,8,.95,x,4.67,z,ry+(q<0?PI:0)))}
      // yo'lak va ikki chetidagi gullar
      const dx=j.cx-gt.x,dy=j.cy-gt.y,L=Math.hypot(dx,dy),h=Math.atan2(dy,dx),mx=(gt.x+j.cx)/2,my=(gt.y+j.cy)/2;{const g=new T.PlaneGeometry(L+6,7).rotateX(-PI/2),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*L/5,u.getY(i)*1.4);o.add(M.pave,g.rotateY(h).translate(mx,.035,-my))}
      {const[x,z]=X(7.5,-3);o.add(M.temir,cyl(.05,.07,9,x,0,z,8));const f=new T.PlaneGeometry(2.4,1.2);o.g.add((()=>{const m=new T.Mesh(f.translate(1.25,0,0),M.flag??=std({map:tex(cv(256,128,g=>{for(const[c,a,b]of[['#0099b5',0,40],['#ce1126',40,3],['#fff',43,42],['#ce1126',85,3],['#1eb53a',88,40]]){g.fillStyle=c;g.fillRect(0,a,256,b)}g.fillStyle='#fff';g.beginPath();g.arc(36,20,12,0,7);g.fill();g.fillStyle='#0099b5';g.beginPath();g.arc(41,20,12,0,7);g.fill()}),{clamp:1}),side:2,roughness:.8}));m.position.set(x,8.2,z);m.rotation.y=.6;return m})())}
      const[lx,lz]=X(-6.5,-2);W.lamps.push({x:lx,z:lz,c:[1,.86,.62],r:15,hide:1,y:5});
      if(j.t=='p'){const[x,z]=X(-7.2,-2.4);o.add(M.oq,box(2.6,2.7,2.4,x,0,z,a));o.add(M.ko,box(3,.2,2.8,x,2.7,z,a));o.add(M.dark,box(2.64,1.1,2.44,x,1.15,z,a));W.bAdd({x,z,w:1.3,d:1.2,c:e.dx,s:e.dy,h:2.8});const[p,q]=X(0,-1);for(let i=0;i<8;i++)o.add(i%2?M.oq:M.qi,box(.95,.12,.1,p+e.dx*(i-3.5)*.95,1.0,q-e.dy*(i-3.5)*.95,a))}
      names.push([j.n?j.n.toLowerCase().replace(/(^|\s)(shahar|viloyat|davlat|prezident|akademik|san)/,(m,a,b)=>a+b[0].toUpperCase()+b.slice(1)).replace(/^./,c=>c.toUpperCase()):'',j.x,-j.y,j.t=='u'||j.t=='s'?18:14,j.t=='s'||j.t=='p'||/instituti|Prezident/i.test(j.n)?1:0])}
    /* panjara */
    for(const e of pe){const n=Math.max(1,Math.round(e.L/3)),st=e.L/n;let r0=-1;const run=(a,b)=>{if(b-a<1)return;const q={...e,ax:e.ax+e.dx*a*st,ay:e.ay+e.dy*a*st,bx:e.ax+e.dx*b*st,by:e.ay+e.dy*b*st,L:(b-a)*st};quad(o,pan[j.t],q,.42,2.05,q.L/1.1,1);o.add(M.tosh,box(q.L,.45,.22,(q.ax+q.bx)/2,0,-(q.ay+q.by)/2,Math.atan2(e.dy,e.dx)));W.bAdd({x:(q.ax+q.bx)/2,z:-(q.ay+q.by)/2,w:q.L/2,d:.15,c:e.dx,s:e.dy,h:2})};
      for(let i=0;i<=n;i++){let ok=0;if(i<n){const x=e.ax+e.dx*(i+.5)*st,y=e.ay+e.dy*(i+.5)*st;ok=near(x,-y).d>4.2&&!yop(x,y)&&!(gt&&Math.hypot(x-gt.x,y-gt.y)<5.4)&&!busyP.some(p=>inP(p,x,y))}if(ok){if(r0<0)r0=i;if(i%2==0){const x=e.ax+e.dx*i*st,y=e.ay+e.dy*i*st;o.add(M.tosh,box(.36,2.25,.36,x,0,-y,Math.atan2(e.dy,e.dx)))}}else if(r0>=0){run(r0,i);r0=-1}}
      // ichkaridagi daraxtlar
      for(let s=5;s<e.L-4;s+=lowQ?15:9.5){const x=e.ax+e.dx*s-e.nx*3.6,y=e.ay+e.dy*s-e.ny*3.6;if(!inP(j.p,x,y)||yop(x,y)||near(x,-y).d<6||gt&&Math.hypot(x-gt.x,y-gt.y)<9||busyP.some(p=>[[0,0],[4,0],[-4,0],[0,4],[0,-4]].some(d=>inP(p,x+d[0],y+d[1]))))continue;W.moreTrees.push([x,-y,r()<.3?2:r()<.5?0:1,.75+r()*.4])}}
    /* sport maydoni */
    if((j.t=='m'||j.t=='u')&&main){const c=main.dx,s=main.dy,[x0,x1,y0,y1]=bb(j.p),ok=(X,Y,w,d)=>{for(const u of[-1,-.5,0,.5,1])for(const v of[-1,0,1]){const x=X+c*u*w-s*v*d,y=Y+s*u*w+c*v*d;if(!inP(j.p,x,y)||near(x,-y).d<7||busyP.some(p=>inP(p,x,y))||gt&&Math.hypot(x-gt.x,y-gt.y)<11)return false}for(const p of busyP)for(let i=0;i<p.length;i+=2){const dx=p[i]-X,dy=p[i+1]-Y;if(Math.abs(dx*c+dy*s)<w+2&&Math.abs(-dx*s+dy*c)<d+2)return false}return true};let f=null;for(const[w,d]of[[19,10.5],[14,8],[10,5.5]]){for(let x=x0+8;x<x1&&!f;x+=5)for(let y=y0+8;y<y1&&!f;y+=5)if(ok(x,y,w,d))f=[x,y,w,d];if(f)break}
      if(f){const[x,y,w,d]=f,a=Math.atan2(s,c),pl=(W2,D2,u,v,yy,m)=>o.add(m,new T.PlaneGeometry(W2,D2).rotateX(-PI/2).rotateY(a).translate(x+c*u-s*v,yy,-(y+s*u+c*v)));pl(w*2,d*2,0,0,.04,M.court);const t=.12;for(const v of[-d+.6,d-.6])pl(w*2-1.2,t,0,v,.055,M.chiz);for(const u of[-w+.6,0,w-.6])pl(t,d*2-1.2,u,0,.055,M.chiz);o.add(M.chiz,new T.RingGeometry(2.2,2.34,28).rotateX(-PI/2).translate(x,.055,-y));
        for(const q of[-1,1]){const g=(u,v)=>[x+c*u-s*v,-(y+s*u+c*v)];for(const v of[-1.5,1.5]){const[X,Z]=g(q*(w-.6),v);o.add(M.oq,cyl(.05,.05,2,X,0,Z,6))}const[X,Z]=g(q*(w-.6),0);o.add(M.oq,box(.1,.1,3.1,X,1.95,Z,a))}
        j.sp=f}}
    o.end()});
  bozor(W,{mk,M,box,cyl,flat,col,names,r,lowQ,near});ona(W,{mk,M,box,cyl,flat,names,r,lowQ,near});
  W.jamNames=names;W.jamTick=(x,z)=>{for(const s of S)s.g.visible=(s.x-x)**2+(s.z-z)**2<s.far*s.far};W.jamTick(0,0)}

/* Chorsu bozori: soyabonlar, rastalar, do'konlar va kirish darvozasi */
function bozor(W,{mk,M,box,cyl,flat,col,names,r,lowQ}){
  const o=mk(3290,665,lowQ?420:640);flat(CHB.p,.03,M.pave,o);const fr=[0xd23a2a,0xe8a02a,0x6fa83a,0xf0d23c,0x8a3a6a,0xb5532a],FM=fr.map((c,i)=>std({map:tex(cv(128,128,g=>{const q=rng(i+3),C=new T.Color(c);g.fillStyle='#4a3a26';g.fillRect(0,0,128,128);for(let n=0;n<150;n++){const x=q()*128,y=q()*128,R=7+q()*3,v=.75+q()*.4;g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(x+1.5,y+2,R,0,7);g.fill();g.fillStyle=`rgb(${C.r**.4545*255*v|0},${C.g**.4545*255*v|0},${C.b**.4545*255*v|0})`;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(x-2,y-2.5,2,0,7);g.fill()}})),roughness:.6})),mato=[0x2c6aa0,0xc94a3a,0x3a8a5a,0xe0b040].map(c=>std({color:c,roughness:.8,side:2}));let k=0;
  for(const p of CHB.b){const A=Math.abs(area(p)),E=edges(p);if(A<40)continue;let cx=0,cy=0;for(const e of E){cx+=e.ax/E.length;cy+=e.ay/E.length}k++;
    if(A>300&&A<1200){// soyabon ostidagi rastalar
      const a=E.reduce((q,e)=>e.L>q.L?e:q),H=6.2,ang=Math.atan2(a.dy,a.dx);let w=0,d=0;for(const e of E)for(const[x,y]of[[e.ax,e.ay]]){w=Math.max(w,Math.abs((x-cx)*a.dx+(y-cy)*a.dy));d=Math.max(d,Math.abs(-(x-cx)*a.dy+(y-cy)*a.dx))}const X=(u,v)=>[cx+a.dx*u-a.dy*v,-(cy+a.dy*u+a.dx*v)],rm=[M.ko,M.ya,M.qi][k%3];
      // uch qiyali tom
      const n=Math.max(2,Math.round(d*2/9));for(let i=0;i<n;i++){const v=-d+(i+.5)*d*2/n,W1=d*2/n;for(const q of[-1,1]){const g=new T.PlaneGeometry(w*2+1.4,W1*.56).rotateX(-PI/2).rotateX(q*.36),[x,z]=X(0,v+q*W1*.25);o.add(q>0?rm:M.roof,g.rotateY(ang).translate(x,H+W1*.09,z));const g2=new T.PlaneGeometry(w*2+1.4,W1*.56).rotateX(PI/2).rotateX(q*.36);o.add(M.roof,g2.rotateY(ang).translate(x,H+W1*.09-.05,z))}}
      for(let u=-w+1;u<=w;u+=6)for(let i=0;i<=n;i++){const[x,z]=X(u,-d+i*d*2/n);o.add(M.temir,cyl(.12,.14,H,x,0,z,8));if(i==0||i==n)W.bAdd({x,z,w:.2,d:.2,c:1,s:0,h:H})}
      const rows=Math.max(1,Math.floor(d*2/6.5));for(let i=0;i<rows;i++){const v=-d+(i+.5)*d*2/rows;for(let u=-w+3;u<w-2;u+=lowQ?6:4){const[x,z]=X(u,v);o.add(M.wood,box(3.2,.82,1.6,x,0,z,ang));o.add(mato[(i+k)%4],box(3.3,.5,1.7,x,.36,z,ang));for(let q=0;q<(lowQ?2:4);q++){const[X1,Z1]=X(u-1.15+q*.78,v);o.add(FM[(k+i*2+q+(u|0))%6],new T.SphereGeometry(.42,9,4,0,2*PI,0,PI/2).scale(.92,.55,1.8).rotateY(ang).translate(X1,.9,Z1))}}const[x,z]=X(0,v);W.bAdd({x,z,w:w-2,d:.9,c:a.dx,s:a.dy,h:1.2})}}
    else{const H=A>1200?8:4,f=A>1200?2:1;for(const e of E){const n=Math.max(1,Math.round(e.L/4)),a=Math.atan2(e.dy,e.dx);o.add(M.oq,box(e.L,H,.3,(e.ax+e.bx)/2-e.nx*.15,0,-((e.ay+e.by)/2-e.ny*.15),a));col(e,H);for(let i=0;i<n;i++){const s=(i+.5)*e.L/n,x=e.ax+e.dx*s+e.nx*.06,y=e.ay+e.dy*s+e.ny*.06;for(let q=0;q<f;q++)o.add(M.dark,box(e.L/n-.9,2.5,.1,x,.25+q*4,-y,a));if(e.L>6){const g=new T.PlaneGeometry(e.L/n-.5,1.5).rotateX(-1.0);o.add(mato[(i+k)%4],g.rotateY(Math.atan2(e.nx,-e.ny)).translate(x+e.nx*.6,3.1,-(y+e.ny*.6)))}}}flat(CHB.b[CHB.b.indexOf(p)],H,[M.ko,M.roof,M.ya,M.qi][k%4],o)}}
  // kirish darvozasi
  const gx=3334,gy=-556,a=.4,X=(u,v=0)=>[gx+Math.cos(a)*u-Math.sin(a)*v,-(gy+Math.sin(a)*u+Math.cos(a)*v)];for(const u of[-7.5,7.5]){const[x,z]=X(u);o.add(M.tosh,box(2,8,2,x,0,z,a));o.add(M.ko,new T.SphereGeometry(1.25,16,10,0,2*PI,0,PI/2).scale(1,1.2,1).translate(x,8,z));o.add(M.olt,cyl(.05,.12,1.2,x,9.4,z,6));W.bAdd({x,z,w:1,d:1,c:Math.cos(a),s:Math.sin(a),h:8})}const[x,z]=X(0);o.add(M.tosh,box(13.2,2.4,1.2,x,6,z,a));o.add(M.ko,box(14,.35,1.7,x,8.4,z,a));for(const q of[1,-1]){const t=word('CHORSU BOZORI',{w:11.5,h:1.6,fg:'#ffe9a8',em:1.1}),[p,s]=X(0,-q*.66);t.position.set(p,7.2,s);t.rotation.y=a+(q<0?PI:0);o.g.add(t);W.words.push(t.material)}
  flat([3322,-531,3350,-521,3347,-556,3342,-590,3334,-640,3318,-640,3322,-592,3324,-560],.045,M.pave,o);
  o.end();names.push(['Chorsu bozori',3300,640,16,1])}

// Motamsaro ona bog'i: maysa va so'qmoqlar. Haykal, ayvonlar va daraxtlar xotira.js da
const xotirada=(x,y)=>{const c=Math.cos(57.6*PI/180),n=Math.sin(57.6*PI/180),a=x-1910,b=y+639.6,v=-(a*c+b*n),u=a*n-b*c;return Math.abs(u)<34&&v>-16&&v<74};
export const xotiraX={yol:ONA.w,ichda:(x,y)=>inP(ONA.p,x,y)};
function ona(W,{mk,M,flat,lowQ}){
  const o=mk(1950,616,lowQ?450:700),gm=std({map:M.grass.map,color:0xb9ad86,roughness:1},{gr:1});gm.polygonOffset=true;gm.polygonOffsetFactor=gm.polygonOffsetUnits=3;flat(ONA.p,.02,gm,o);
  for(const w of ONA.w)for(let i=0;i<w.length-2;i+=2){const ax=w[i],ay=w[i+1],bx=w[i+2],by=w[i+3],L=Math.hypot(bx-ax,by-ay);if(L<1||xotirada((ax+bx)/2,(ay+by)/2))continue;const g=new T.PlaneGeometry(L+2.4,3.4).rotateX(-PI/2),u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,u.getX(k)*L/5,u.getY(k)*.7);o.add(M.pave,g.rotateY(Math.atan2(by-ay,bx-ax)).translate((ax+bx)/2,.04+((i/2)%2)*.004,-(ay+by)/2))}
  o.end()}
