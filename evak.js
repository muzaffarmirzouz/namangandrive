// Evakuator rejasi: yo'l bo'ylab qayerdan keladi, mashinaning qaysi uchidan tortadi, qanday burilib platformaga chiqadi va qanday jo'naydi.
// O'lchamlar evakuatorning mahalliy o'qida (old +x): oldingi o'q 3.06, keyingi o'q -1.9, tushirilgan platformaning uchi -6.58.
import {project,at,near} from './world.js';
const OLD=3.06,ORQA=-1.9,BAZA=OLD-ORQA;export const UCHI=6.58;
export const br=a=>Math.atan2(Math.sin(a),Math.cos(a)),sil=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
// (x,z) turgan yo'l va o'sha polosadagi qonuniy harakat tomoni; ro: harakat yo'nalishiga nisbatan o'ngga siljish
export function yolTop(P){const n=near(P.x,P.z,undefined,1);if(!n.r||n.d>3.2)return null;const q=project(n.r,P.x,P.z),a=at(n.r,q.s),c=Math.cos(P.h)*a.dx+Math.sin(P.h)*a.dz,d=n.r.one?1:Math.abs(q.o)>.6?Math.sign(q.o):c<0?-1:1;return{r:n.r,s:q.s,ro:q.o*d,d,h:Math.atan2(a.dz*d,a.dx*d)}}
// yo'l bo'ylab f metr oldinda, ro siljishdagi nuqta (yo'l tugasa, to'g'ri davom etadi)
export function nuqta(Y,f,ro){const s=Y.s+Y.d*f,k=Math.max(0,Math.min(Y.r.len,s)),a=at(Y.r,k,ro*Y.d),e=s-k,l=Math.hypot(a.dx,a.dz)||1;return[a.x+a.dx/l*e,a.z+a.dz/l*e,Math.atan2(a.dz*Y.d,a.dx*Y.d)]}
// egri chiziq bo'ylab yurish: oldingi o'q chiziqda, keyingi o'q unga ergashadi
function yur(pts,R){const L=[],n=pts.length,g=i=>pts[Math.max(0,Math.min(n-1,i))];for(let i=0;i<n-1;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),m=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/.25));for(let k=i?1:0;k<=m;k++){const t=k/m,t2=t*t,t3=t2*t,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3);L.push([f(0),f(1)])}}
  const O=[];let w=0,[x,z]=R;for(let i=0;i<L.length;i++){const[a,b]=L[i];if(i)w+=Math.hypot(a-L[i-1][0],b-L[i-1][1]);let dx=a-x,dz=b-z,l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;x=a-dx*BAZA;z=b-dz*BAZA;const q=L[Math.min(L.length-1,i+2)],p=L[Math.max(0,i-2)];O.push([w,x-dx*ORQA,z-dz*ORQA,Math.atan2(dz,dx),br(Math.atan2(q[1]-p[1],q[0]-p[0])-Math.atan2(dz,dx))])}return O}
export function joyi(L,w){let a=0,b=L.length-1;if(w<=0)return L[0].slice(1);if(w>=L[b][0])return L[b].slice(1);while(b-a>1){const m=a+b>>1;L[m][0]<w?a=m:b=m}const p=L[a],q=L[b],t=(w-p[0])/((q[0]-p[0])||1);return[p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t,p[3]+br(q[3]-p[3])*t,p[4]+(q[4]-p[4])*t]}
// o: mashina {x,z,h}; S: {L,W,wx}; free(x,z,r): devor va to'siq yo'qligi; brd(x,z): ajratkich
export function reja(o,S,free,brd){const Y=yolTop(o),HL=S.L/2,C=[];
  const bosh=(x,z)=>free(x,z,.5)&&!brd(x,z),yolda=(x,z)=>near(x,z).d<.2;
  for(const u of[1,-1]){const eh=o.h+(u<0?Math.PI:0),ex=o.x+Math.cos(eh)*HL,ez=o.z+Math.sin(eh)*HL,T0=Y?[[Y.h,0],[Y.h+Math.PI,Y.r.one?9:5]]:[[eh,0]];
    for(const[t0,p0]of T0)for(const a of Y?[0,-.12,.12,-.26,.26,-.42,.42]:[0,-.2,.2,-.45,.45,-.8,.8]){const T=t0+a,del=br(eh-T);if(Math.abs(del)>1.3)continue;const g=.55+2.7*Math.sin(Math.abs(del)),c=Math.cos(T),s=Math.sin(T),X=ex+c*(g+UCHI),Z=ez+s*(g+UCHI);
      let k=p0+Math.abs(a)*3+(del/.6)**2+(u<0?.8:0),run=0,ok=1;for(let f=-UCHI+.4;f<4.6;f+=1.2)for(const r of[-.95,.95]){const x=X+c*f-s*r,z=Z+s*f+c*r;if(!bosh(x,z))k+=6;else if(!yolda(x,z))k+=.3}
      for(let f=5;f<17&&ok;f+=.8){for(const r of[-.95,.95])if(!bosh(X+c*f-s*r,Z+s*f+c*r))ok=0;if(ok)run=f-4.4}k+=Math.max(0,6-run)*.5;C.push({k,u,T,del,g,X,Z,ex,ez,run})}}
  const B=C.reduce((a,b)=>b.k<a.k?b:a),{T,X,Z,del,g,u}=B,c=Math.cos(T),s=Math.sin(T);B.Y=Y;B.c=c;B.s=s;
  // kelish: mashinaning yonidan o'tib, oldiga chiqadi, keyin orqasi bilan keladi
  if(Y&&Math.abs(br(T-Y.h))<.6&&B.run>4){const q=br(o.h-Y.h),need=Math.abs(Math.sin(q))*HL+Math.abs(Math.cos(q))*S.W/2+1.65;B.Lr=Math.min(6.5,B.run);
    const D=u>0?-1:1;for(const y of[-D,D]){const ro=Y.ro+y*need;let ok=1;for(let f=-26;f<12&&ok;f+=2){const[x,z]=nuqta(Y,f,ro);if(!free(x,z,1.2)||brd(x,z)||near(x,z).d>.1)ok=0}if(!ok)continue;
      const P=[-34,-26,-18,-10,-3,4].map(f=>nuqta(Y,f,ro)),e=B.Lr+OLD,p0=P[0];P.push([X+c*(e-3.5),Z+s*(e-3.5)],[X+c*e,Z+s*e]);B.kel=yur(P,[p0[0]-Math.cos(p0[2])*BAZA,p0[1]-Math.sin(p0[2])*BAZA]);B.yon=y;break}}
  if(!B.kel)B.Lr=Math.min(12,B.run);
  // orqasi bilan kelish: oxirgi og'ishlar yo'lda tekislanadi
  const e=B.kel?B.kel[B.kel.length-1]:null,ax=X+c*B.Lr,az=Z+s*B.Lr;B.orq=v=>{const q=B.Lr*(1-v),m=e?1-sil(0,.75,v):0;return[X+c*q+(e?(e[1]-ax)*m:0),Z+s*q+(e?(e[2]-az)*m:0),T+(e?br(e[3]-T)*m:0)]};
  // jo'nash: o'z polosasiga qaytib, yo'l bo'ylab ketadi
  const R=[X+c*ORQA,Z+s*ORQA],F=[X+c*OLD,Z+s*OLD];if(Y){const y=Math.cos(T-Y.h)>0?1:-1,f0=(F[0]-o.x)*Math.cos(Y.h)+(F[1]-o.z)*Math.sin(Y.h),r0=-(F[0]-o.x)*Math.sin(Y.h)+(F[1]-o.z)*Math.cos(Y.h)+Y.ro,hw=Y.r.hw-1.5,r1=Math.max(-hw,Math.min(hw,r0));B.ket=yur([F,[F[0]+c*3,F[1]+s*3],...[12,20,30,40].map(f=>nuqta(Y,f0+y*f,r1))],R)}
  else B.ket=yur([F,[F[0]+c*Math.max(1,B.run/2),F[1]+s*Math.max(1,B.run/2)],[F[0]+c*Math.max(2,B.run),F[1]+s*Math.max(2,B.run)]],R);
  // tortish: ilgak to'g'ri chiziqda chig'irga boradi, mashina orqasi unga ergashib to'g'rilanadi
  const oxir=-1.02-2.7,d=(HL+Math.abs(S.wx[u>0?1:0]))*.62;B.w1=g+UCHI+oxir+HL;B.oxir=oxir;B.torn=v=>{const w=v*B.w1,q=2*Math.atan(Math.tan(del/2)*Math.exp(-w/d))*(1-sil(.45,.72,v)),E=-(UCHI+g)+w;return{l:E-HL*Math.cos(q),r:-HL*Math.sin(q),q,E}};
  // odamlar: haydovchi va inspektor mashina buriladigan va evakuator o'tadigan tomonda turmaydi
  const D=u>0?-1:1,yon=-Math.sign(Math.sin(del))*(Math.abs(del)>.12?1:0),E0=-(UCHI+g),J=(a,b)=>[X+c*a-s*b,Z+s*a+c*b];B.D=D;const[hj,ij]=B.yon==D?[[E0-HL*2-1.7,.7*D],[E0-HL*2-2.3,-1.0*D]]:yon==D?[[E0+.6,4.3*D],[E0+2.2,4.5*D]]:[[E0-HL-2.9,3.3*D],[E0-HL-1.4,3.5*D]];B.haydovchi=J(...hj);B.xodim=J(...ij);B.J=J;
  // bir xil bosqichlar vaqti
  const vk=12,tk=B.kel?(B.kel[B.kel.length-1][0]-vk*vk/7)/vk+vk/3.5:0,tr=1.1+B.Lr/3.1,i=tk+tr,hk=i+3.7,wn=hk+1.2+B.w1*.72;
  const lk=B.ket[B.ket.length-1][0],go=wn+5.6;B.TT={kel:tk,in:i,sl:i+1.4,tl:i+2.5,hk,wn,up:wn+1.4,fw:wn+2.7,go,end:go+Math.min(3.4,Math.sqrt(lk/1.7)*.85)};
  B.keldi=t=>{if(t>=tk)return null;const Lk=B.kel[B.kel.length-1][0],a=3.5,t1=tk-vk/a,w=t<t1?vk*t:Lk-a*(tk-t)**2/2;return joyi(B.kel,w)};return B}
