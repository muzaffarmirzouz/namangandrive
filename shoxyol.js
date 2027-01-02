// Shoxobchalarning kirish va chiqish joylari: bordyur va yo'lak ustidan qiya asfalt, yo'l-yo'riq chiziqlari va belgilar.
// Shu yo'laklarda daraxt, buta, chiroq va o'rindiq turmaydi; mashinalar faqat shu yerdan kirib-chiqadi (shoxobcha.js).
import * as T from 'three';
import {std,cv,tex} from './util.js';
import {ostda} from './ostyol.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
// markaz o'qidan kirishgacha masofa; hovlining yarim eni, orqa va old chegarasi
const TUR={metan:{k:28.8,w:32.5,o:-11.5,b:4.5},fuel:{k:14.4,w:17.5,o:-5.6,b:4.2},ev:{k:12.4,w:15.5,o:-6,b:4}};
export function shoxYol(W,{R,at,project,near}){W.kir=[];
  for(const s of W.sites){const t=s.uz?{...TUR.metan,k:27.7,b:3.6}:TUR[s.t];if(!t)continue;const r=R[s.r],d=s.sd,c=Math.cos(s.a),n=Math.sin(s.a),s0=project(r,s.x,s.z).s;
    // E(u,o): yo'l bo'ylab oqimga qarshi u metr, yo'l chetidan o metr ichkarida (mahalliy o'qlarda)
    const D=(u,o)=>at(r,Math.max(1,Math.min(r.len-1,s0-d*u)),d*(r.hw+o)),E=(u,o)=>{const a=D(u,o),x=a.x-s.x,z=a.z-s.z;return[x*c-z*n,x*n+z*c]},top=x=>{let u=x;for(let i=0;i<5;i++)u+=x-E(u,3)[0];return u};
    const y=s.yo={s0,E,ui:top(t.k),uo:top(-t.k),b:t.b,w:t.w,o:t.o,ze:E(0,0)[1]};
    for(const u of[y.ui,y.uo]){const a=D(u,0),b=D(u,1),g=D(u,1.7);W.kir.push({s,x:a.x,z:a.z,tx:a.dx,tz:a.dz,nx:b.x-a.x,nz:b.z-a.z,w:t.b+1.1,yolak:near(g.x,g.z,r.id).d>=.6})}y.ki=W.kir.at(-2);y.ko=W.kir.at(-1)}
  // m - zaxira; h berilsa, hovlining o'zi ham band hisoblanadi
  W.kirYoq=(x,z,m=0,h)=>{if(ostda(x,z,m))return true;for(const k of W.kir){const X=x-k.x,Z=z-k.z;if(X>60||X<-60||Z>60||Z<-60)continue;const v=X*k.nx+Z*k.nz;if(Math.abs(X*k.tx+Z*k.tz)<k.w+m&&v>-1-m&&v<10+m)return true;if(h){const s=k.s,c=Math.cos(s.a),n=Math.sin(s.a),a=x-s.x,b=z-s.z,q=a*n+b*c;if(Math.abs(a*c-b*n)<s.yo.w&&q>s.yo.o&&q<s.yo.ze-4)return true}}return false}}

let BM=null;const belgi=()=>BM??=[(g,w)=>{g.fillStyle='#1555b0';g.beginPath();g.arc(w/2,w/2,w*.49,0,7);g.fill();g.fillStyle='#fff';g.beginPath();for(const[x,y]of[[.5,.14],[.76,.44],[.59,.44],[.59,.84],[.41,.84],[.41,.44],[.24,.44]])g.lineTo(x*w,y*w);g.fill()},(g,w)=>{g.fillStyle='#fff';g.beginPath();g.arc(w/2,w/2,w*.49,0,7);g.fill();g.fillStyle='#d01a1f';g.beginPath();g.arc(w/2,w/2,w*.46,0,7);g.fill();g.fillStyle='#fff';g.fillRect(w*.18,w*.40,w*.64,w*.20)}].map(f=>std({map:tex(cv(128,128,(g,w)=>{g.clearRect(0,0,w,w);f(g,w)}),{clamp:1}),alphaTest:.5,roughness:.45,side:2}));
let OQ=null,KU=null,AS=null;
// maysa va yo'lak ustida turadigan asfalt: chuqurlikda oldinga suriladi, aks holda uzoqdan maysa ko'rinib qoladi
const oldin=(m,k)=>{m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=k;return m};
export function qurYol(s,b,am){const y=s.yo;if(!y)return;const oq=OQ??=oldin(std({color:0xe4e2da,roughness:.8}),-4),as=AS??=(()=>{const m=am.clone();m.onBeforeCompile=am.onBeforeCompile;m.customProgramCacheKey=am.customProgramCacheKey;return oldin(m,-2)})(),kul=KU??=std({color:0x8d9499,roughness:.5,metalness:.4}),V=[],U=[],I=[],oV=[],oI=[],G=[];
  const quad=(P,A,i,a,c,d,e)=>{const k=P.length/3;for(const q of[a,c,d,e]){P.push(...q);if(P==V)U.push(q[0]/8,q[2]/8)}A.push(k,k+1,k+2,k,k+2,k+3)};
  for(const[u0,g,kir]of[[y.ui,y.ki,1],[y.uo,y.ko,-1]]){const h=g.yolak?.19:.03;
    // kesim: [yo'l chetidan masofa, balandlik, oqim ortidagi va oldidagi yarim en]
    const w=y.b,Q=[[-.95,.012,w+(kir>0?1:2.6),w+(kir>0?2.6:1)],[-.05,h,w+(kir>0?.8:2.1),w+(kir>0?2.1:.8)],[1.6,h,w+.2,w+.2],[3.5,h,w,w],[5.0,.05,w,w],[9.4,.05,w,w]],p=(o,u,e)=>{const q=y.E(u,o);return[q[0],e,q[1]]};
    for(let i=0;i<Q.length-1;i++){const[o,e,a,c]=Q[i],[o2,e2,a2,c2]=Q[i+1],N=3;for(let k=0;k<N;k++){const f=(k_,A,C)=>u0-A+(A+C)*k_/N;quad(V,I,0,p(o2,f(k,a2,c2),e2),p(o,f(k,a,c),e),p(o,f(k+1,a,c),e),p(o2,f(k+1,a2,c2),e2))}
      if(h>.1&&o>-.1&&o<4.9)for(const[A,A2]of[[-a,-a2],[c,c2]]){const m=Math.sign(A)*.13;quad(oV,oI,0,p(o2,u0+A2-Math.max(0,m)-(m<0?0:0),e2+.012),p(o,u0+A-Math.max(0,m),e+.012),p(o,u0+A-Math.min(0,m),e+.012),p(o2,u0+A2-Math.min(0,m),e2+.012))}}
    // yo'nalish o'qi: kirishda ichkariga, chiqishda yo'lga qaraydi
    {const st=[[1.55,.34],[1.55,-.34],[3.2,0]],f=(o,q)=>p(kir>0?.55+o*.9:4.0-o*.9,u0+q*1.25*kir,h+.014),k=oV.length/3;oV.push(...f(1.7,.5),...f(1.7,-.5),...f(3.1,0),...f(0,.13),...f(0,-.13),...f(1.7,-.13),...f(1.7,.13));oI.push(k,k+2,k+1,k+3,k+6,k+5,k+3,k+5,k+4)}
    // belgi ustuni: kirishda ko'k o'q, chiqishda "kirish taqiqlangan"
    // (Paxlavon metanida kirish belgisi bordyur yonida: orqasidagi narx ustunini to'smasin)
    {const bu=s.ro&&kir>0?1.5:.9,bo=s.ro&&kir>0?1.1:3.1,q=y.E(u0-w-bu,bo),t=y.E(u0-w-bu+1,bo),a=Math.atan2(t[0]-q[0],t[1]-q[1]);G.push(new T.CylinderGeometry(.035,.045,2.7,6).toNonIndexed().translate(q[0],1.35,q[1]));const m=new T.Mesh(new T.PlaneGeometry(.72,.72),belgi()[kir>0?0:1]);b.add(m,0,q[0],2.45,q[1],0);m.rotation.y=a;m.translateZ(.05);b.col(q[0],q[1],.12,.12,2.8)}}
  // elektr shoxobchasi hovlisi kichik: mashinalar orqaga chiqib buriladigan joy ham asfalt, gulzor emas
  if(s.t=='ev'){const u0=y.uo+y.b,u1=y.ui-y.b,N=6;for(let k=0;k<N;k++){const f=i=>u0+(u1-u0)*i/N,p=(u,o)=>{const q=y.E(u,o);return[q[0],.05,q[1]]};quad(V,I,0,p(f(k),9.4),p(f(k),3.5),p(f(k+1),3.5),p(f(k+1),9.4))}}
  if(s.nf){const p=(u,o)=>{const q=y.E(u,o);return[q[0],.035,q[1]]};quad(V,I,0,p(y.uo+y.b,5),p(y.uo+y.b,-.3),p(y.uo+y.b+6,-.3),p(y.uo+y.b+6,5))}
  const geo=(P,A,uv)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    // yuzasi doim tepaga qarasin
    for(let i=0;i<A.length;i+=3){const[a,c,d]=[A[i]*3,A[i+1]*3,A[i+2]*3];if((P[c+2]-P[a+2])*(P[d]-P[a])-(P[c]-P[a])*(P[d+2]-P[a+2])<0)[A[i+1],A[i+2]]=[A[i+2],A[i+1]]}g.setIndex(A);g.computeVertexNormals();return g};
  b.add(geo(V,I,U),as,0,0,0,0);b.add(geo(oV,oI),oq,0,0,0,0);b.add(mergeGeometries(G),kul,0,0,0)}
