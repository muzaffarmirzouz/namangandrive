// Afsonalar vodiysi kirishining ro'parasi (G'irvonsoy ko'chasining narigi beti), suratlarga qarab chizilgan:
// qirqilgan tuproq tepalik, minora kran, to'q kulrang panjara, qarag'aylar, mansardli oq uy, qurilishi tugamagan ikki bino.
// O'lcham: u ko'cha bo'ylab (janubi-sharqqa), v ko'chadan ichkariga; 0,0 - kirish yo'li og'zi.
import * as T from 'three';
import {std,cv,lcv,tex,rng,sm} from './util.js';
import {beam} from './joylar.js';
import {TH} from './relyef.js';
const PI=Math.PI,X0=-1677.3,Z0=345.5,A=.678,B=.735,RX=(u,v)=>X0+A*u+B*v,RZ=(u,v)=>Z0+B*u-A*v,UV=(x,z)=>[(x-X0)*A+(z-Z0)*B,(x-X0)*B-(z-Z0)*A];
const U=(u,v)=>[RX(u,v),-RZ(u,v)];// [sharq, shimol]
// shu joyda boshqa uy, daraxt va buta avtomatik qo'yilmaydi
export const roNope=(x,z)=>{if(x<-1810||x>-1500||z<130||z>440)return false;const[u,v]=UV(x,z);return v>16&&v<150&&u>-150&&u<88};
export const ROFIX=(()=>{const o=[];for(let u=-138;u<=70;u+=26)for(let v=40;v<=132;v+=23)o.push({x:RX(u,v),z:RZ(u,v),r:17});return o})();
export const roIkki=(x,z)=>{const[u,v]=UV(x,z);return u>-120&&u<78&&v>-9&&v<24};// ikki shoxli chiroqlar
let H0=null;const h0=()=>H0??=TH(RX(0,18),RZ(0,18));
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=sm(0,1,x-i),b=sm(0,1,y-j);return(hs(i,j)*(1-a)+hs(i+1,j)*a)*(1-b)+(hs(i,j+1)*(1-a)+hs(i+1,j+1)*a)*b};
// tepalikning yerdan balandligi: o'ngda ko'chaga yaqin tik yon, kran orqasida ichkariga kirgan
const tepaUV=(u,v)=>{if(u<-32||u>92||v<29||v>150)return 0;const k=sm(12,25,u+(ns(v/9,3)-.5)*5),vf=47+(31-47)*k,vc=86+(55-86)*k,T_=22*sm(-31,9,u)*(1-sm(66,91,u));let t=(v-vf)/(vc-vf);if(t<=0)return 0;t=Math.min(1,t);const y=T_*(t*.86+.14*sm(0,1,t))+(ns(u/7,v/5)-.5)*1.3*sm(0,.2,t)*(t<1?1:.35);return y*(1-sm(112,150,v))};
export const roTepa=(x,z)=>{if(x<-1700||x>-1500||z<200||z>420)return 0;const[u,v]=UV(x,z),y=tepaUV(u,v);return y>0?Math.max(0,y-Math.max(0,TH(x,z)-h0())):0};

export function buildRopara(W,K){
  const{p,tm,add,box,cyl,dv,qir,shape,bino,tosiq,setO,xom,G,R,at,lowQ,OY,FK,qar}=K,r=rng(5933),g0=R.G,hw=g0.hw;
  let sg=0;{let m=1e9;const x=RX(0,13),z=RZ(0,13);for(const q of g0.pts){const d=Math.hypot(q.x-x,q.z-z);if(d<m){m=d;sg=q.s}}}
  // ko'cha chetidan o metr narida, u bo'ylab nuqta
  const C=(u,o)=>{const a=at(g0,sg-u,hw+o);return[a.x,-a.z]},an=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),AU=Math.atan2(-B,A),AV=Math.atan2(A,B);
  const ty=(x,y)=>roTepa(x,-y);
  // to'rtburchak: pastki va ustki qirrasi alohida balandlikda (yer bo'ylab)
  const tort=(a,b,a0,b0,a1,b1,s=1,q=1)=>{const g=new T.BufferGeometry,L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(a[1]-b[1])/L*-q,(b[0]-a[0])/L*-q],P=[a[0],a0,-a[1],b[0],b0,-b[1],b[0],b1,-b[1],a[0],a0,-a[1],b[0],b1,-b[1],a[0],a1,-a[1]];if(q<0)for(let i=0;i<18;i+=9)for(let k=0;k<3;k++){const v=P[i+k];P[i+k]=P[i+3+k];P[i+3+k]=v}
    const uv=[];for(let i=0;i<18;i+=3)uv.push(Math.hypot(P[i]-a[0],-P[i+2]-a[1])/s,P[i+1]/s);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Array(6).fill([-n[0],0,n[1]]).flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g};

  /* ---- rasmlar ---- */
  const TOL=std({map:tex(cv(32,256,(g,w,h)=>{for(let i=0;i<8;i++){const y=i*32,q=g.createLinearGradient(0,y,0,y+32);q.addColorStop(0,'#5b5b5b');q.addColorStop(.18,'#e9e9e9');q.addColorStop(.62,'#ffffff');q.addColorStop(.8,'#8a8a8a');q.addColorStop(1,'#4a4a4a');g.fillStyle=q;g.fillRect(0,y,w,32)}})),vertexColors:true,roughness:.5,metalness:.2,side:2});
  const tola=(c,...a)=>K.bo(c,TOL,...a);
  const GISHT=std({map:tex(cv(256,256,(g,w,h)=>{const s=rng(9);g.fillStyle='#b8a88c';g.fillRect(0,0,w,h);for(let y=0;y<32;y++)for(let x=-1;x<9;x++){const k=s();g.fillStyle=`rgb(${176+k*46|0},${138+k*42|0},${92+k*36|0})`;g.fillRect(x*32+(y%2)*16+1,y*8+1,30,6)}})),roughness:.95,side:2});
  const PUSHTI=std({map:tex(cv(1024,256,(g,w,h)=>{const s=rng(31);g.fillStyle='#dba08a';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=s()<.5?'rgba(255,226,206,.10)':'rgba(120,70,50,.07)';g.fillRect(s()*w,s()*h,20+s()*110,8+s()*40)}for(let i=0;i<34;i++){const x=s()*w,y=s()*h,q=8+s()*34;g.fillStyle=['#8d7c70','#a08a7a','#75685f'][s()*3|0];g.beginPath();for(let a=0;a<9;a++){const l=q*(.45+s()*.75);g.lineTo(x+Math.cos(a*.7)*l,y+Math.sin(a*.7)*l*.7)}g.fill()}g.fillStyle='rgba(90,60,48,.35)';g.fillRect(0,h-26,w,26);g.fillStyle='#e8b6a2';g.fillRect(0,0,w,12)})),roughness:.95,side:2});
  const oqUy=(()=>{const N=512,k=128,L=lcv(N,N),s=rng(17),D=cv(N,N,g=>{const l=L.getContext('2d');l.fillStyle='#000';l.fillRect(0,0,N,N);g.fillStyle='#dedcd2';g.fillRect(0,0,N,N);for(let i=0;i<420;i++){g.fillStyle=s()<.5?'rgba(0,0,0,.022)':'rgba(255,255,255,.07)';g.fillRect(s()*N,s()*N,6+s()*30,10+s()*50)}
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*k,y=j*k,bal=i==2,ww=bal?58:44,wh=bal?84:58,wx=x+(k-ww)/2,wy=y+26;g.fillStyle='#f6f6f1';g.fillRect(wx-5,wy-5,ww+10,wh+10);const q=g.createLinearGradient(0,wy,0,wy+wh);q.addColorStop(0,'#4d5b68');q.addColorStop(1,'#1c252d');g.fillStyle=q;g.fillRect(wx,wy,ww,wh);g.fillStyle='#f4f4ef';g.fillRect(wx+ww/2-2,wy,4,wh);if(bal){g.fillRect(wx,wy+wh*.55,ww,4);g.fillStyle='#c9ccc8';g.fillRect(wx-3,wy+wh*.62,ww+6,wh*.38)}else g.fillRect(wx,wy+wh*.3,ww,3);
      if(s()<.36){l.fillStyle=['#ffd49a','#ffe7c2','#dfe8ff'][s()*3|0];l.fillRect(wx,wy,ww,bal?wh*.55:wh);l.fillStyle='#000';l.fillRect(wx+ww/2-2,wy,4,wh)}g.fillStyle='rgba(0,0,0,.07)';g.fillRect(x,y+k-3,k,3)}});const m=std({map:tex(D),roughness:.85,emissive:0xffffff,emissiveMap:tex(L,{dep:D}),emissiveIntensity:0});W.jwin.push(m);return m})();

  /* ---- 1. tepalik ---- */
  {const du=lowQ?4.4:2.8,dw=lowQ?4:2.4,nu=Math.round(124/du),nv=Math.round(121/dw),P=[],V=[],c=[],ix=[],e=.8;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=-32+124*i/nu,v=29+121*j/nv,x=RX(u,v),z=RZ(u,v),y=roTepa(x,z);P.push(x,y<=0?-.4:y,z);V.push(u/14,(v+y)/14);
     const st=Math.hypot(tepaUV(u+e,v)-tepaUV(u-e,v),tepaUV(u,v+e)-tepaUV(u,v-e))/(2*e),f=ns(u/11,v/8),q=ns(u/26+7,y*.55),o=sm(.62,.8,q)*sm(.25,.5,st),m=.86+f*.26,ot=(1-sm(.35,.62,st))*sm(.4,.7,f);let a=[.52,.445,.365];if(ot)a=a.map((w,k)=>w+([.47,.45,.29][k]-w)*ot);a=a.map((w,k)=>w+([.63,.53,.41][k]-w)*o*.7);c.push(...a.map(w=>(w*m)**1.6))}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d=a+nu+1,f=d+1;if([a,b,d,f].every(k=>P[k*3+1]<0))continue;ix.push(a,b,d,b,f,d)}
   const g=new T.BufferGeometry;for(const[k,v,s]of[['position',P,3],['uv',V,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,s));g.setIndex(ix);g.computeVertexNormals();
   const tt=tex(cv(512,512,(g,w,h)=>{const s=rng(71);g.fillStyle='#dcdcdc';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=s()<.5?130+s()*60:225+s()*30;g.fillStyle=`rgba(${v|0},${v|0},${v|0},${.14+s()*.3})`;const q=1+s()*4;g.fillRect(s()*w,s()*h,q*(1+s()*2),q)}for(let i=0;i<46;i++){g.fillStyle=`rgba(90,80,72,${.05+s()*.1})`;g.fillRect(0,s()*h,w,1+s()*4)}}));
   const o=new T.Mesh(g,std({map:tt,vertexColors:true,roughness:1,side:2},{sn:.5}));o.receiveShadow=true;o.castShadow=!lowQ;G.add(o)}

  /* ---- 2. tepadagi pushti devorlar va sariq bir qavatli bino ---- */
  xom(1);
  const devor=(P,h)=>{for(let i=0;i+1<P.length;i++){const a=U(...P[i]),b=U(...P[i+1]),n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/4)),k=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];for(let j=0;j<n;j++){const c=k(j/n),d=k((j+1)/n),y=ty(...c),z=ty(...d);{const w=tort(c,d,y-1.2,z-1.2,y+h,z+h,(h+1.2)*4),t=w.attributes.uv;for(let e=0;e<6;e++)t.setXY(e,t.getX(e)+(j+i*3)/n*.83+.1,[.01,.01,.99,.01,.99,.99][e]);add(PUSHTI,w)}p(0xc58d78,tort(c,d,y+h,z+h,y+h+.14,z+h+.14))}tosiq((a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1]),.5,an(a,b),24)}};
  devor([[23,82],[23.5,57.5],[34,56.8],[48,57.4],[62,58.5],[64,80]],4.3);devor([[-3,85],[8,83.4],[22.5,81.6]],2.1);
  xom(0);
  {const c=U(12,93),k=[[0,88.2],[24,86],[25,97],[1,99.2]].map(q=>U(...q)),b=ty(...U(12,89));setO(c);const E=qir(k),H=5.4,y0=b-.4;for(const e of E)p(0xd9b27c,dv(e,y0-2,y0+H));p(0xb98d5c,shape(k).translate(0,y0+H,0));for(const e of E)p(0xc79c66,box(e.L+.5,.4,.5,e.x+e.nx*.1,e.y+e.ny*.1,y0+H-.35,e.an));
   const e=E[0],n=8;for(let i=0;i<n;i++){const t=(i+.5)/n*e.L,x=e.a[0]+e.dx*t,y=e.a[1]+e.dy*t,gr=i==n-1,w=gr?2.6:1.7;if(!gr)p(0xefe9dc,box(w+.3,3.5,.12,x+e.nx*.03,y+e.ny*.03,y0+1,e.an));const q={a:[x-e.dx*w/2+e.nx*.12,y-e.dy*w/2+e.ny*.12],b:[x+e.dx*w/2+e.nx*.12,y+e.dy*w/2+e.ny*.12],dx:e.dx,dy:e.dy,nx:e.nx,ny:e.ny};gr?p(0x2f5a52,dv(q,y0+.6,y0+4.6)):add(OY,dv(q,y0+1.15,y0+4.35));if(!gr)p(0xefe9dc,box(.1,3.2,.06,x+e.nx*.15,y+e.ny*.15,y0+1.15,e.an),box(w,.1,.06,x+e.nx*.15,y+e.ny*.15,y0+3.3,e.an));p(0xc79c66,box(.45,H,.3,e.a[0]+e.dx*i/n*e.L,e.a[1]+e.dy*i/n*e.L,y0,e.an))}
   tosiq(...c,24,11,e.an,24)}

  /* ---- 3. minora kran ---- */
  {const c=U(6,37);setO(c);const s=0x9b9d97,s2=0x84867f,L=(u,v,y)=>[c[0]+A*u+B*v,y,-(c[1]-B*u+A*v)],bm=(a,b,q,cl=s)=>tm(cl,beam(L(...a),L(...b),q)),BX=(u,v,w,h,d,y,cl,m=tm)=>{const q=L(u,v,0);m(cl,box(w,h,d,q[0],-q[2],y,AU))},S4=[[-1,-1],[1,-1],[1,1],[-1,1]],
     pan=(a0,a1,y0,y1,q,cl=s,x=1)=>S4.forEach(([i,j],k)=>{const[m,n]=S4[(k+1)%4];bm([i*a0,j*a0,y0],[i*a1,j*a1,y1],q,cl);if(x){bm([i*a0,j*a0,y0],[m*a1,n*a1,y1],q*.55,cl);if(x>1)bm([m*a0,n*a0,y0],[i*a1,j*a1,y1],q*.55,cl)}bm([i*a1,j*a1,y1],[m*a1,n*a1,y1],q*.7,cl)});
   // asos: beton plitalar va qiya oyoqlar
   for(const v of[-2.8,2.8])BX(0,v,8.4,.5,.6,.25,s2);for(const u of[-3.6,3.6])BX(u,0,.6,.5,6.2,.25,s2);for(const[i,j]of S4){BX(i*3.6,j*2.8,1.1,.5,1.1,0,0x55554f);bm([i*3.6,j*2.8,.6],[i*1.85,j*1.85,12],.19)}pan(2.3,2.1,.7,6.4,.09,s2,2);pan(2.1,1.85,6.4,12,.09,s2,2);for(let i=0;i<(lowQ?5:10);i++){const h=lowQ?1.5:.74;BX(-4.7,(i%2)*.16,3.1,h*.93,2.5,.6+i*h*1.02,i%3?0xb7af97:0xa59e88,p)}for(let i=0;i<5;i++)BX(-9.2,.2,3.4,.72,2.4,.1+i*.75,0xada58e,p);
   for(const v of[-1.9,1.9]){BX(0,v,4.1,.55,.25,11.9,s);BX(0,v,3.8,.5,.25,16.3,s)}for(const u of[-1.9,1.9]){BX(u,0,.25,.55,4.1,11.9,s);BX(u,0,.25,.5,3.8,16.3,s)}pan(1.8,1.75,12.2,16.5,.15,s,2);BX(0,0,3.4,.12,3.4,12.3,0x3c3e3c);BX(.4,0,1.6,1.1,1.5,12.5,0x4a4c49);
   // minora: panjara va maydonchalar
   const Ht=47,st=lowQ?5.1:3.05;for(let y=16.6;y<Ht-.1;y+=st)pan(1.2,1.2,y,Math.min(Ht,y+st),.085,s,1);for(let y=22.5;y<Ht;y+=6.1)BX(0,0,2.3,.1,2.3,y,0x3c3e3c);for(const i of[-.2,.2])bm([.6+i,.9,12.5],[.6+i,.9,Ht],.03,0x6e706b);
   // kabina, strela va arqonlar
   BX(1.9,0,1.7,2.1,1.6,Ht-2.6,0xb9bbb5);BX(1.95,0,1.75,1,1.65,Ht-1.8,0x2a3238);const J=(u0,u1,h)=>{const n=Math.round(Math.abs(u1-u0)/2.8);for(const v of[-.7,.7])bm([u0,v,Ht],[u1,v,Ht],.08);bm([u0,0,Ht+h],[u1,0,Ht+h],.08);for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*(i+1)/n,m=(a+b)/2;for(const v of[-.7,.7]){bm([a,v,Ht],[m,0,Ht+h],.045);bm([m,0,Ht+h],[b,v,Ht],.045)}bm([a,-.7,Ht],[a,.7,Ht],.04)}};J(0,29,1.5);J(0,-10,1.3);pan(1.2,.35,Ht,Ht+6.5,.09,s,1);bm([0,0,Ht+6.4],[24,0,Ht+1.5],.04,0x3a3c3a);bm([0,0,Ht+6.4],[-9,0,Ht+1.3],.04,0x3a3c3a);BX(-8.6,0,2.6,2,1.7,Ht-2,0xa59e88,p);
   for(const[u,v]of[[-4.75,-.3],[-4.5,.3],[-4.2,0],[-3.1,-.4],[-2.8,.4]])bm([u,v,u<-4?12.2:9],[u,v,Ht],.022,0x2f3130);{const q=L(-4.5,0,11.6);tm(0x4a4c49,new T.CylinderGeometry(.5,.5,.3,12).rotateX(PI/2).rotateY(AU).translate(...q))}bm([-4.5,0,11.4],[-1.9,0,8.4],.1);bm([-4.5,0,11.4],[-4.5,0,8.2],.08);
   for(const v of[-.25,.25])bm([5.6,v,16.4],[5.3,v,Ht],.022,0x2f3130);for(const k of[-.33,.33]){const q=L(5.6+k,0,16);tm(0x3f3a33,new T.CylinderGeometry(.42,.42,.36,12).rotateX(PI/2).rotateY(AU).translate(...q))}BX(5.6,0,.5,.6,.34,15.2,0x4a443c);{const q=L(5.6,0,14.95);tm(0x3a3631,new T.TorusGeometry(.27,.075,5,10,4.4).rotateZ(-2.6).rotateY(AU).translate(...q))}
   tosiq(...c,8.4,7,AU,30)}

  /* ---- 4. panjara: qizg'ish poydevor ustida to'q kulrang tunuka, darvoza ---- */
  xom(1);
  const F0=8.2,TK=0x474b4f,yol=(us,h0_,h1,c)=>{for(let i=0;i+1<us.length;i++){const a=C(us[i],F0),b=C(us[i+1],F0);tola(c,tort(a,b,h0_,h0_,h1,h1,1.9))}},qad=(a,b,s=4)=>{const n=Math.max(1,Math.round((b-a)/s));return Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)};
  {const L=qad(-24,10.4),L2=qad(17,76);for(const[M,h]of[[L,3.75],[L2,3.1]]){const b=M==L;yol(M,b?1.28:.1,h,TK);for(let i=0;i<M.length;i++){const a=C(M[i],F0+.12);tm(0x2c343b,box(.09,h,.09,a[0],a[1],.05,0));if(i+1<M.length){const x=C(M[i],F0-.02),y=C(M[i+1],F0-.02),w=an(x,y),m=[(x[0]+y[0])/2,(x[1]+y[1])/2],l=Math.hypot(y[0]-x[0],y[1]-x[1]);if(b){p([0x9c5b45,0xa8664e,0x94553f][i%3],box(l+.02,1.4,.3,...m,-.2,w));p(0x6f6a64,box(l+.04,.12,.42,...m,1.2,w));p(0x5c5650,box(.14,1.2,.34,x[0],x[1],0,w))}else p(0x8a8278,box(l+.02,.35,.3,...m,-.2,w));tosiq(...m,l,.4,w,h)}}}
   // darvoza: tik chiziqli ikki tabaqa, tirgakli ustunlar
   const a=C(10.4,F0+.1),b=C(17,F0+.1),w=an(a,b),m=C(13.7,F0+.1),l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(const t of[[0,.28],[.285,1]]){const x=[a[0]+(b[0]-a[0])*t[0],a[1]+(b[1]-a[1])*t[0]],y=[a[0]+(b[0]-a[0])*t[1],a[1]+(b[1]-a[1])*t[1]],g=tort(x,y,.12,.12,t[0]?3.3:3,t[0]?3.3:3,1.9),q=g.attributes.uv;for(let i=0;i<q.count;i++)q.setXY(i,q.getY(i),q.getX(i));tola(0x3d4245,g)}for(const q of[a,b]){tm(0x262c31,box(.16,q==b?4.4:3.7,.16,...q,0,w));tosiq(...q,.3,.3,0,3)}{const q=C(18.6,F0+.5);tm(0x262c31,beam([b[0],3.6,-b[1]],[q[0],1.6,-q[1]],.05))}tosiq(...m,l,.4,w,3.3);
   // darvoza oldidagi beton maydoncha
   {const q=[C(9,3.3),C(18.5,3.3),C(17.6,8.1),C(10,8.1)];p(0x8d8a83,shape(q).translate(0,.16,0));for(let i=0;i<5;i++){const x=C(17.6+i*.35,3.8+i*.7);p(0x7d756b,box(.5+r()*.5,.22,.4,...x,.05,r()*3))}}
   // g'isht ustunchalar
   for(const u of[-23.2,-14.8,-6.5,-1.7,19,27.5,36,46]){const x=C(u,4.3);p(0x8f4433,box(.62,1.05,.62,...x,.1,AU));p(0x74382b,box(.72,.14,.72,...x,1.12,AU));tosiq(...x,.62,.62,AU,1.2)}
   // yashil panjara: tugamagan binolar oldida
   const Y=qad(-70,-31.5);yol(Y,.05,2.1,0x2f6a55);for(let i=0;i+1<Y.length;i++){const x=C(Y[i],F0),y=C(Y[i+1],F0);tosiq((x[0]+y[0])/2,(x[1]+y[1])/2,Math.hypot(y[0]-x[0],y[1]-x[1]),.4,an(x,y),2.1);tm(0x24513f,box(.08,2.2,.08,x[0],x[1],0,0))}{const x=C(-31.5,F0),q=[x,U(-33,33),U(-35,41),U(-38,52)];for(let i=0;i<3;i++){tola(0x2f6a55,tort(q[i],q[i+1],.05,.05,2.1,2.1,1.9));tosiq((q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2,Math.hypot(q[i][0]-q[i+1][0],q[i][1]-q[i+1][1]),.4,an(q[i],q[i+1]),2.1)}}
   // panjaraning tepalik tomonga burilgan yoni
   {const q=[C(-24,F0),U(-26,36),U(-29,50),U(-33,64)];for(let i=0;i<3;i++){tola(TK,tort(q[i],q[i+1],.1,.1,3.2,3.2,1.9));tosiq((q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2,Math.hypot(q[i][0]-q[i+1][0],q[i][1]-q[i+1][1]),.4,an(q[i],q[i+1]),3.2)}}
   // ikki panjara orasidagi tuproq yo'l
   {const q=[C(-31,3.5),C(-24.5,3.5),C(-25,8.4),U(-27,36),U(-30.2,50),U(-34.5,66),U(-42,70),U(-37.6,52),U(-34.6,41),U(-32.6,33),C(-31,8.4)];p(0x8d8373,shape(q).translate(0,.05,0));for(let i=0;i<9;i++){const x=C(-30.6+r()*2,4+r()*3);p(0x7f776c,box(.3+r()*.6,.25+r()*.2,.3+r()*.4,...x,.02,r()*3))}}
   // yo'lak bilan panjara orasidagi tuproq
   for(const[x,y]of[[-24.4,9.2],[18.3,76]]){const M=qad(x,y,6);p(0x776c5c,shape([...M.map(u=>C(u,3.45)),...M.reverse().map(u=>C(u,8.2))]).translate(0,.045,0))}}
  p(0x7a6e5e,shape([C(-23.8,8.3),C(-8,8.3),C(9,8.3),C(20,8.3),U(17,38),U(14,50),U(-8,50),U(-24,44)]).translate(0,.03,0));// maydon ichidagi tuproq
  // qarag'aylar: tanasi baland, pasti oqlangan
  for(let u=-22.6;u<74;u+=2.8+r()*1){if(u>9.2&&u<18.6)continue;const x=C(u,5.5+(r()-.5)*.8),s=.94+r()*.3;p(0x57483a,cyl(.085,.125,2.4,...x,0,7));if(r()<.4)p(0xcfc9bb,cyl(.127,.132,.8,...x,.02,7));qar.push([x[0],-x[1],s,r()*6.3,1.2])}
  for(const u of[-41,-52,-61,-72,-83,-95]){const x=C(u,5.4);qar.push([x[0],-x[1],1+r()*.25,r()*6.3,.1])}
  xom(0);

  /* ---- 5. mansardli oq uy ---- */
  {const a=[-55.6,76],b=[-28.7,91],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-d[1],d[0]],q=(t,w)=>U(a[0]+d[0]*t+n[0]*w,a[1]+d[1]*t+n[1]*w),P=[q(0,0),q(l,0),q(l,13),q(0,13)];setO(q(l/2,0));const H=15.6;bino(P,.0,H,{m:oqUy,c:0xdedcd2,kar:0xc9c7bd,k:3,kh:.45});for(const e of qir(P))p(0x8d8a83,box(e.L+.1,3,.3,e.x,e.y,-2.6,e.an));
   const M=(k,y)=>[q(k,k),q(l-k,k),q(l-k,13-k),q(k,13-k)].map(v=>[v[0],y,-v[1]]),m0=M(-.25,H),m1=M(1.15,H+3.5),SH=0x39434f;for(let i=0;i<4;i++){const j=(i+1)%4,g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([...m0[i],...m0[j],...m1[j],...m0[i],...m1[j],...m1[i]],3));g.computeVertexNormals();p(SH,g)}p(0x2e3640,shape(M(1.15,0).map(v=>[v[0],-v[2]])).translate(0,H+3.5,0));
   const w=an(q(0,0),q(1,0));for(let i=0;i<10;i++){const t=(i+.5)/10*l,x=q(t,.42),z=q(t,-.03);p(0xe9e8e2,box(1.45,2.1,1.2,...x,H+.75,w));p(0x222b33,box(1.05,1.5,.1,...z,H+1.05,w)),p(0xf2f2ee,box(.08,1.5,.12,...z,H+1.05,w));p(SH,box(1.7,.16,1.5,...x,H+2.85,w))}for(const t of[l*.27,l*.62]){const x=q(t,1.1);p(SH,new T.ConeGeometry(1.15,2.1,4).rotateY(w+PI/4).translate(x[0],H+4.1,-x[1]))}
   for(let i=0;i<4;i++){const x=q(-.9,1.5+i*2.4);tm(0x8a8d8c,cyl(.05,.05,H,...x,0,5));if(i<3)for(let y=2;y<H;y+=3.2){const z=q(-.9,2.7+i*2.4);tm(0x8a8d8c,box(2.5,.07,.07,...z,y,w+PI/2))}}}
  /* ---- 6. orqadagi och sariq ko'p qavatli uylar ---- */
  {const uy=(k,h,y0=-3)=>{const P=k.map(q=>U(...q));setO(P[0]);bino(P,0,h,{m:FK,c:0xd9cfae,kar:0xc9bf9d,k:3.3,kh:.6});for(const e of qir(P))p(0x9a968c,box(e.L+.1,-y0+.4,.3,e.x,e.y,y0,e.an))};
   uy([[-31,112],[-9,119],[-13,132],[-35,125]],19.8);uy([[-146,52],[-122,52],[-122,66],[-146,66]],26.4);uy([[-121,68],[-103,68],[-103,82],[-121,82]],29.7);
   const k=[[-121.5,67.5],[-102.5,67.5],[-102.5,82.5],[-121.5,82.5]].map(q=>U(...q));setO(U(-121,68));p(0xbcb295,shape(k).translate(0,31.3,0));for(const e of qir(k))p(0xe4dcc0,box(e.L+.4,.6,.7,e.x,e.y,30.8,e.an))}

  /* ---- 7. qurilishi tugamagan binolar ---- */
  const BT=0xa39e94,BT2=0x8f8a81;
  // g'isht to'ldirilgan karkas
  {const a=U(-62,42),d0=[.94,.34],d1=[-.34,.94],q=(t,w)=>U(-62+d0[0]*t+d1[0]*w,42+d0[1]*t+d1[1]*w),W1=13.2,D1=25,fl=3.45,b0=1.7,nf=3;setO(q(6,3));const P=[q(0,0),q(W1,0),q(W1,D1),q(0,D1)],E=qir(P),top=b0+fl*nf;
   for(const e of E){const n=Math.round(e.L/4.3);for(let i=0;i<=n;i++)p(BT,box(.55,top+2,.55,e.a[0]+e.dx*e.L*i/n,e.a[1]+e.dy*e.L*i/n,-2,e.an));for(let f=0;f<=nf;f++)p(f%2?BT:BT2,box(e.L+.5,.5,.6,e.x,e.y,b0+f*fl-.5,e.an));
     for(let i=0;i<n;i++)for(let f=0;f<nf;f++){const s=e.L/n,y=b0+f*fl,t=(u0,u1,v0,v1)=>add(GISHT,dv({...e,a:[e.a[0]+e.dx*(i*s+u0)+e.nx*.12,e.a[1]+e.dy*(i*s+u0)+e.ny*.12],b:[e.a[0]+e.dx*(i*s+u1)+e.nx*.12,e.a[1]+e.dy*(i*s+u1)+e.ny*.12]},y+v0,y+v1,u0/2,u1/2,v0/2,v1/2)),h1=fl-.5;t(.25,s-.25,0,.75);t(.25,s-.25,h1-.35,h1);t(.25,.85,.75,h1-.35);t(s-.85,s-.25,.75,h1-.35)}
     p(0x7b756b,box(e.L,b0+1.6,.2,e.x-e.nx*.4,e.y-e.ny*.4,-2,e.an));tosiq(e.x,e.y,e.L,.6,e.an,top)}
   for(let f=0;f<=nf;f++)p(BT2,shape(P).translate(0,b0+f*fl-.06,0));{const I=[q(1.6,1.6),q(W1-1.6,1.6),q(W1-1.6,D1-1.6),q(1.6,D1-1.6)];for(const e of qir(I))p(0x34312d,dv(e,b0,top-.1))}
   // tom fermalari
   const tq=(t,w,y)=>{const v=q(t,w);return[v[0],y,-v[1]]},ry=t=>top+.5+1.75*(1-Math.abs(t/W1*2-1));for(let k=0;k<=(lowQ?3:6);k++){const w=D1*k/(lowQ?3:6);tm(0x6d6f6c,beam(tq(0,w,top+.35),tq(W1,w,top+.35),.06));const n=8;for(let i=0;i<n;i++){const t0=W1*i/n,t1=W1*(i+1)/n,m=(t0+t1)/2;tm(0x6d6f6c,beam(tq(t0,w,ry(t0)),tq(t1,w,ry(t1)),.06),beam(tq(t0,w,ry(t0)),tq(m,w,top+.35),.035),beam(tq(m,w,top+.35),tq(t1,w,ry(t1)),.035))}}for(let i=0;i<=8;i++){const t=W1*i/8;tm(0x6d6f6c,beam(tq(t,0,ry(t)+.05),tq(t,D1,ry(t)+.05),.045))}for(let i=0;i<=8;i++)tm(0x7d7f7b,beam(tq(W1,D1*i/8,top),tq(W1,D1*i/8,top+1.1),.03));tm(0x7d7f7b,beam(tq(W1,0,top+1.1),tq(W1,D1,top+1.1),.03),beam(tq(W1,0,top+.6),tq(W1,D1,top+.6),.025))}
  // oynali karkas (ko'chaga parallel) va orqasidagi nishab tomli baland qismi
  {const kar=(P,nf,fl,b0,tur)=>{const E=qir(P),top=b0+nf*fl;for(const e of E){const n=Math.max(1,Math.round(e.L/4.6)),s=e.L/n,ty_=tur(e);for(let i=0;i<=n;i++)p(BT,box(.5,top+3,.5,e.a[0]+e.dx*s*i,e.a[1]+e.dy*s*i,-3,e.an));for(let f=0;f<=nf;f++)p(f%2?BT2:BT,box(e.L+.5,.55,.56,e.x,e.y,b0+f*fl-.55,e.an));
       for(let i=0;i<n;i++)for(let f=0;f<nf;f++){const x=e.a[0]+e.dx*s*(i+.5),y=e.a[1]+e.dy*s*(i+.5),Y=b0+f*fl,h=fl-.55,w=s-.5,pl=(o,u,W_)=>({...e,a:[x+e.dx*(u-W_/2)+e.nx*o,y+e.dy*(u-W_/2)+e.ny*o],b:[x+e.dx*(u+W_/2)+e.nx*o,y+e.dy*(u+W_/2)+e.ny*o]});if(ty_==1){add(OY,dv(pl(.05,0,w),Y,Y+h));tm(0x3b4045,box(w,.09,.09,x+e.nx*.08,y+e.ny*.08,Y+h*.68,e.an),...[-.5,-.17,.17,.5].map(k=>box(.09,h,.09,x+e.dx*w*k+e.nx*.08,y+e.dy*w*k+e.ny*.08,Y,e.an)))}else if(ty_==2){p([0x8f7a5f,0x99846a,0x857056][(i+f)%3],dv(pl(.05,0,w),Y,Y+h));if(f)for(const k of[-.24,.24]){p(0xd9dedd,box(1.25,1.5,.08,x+e.dx*w*k+e.nx*.08,y+e.dy*w*k+e.ny*.08,Y+.95,e.an));p(0x9aa7ae,box(1.05,1.3,.1,x+e.dx*w*k+e.nx*.09,y+e.dy*w*k+e.ny*.09,Y+1.05,e.an))}}else p(0x3a3733,dv(pl(-1.1,0,w+.5),Y,Y+h))}
       tosiq(e.x,e.y,e.L,.6,e.an,top)}for(let f=0;f<=nf;f++)p(BT2,shape(P).translate(0,b0+f*fl-.05,0));return top};
   const P=[[-104,37.5],[-70,37.5],[-70,49],[-104,49]].map(q=>U(...q));setO(U(-72,38));kar(P,4,3.5,.6,e=>e.nx*-B+e.ny*-A>.8?1:e.nx*A-e.ny*B>.8?2:0);
   const Q=[[-116,54],[-88,54],[-88,75],[-116,75]].map(q=>U(...q));setO(U(-89,60));const t=kar(Q,5,3.4,.4,()=>0),k=(u,v,y)=>{const q=U(u,v);return[q[0],y,-q[1]]},tom=(c,a,b,d,e)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d,...a,...d,...e],3));g.computeVertexNormals();p(c,g)};
   const y1=t+.6,y2=t+5.6;for(const o of[0,.35]){tom(o?0x4a4f54:0x3d4246,k(-118,52,y1+o),k(-86,52,y1+o),k(-86,64.5,y2+o),k(-118,64.5,y2+o));tom(o?0x4a4f54:0x3d4246,k(-86,77,y1+o),k(-118,77,y1+o),k(-118,64.5,y2+o),k(-86,64.5,y2+o))}tm(0x3a3f44,beam(k(-86,52,y1+.17),k(-86,64.5,y2+.17),.22),beam(k(-86,77,y1+.17),k(-86,64.5,y2+.17),.22));
   for(const u of[-88,-102,-116])for(const v of[57,60.8,64.5,68.2,72]){const h=5*(1-Math.abs(v-64.5)/12.5)+.4,q=U(u,v);p(BT,box(.45,h,.45,...q,t,AU))}}

  /* ---- 8. chorraha: ajratuvchi beton, belgilar, simlar ---- */
  xom(1);
  {const Hr=R.H;let sh=W.kirEshik?Hr.pts.reduce((m,q)=>Math.hypot(q.x-W.kirEshik.x,q.z-W.kirEshik.z)<Math.hypot(m.x-W.kirEshik.x,m.z-W.kirEshik.z)?q:m).s:528;
   const ora=(u,t)=>{const a=at(Hr,sh+u,-Hr.hw),b=at(g0,sg-u,-hw);return[a.x+(b.x-a.x)*t,-(a.z+(b.z-a.z)*t)]},eni=u=>{const a=ora(u,0),b=ora(u,1);return Math.hypot(a[0]-b[0],a[1]-b[1])};
   // orolcha kesilgan joy: Afsonadan chiqqan mashina ko'chani kesib o'tadi
   const m=W.asphalt.clone();m.onBeforeCompile=W.asphalt.onBeforeCompile;m.customProgramCacheKey=W.asphalt.customProgramCacheKey;m.side=2;m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=-1;
   const P=[],V=[],n=6,Ku=i=>-10+17*i/n,qir_=u=>{const e=eni(u);return[[-1/e,.008],[-.06/e,.2],[1+.06/e,.2],[1+1/e,.008]].map(([t,y])=>{const q=ora(u,t);return[q[0],y,-q[1]]})};for(let i=0;i<n;i++){const a=qir_(Ku(i)),b=qir_(Ku(i+1));for(let j=0;j<3;j++)for(const v of[a[j],b[j],b[j+1],a[j],b[j+1],a[j+1]]){P.push(...v);V.push(v[0]/8,v[2]/8)}}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));add(m,g);
   const old=W.qattiq;W.qattiq=(x,z)=>{if(old?.(x,z))return true;const[u,v]=UV(x,z);return u>-11&&u<8&&v>0&&v<16};
   // beton to'siq
   const blok=(u0,u1)=>{for(let u=u0;u<u1-.5;u+=3.6){const a=ora(u,.5),b=ora(Math.min(u1,u+3.5),.5),w=an(a,b),L=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,g=new T.BoxGeometry(L,.42,1.05),q=g.attributes.position;for(let i=0;i<q.count;i++)if(q.getY(i)>0)q.setZ(i,q.getZ(i)*.62);g.computeVertexNormals();p(0xa9adaa,g.rotateY(w).translate(x,.37,-y));tosiq(x,y,L,1,w,.6)}};blok(8.5,62);blok(-15,-11);blok(-29,-20);
   const bl=tex(cv(384,128,(c)=>{c.clearRect(0,0,384,128);c.fillStyle='#1457c0';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(64,64,57,0,7);c.stroke();c.save();c.translate(64,64);c.rotate(PI*.75);c.fillStyle='#fff';c.fillRect(-9,-14,18,50);c.beginPath();c.moveTo(-27,-10);c.lineTo(0,-42);c.lineTo(27,-10);c.fill();c.restore();c.fillStyle='#1457c0';c.fillRect(134,2,116,124);c.fillStyle='#fff';c.fillRect(146,14,92,82);c.fillStyle='#c4202c';c.fillRect(156,30,72,40);c.fillStyle='#fff';c.fillRect(162,36,60,16);c.fillStyle='#111';for(const x of[172,212]){c.beginPath();c.arc(x,72,8,0,7);c.fill()}c.fillStyle='#1457c0';c.fillRect(258,2,124,124);c.fillStyle='#fff';c.beginPath();c.moveTo(320,14);c.lineTo(370,108);c.lineTo(270,108);c.fill();c.fillStyle='#111';c.fillRect(314,46,10,30);c.beginPath();c.arc(319,38,8,0,7);c.fill();c.fillRect(300,86,40,5);c.fillRect(292,97,56,5)}),{clamp:1}),BM=std({map:bl,alphaTest:.4,roughness:.4,side:2,emissive:0xffffff,emissiveIntensity:.05});
   const belgi=(i,x,y,h,w,s=.78)=>{tm(0x9da1a1,cyl(.035,.035,h,x,y,.1,6));for(const q of[0,PI]){const g=new T.PlaneGeometry(s,s),t=g.attributes.uv;for(let k=0;k<4;k++)t.setX(k,(i+t.getX(k))/3);const f=w+q;add(BM,g.rotateY(f).translate(x+Math.sin(f)*.05,h-s*.45,-y+Math.cos(f)*.05))}};
   const e=AU+PI/2;belgi(0,...ora(8.2,.5),2.5,e);belgi(2,...ora(-20.6,.5),2.9,e);belgi(1,...C(-39,1.1),2.9,e);belgi(2,...C(-19.6,.9),2.9,e);
   // simyog'och va simlar
   const US=[[-33,7.4],[-3,9.6],[27,9.6],[57,9.6]].map(q=>C(...q)),yh=(q)=>ty(...q);for(const q of US){p(0x8b867c,cyl(.13,.2,9.4,...q,yh(q),7));tm(0x3a3b39,box(1.7,.12,.12,...q,8.5+yh(q),AV),box(1.1,.1,.1,...q,9+yh(q),AV));for(const k of[-.75,-.3,.3,.75])p(0x5c3a2c,cyl(.05,.07,.2,q[0]+Math.cos(AV)*k,q[1]+Math.sin(AV)*k,8.62+yh(q),5));tosiq(...q,.4,.4,0,8)}{const q=C(-33.8,7.6),t=US[0];p(0x8b867c,beam([q[0]-3,0,-q[1]],[t[0],7,-t[1]],.11))}
   const sim=(a,ya,b,yb,o=.9,n=lowQ?4:8)=>{const f=t=>[a[0]+(b[0]-a[0])*t,ya+(yb-ya)*t-4*o*t*(1-t),-(a[1]+(b[1]-a[1])*t)];for(let i=0;i<n;i++)tm(0x1d1f20,beam(f(i/n),f((i+1)/n),.018))};for(let i=0;i+1<US.length;i++)for(const k of[-.75,-.3,.3,.75]){const s=q=>[q[0]+Math.cos(AV)*k,q[1]+Math.sin(AV)*k];sim(s(US[i]),8.8+yh(US[i]),s(US[i+1]),8.8+yh(US[i+1]))}
   const N=U(-58,-8);p(0x8b867c,cyl(.13,.2,10,...N,0,7));tosiq(...N,.4,.4,0,8);for(const k of[0,.45,.9])sim(N,9.6-k,US[0],8.8-k*.4,1.2);sim(US[0],8.4,U(-104,-7),10,1.8)}
  xom(0);}
