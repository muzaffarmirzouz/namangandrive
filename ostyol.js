// Farg'ona halqa yo'li Islom Karimov ko'chasi ostidan o'tadi: o'yilgan yer, qiya beton devorlar, ko'prik va uning panjarasi.
// O'lchamlari sun'iy yo'ldosh suratidan, ko'rinishi 2026-yilgi panoramadan. Yo'llarning o'zi: q158 (shimolga), q162 (janubga), q322 (Karimov ko'chasiga chiqish).
import * as T from 'three';
import {std,cv,tex} from './util.js';
const D=5.6,QOP=.85,KEN=9.2,POL=3.7,QIYA=1.6,LS=116,LN=104,X0=-3925,X1=-3690,Z0=1040,Z1=1345;
const sil=t=>{const a=.2;t=Math.max(0,Math.min(1,t));return t<a?t*t/(2*a*(1-a)):t>1-a?1-(1-t)*(1-t)/(2*a*(1-a)):(t-a/2)/(1-a)};
let S=[],KOP=null,ready=0;
// ko'prik ustidagi nuqta: ikki ko'chaning tashqi chetlari orasi
const kopda=(x,z,m=0)=>{const a=(x-KOP.a.x)*KOP.a.nx+(z-KOP.a.z)*KOP.a.nz,b=(x-KOP.b.x)*KOP.b.nx+(z-KOP.b.z)*KOP.b.nz;return a<m&&b<m};
const chet=(x,z)=>Math.max((x-KOP.a.x)*KOP.a.nx+(z-KOP.a.z)*KOP.a.nz,(x-KOP.b.x)*KOP.b.nx+(z-KOP.b.z)*KOP.b.nz);
/* Kesimlar: o'q bo'ylab har 6 metrda. Har kesimda to'rt nuqta: chap tepa, chap tag, o'ng tag, o'ng tepa va chuqurlik */
export function ostQur(R,at){const project=(r,x,z)=>{let b=1e9,s=0;for(const p of r.pts){const d=(p.x-x)**2+(p.z-z)**2;if(d<b){b=d;s=p.s}}return{s}};
  const A=R.A,B=R.B,sh=R.q158,jn=R.q162,ma=at(A,project(A,-3825,1170).s,KEN),mb=at(B,project(B,-3810,1196).s,KEN);
  KOP={a:{x:ma.x,z:ma.z,nx:-ma.dz,nz:ma.dx},b:{x:mb.x,z:mb.z,nx:-mb.dz,nz:mb.dx}};
  // o'q: ikki qatnov qismining o'rtasi, janubdan shimolga
  const o0=project(sh,(KOP.a.x+KOP.b.x)/2,(KOP.a.z+KOP.b.z)/2).s;S=[];
  for(let u=-LS-34;u<=LN+34;u+=6){const p=at(sh,o0+u),q=project(jn,p.x,p.z),g=at(jn,q.s),w=Math.hypot(g.x-p.x,g.z-p.z);/* q162 shimolga yurganda chap tomonda */
    const c=chet(p.x-p.dz*-w/2,p.z+p.dx*-w/2),d=D*(1-sil((c-5)/(u<0?LS-13:LN-13)));if(d<.02&&S.length&&S.at(-1).d<.02)S.pop();
    const P=o=>[p.x-p.dz*o,p.z+p.dx*o],en=d*QIYA+.3;S.push({d,p:[P(-w-POL-en),P(-w-POL),P(POL),P(POL+en)],w})}
  while(S.length&&S.at(-1).d<.02&&S.at(-2).d<.02)S.pop();ready=1;
  for(const r of[sh,jn])for(const p of r.pts){p.e=chuqur(p.x,p.z);if(p.e>-.02)p.e=0;if(kopda(p.x,p.z,4.5))p.yp=1}
  sh.ost=jn.ost=1}
const bar=(x,z,a,b,c)=>{const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]),u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(z-c[1]))/d,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(z-c[1]))/d;return u>=-1e-6&&v>=-1e-6&&u+v<=1.000001?[u,v,1-u-v]:null};
const yuz=(x,z)=>{if(!ready||x<X0||x>X1||z<Z0||z>Z1)return null;for(let i=0;i+1<S.length;i++){const a=S[i],b=S[i+1];if((a.p[1][0]+a.p[2][0]-2*x)**2+(a.p[1][1]+a.p[2][1]-2*z)**2>4*1000)continue;for(let k=0;k<3;k++){const ha=k==0?[0,-a.d]:k==1?[-a.d,-a.d]:[-a.d,0],hb=k==0?[0,-b.d]:k==1?[-b.d,-b.d]:[-b.d,0];let q=bar(x,z,a.p[k],a.p[k+1],b.p[k]);if(q)return q[0]*ha[0]+q[1]*ha[1]+q[2]*hb[0];q=bar(x,z,b.p[k+1],b.p[k],a.p[k+1]);if(q)return q[0]*hb[1]+q[1]*hb[0]+q[2]*ha[1]}}return null};
// o'yiq tubi (ko'prik hisobga olinmaydi): 0 yoki manfiy
export const chuqur=(x,z)=>yuz(x,z)||0;
// yer sathi: ko'prik ustida 0
export const ostSath=(x,z)=>{const h=chuqur(x,z);return h<-.005&&!kopda(x,z)?h:0};
// shu joyga daraxt, chiroq, uy qo'yilmaydi
export const ostda=(x,z,m=0)=>{if(!ready||x<X0-9||x>X1+9||z<Z0-9||z>Z1+9)return false;if(yuz(x,z)!==null)return true;if(m>.05)for(let k=0;k<8;k++)if(yuz(x+Math.cos(k*.785)*m,z+Math.sin(k*.785)*m)!==null)return true;return false};
const YOL={lk:1,hw:99,one:1};
// elev() uchun: y - hozirgi balandlik. Ko'prik tagida pastda yurgan pastda qoladi
export function ostElev(x,z,y){const h=chuqur(x,z);if(h>-.02||kopda(x,z)&&y>-2.4)return null;const e=1.2,a=chuqur(x+e,z),b=chuqur(x-e,z),c=chuqur(x,z+e),d=chuqur(x,z-e),gx=(a-b)/(2*e),gz=(c-d)/(2*e),g=Math.hypot(gx,gz);return{h,r:YOL,o:0,wR:99,wL:99,g:g<1?g:0,p:{x,z,dx:g?gx/g:1,dz:g?gz/g:0,e:h}}}
// yer to'ridan kesiladigan qavariq bo'laklar
export const ostKes=()=>S.slice(1).map((b,i)=>{const a=S[i];return[a.p[0],a.p[3],b.p[3],b.p[0]]});

export function buildOst(W,{scene,at,R,project,lowQ}){
  (W.terDar??=[]).push(...[[-3862,-1060,1,1],[-3851,-1077,2,.95],[-3836,-1092,0,.9],[-3843,-1060,2,.8],[-3823,-1113,1,.95],[-3813,-1127,2,.9],[-3829,-1074,0,1],[-3809,-1141,2,.75]].map(([x,y,k,s])=>[x,-y,k,s,x*1.7]));// halqa ichidagi daraxtlar
  {const h0=W.hill;W.hill=(x,z)=>{const h=ostSath(x,z);return h<0?h:h0(x,z)}}
  const V=[],U=[],C=[],I=[],q=(a,b,c,d,uv,k)=>{const n=V.length/3;for(const[i,v]of[a,b,c,d].entries()){V.push(...v);U.push(...uv.slice(i*2,i*2+2));C.push(...k)}I.push(n,n+1,n+2,n,n+2,n+3)},oq=[.60,.60,.60];
  const mesh=(m,sh)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V.splice(0),3));g.setAttribute('uv',new T.Float32BufferAttribute(U.splice(0),2));g.setAttribute('color',new T.Float32BufferAttribute(C.splice(0),3));g.setIndex(I.splice(0));g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=!!sh;scene.add(o);return o};
  // plitalar: 1,5 x 1 metr, chokida o't va dog'
  const pl=tex(cv(256,256,(g,w)=>{g.fillStyle='#a39c8c';g.fillRect(0,0,w,w);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=150+((x*7+y*13)%5)*7;g.fillStyle=`rgb(${v},${v-6},${v-20})`;g.fillRect(x*64+2,y*64+2,60,60)}for(let i=0;i<1500;i++){const v=110+(i*37%90);g.fillStyle=`rgba(${v},${v-5},${v-16},.22)`;g.fillRect(i*71%w,i*i*13%w,1+i%3,1+i%2)}for(let i=0;i<14;i++){g.fillStyle='rgba(70,64,50,.16)';g.fillRect(i*53%w,0,3+i%5,w)}}));
  let s=0;for(let i=0;i+1<S.length;i++){const a=S[i],b=S[i+1],l=Math.hypot(b.p[1][0]-a.p[1][0],b.p[1][1]-a.p[1][1]),f=(k,c,y=0)=>{/* tagi yer bilan ustma-ust tushadi: orasidan yorug' ko'rinmaydi */const e=k==1?.06:k==2?.06:0,o=c.p[k==1?2:1],l=e?Math.hypot(o[0]-c.p[k][0],o[1]-c.p[k][1]):1;return[c.p[k][0]+(o[0]-c.p[k][0])/l*e*3,(k%3?-c.d:0)+y-e*1.5,c.p[k][1]+(o[1]-c.p[k][1])/l*e*3]},ea=a.d*1.9/6,eb=b.d*1.9/6;
    q(f(0,a,.02),f(1,a,-.05),f(1,b,-.05),f(0,b,.02),[s/6,ea,s/6,0,(s+l)/6,0,(s+l)/6,eb],oq);q(f(2,a,-.05),f(3,a,.02),f(3,b,.02),f(2,b,-.05),[s/6,0,s/6,ea,(s+l)/6,eb,(s+l)/6,0],oq);s+=l}
  mesh(std({map:pl,vertexColors:true,roughness:.92,side:2},{wet:1}));
  // tag: yo'l chetidagi tuproq va o't, qatnov qismlari orasida ko'tarilgan bordyur
  for(let i=0;i+1<S.length;i++){const a=S[i],b=S[i+1],m=(c,t,y)=>[c.p[1][0]+(c.p[2][0]-c.p[1][0])*t,-c.d+y,c.p[1][1]+(c.p[2][1]-c.p[1][1])*t],ta=c=>[POL+3.3,POL+c.w-3.3].map(v=>v/(c.w+2*POL)),A=ta(a),B=ta(b),y=-.06,g=[.17,.155,.13],o=[.10,.135,.045],be=[.24,.23,.21],Z=[0,0,0,0,0,0,0,0];
    q(m(a,0,y),m(a,1,y),m(b,1,y),m(b,0,y),Z,g);if(a.w<9.5||b.w<9.5)continue;
    q(m(a,A[0],.16),m(a,A[1],.16),m(b,B[1],.16),m(b,B[0],.16),Z,a.d>D-.3?be:o);q(m(a,A[0],-.05),m(a,A[0],.17),m(b,B[0],.17),m(b,B[0],-.05),Z,be);q(m(a,A[1],.17),m(a,A[1],-.05),m(b,B[1],-.05),m(b,B[1],.17),Z,be)}
  mesh(std({vertexColors:true,roughness:.96,side:2},{wet:1}));
  // tepadagi past beton: mashina qiyalikka tushib ketmaydi
  const quti=(a,b,y0,y1,e,k)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*e,nz=(b[0]-a[0])/l*e,Z=[0,0,1,0,1,1,0,1],p=(c,s,y)=>[c[0]+nx*s,y,c[1]+nz*s];q(p(a,-1,y0),p(b,-1,y0),p(b,-1,y1),p(a,-1,y1),Z,k);q(p(b,1,y0),p(a,1,y0),p(a,1,y1),p(b,1,y1),Z,k);q(p(a,-1,y1),p(b,-1,y1),p(b,1,y1),p(a,1,y1),Z,k);q(p(a,1,y0),p(a,-1,y0),p(a,-1,y1),p(a,1,y1),Z,k);q(p(b,-1,y0),p(b,1,y0),p(b,1,y1),p(b,-1,y1),Z,k);q(p(a,1,y0),p(b,1,y0),p(b,-1,y0),p(a,-1,y0),Z,k)};
  const tosiq=(a,b,h,x={})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);W.bAdd({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,w:l/2+.05,d:.22,c:(b[0]-a[0])/l,s:-(b[1]-a[1])/l,h,...x})};
  for(let i=0;i+1<S.length;i++)for(const k of[0,3]){const a=S[i],b=S[i+1];if(Math.min(a.d,b.d)<.5)continue;const A=a.p[k],B=b.p[k],X=(A[0]+B[0])/2,Z=(A[1]+B[1])/2;if(kopda(X,Z,1))continue;quti(A,B,-.3,.42,.16,[.34,.33,.30]);tosiq(A,B,.5)}
  /* ko'prik: plita, chetki to'sinlar, o'rtadagi ustunlar va yashil panjara */
  const ust=(r,x,z,o)=>{const p=at(r,project(r,x,z).s,o);return[p.x,p.z]},ich=(k,ch)=>{/* ko'prik chetining uchlari: kesimlar tepasi bilan kesishgan joyi */const N=S.map((c,i)=>[c,i]).filter(([c])=>c.d>D*.8).map(([c])=>c.p[ch]);let b=null,bd=1e9;for(let i=0;i+1<N.length;i++)for(let t=0;t<1;t+=.1){const x=N[i][0]+(N[i+1][0]-N[i][0])*t,z=N[i][1]+(N[i+1][1]-N[i][1])*t,g=k=='a'?KOP.a:KOP.b,d=Math.abs((x-g.x)*g.nx+(z-g.z)*g.nz);if(d<bd){bd=d;b=[x,z]}}return b};
  const a0=ich('a',0),a1=ich('a',3),b0=ich('b',0),b1=ich('b',3),bet=[.34,.33,.30],tag=[.26,.25,.23],Z8=[0,0,1,0,1,1,0,1],v=(p,y)=>[p[0],y,p[1]];
  q(v(a0,-QOP),v(a1,-QOP),v(b1,-QOP),v(b0,-QOP),Z8,tag);
  for(let t=.1;t<1;t+=.16){const m=(p,r)=>[p[0]+(r[0]-p[0])*t,p[1]+(r[1]-p[1])*t];quti(m(a0,a1),m(b0,b1),-QOP-.45,-QOP+.02,.28,tag)}// bo'ylama to'sinlar
  for(const[p,r]of[[a0,a1],[b0,b1]])quti(p,r,-QOP-.1,.2,.2,bet);
  {// o'rta tayanch: uch ustun va ularning ustidagi to'sin
    const o=S.reduce((m,c)=>{const x=(c.p[1][0]+c.p[2][0])/2,z=(c.p[1][1]+c.p[2][1])/2,d=Math.hypot(x-(a0[0]+a1[0]+b0[0]+b1[0])/4,z-(a0[1]+a1[1]+b0[1]+b1[1])/4);return d<m[0]?[d,x,z]:m},[1e9]),d=[(a0[0]+a1[0]-b0[0]-b1[0])/2,(a0[1]+a1[1]-b0[1]-b1[1])/2],P=t=>[o[1]+d[0]*t,o[2]+d[1]*t],l=Math.hypot(...d);
    quti(P(-.46),P(.46),-QOP-1,-QOP-.43,.5,bet);for(const t of[-.36,-.12,.12,.36]){quti(P(t-.45/l),P(t+.45/l),-D-.05,-QOP-.9,.45,bet);tosiq(P(t-.45/l),P(t+.45/l),9,{ost:1,d:.5})}}
  mesh(std({vertexColors:true,roughness:.9,side:2},{wet:1}),1);
  const ya=[.045,.20,.15],panj=(p,r)=>{const L=Math.hypot(r[0]-p[0],r[1]-p[1]),P=t=>[p[0]+(r[0]-p[0])*t/L,p[1]+(r[1]-p[1])*t/L],n=Math.max(1,Math.round(L/2.4)),u=L/n,Y=.18;
      for(let i=0;i<=n;i++)quti(P(i*u-.05),P(i*u+.05),Y,Y+1.16,.05,ya);for(const[y,h]of[[.14,.05],[.52,.035],[.98,.06]])quti(p,r,Y+y,Y+y+h,.03,ya);
      const m=lowQ?5:10;for(let i=0;i<n;i++)for(let j=1;j<m;j++){const t=i*u+u*j/m;quti(P(t-.012),P(t+.012),Y+.16,Y+(j%2?1:.54),.012,ya)}tosiq(p,r,1.2)};
  // burchaklardagi qaytma panjara (ko'prik chetidagi naqshli panjara galaba.js da)
  for(const[p,k,s]of[[a0,0,1],[a1,3,1],[b0,0,-1],[b1,3,-1]]){const e=S.map(c=>c.p[k]).filter(c=>{const l=Math.hypot(c[0]-p[0],c[1]-p[1]);return l>4&&l<11&&!kopda(...c)})[s>0?0:0];if(e)panj(p,e)}
  mesh(std({vertexColors:true,roughness:.5,metalness:.35}),1)}
