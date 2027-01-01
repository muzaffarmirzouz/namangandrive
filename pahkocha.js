// G'irvonsoy ko'chasining Pahlavon chorrahasidan GTA moyka tomonga ketadigan boshi: yoysimon bitmagan bino, minora kranlar, qurilish to'sig'i,
// simyog'ochlar, o'ngdagi tuproq qiyalik va ustidagi uylar, chapdagi oq va qora devor, ikkinchi karkas.
// Bino chizig'i xaritadan, balandlik va mayda qismlari suratlarga qarab o'zimiz chizgan o'xshatma.
import * as T from 'three';
import {rng,std} from './util.js';
import {PI,HP,box,cyl,beam,yozuvAtlas,dastgoh} from './jihoz.js';
import {makeCar} from './car.js';
import {makePerson} from './people.js';
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
/* ---- bitmagan bino chizig'i [sharq, shimol]: tashqi va ichki yoy, janubdan g'arbga ---- */
const TASH=[-2243,-13,-2236.2,16.6,-2243.2,56.1,-2265.8,88.5,-2294,109,-2316.5,113.8,-2332,115.2,-2355.9,113,-2386.9,120],ICH=[-2282.7,-8.7,-2281.3,15.2,-2278.4,42,-2289.7,56,-2313.7,73,-2329,73,-2351.7,73.5,-2374.2,72.4,-2410.9,87.6],N=32,BOL=15;// BOL: shu oraliqdan keyin bino pastroq
const yoy=P=>{const a=[];for(let i=0;i<P.length;i+=2)a.push(new T.Vector3(P[i],0,-P[i+1]));return new T.CatmullRomCurve3(a,false,'centripetal').getSpacedPoints(N).map(p=>[p.x,p.z])};
const KO=yoy(TASH),KI=yoy(ICH),OU=KO.map((p,i)=>{const a=KO[Math.max(0,i-1)],b=KO[Math.min(N,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);let n=[(b[1]-a[1])/l,-(b[0]-a[0])/l];if(n[0]*(p[0]-KI[i][0])+n[1]*(p[1]-KI[i][1])<0)n=[-n[0],-n[1]];return n});
/* ---- o'ngdagi tuproq qiyalik: GN bo'ylab s da tepasining balandligi ---- */
const Q0=230,Q1=404,tepaS=s=>s<=Q0||s>=Q1?0:8.8*sm(Q0,252,s)*(1-sm(360,Q1,s));
let GN=null;const gnda=(x,z)=>{if(!GN||x<-2470||x>-2070||z>-25||z<-470)return null;let b=1e9,k=0;const P=GN.pts;for(let i=0;i<P.length;i+=2){const d=(P[i].x-x)**2+(P[i].z-z)**2;if(d<b){b=d;k=i}}const p=P[k],X=x-p.x,Z=z-p.z;return{s:k*GN.step+X*p.dx+Z*p.dz,o:Z*p.dx-X*p.dz}};
const FR=[-2426,344,-.505,.863];// ikkinchi karkasning yo'lga yaqin burchagi va yo'l bo'ylab yo'nalishi
export const OQUY=[-2216,152];// zapravka orqasidagi kul tomli oq bino
export function planKocha({R,at}){GN=R.GN;const f=[];for(let i=1;i<N;i+=2)for(const t of[.12,.5,.88])f.push({x:KO[i][0]+(KI[i][0]-KO[i][0])*t,z:KO[i][1]+(KI[i][1]-KO[i][1])*t,r:14});
  for(let s=Q0+6;s<Q1;s+=11){const a=at(GN,s,GN.hw+14);f.push({x:a.x,z:a.z,r:13});{const b=at(GN,s,GN.hw+31);f.push({x:b.x,z:b.z,r:10})}}
  for(const[s,o,q]of[[332,17,9],[345,16,12],[357,14,11]]){const a=at(GN,s,-GN.hw-o);f.push({x:a.x,z:a.z,r:q})}
  for(const u of[8,24,42])for(const v of[7,23]){f.push({x:FR[0]+FR[2]*u-FR[3]*v,z:-(FR[1]+FR[3]*u+FR[2]*v),r:12})}
  f.push({x:OQUY[0]-6,z:-OQUY[1],r:9},{x:OQUY[0]+6,z:-OQUY[1]+6,r:9});return f}
// adir.js: ko'cha yuzidan baland turgan uylar yeri (qiyalik ustki qismi alohida yasaladi)
export const qirH=(x,z)=>{const q=gnda(x,z);if(!q||q.o<8)return 0;const o=q.o-7;return Math.max(tepaS(q.s)*sm(19,28,o)*(1-sm(62,135,o)),6.2*sm(66,86,q.s)*(1-sm(150,176,q.s))*sm(47,60,o)*(1-sm(95,140,o)))};
// suratlarda daraxt, gulzor va odatdagi chiroqlar yo'q oraliq
export const ochiqKocha=(x,z)=>{const q=gnda(x,z);return!!q&&q.s>12&&q.s<486&&q.o<GN.hw+7.5&&q.o>-GN.hw-(q.s>300?30:7.5)};
// ROYAL oldi: tekis avtoturargoh [x, z, r]
export const ROYOLD=[[-2126,-82,15],[-2142,-98,24],[-2124,-112,20],[-2128,-134,26],[-2160,-112,20],[-2112,-66,8]],QURYER=[[-2222,-84,26],[-2250,-104,24],[-2230,-40,30],[-2285,-128,20]];

const{t,y_,Y,yozM,YZ}=yozuvAtlas(512,256),SH='"Arial Black",Arial,sans-serif';
t('afsona','AFSONA RESIDENCE',420,34,'#3a3c40');
y_('d123',150,88,g=>{g.fillStyle='#fff';g.fillRect(0,0,150,88);g.fillStyle='#1750a4';g.fillRect(3,3,144,82);g.fillStyle='#fff';g.font='700 42px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('D 123',75,46)});
y_('ikki',48,40,g=>{g.fillStyle='#fff';g.fillRect(0,0,48,40);g.fillStyle='#1750a4';g.fillRect(2,2,44,36);g.fillStyle='#fff';g.font='700 28px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('2',24,21)});
y_('yolber',110,98,g=>{g.clearRect(0,0,110,98);const u=(k,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(3+k*1.7,3+k);g.lineTo(107-k*1.7,3+k);g.lineTo(55,95-k*2);g.closePath();g.fill()};g.lineJoin='round';u(0,'#c3161c');u(10,'#f1f1ea')});
y_('ong',96,96,g=>{g.clearRect(0,0,96,96);g.fillStyle='#dfe3e6';g.beginPath();g.arc(48,48,47,0,7);g.fill();g.fillStyle='#1457ad';g.beginPath();g.arc(48,48,44,0,7);g.fill();g.fillStyle='#fff';g.save();g.translate(48,48);g.rotate(-.12);g.fillRect(-36,-5,50,10);g.beginPath();g.moveTo(12,-15);g.lineTo(38,0);g.lineTo(12,15);g.fill();g.restore()});
y_('dori',60,190,g=>{g.fillStyle='#175c3a';g.fillRect(0,0,60,190);g.fillStyle='#fff';g.font=`900 20px ${SH}`;g.textAlign='center';g.textBaseline='middle';[...'DORIXONA'].forEach((c,i)=>g.fillText(c,30,14+i*23.2))});
y_('yurak',60,56,g=>{g.clearRect(0,0,60,56);const h=(k,c)=>{g.fillStyle=c;g.save();g.translate(30,30);g.scale(k,k);g.beginPath();g.moveTo(0,24);g.bezierCurveTo(-44,-4,-20,-38,0,-14);g.bezierCurveTo(20,-38,44,-4,0,24);g.fill();g.restore()};h(1,'#eef5ef');h(.84,'#1f7a4c')});
t('shef','SHEF BURGER',260,40,'#f3f3f1');t('diq','DIQQAT',90,40,'#ffffff','#c4232b');

export function buildPahKocha(W,X){
  const{R,at,near,lowQ}=X,K=dastgoh(W,X,{fas:null,yoz:yozM(W),F:null,Y,YZ}),{asf,may,tup,site,dun,pk,root,qism}=K,r=R.GN,rn=rng(4107),hw=r.hw,V3=(a,b,c)=>new T.Vector3(a,b,c);
  // yo'l bo'ylab joy: +u yurish yo'nalishi, +v o'ng tomon
  const rj=(s,o)=>{const p=at(r,s,o),c=p.dx,n=-p.dz;return{x:p.x,z:p.z,a:Math.atan2(n,c),c,n,L:(u,v)=>[p.x+u*c+v*n,p.z-u*n+v*c]}};
  // to'rtburchaklardan shakl (mahalliy nuqtalar), g: uv o'lchami
  const tort=(L,g=4)=>{const P=[],U=[],M=[],a=V3(),b=V3();for(const[A,B,C,D]of L){for(const q of[A,B,C,A,C,D]){P.push(...q);U.push((Math.abs(a.x)>9?0:q[0])/g,q[2]/g)}a.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]);b.set(D[0]-A[0],D[1]-A[1],D[2]-A[2]);const n=b.clone().crossVectors(a,b).normalize();a.set(0,0,0);for(let i=0;i<6;i++)M.push(n.x,n.y,n.z)}const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('normal',new T.Float32BufferAttribute(M,3));e.setAttribute('uv',new T.Float32BufferAttribute(U,2));return e};
  // ikki tomondan ko'rinadigan to'rtburchak
  const ikki=q=>[q,[q[3],q[2],q[1],q[0]]];
  const devCol=(ax,az,bx,bz,h,d=.2)=>{const l=Math.hypot(bx-ax,bz-az),an=Math.atan2(-(bz-az),bx-ax);W.bAdd({x:(ax+bx)/2,z:(az+bz)/2,w:l/2,d,c:Math.cos(an),s:Math.sin(an),h})};

  // mayda narsalar katta bo'laklarga yig'iladi, shunda chizish soni kam bo'ladi
  const mob=matchMedia('(pointer:coarse)').matches,BOLAK=[[-2112,70,700],[-2230,110,700],[-2352,285,760],[-2320,60,1700]].map(([x,y,f])=>dun(x,y,f)),ich=(k,j)=>{const B=BOLAK[k],M=new T.Matrix4().makeRotationY(j.a).setPosition(j.x-B.j.x,0,j.z-B.j.z),f=G=>G.map(g=>g.applyMatrix4(M)),S={j,L:j.L,r:(c,...G)=>B.r(c,...f(G)),t:(c,...G)=>B.t(c,...f(G)),y:(...G)=>B.y(...f(G)),n:(...G)=>B.n(...f(G)),m:(m,...G)=>B.m(m,...f(G)),col:(u,v,w,d,h)=>{const p=j.L(u,v);W.bAdd({x:p[0],z:p[1],w:w/2,d:d/2,c:j.c,s:j.n,h})},lamp:(u,v,r=11,c=[1,.88,.66],h=4)=>{const p=j.L(u,v);W.lamps.push({x:p[0],z:p[1],c,r,hide:1,y:h})},done(){}};return S},
    dj=(x,y)=>({x,z:-y,a:0,c:1,n:0,L:(u,v)=>[x+u,v-y]}),bq=s=>s<116?0:s<262?1:2;

  /* ---------- 1. Yoysimon bitmagan bino ---------- */
  {const S=BOLAK[3],l=(p,y)=>[p[0]+2320,y,p[1]+60],mix=(i,t,e=0)=>[KO[i][0]+(KI[i][0]-KO[i][0])*t+OU[i][0]*e,KO[i][1]+(KI[i][1]-KO[i][1])*t+OU[i][1]*e];
   const Y0=1.8,Y1=5.9,FH=3.25,qv=k=>k?Y1+(k-1)*FH:Y0,NA=7,NB=5,top=i=>i<BOL?NA:NB,BET='#aaa69d',BET2='#8f8b83',ICHK='#88837b',TAG='#bcc2cc',OQB='#bdbab2';
   // qavat plitalari
   const plita=(i0,i1,y,h,e=.7)=>{const te=[],ta=[],ch=[];for(let i=i0;i<i1;i++){const a=mix(i,0,e),b=mix(i+1,0,e),c=mix(i+1,1,0),d=mix(i,1,0);te.push([l(a,y+h),l(b,y+h),l(c,y+h),l(d,y+h)]);ta.push([l(d,y),l(c,y),l(b,y),l(a,y)]);ch.push([l(a,y),l(b,y),l(b,y+h),l(a,y+h)],[l(c,y),l(d,y),l(d,y+h),l(c,y+h)])}
     for(const[i,q]of[[i0,1],[i1,0]]){const a=mix(i,0,e),d=mix(i,1,0),Q=[l(a,y),l(a,y+h),l(d,y+h),l(d,y)];ch.push(q?Q:Q.reverse())}S.r(y>qv(NB)+.5&&y+h<qv(NA)-.1||y+h<qv(NB)-.1?'#6b675f':'#98948b',tort(te));S.r(TAG,tort(ta));S.r(BET,tort(ch))};
   plita(0,N,0,Y0,1.2);for(let k=1;k<=NA;k++)plita(0,k<=NB?N:BOL,qv(k)-.3,.3);
   // ustunlar: har biri poydan tomgacha bitta
   const us=(i,t,w,y0,y1,c)=>{const p=mix(i,t,-.1),a=Math.atan2(-OU[i][0],-OU[i][1]),g=l(p,0);S.r(c,box(w,y1-y0,w,0,y0,0).rotateY(a).translate(g[0],0,g[2]))};
   for(let i=0;i<=N;i++){const Tp=i<=BOL?NA:NB,y=qv(Tp)-.2;us(i,0,.8,Y0,y+(Tp==NB?1.5:0),BET);us(i,1,.8,Y0,y+(Tp==NB?1.5:0),BET2);if(!lowQ||i%2)for(const q of[.27,.52,.77])us(i,q,.7,Y0,y,ICHK)
     // armatura: past qism ustunlari va tom chetidan chiqib turadi
     if(i>BOL||i%3==0)for(const q of i>BOL?[0,.27,.52]:[.27]){const p=l(mix(i,q,-.1),0),h=i>BOL?2.9:1.5;for(const[a,b]of[[-.25,-.25],[.25,-.25],[.25,.25],[-.25,.25]])S.t('#7a5c48',box(.05,h,.05,p[0]+a,y,p[2]+b))}}
   // pastki qavatlarda oq blokli devor bo'laklari, zinapoya kataklari va orqadagi to'q devor
   for(let i=0;i<N;i++)for(let k=1;k<=3;k++){if(i>=BOL&&k>2)continue;const y=qv(k),h=FH-.3;for(const q of[.3,.68]){if(rn()<.3)continue;const a=mix(i,0,-.25),b=mix(i+1,0,-.25),p=[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q],an=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),g=l(p,0);S.r(rn()<.7?OQB:'#a39f96',box(.95+rn()*.7,h,.3,0,y,0).rotateY(an).translate(g[0],0,g[2]))}}
   for(const i of[3,8,12,20,27])for(let k=1;k<top(i);k++){const a=l(mix(i,.13),0),b=l(mix(i+1,.13),0),f=q=>[a[0]+(b[0]-a[0])*q,a[2]+(b[2]-a[2])*q],A=f(.15),B=f(.85),y=qv(k),m=(y+y+FH)/2;S.r('#9a968d',tort([...ikki([[A[0],y,A[1]],[B[0],m,B[1]],[B[0],m+.35,B[1]],[A[0],y+.35,A[1]]]),...ikki([[B[0],m,B[1]],[A[0],y+FH-.3,A[1]],[A[0],y+FH,A[1]],[B[0],m+.35,B[1]]])]))}
   for(let i=0;i<N;i++){const a=mix(i,.42),b=mix(i+1,.42),f=i%3==1?0:i%3==2?.55:1;if(!f)continue;const Tp=top(i),B=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];for(let k=0;k<Tp;k++){if((i*5+k*3)%7<3)continue;S.r(k<3?'#9a958d':'#7b766f',tort(ikki([l(a,qv(k)),l(B,qv(k)),l(B,qv(k+1)-.3),l(a,qv(k+1)-.3)])))}}
   // tomdagi lift shaxtalari va chetki to'siq
   for(const[i,w,d]of[[5,13,7],[11,9,6]]){const p=mix(i,.45),a=Math.atan2(-OU[i][0],-OU[i][1]),g=l(p,0),y=qv(NA);S.r('#8d8981',box(w,3.1,d,0,y,0).rotateY(a).translate(g[0],0,g[2]));for(const u of[-w/2+.3,w/2-.3])S.t('#7a5c48',box(.3,1.4,.3,u,y+3.1,d/2-.3).rotateY(a).translate(g[0],0,g[2]))}
   {const G=[];for(let i=0;i<BOL;i++){const a=mix(i,0,.5),b=mix(i+1,0,.5),y=qv(NA);G.push(...ikki([l(a,y),l(b,y),l(b,y+.7),l(a,y+.7)]))}S.r('#918d85',tort(G))}
   /* oldidagi past qism: yashil qolip taxtalari, ustida opalubka */
   {const A=8,B=16,e=9.5,y=5.9,te=[],ch=[],ys=[[],[],[]];for(let i=A;i<B;i++){const a=mix(i,0,e),b=mix(i+1,0,e),c=mix(i+1,0,.5),d=mix(i,0,.5);te.push([l(a,y+.35),l(b,y+.35),l(c,y+.35),l(d,y+.35)],[l(d,y),l(c,y),l(b,y),l(a,y)]);ch.push([l(a,y),l(b,y),l(b,y+.35),l(a,y+.35)],[l(a,0),l(b,0),l(b,Y0),l(a,Y0)],[l(a,Y0),l(b,Y0),l(c,Y0),l(d,Y0)]);const n=lowQ?5:10,a2=mix(i,0,e-.35),b2=mix(i+1,0,e-.35);for(let k=0;k<n;k++){const p=q=>[a2[0]+(b2[0]-a2[0])*q,a2[1]+(b2[1]-a2[1])*q],s=p(k/n),z=p((k+.78)/n),z2=p((k+1)/n);ys[(k+i)%2].push(...ikki([l(s,Y0),l(z,Y0),l(z,y),l(s,y)]));ys[2].push(...ikki([l(z,Y0),l(z2,Y0),l(z2,y),l(z,y)]))}
       const g=l(mix(i,0,e-.2),0),an=Math.atan2(-OU[i][0],-OU[i][1]);S.r('#b4b0a6',box(.75,y,.75,0,0,0).rotateY(an).translate(g[0],0,g[2]));if(!lowQ)for(let k=0;k<3;k++){const p=l([a[0]+(b[0]-a[0])*(k+.5)/3,a[1]+(b[1]-a[1])*(k+.5)/3],0);S.t('#8a6b4c',box(.06,1.1,.06,p[0],y+.3,p[2]))}devCol(...a,...b,6)}
     for(const i of[A,B]){const a=mix(i,0,e),d=mix(i,0,.5);ys[0].push(...ikki([l(a,Y0),l(d,Y0),l(d,y),l(a,y)]));ch.push(...ikki([l(a,0),l(d,0),l(d,Y0),l(a,Y0)]));devCol(...a,...d,6)}
     S.r('#8a7d6c',tort(te));S.r('#9c978d',tort(ch));S.r('#5f8a4a',tort(ys[0]));S.r('#4f7a40',tort(ys[1]));S.r('#2c4427',tort(ys[2]))
     // old chetidagi qora plyonka, plitalar
     const q=i=>l(mix(i,0,e+.06),0);for(const[i,c]of[[10,'#3a3530'],[11,'#3a3530'],[13,'#a8b0b2']]){const a=q(i),b=q(i+1);S.r(c,tort([[[a[0],.2,a[2]],[b[0],.2,b[2]],[b[0],1.5,b[2]],[a[0],1.5,a[2]]]]))}}
   // qurilish hovlisi: tuproq yer
   {const G=[];for(let i=0;i<N;i++){const a=mix(i,0,16),b=mix(i+1,0,16),c=mix(i+1,1.45),d=mix(i,1.45);G.push([l(a,.028),l(b,.028),l(c,.028),l(d,.028)])}S.r('#a39274',tort(G,7))}
   // beton bloklar, qum uyumi
   for(const[i,e,w]of[[3,13,5],[6,14,4],[7.4,12,3]]){const p=l(mix(i|0,0,e),0);S.r('#b0aca2',box(w,.9,1,0,0,0).rotateY(.9+i*.1).translate(p[0],0,p[2]))}
   for(let i=0;i<N;i++){const a=mix(i,0,.6),b=mix(i+1,0,.6),c=mix(i+1,1),d=mix(i,1);devCol(...a,...b,25,.6);devCol(...c,...d,25,.6)}for(const i of[0,N])devCol(...mix(i,0),...mix(i,1),25,.6);
   }

  /* ---------- 2. Minora kranlar: [sharq, shimol, minora, strela, yo'nalish (sharq, shimol), ko'tarilish, rang, yozuv] ---------- */
  const kran=(x,y,H,J,dx,dy,lu,c,yz,ust=0)=>{const S=ich(3,dj(x,y)),an=Math.atan2(dy,dx),G=[],O=[],st=lowQ?4:2.6,b=.8,C=[[-b,-b],[b,-b],[b,b],[-b,b]],q=(g,l=O)=>l.push(g);
    for(const[u,v]of C)q(box(.24,H-ust,.24,u,ust,v),G);for(let h=ust,i=0;h<H-1;h+=st,i++)for(let k=0;k<4;k++){const A=C[k],B=C[(k+1)%4];q(beam([A[0],h,A[1]],[B[0],h,B[1]],.07,3),G);q(beam([(i%2?A:B)[0],h,(i%2?A:B)[1]],[(i%2?B:A)[0],h+st,(i%2?B:A)[1]],.07,3),G)}
    // strela +u tomonga, lu burchakka ko'tarilgan
    const Y_=H+1.4,cl=Math.cos(lu),sl=Math.sin(lu),p=(u,h,v)=>[u*cl-h*sl,Y_+u*sl+h*cl,v],jb=lowQ?3.6:2.3,CJ=lu?6:12;for(const v of[-.65,.65])q(beam(p(0,0,v),p(J,0,v),.13,4));q(beam(p(0,1.5,0),p(J-1,1.3,0),.13,4));
    for(let u=0;u<J-1;u+=jb)for(const v of[-.65,.65]){q(beam(p(u,0,v),p(u+jb/2,1.4,0),.07,3));q(beam(p(u+jb/2,1.4,0),p(Math.min(J,u+jb),0,v),.07,3));if(v>0)q(beam(p(u,0,-v),p(u,0,v),.045,3))}
    for(const v of[-.6,.6])q(beam([0,Y_,v],[-CJ,Y_,v],.09,4));const TP=[-.6,Y_+(lu?6.5:4.2),0];for(const v of[-.6,.6])q(beam([.3,Y_,v],TP,.09,4));q(beam(TP,[-CJ+1,Y_+.3,0],.05,3));q(beam(TP,p(J*.62,1.3,0),.05,3));
    const ay=l=>l.map(g=>g.rotateY(an));S.t(c,...ay(G));S.t(lu?c:'#b9a888',...ay(O));S.r('#a9a59b',...ay([box(3,2.3,1.5,-CJ+1.2,Y_-1.6,0)]),...(ust?[]:[box(5,.7,5,0,0,0)]));S.r('#e6e8e6',...ay([box(1.5,2,1.4,.9,H-.9,1.5)]));S.r('#2c3a44',...ay([box(.06,1,1.2,1.68,H-.2,1.5)]));
    if(!lu)S.t('#2b2b2b',...ay([beam([J*.5,Y_,0],[J*.5,Math.max(Y_-9,3),0],.03,3),box(.5,.7,.4,J*.5,Math.max(Y_-9.6,2.6),0)]));
    if(yz)for(const e of[1,-1])S.y(Y('afsona',1.35,0,0,e*.74,e>0?0:PI,15).translate(J*.6,0,0).rotateZ(lu).translate(0,Y_+.7,0).rotateY(an));S.col(0,0,2.2,2.2,H);S.lamp(0,0,16,[.9,.95,1]);S.done()};
  kran(-2351,151,23,46,.86,.5,0,'#b5602c',1);kran(-2237.5,49,13,34,-.25,-.97,.2,'#b3afa4',1);kran(-2300,80,33,58,.81,-.59,.08,'#c4ab86',1,25);kran(-2303,61,33,33,.6,-.8,.66,'#bdb6a6',0);
  // oldingi krandagi ko'k lavhali kabina
  {const S=ich(3,dj(-2237.5,49));S.r('#4f93ab',box(3.6,1.3,.12,2.6,12.4,1.2).rotateY(-.9));S.r('#e9ebe9',box(3.7,.35,.14,2.6,12.2,1.2).rotateY(-.9));S.done()}

  /* ---------- 3. Yo'l bo'yi: bordyur ortidagi tuproq va o't, yo'lka ---------- */
  {const J=at(r,240,0),S=ich(1,dj(J.x,-J.z)),p=(s,o,y)=>{const a=at(r,s,o);return[a.x-J.x,y,a.z-J.z]},bor=(s,o)=>{const a=at(r,s,o);return!W.kirYoq(a.x,a.z,.4)&&near(a.x,a.z,r.id).d>.5},T1=[],O1=[],OQ=[],st=4;
   for(let s=16;s<484;s+=st){const e=s+st,L=-hw;if(bor(s,L-2)&&bor(e,L-2))T1.push([p(s,L-3.66,.186),p(e,L-3.66,.186),p(e,L-.32,.186),p(s,L-.32,.186)]);
     if(s>160&&bor(s,hw+2)&&bor(e,hw+2)){O1.push([p(s,hw+.32,.186),p(e,hw+.32,.186),p(e,hw+2.2,.2),p(s,hw+2.2,.2)]);for(const o of[2.2,3.66])OQ.push([p(s,hw+o,.29),p(e,hw+o,.29),p(e,hw+o+.2,.29),p(s,hw+o+.2,.29)],[p(s,hw+o,0),p(e,hw+o,0),p(e,hw+o,.29),p(s,hw+o,.29)],[p(e,hw+o+.2,0),p(s,hw+o+.2,0),p(s,hw+o+.2,.29),p(e,hw+o+.2,.29)])}}
   const ust=L=>L.map(q=>{const[a,b,,d]=q;return(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])<0&&Math.abs(b[1]-a[1])<.1&&Math.abs(d[1]-a[1])<.1?[q[0],q[3],q[2],q[1]]:q});[T1,O1].forEach((l,j)=>{const C=j?['#8b8355','#7f7a4e','#948757']:['#a2906f','#98866a','#a99876'];for(let k=0;k<3;k++){const q=ust(l).filter((_,i)=>(i*7>>1)%3==k);if(q.length)S.r(C[k],tort(q))}});S.r('#d6d2c6',tort(ust(OQ)));S.done()}

  /* ---------- 4. O'ngdagi tuproq qiyalik ---------- */
  // yuvilgan tuproq: tikka ariqchalar, kesak va toshlar
  const tuproqT=()=>{const c=document.createElement('canvas'),w=lowQ?128:256,q=w/256;c.width=c.height=w;const g=c.getContext('2d'),r=rng(4111);g.scale(q,q);g.fillStyle='#e4ddd2';g.fillRect(0,0,256,256);for(let i=0;i<70;i++){const x=r()*256,v=r()<.6?[96,74,50]:[255,244,224];g.strokeStyle=`rgba(${v},${.1+r()*.24})`;g.lineWidth=1+r()*5;for(const d of[-256,0,256]){g.beginPath();g.moveTo(x+d,-5);g.bezierCurveTo(x+d+r()*22-11,80,x+d+r()*26-13,170,x+d,261);g.stroke()}}for(let i=0;i<900;i++){const v=r()<.55?[88,68,46]:[250,238,216],a=.6+r()*r()*3.2;g.fillStyle=`rgba(${v},${.1+r()*.3})`;g.beginPath();g.ellipse(r()*256,r()*256,a,a*.7,r()*3,0,7);g.fill()}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
  {const J=at(r,318,hw+14),S=ich(2,dj(J.x,-J.z)),n=lowQ?44:mob?76:110,m=lowQ?6:mob?8:12,P=[],C=[],I=[],U=[],c0=new T.Color(),A=new T.Color('#b08458'),B=new T.Color('#c9a377'),D=new T.Color('#7d6c49'),sh=(a,b)=>Math.sin(a*1.7+Math.sin(b*1.3+a*.4)*1.6)*.5+Math.sin(a*.53+b*2.1)*.5;
   for(let i=0;i<=n;i++){const s=Q0-4+(Q1-Q0+8)*i/n,h=tepaS(s);for(let k=0;k<=m+1;k++){const q=Math.min(1,k/m),ic=k&&k<m,z=sh(s*.9,q*6),w=k>m?at(r,s,hw+31):at(r,s,hw+4.15+Math.max(1.5,h*1.9)*q+(ic?(z*.9+rn()*.7-.35)*Math.min(1,h/5):0)),y=k>m?h-.06:h*Math.min(1,Math.sin(Math.min(1,q*1.1)*HP)**1.1)+(ic?(z*.5+(rn()-.5)*.55)*Math.min(1,h/5):0);
      P.push(w.x-J.x,k?Math.max(.05,y):-.05,w.z-J.z);U.push(s/9,q*h/5);c0.copy(A).lerp(B,.5+.5*z*(.6+rn()*.4));{const o=q-.66-.14*Math.sin(s*.31)-.1*Math.sin(s*.83+1);if(o>0)c0.lerp(D,Math.min(.85,o*6))}if(k<2)c0.lerp(D,.35);if(0);else if(sh(s*.35+q*1.5,4)>.5)c0.lerp(D,.5);if(rn()<.16)c0.lerp(D,.3);C.push(c0.r,c0.g,c0.b);if(i<n&&k<=m){const a=i*(m+2)+k,b=a+m+2;I.push(a,a+1,b,b,a+1,b+1)}}}
   const g=new T.BufferGeometry();for(const[k,v,q]of[['position',P,3],['color',C,3],['uv',U,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,q));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY((n>>1)*(m+2)+3)<0){for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];g.setIndex(I);g.computeVertexNormals()}const o=new T.Mesh(g,std({vertexColors:true,roughness:1,map:tuproqT()},{sn:1}));o.receiveShadow=o.castShadow=true;{const q=new T.Group();q.position.set(J.x,0,J.z);q.add(o);root.add(q);qism.push({g:q,x:J.x,z:J.z,far:760})}
   // tepadagi panjara va butalar
   for(let s=Q0+16;s<378;s+=3.2){const h=tepaS(s);if(h<2)continue;const a=at(r,s,hw+4.1+h*1.9+1.2),b=at(r,s+3.2,hw+4.1+tepaS(s+3.2)*1.9+1.2),A=[a.x-J.x,h,a.z-J.z],B=[b.x-J.x,tepaS(s+3.2),b.z-J.z];S.t('#6b6a63',box(.07,1.3,.07,A[0],h-.1,A[2]));for(const y of[.5,1.1])S.t('#77756d',beam([A[0],A[1]+y,A[2]],[B[0],B[1]+y,B[2]],.025,3));if(rn()<.5){const q=at(r,s+rn()*3,hw+4+h*(1.5+rn()*.5));S.r(rn()<.5?'#7b7350':'#6a5f43',new T.IcosahedronGeometry(.5+rn()*.5,0).scale(1,.6,1).translate(q.x-J.x,h*.93,q.z-J.z))}}
   for(let s=Q0+8;s<396;s+=7){const a=at(r,s,hw+9),b=at(r,s+7,hw+9);devCol(a.x,a.z,b.x,b.z,Math.max(1,tepaS(s)),2.5);const a2=at(r,s,hw+15),b2=at(r,s+7,hw+15);if(tepaS(s)>5)devCol(a2.x,a2.z,b2.x,b2.z,tepaS(s),4)}for(let i=0;i<(lowQ||mob?40:130);i++){const s=Q0+14+rn()*(Q1-Q0-40),h=tepaS(s),q=.12+rn()*.9,a=at(r,s,hw+4.15+h*1.9*q);if(h<2)continue;const k=.18+rn()*rn()*.7;S.r(q>.75||rn()<.4?'#77704b':rn()<.5?'#8b6a46':'#5f5439',new T.IcosahedronGeometry(k,0).scale(1.3,.7,1).rotateY(i).translate(a.x-J.x,h*Math.min(1,Math.sin(Math.min(1,q*1.1)*HP)**1.1)+k*.1,a.z-J.z))}S.done()
   for(const[s,o]of[[299,27.5],[304,26.5],[321.5,27],[325.8,26.2],[345.5,27],[349.5,26.5],[404,7.5],[409,7.8],[418,8]]){const a=at(r,s,hw+o);if(near(a.x,a.z).d>3.8)W.moreTrees.push([a.x,a.z,2,s<352?1.2+rn()*.35:.62+rn()*.25])}}

  /* qiyalik ustidagi uylar: [s, chetdan, eni, chuquri, bo'yi, devor, tom, qavat] */
  for(const[s,o,w,d,h,c,tm,q]of[[335,30,13,10,6.6,'#d8b468','#74292c',2],[357,28.5,12,8,4,'#e8e1cd','#8c3a33',1],[374,28,11,8,3.8,'#c98b41','#5b4a40',1],[393,29,16,11,7.6,'#b8a992','#8f8b84',2],[314,31,11,9,3.8,'#e2d7bd','#7d3330',1]]){const j=rj(s,hw+o),S=ich(2,j),y=Math.max(W.hillMin(j.x,j.z,w,d,j.a),tepaS(s)-.15),e=.7,X=w/2+e,Z=d/2+e,rh=q>1&&s>380?.5:d*.24,p=(u,Y,v)=>[u,y+h+Y,v];S.r(c,box(w,h+y,d,0,0,0));S.r('#efe9da',box(w+.3,.3,d+.3,0,y+h-.3,0));
    S.r(tm,tort([...ikki([p(-X,-.1,-Z),p(-X+d*.3,rh,0),p(X-d*.3,rh,0),p(X,-.1,-Z)]),...ikki([p(X,-.1,Z),p(X-d*.3,rh,0),p(-X+d*.3,rh,0),p(-X,-.1,Z)]),...ikki([p(-X,-.1,Z),p(-X+d*.3,rh,0),p(-X+d*.3,rh,0),p(-X,-.1,-Z)]),...ikki([p(X,-.1,-Z),p(X-d*.3,rh,0),p(X-d*.3,rh,0),p(X,-.1,Z)])]));
    for(let f=0;f<q;f++)for(const v of[-1,1]){for(let u=-w/2+1.9;u<w/2-1;u+=3){S.r('#f0ebdf',box(1.7,1.7,.08,u,y+1+f*3.1,v*(d/2+.02)));S.r('#35434d',box(1.4,1.4,.1,u,y+1.15+f*3.1,v*(d/2+.03)))}for(const t of[-d/4,d/4])S.r('#35434d',box(.1,1.4,1.3,v*(w/2+.02),y+1.1+f*3.1,t))}if(s==335)S.r('#8a3436',new T.ConeGeometry(2,2.3,4).rotateY(PI/4).translate(-1,y+h+1.5,-d/2+1.4));S.col(0,0,w,d,y+h);S.done()}

  /* ---------- 5. Simyog'ochlar va simlar ---------- */
  {const J=at(r,220,0),sim=[],uch=(s,o,h)=>{const a=at(r,s,o);return[a.x-J.x,h,a.z-J.z,a]};
   const ong=[4,46,82,136,180,224,268,314,398,440,484].filter(s=>{const a=at(r,s,hw+2.5);return!W.kirYoq(a.x,a.z,.5)});let pr=null;
   for(const s of ong){const o=hw+2.6,S=ich(bq(s),rj(s,o)),H=11;S.r('#c9c0a8',new T.CylinderGeometry(.19,.27,7.5,4).rotateY(PI/4).translate(0,3.75,0));S.r('#eeece4',new T.CylinderGeometry(.262,.285,1,4).rotateY(PI/4).translate(0,.62,0));
     S.t('#2b2c2d',box(.1,4.1,.1,0,7,-.27),box(.1,4.1,.1,0,7,.27),box(.42,.3,.62,0,7,0));for(const h of[9,10,10.95]){S.t('#2b2c2d',box(.1,.12,2.1,0,h,0));for(const v of[-1,1])S.t('#4a3a30',box(.13,.24,.13,0,h+.1,v))}for(const h of[7.9,8.5])S.t('#2b2c2d',box(.05,.05,.54,0,h,0));
     // chiroq shoxlari
     for(const e of[-1,1]){S.t('#8b9092',beam([0,6.9,0],[0,7.7,e*-1.9],.035,4));S.r('#5a6064',box(.24,.1,.6,0,7.68,e*-2.1));S.n(box(.18,.03,.5,0,7.65,e*-2.1))}S.lamp(0,-2.2,15,[1,.8,.56],7);S.col(0,0,.5,.5,8);S.done();
     const A=[];for(const h of[9.25,10.25,11.2])for(const v of[-1,1])A.push(uch(s,o+v,h));A.push(uch(s,o-.1,6.3),uch(s,o+.1,6));if(pr)A.forEach((a,i)=>sim.push([pr[i],a,i<6?.9:1.3]));pr=A}
   // chap tomondagi oddiy beton ustunlar
   let pl=null;for(const[s,o]of[[342,-hw-3.4],[419,-hw-3.4],[500,-hw-3.4]]){const S=ich(2,rj(s,o));S.r('#b9b09c',new T.CylinderGeometry(.13,.19,8.2,4).rotateY(PI/4).translate(0,4.1,0));S.r('#eeece4',box(.3,1.1,.3,0,.1,0));S.t('#3a3b3a',box(.09,.1,1.7,0,7.3,0),box(.05,.5,.05,0,8.1,0));for(const v of[-.8,.8])S.t('#4a3a30',box(.1,.2,.1,0,7.4,v));if(s==419)S.r('#b9b09c',beam([0,7,0],[5,0,-.6],.13,4));S.col(0,0,.4,.4,8);S.done();const A=[uch(s,o-.8,7.6),uch(s,o+.8,7.6),uch(s,o,8.6)];if(pl)A.forEach((a,i)=>sim.push([pl[i],a,1.3]));pl=A}
   {const a=at(r,352,-hw-27),S=ich(2,rj(352,-hw-27));S.r('#a59c88',new T.CylinderGeometry(.14,.2,9,4).rotateY(PI/4).translate(0,4.5,0),beam([0,7.4,0],[4.6,0,1],.14,4));S.t('#3a3b3a',box(.09,.1,1.5,0,8.3,0),box(.09,.12,2.6,0,5.2,0));for(const v of[-1.1,-.6,.6,1.1])S.t('#4a3a30',box(.1,.3,.1,0,5.3,v));S.col(0,0,.5,.5,8);S.done();const e=uch(419,-hw-3.4,7.4);sim.push([[a.x-J.x,8.5,a.z-J.z],e,2])}
   // simlar: bitta chiziqlar to'plami
   const P=[];for(const[a,b,d]of sim){const n=7,f=k=>{const q=k/n;return[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q-Math.sin(q*PI)*d*Math.min(2,Math.hypot(b[0]-a[0],b[2]-a[2])/45),a[2]+(b[2]-a[2])*q]};for(let k=0;k<n;k++)P.push(...f(k),...f(k+1))}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const o=new T.LineSegments(g,new T.LineBasicMaterial({color:0x24272a,transparent:true,opacity:.75})),q=new T.Group();q.position.set(J.x,0,J.z);q.add(o);root.add(q);qism.push({g:q,x:J.x,z:J.z,far:620})}

  /* ---------- 6. Chap tomondagi to'siqlar ---------- */
  const dev=(L,h,c,k=1,o={})=>{const J=L[0],S=ich(k,dj(J[0],-J[1])),l=(p,y)=>[p[0]-J[0],y,p[1]-J[1]];for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1],D=Math.hypot(b[0]-a[0],b[1]-a[1]);if(near((a[0]+b[0])/2,(a[1]+b[1])/2).d<1)continue;const an=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),m=[(a[0]+b[0])/2-J[0],(a[1]+b[1])/2-J[1]],B=(w,H,d,y)=>box(w,H,d,0,y,0).rotateY(an).translate(m[0],0,m[1]);o.f?o.f(S,B,D,i,l(a,0),an):S.r(Array.isArray(c)?c[i%c.length]:c,B(D+.03,h,.12,0));devCol(...a,...b,h)}S.done();return S},
    yl=(s0,s1,o0,o1=o0,st=6)=>{const L=[];for(let s=s0;s<=s1+.1;s+=st){const a=at(r,s,-hw-(o0+(o1-o0)*(s-s0)/(s1-s0)));L.push([a.x,a.z])}return L};
  // bitmagan bino oldi: to'q yashil-kulrang qurilish to'sig'i va darvoza
  dev(yl(118,286,6.2),3.1,['#3a4441','#353e3c','#3a4441','#454f4c']);{const S=ich(1,rj(117,-hw-7));S.r('#26292a',box(6,3.4,.2,0,0,-3.2).rotateY(HP));S.t('#dfe0dc',box(.1,2.6,.1,-.4,0,-.5),box(.1,2.6,.1,-.4,0,1.6),box(.1,.1,2.2,-.4,1.2,.5));S.y(Y('diq',.9,-.5,1.5,.5,-HP));S.done()}
  // oq beton to'siq va oldidagi blok
  dev(yl(322,360,31,17,6.33),2.2,'',2,{f:(S,B,D,i,a,an)=>{S.r('#c9cac4',B(D,1.55,.1,.35));S.r('#8a4a3c',B(D,.35,.14,0));S.r('#dcddd7',B(D,.14,.14,1.9));for(const y of[.75,1.15])S.r('#b3b4ae',B(D,.05,.13,y));S.r('#d6d7d1',box(.2,2.25,.22,a[0],0,a[2]))}});
  {const S=ich(2,rj(319,-hw-5.4));S.r('#cfcdc5',box(5.6,2.1,.9,0,0,0).rotateY(.12));S.col(0,0,5.6,1,2.1);S.done()}
  // to'q tunuka devor
  dev([...yl(364,412,17,6.5,6),...yl(418,484,6.5,6.5,6)],2.7,['#34383b','#2f3336','#383c3f'],2);

  /* ---------- 7. Ikkinchi karkas: bir qavat plita, ustidan chiqqan ustunlar ---------- */
  {const S=ich(2,dj(FR[0],FR[1])),p=(u,v)=>[FR[2]*u-FR[3]*v,-(FR[3]*u+FR[2]*v)],an=Math.atan2(FR[3],FR[2]),q=(g,u,v)=>{const a=p(u,v);return g.rotateY(an).translate(a[0],0,a[1])},H=6.4;
   S.r('#a3967f',q(box(50,.45,30,0,H-.45,0),25,15));S.r('#8f8573',q(box(84,.35,31,0,0,0),42,15));for(let i=0;i<=13;i++)for(const v of[.5,10,20,29.5]){const u=.5+i*6.4,t=u<50,h=t?H:0;if(t)S.r('#b3a78f',q(box(.5,H,.5,0,0,0),u,v));if((i*3+v|0)%5==2)continue;S.r('#b8ac95',q(box(.48,3.4,.48,0,h,0),u,v));for(const[a,b]of[[-.17,-.17],[.17,.17]])S.t('#8a6b52',q(box(.05,1.7,.05,a,h+3.3,b),u,v))}
   // plita ostidagi tirgaklar
   const n=lowQ?40:110;for(let i=0;i<n;i++)S.t('#a98f66',q(box(.09,H-.5,.09,0,.2,0),1+(i*7.37%48),1+(i*11.9%28)));const c=p(25,15),w=p(25,15);W.bAdd({x:FR[0]+w[0],z:-FR[1]+w[1],w:25,d:15,c:Math.cos(an),s:Math.sin(an),h:H});S.done()}

  /* ---------- 8. Burchak: yo'l belgilari, bo'sh reklama taxtasi, shkaflar ---------- */
  {let S=ich(0,rj(5,hw+1.1));S.t('#a9afb0',cyl(.05,.05,3.9,.06,0,0,6));S.y(Y('yolber',.95,0,3.35,0,-HP),Y('ong',.9,0,2.4,0,-HP));S.t('#8d9294',cyl(.4,.4,.02,0,0,0,18).rotateZ(HP).translate(.04,2.4,0));S.col(0,0,.2,.2,3);S.done();
   S=ich(0,rj(24,hw+1.2));S.t('#a9afb0',cyl(.055,.055,3.7,.07,0,0,6));S.y(Y('d123',.95,0,3.55,0,-HP),Y('ikki',.42,0,2.82,0,-HP));S.t('#8d9294',box(.03,.95,1.6,.03,3.08,0));S.col(0,0,.2,.2,3);S.done();
   S=ich(0,rj(11,hw+9.5));S.t('#8f9396',cyl(.16,.2,5.2,0,0,-1.5,8),cyl(.16,.2,5.2,0,0,1.5,8));S.r('#3c4043',box(.35,3.3,6.6,0,5,0));S.r('#e4e5df',box(.05,3,4.1,-.2,5.15,-1.1),box(.05,3,6.3,.2,5.15,0));S.r('#2b6a4c',box(.05,3,2.15,-.2,5.15,2.05));S.col(0,0,.6,3.6,5);S.done();
   S=ich(0,rj(15,hw+14.5));S.r('#cdbf9b',box(1.3,2.5,1.9,0,0,-1.05),box(1.3,2.5,1.9,0,0,1.05),box(1.5,.12,4.2,0,2.5,0));for(const v of[-1.5,-.6,.6,1.5])S.r('#b5a784',box(.04,2.1,.05,-.67,.2,v));S.col(0,0,1.5,4,2.5);S.done()}

  /* ---------- 9. ROYAL oldi: avtoturargoh, past do'konlar, dorixona belgisi ---------- */
  {const J=at(r,48,hw+24),S=ich(0,dj(J.x,-J.z)),G=[],p=(s,o)=>{const a=at(r,s,o);return[a.x-J.x,.16,a.z-J.z]};for(let s=14;s<80;s+=6)for(const[a,b]of[[3.72,15],[15,26],[26,38]])if([[s,a],[s,b],[s+6,b],[s+6,a]].every(([u,v])=>{const e=at(r,u,hw+v);return W.hill(e.x,e.z)<.12}))G.push([p(s,hw+a),p(s,hw+b),p(s+6,hw+b),p(s+6,hw+a)]);let g=tort(G,8);if(g.attributes.normal.getY(0)<0)g=tort(G.map(q=>[q[0],q[3],q[2],q[1]]),8);S.m(asf,g);
   for(let i=0,s=22;s<78;s+=3.1,i++)for(const[o,h]of[[10.5,0],[23,0]]){if(rn()<(mob||lowQ?.66:.34))continue;const a=at(r,s,hw+o+(rn()-.5)*.5);if(W.hill(a.x,a.z)>.06)continue;const x=a.x-J.x,z=a.z-J.z,k=Math.atan2(a.dz,a.dx)+HP+(rn()<.3?PI:0)+(rn()-.5)*.06;pk(S,['cobalt','gentra','cobalt','damas','spark','cobalt','gentra'][rn()*7|0],x,z,k,rn()*.5)}
   for(const s of[30,64])S.lamp(...(a=>[a.x-J.x,a.z-J.z])(at(r,s,hw+17)),16,[.95,.97,1],6);
   for(const[s,o]of[[30,17],[47,17],[64,17]]){const a=at(r,s,hw+o),x=a.x-J.x,z=a.z-J.z;S.t('#4d3b33',box(.14,5.4,.14,x,0,z),box(2.2,.1,.1,x,5.3,z));S.n(box(.8,.04,.1,x-.7,5.27,z),box(.8,.04,.1,x+.7,5.27,z));S.col(x,z,.3,.3,5)}S.done();
   // dorixona ustuni
   const D=ich(0,rj(70,hw+12));D.r('#175c3a',box(.5,5.6,1.25,0,0,0));D.y(Y('dori',4.5,-.27,2.7,0,-HP,1.1),Y('yurak',1.3,-.27,6,0,-HP),Y('yurak',1.3,.27,6,0,HP),Y('dori',4.5,.27,2.7,0,HP,1.1));D.r('#1f7a4c',box(.3,.5,2.3,0,4.3,1.3));D.r('#e9ecea',box(.44,5.2,.35,0,0,.8));D.col(0,0,.6,1.4,6);D.lamp(0,0,7,[.5,1,.7]);D.done();
   // ROYAL pastidagi do'konlar
   {const x=-2126,z=-137,a=-.53,c=Math.cos(a),n=Math.sin(a),B=ich(0,{x,z,a,c,n,L:(u,v)=>[x+u*c+v*n,z-u*n+v*c]}),y=Math.max(0,W.hillMin(x,z,52,17,a)),H=4.7;B.r('#33363a',box(52.5,1.5,8,0,y+H-1.4,12.4));B.r('#4a4d51',box(52.9,.25,8.4,0,y+H+.1,12.4));B.r('#1d2529',box(52,H-1.4,7.4,0,y,12.2));for(let i=0;i<=9;i++)B.r(i%3?'#6b5a48':'#3b3e42',box(.55,H-1.4,.5,-26+i*5.78,y,16.1));B.r('#33363a',box(52.5,3,8,0,y-3,12.4));
     for(let i=0;i<9;i++)B.r('#5d7480',box(4.9,2.5,.06,-23.1+i*5.78,y+.35,15.95));B.y(Y('shef',1.1,-14,y+H-.65,16.46),Y('shef',1.1,12,y+H-.65,16.46));for(const u of[-20,-10,0,10,20]){B.n(box(3,.06,.1,u,y+H-1.42,16.3));B.lamp(u,18,8,[1,.9,.74],3)}for(let u=-25;u<=25;u+=2.5)B.t('#7e8488',box(.05,1,.05,u,y+H+.3,16.3));B.t('#7e8488',box(50,.05,.05,0,y+H+1.25,16.3));B.col(0,12.3,52.4,8,y+H);B.done()}
   // turargoh orqasidagi havorang to'siq
   const Q=[];for(let s=76;s<=100;s+=6){const a=at(r,s,hw+41);Q.push([a.x,a.z])}dev(Q,3,'#b9cfdb',0)}

  /* ---------- 10. Zapravka orqasidagi kul tomli oq bino ---------- */
  {const q=gnda(OQUY[0],-OQUY[1]),j=rj(q.s,q.o),S=ich(1,j),y=W.hillMin(j.x,j.z,24,11,j.a),w=24,d=11,h=6.2,p=(u,Y,v)=>[u,Y+y,v],a=[p(-w/2-.7,h,-d/2-.7),p(w/2+.7,h,-d/2-.7),p(w/2+.7,h,d/2+.7),p(-w/2-.7,h,d/2+.7)],b=[p(-w/2+5,h+2.9,0),p(w/2-5,h+2.9,0)];
   S.r('#e7e8e4',box(w,h+2,d,0,y-2,0));S.r('#c9ccc8',box(w+.1,.25,d+.1,0,y+3.1,0));let g=tort([[a[0],b[0],b[1],a[1]],[a[2],b[1],b[0],a[3]],[a[3],b[0],b[0],a[0]],[a[1],b[1],b[1],a[2]]]);S.r('#8d9c9b',g);for(const e of[-1,1]){S.r('#8d9c9b',new T.ConeGeometry(1.1,1.5,4).rotateY(PI/4).translate(e*5,y+h+1.3,-3.4));for(let i=0;i<7;i++)for(const k of[1,4.2])S.r('#3c4952',box(1.3,1.2,.08,-9.6+i*3.2,y+k,e*(d/2+.02)))}for(let i=0;i<3;i++)for(const k of[1,4.2])S.r('#3c4952',box(.08,1.2,1.3,-w/2-.02,y+k,-3.2+i*3.2));S.col(0,0,w,d,y+h);S.done()}

  /* ---------- 11. Yo'l chetidagi YPX mashinasi, xodim va odamlar (faqat ko'rinish) ---------- */
  {const ur=(o,s,v,h,far=110)=>{const a=at(r,s,hw+v),g=new T.Group();o.position.set(0,0,0);o.rotation.y=-(Math.atan2(a.dz,a.dx)+h);g.position.set(a.x,v>.3?.17:0,a.z);g.add(o);root.add(g);qism.push({g,x:a.x,z:a.z,far});return a};
   const m=makeCar('gentra',0xf4f5f3,{police:true});ur(m,77,1.55,-.04,240);const c=at(r,77,hw+1.55);devCol(c.x-c.dx*2.1,c.z-c.dz*2.1,c.x+c.dx*2.1,c.z+c.dz*2.1,1.5,.85);ur(makePerson({ypx:1}),69.5,1,.1);
   if(!lowQ)[[84.3,1.1,2.6,{top:'#2b2f38',pants:'#22252c',skin:'#b8835f'}],[85.4,1.8,-2.2,{top:'#5a5f4c',pants:'#2b2e35',skin:'#c99570',hat:1}],[86.1,.9,2.9,{top:'#1c1d22',dress:'#1c1d22',skin:'#d3a37f'}]].forEach(([s,v,h,o])=>ur(makePerson(o),s,v,h,90))}
  for(const B of BOLAK)B.done();K.tugat()}
