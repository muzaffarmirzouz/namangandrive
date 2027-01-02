// YPX quvishi: ekipajlar ketma-ket qo'shiladi, iz bo'ylab va qisqa yo'ldan quvadi, mashina to'xtaganda qurshab oladi.
// Ko'zdan yo'qotsa, quvish to'xtamaydi: ekipajlar oxirgi ko'rgan joyiga va qochgan tomoniga otiladi, keyin ko'chama-ko'cha qidiradi.
// Vaqti-vaqti bilan markazga o'yinchining taxminiy joyi haqida xabar keladi, hamma o'sha yerga yig'iladi. Ko'rib qolsa, yana quvadi va sanoq to'xtab turadi.
// Jami QOCH soniya ko'rinmay yurgan o'yinchidan voz kechadi va birin-ketin tarqaladi
import * as T from 'three';
import {clamp,lerp,sm} from './util.js';
import {obb} from './urish.js';
export const QOCH=180;
export function makeChase(G){
  const {scene,P,cars,W,near,at,roads,elev,makeCar,setObj,snd,rand,cam,route,U,low,touch,posts}=G,N=4,A=[];
  // iz: ortdan qancha masofada qayta chiqadi, ol: o'yinchidan ko'pi bilan qancha tez (m/s), kut: ortda qolgani qancha kutib qayta chiqadi, yt: necha soniya ko'rmasa, yo'qotgan hisoblanadi, yan: necha soniyada yana bitta ekipaj qo'shiladi.
  // 110 km/soat atrofida yurib qutulib bo'lmaydi, 130 dan tez va burilishlardan ustalik bilan o'tsa bo'ladi
  const K={iz:110,ol:11,kut:5,yt:2.5,yan:10};
  // xab: xabar kelguncha necha soniya (birinchisi, keyingilari, tasodifiy qo'shimcha), xato: xabar o'yinchidan necha metr adashadi, jim: qimirlamay berkingan bo'lsa yana ko'pi bilan qancha, uz: bundan uzoqda qolgan ekipaj yaqinroq ko'chadan chiqadi
  const S={xab:[20,26,12],xato:[45,60],jim:150,uz:270};
  const CH={A,D:[],on:false,t:0,n:0,hid:0,want:1,maxn:0,yoq:false,yt:0,kt:0,ko:0,oxir:[0,0],tax:[0,0],xt:0,xn:0};
  // YPX chiqishi mumkin bo'lgan katta ko'chalar: ichki ko'chalar keyin qo'shiladi va ulardan ancha ko'p, aralash qidirilsa joy topilmay, mashina chiqmay qolardi
  let KN=null;const katta=()=>KN||(KN=G.nodes.filter(n=>n.y<=.05&&!n.r.lk&&n.r.id!='Z'));
  // o'yinchi mahalla ichidami: katta ko'chadan chetda, ichki ko'chada yoki atrofi uylar. U yerda uzoqdan ko'rinmaydi, YPX ham sekinlaydi
  const mahalla=()=>{const d=near(P.x,P.z).d;if(d<9||Math.abs(P.e||0)>1)return false;if(d>30&&(G.ich?.(P.x,P.z)??99)<14)return true;const S=new Set;for(let a=0;a<8;a++)for(const u of[12,26])for(const b of W.bNear(P.x+Math.cos(a*.785)*u,P.z+Math.sin(a*.785)*u))if(!b.lo&&b.h>=2.6&&Math.hypot(b.x-P.x,b.z-P.z)<45)S.add(b);return S.size>=(CH.mah?1:3)};
  const make=()=>{const m=makeCar(A.length%2?'malibu':'gentra',0xf4f5f3,{police:true});m.visible=false;scene.add(m);const q={m,on:0,x:9999,z:9999,h:0,v:0,y:0,e:0,len:4.5,so:1,cp:1,id:undefined,rt:rand(),path:[],st:0,sw:rand()*6};A.push(q);return q};
  for(let i=0;i<N;i++)make();
  const put=(q,x,z,h,v)=>{Object.assign(q,{on:1,x,z,h,v,y:0,e:0,st:0,tq:0,oz:0,pt:1.2,px:x,pz:z,path:[],mode:'tr',k:0,rt:0,sh:0});q.ket=q.pat=0;q.mz=null;q.m.visible=true;q.m.position.set(x,.02,z);q.m.rotation.y=-h};
  const off=q=>{q.on=q.ket=q.pat=0;q.x=q.z=9999;q.v=0;q.m.visible=false};
  CH.start=(post,tez)=>{const j=CH.joy;CH.joy=null;CH.on=true;CH.yoq=CH.mah=false;CH.mt=0;CH.tg=0;CH.xn=CH.xs=CH.t=CH.hid=CH.yt=CH.kt=CH.ko=0;CH.oxir=[P.x,P.z];CH.want=1;CH.n=0;CH.maxn=1;CH.L=[];CH.nt=0;for(const q of A)off(q);if(j)put(A[0],j.x,j.z,j.h,j.v);else if(post)put(A[0],post.x,post.z,post.h,3);else spawn(A[0]);if(tez){CH.t=K.yan;spawn(A[1])}snd.siren(1)};
  CH.end=()=>{CH.on=false;for(const q of A)off(q);snd.siren(0)};
  // Ekipaj o'yinchini ko'rib turibdimi: 45 m gacha doim, 150 m gacha orada bino bo'lmasa. Qidirayotganda oldini 125 m, yon va orqasini 60 m gacha ko'radi, bino ortidagini yaqindan ham ko'rmaydi. Mahalla ichidagini 48 m dan, qidirayotganda 17 m dan ko'radi
  const kor=q=>{const dx=P.x-q.x,dz=P.z-q.z,D=Math.hypot(dx,dz);if(D<(CH.mah?CH.yoq?8:16:CH.yoq?14:45))return true;if(D>(CH.mah?CH.yoq?17:48:CH.yoq?125:150)||CH.yoq&&D>60&&(dx*Math.cos(q.h)+dz*Math.sin(q.h))/D<.42)return false;for(let u=8;u<D-5;u+=6){const x=q.x+dx*u/D,z=q.z+dz*u/D;for(const b of W.bNear(x,z)){if(b.lo||b.h<2.6||(b.y0||0)>1.5)continue;const X=x-b.x,Z=z-b.z;if(Math.abs(X*b.c-Z*b.s)<b.w&&Math.abs(X*b.s+Z*b.c)<b.d)return false}}return true};
  const yol=(q,x,z)=>{const r=route(q.x,q.z,x,z);q.path=r.p.map((p,k,a)=>{const n=a[Math.min(k+1,a.length-1)],o=a[Math.max(0,k-1)],l=Math.hypot(n[0]-o[0],n[1]-o[1])||1,R=near(p[0],p[1]).r,w=R&&!R.one&&!R.lk?R.hw*.42:0;return[p[0]-(n[1]-o[1])/l*w,p[1]+(n[0]-o[0])/l*w]})};
  // qidiruv manzili: yangi xabarda juft ekipajlar aytilgan joyga, toqlari qochgan tomonga boradi. Keyin atrofdagi ko'chalarni bo'lishib qidiradi, vaqt o'tgan sari kengroq. Ketayotgani o'yinchidan uzoqlashadi
  const manzil=(q,i)=>{if(q.pat)return[P.x+P.vx*6,P.z+P.vz*6];if(!q.ket&&q.yangi){q.yangi=0;q.tez=1;return i%2?CH.tax:CH.oxir}q.tez=0;const R=q.ket?420:Math.min(260,120+CH.xs*5),[x,z]=q.ket?[q.x,q.z]:CH.oxir;let b=null,bs=-1;for(const n of katta()){const d=Math.hypot(n.x-x,n.z-z);if(d>R||d<30)continue;let s=q.ket?Math.hypot(n.x-P.x,n.z-P.z):R*(.3+rand());if(!q.ket){if(Math.hypot(n.x-q.x,n.z-q.z)<50)continue;for(const o of A)if(o!=q&&o.on&&o.mz)s=Math.min(s,R*.2+Math.hypot(o.mz[0]-n.x,o.mz[1]-n.z))}if(s>bs){bs=s;b=n}}return b?[b.x,b.z]:q.ket?null:CH.oxir};
  // yangi xabar: hamma ekipaj manzilini almashtiradi, uzoqda qolib ketgani ko'rinmaydigan yaqin ko'chadan chiqadi
  const xabar=()=>{CH.xs=0;let k=0;for(const q of A)if(q.on){if(Math.hypot(q.x-P.x,q.z-P.z)>S.uz&&spawn(q))k++;q.path=[];q.mz=null;q.yangi=1;q.mt=0}};
  // ko'rinmaydigan joydan, yo'l ustidan chiqadi
  function spawn(q){const c=cam(),uz=CH.yoq||!CH.on,vp=Math.hypot(P.vx,P.vz);
    // ko'pincha iz ustidan, orqadan yetib keladi
    if(!uz&&(CH.sc=(CH.sc||0)+1)%4){const I=CH.L;let u=0;for(let k=I.length-1;k>0;k--){u+=Math.hypot(I[k][0]-I[k-1][0],I[k][1]-I[k-1][1]);if(u>K.iz+(CH.sc%3)*16){const[x,z]=I[k-1],dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz)||1;if((dx*c[0]+dz*c[1])/d>.2&&d<150||d<38||A.some(o=>o.on&&Math.hypot(o.x-x,o.z-z)<9))continue;for(const o of cars)if(!o.off&&!o.bus&&Math.hypot(o.x-x,o.z-z)<8)G.free(o);put(q,x,z,Math.atan2(I[k][1]-z,I[k][0]-x),Math.max(13,vp+3));q.y=q.e=0;const E=elev(x,z,P.e||0);if(E)q.y=q.e=E.h;return true}}}let b=null,bs=1e9;for(const n of katta()){const dx=n.x-P.x,dz=n.z-P.z;if(Math.abs(dx)>400||Math.abs(dz)>400)continue;const d=Math.hypot(dx,dz);if(d<(uz?170:75)||d>(uz?400:280))continue;const vis=(dx*c[0]+dz*c[1])/(d||1)>.45&&d<190;if(vis)continue;const s=Math.abs(d-(uz?200:95))+rand()*40;if(s>=bs)continue;if(cars.some(o=>!o.off&&Math.hypot(o.x-n.x,o.z-n.z)<9)||A.some(o=>o.on&&Math.hypot(o.x-n.x,o.z-n.z)<14))continue;bs=s;b=n}
    if(!b)return false;const p=at(b.r,b.s,b.r.one?0:b.r.hw*.4),h=Math.atan2(p.dz,p.dx),d=Math.atan2(P.z-p.z,P.x-p.x),f=b.r.one||Math.cos(h-d)>0?h:h+Math.PI;put(q,p.x,p.z,f,12);return true}
  const SL=[[-7.2,0],[-4.4,-2.9],[-4.4,2.9],[-12.5,-1.2],[-13,2.2],[-19,0]],BX=[[-6.4,.2],[4.9,-3.3],[-3.6,-3.9],[4.6,3.6],[-8.5,3.6],[-12,0]];
  function step(q,i,dt){const dx=P.x-q.x,dz=P.z-q.z,D=Math.hypot(dx,dz),vp=Math.hypot(P.vx,P.vz),L=CH.L,pc=Math.cos(P.h),ps=Math.sin(P.h);
    let tx=P.x,tz=P.z,want;const slow=vp<7,S=(slow?BX:SL)[i%6];
    // yaqin: joyiga boradi; uzoqroq: izdan; juda uzoq: yo'ldan
    const izsiz=CH.yoq||q.ket||q.pat,direct=!izsiz&&D<(slow?22:30)&&Math.abs((P.e||0)-q.e)<1;
    if(direct){tx=P.x+pc*S[0]-ps*S[1];tz=P.z+ps*S[0]+pc*S[1];if(near(tx,tz).d>1.6){tx=P.x-pc*(7+i*5.5);tz=P.z-ps*(7+i*5.5)}q.path.length=0;const f=(tx-q.x)*pc+(tz-q.z)*ps;want=clamp((P.v<-1?0:vp)+f*.95,0,46);const dd=Math.hypot(tx-q.x,tz-q.z);if(dd<2.2&&slow)want=0;else if(slow&&dd>2.2)want=Math.max(want,Math.min(9,dd*1.1))}
    else if(izsiz){// qidiruv yoki tarqalish
      if((q.mt=(q.mt||0)-dt)<0&&CH.rb<=0){const m=manzil(q,i);CH.rb=.2;q.mt=1;if(m){q.mz=m;q.mt=q.ket?60:q.pat?5:22+rand()*10;yol(q,...m)}}
      const Q=q.path;while(Q.length>1&&Math.hypot(Q[0][0]-q.x,Q[0][1]-q.z)<6+q.v*.35)Q.shift();if(Q.length){tx=Q[0][0];tz=Q[0][1]}else{tx=q.x+Math.cos(q.h)*9;tz=q.z+Math.sin(q.h)*9}want=q.ket?13:q.pat?D>110?24:13:q.tez?27:19;if(Q.length<2&&Math.hypot(tx-q.x,tz-q.z)<12||!Q.length){want=Q.length?7:0;q.mt=Math.min(q.mt,.4)}}
    else{// iz
      let b=-1,bd=52*52;for(let k=L.length-1;k>=0;k-=2){const e=(L[k][0]-q.x)**2+(L[k][1]-q.z)**2;if(e<bd){bd=e;b=k}}
      if(b>=0&&(D<230||L.length>12)){const la=Math.min(L.length-1,b+2+(q.v*.32|0));tx=L[la][0];tz=L[la][1];q.path.length=0;if(la==L.length-1){tx=P.x;tz=P.z}}
      else{if((q.rt-=dt)<0&&CH.rb<=0){CH.rb=.45;q.rt=2.2+rand();yol(q,P.x+P.vx*2,P.z+P.vz*2)}
        const Q=q.path;while(Q.length>1&&Math.hypot(Q[0][0]-q.x,Q[0][1]-q.z)<6+q.v*.35)Q.shift();if(Q.length){tx=Q[0][0];tz=Q[0][1]}}
      want=Math.min(46,Math.max(17,vp+clamp((D-14)*.24,2,K.ol)))}
    // mahalla ichida tor ko'chalarda orqada qolib ketadi: burilib-burilib ketgan o'yinchini yo'qotadi
    if(CH.mah&&!izsiz&&vp>5)want=Math.min(want,Math.max(6,vp*(D<30?.5:.62)));
    // yo'ldagi mashinalarni aylanib o'tadi
    const c=Math.cos(q.h),s=Math.sin(q.h);let dg=0;for(const o of cars){if(o.off||Math.abs(o.x-q.x)>26||Math.abs(o.z-q.z)>26||Math.abs((o.y||0)-q.e)>1.5)continue;const X=o.x-q.x,Z=o.z-q.z,f=X*c+Z*s,l=-X*s+Z*c;if(f>0&&f<6+q.v*.7&&Math.abs(l)<2.3){dg+=(l>0?-1:1)*(1-f/(7+q.v*.7))*1.5;if(f<7&&Math.abs(l)<1.6)want=Math.min(want,Math.max(6,o.v+4))}if(Math.hypot(X,Z)<2.9){o.hit=Math.max(o.hit||0,1.1);o.haz=6;o.to=clamp((o.o||0)+(l>0?.9:-.9),-1.6,2.4);q.v*=1-1.6*dt;q.x-=X*dt*2.2;q.z-=Z*dt*2.2}}
    // boshqa o'yinchilarning mashinalari: chetlab o'tadi, sig'masa orqasida sekinlashadi
    for(const o of CH.D){const X=o.x-q.x,Z=o.z-q.z;if(Math.abs(X)>26||Math.abs(Z)>26)continue;const f=X*c+Z*s,l=-X*s+Z*c;if(f>0&&f<6+q.v*.7&&Math.abs(l)<2.4){dg+=(l>0?-1:1)*(1-f/(7+q.v*.7))*1.6;if(f<8&&Math.abs(l)<1.7)want=Math.min(want,Math.max(3,o.v+3))}}
    let h=Math.atan2(tz-q.z,tx-q.x)+clamp(dg,-.55,.55);let dh=Math.atan2(Math.sin(h-q.h),Math.cos(h-q.h));if(direct&&slow&&want<.5)dh=Math.atan2(Math.sin(P.h-q.h),Math.cos(P.h-q.h))*.0;
    if(Math.abs(dh)>.45)want=Math.min(want,Math.max(6.5,24-Math.abs(dh)*15));
    q.v+=clamp(want-q.v,-dt*11,dt*(q.v<12?7:4.6));const yr=clamp(dh*3.4,-1,1)*Math.min(2.3,10.5/Math.max(4.6,q.v))*Math.min(1,q.v/2.5);q.yw=(q.yw||0)+(yr-(q.yw||0))*Math.min(1,dt*8);q.h+=q.yw*dt;q.x+=Math.cos(q.h)*q.v*dt;q.z+=Math.sin(q.h)*q.v*dt;
    for(const o of A)if(o!=q&&o.on){const X=q.x-o.x,Z=q.z-o.z,d=Math.hypot(X,Z);if(d<3.5&&d>.01){q.x+=X/d*(3.5-d)*.5;q.z+=Z/d*(3.5-d)*.5}}
    // ichidan o'tib ketmaydi
    for(const o of CH.D){if(Math.abs(o.x-q.x)>7||Math.abs(o.z-q.z)>7)continue;const r=obb(q.x,q.z,q.h,2.3,.85,o.x,o.z,o.h,o.l,o.w);if(!r||r[2]>1.6)continue;q.x+=r[0]*r[2];q.z+=r[1]*r[2];const k=Math.cos(q.h)*r[0]+Math.sin(q.h)*r[1];if(k<0)q.v*=Math.max(0,1+k)}
    // devorlar
    for(const f of[1.3,-1.3]){const X=q.x+Math.cos(q.h)*f,Z=q.z+Math.sin(q.h)*f;for(const b of W.bNear(X,Z)){if(q.e>1.5&&b.h<q.e+.6||q.e<-2.5&&!b.ost||q.oz>0&&b.h<1.1)continue;const u0=X-b.x,v0=Z-b.z,u=u0*b.c-v0*b.s,v=u0*b.s+v0*b.c,a=b.w+.95-Math.abs(u),k=b.d+.95-Math.abs(v);if(a>0&&k>0){const e=a<k?[Math.sign(u)*a,0]:[0,Math.sign(v)*k];q.x+=e[0]*b.c+e[1]*b.s;q.z+=-e[0]*b.s+e[1]*b.c;q.v*=1-Math.min(.5,dt*3)}}}
    const E=elev(q.x,q.z,q.e);q.e=E?E.h:0;const gy=E&&Math.abs(E.h)>.03?E.h:Math.max(.01,W.yo(q.x,q.z))+W.tp(q.x,q.z);q.y+=(gy-q.y)*Math.min(1,dt*12);
    // sekin sudralib turib qolgani ham tiqilgan hisoblanadi: past panjara bo'lsa ustidan o'tib ketadi, bo'lmasa boshqa joydan chiqadi
    q.oz=(q.oz||0)-dt;if((q.pt=(q.pt||0)-dt)<0){q.pt=1.2;const u=Math.hypot(q.x-(q.px??1e9),q.z-q.pz);q.px=q.x;q.pz=q.z;q.tq=u<3.4&&D>18&&(vp>3||D>40)&&want>2?(q.tq||0)+1:0;if(q.tq>=2)q.oz=1.6}
    if((q.v<1.4||q.tq>2)&&D>18)q.st+=dt;else q.st=Math.max(0,q.st-dt);if(q.ket){if(q.st>5)q.kd=0}else if(izsiz){if(q.st>5&&D>70){q.st=0;q.mt=0;spawn(q)}}else{q.uz=D>210&&L.length>30||q.st>3.5||D>420?(q.uz||0)+dt:0;if(q.uz>K.kut){q.uz=0;if(!spawn(q))off(q)}}
    setObj(q.m,q.x,q.y,q.z,q.h);if(E&&Math.abs(E.h)>.05){q.m.rotation.order='YXZ';q.m.rotation.z=Math.atan(E.g*(c*E.p.dx+s*E.p.dz))}else if(!q.m.userData.qy)q.m.rotation.z=0;
    const R=q.m.userData;if(R.body){R.body.rotation.x=clamp(-q.yw*q.v*.0095,-.08,.08)}R.lights(U.night.value>0,want<q.v-2,0,0);return D}
  CH.bars=(m,ph)=>{const k=(performance.now()/1000*2.6+ph)%1;m.userData.bar?.forEach((b,i)=>b.emissiveIntensity=(k<.5)==(i==0)&&(k*8%1)<.6?14:.2)};
  CH.step=dt=>{if(!CH.on)return null;CH.D=G.dost?.()||[];CH.t+=dt;CH.rb=(CH.rb||0)-dt;const L=CH.L,l=L[L.length-1];if(!CH.yoq&&(!l||Math.hypot(P.x-l[0],P.z-l[1])>2.6)){L.push([P.x,P.z]);if(L.length>420)L.splice(0,60)}
    // vaqt o'tgan sari ekipaj ko'payadi
    if((CH.mt-=dt)<0){CH.mt=.4;CH.mah=mahalla()}CH.want=Math.min(N,1+Math.floor(CH.t/K.yan));let n=0,m=1e9;for(let i=0;i<N;i++){const q=A[i];if(!q.on){if(i<CH.want&&(CH.nt-=dt)<0){CH.nt=.7;if(spawn(q)&&i>=CH.maxn){CH.maxn=i+1;CH.news=i+1}}if(!q.on)continue}n++;m=Math.min(m,step(q,i,dt));CH.bars(q.m,i*.17)}CH.n=n;CH.d=m;
    // 2,5 soniya hech kim ko'rmasa, yashiringan hisoblanadi. Yana ko'rinib qolsa, quvish o'sha joydan davom etadi, sanoq esa to'xtab turadi
    if((CH.kt-=dt)<0){CH.kt=.25;const k=A.some(q=>q.on&&kor(q));/* birinchi ekipaj yetib kelmaguncha yo'qotgan hisoblanmaydi */if(m<65||CH.t>30)CH.tg=1;if(k||!CH.tg){CH.ko=1;CH.yt=0;CH.oxir=[P.x,P.z];CH.vx=P.vx;CH.vz=P.vz;if(CH.yoq){CH.yoq=false;CH.L=[];for(const q of A){q.path=[];q.mz=null;q.rt=q.mt=0}}}else if(CH.ko){CH.yt+=.25;if(CH.yt>=K.yt&&!CH.yoq){CH.yoq=true;CH.jim=0;CH.xt=S.xab[0];CH.tax=[CH.oxir[0]+CH.vx*7,CH.oxir[1]+CH.vz*7];xabar()}}}
    if(CH.yoq){CH.xs+=dt;CH.jim=Math.hypot(P.vx,P.vz)<1.5?CH.jim+dt:0;if((CH.xt-=dt)<0){CH.xt=S.xab[1]+rand()*S.xab[2];CH.xn++;const u=rand()*6.283,m=S.xato[0]+rand()*S.xato[1]+Math.min(S.jim,CH.jim*3)+(CH.mah?90:0);CH.oxir=[P.x+Math.cos(u)*m,P.z+Math.sin(u)*m];CH.tax=[P.x+P.vx*6-Math.cos(u)*m,P.z+P.vz*6-Math.sin(u)*m];xabar()}}
    if(CH.yoq)CH.hid+=dt;const v=clamp(1-m/170,.08,1);snd.sirenVol(v);{const D=A.filter(q=>q.on).map(q=>Math.hypot(q.x-P.x,q.z-P.z)).sort((a,b)=>a-b);snd.siren2(D.length>1?clamp(1-D[1]/170,0,1)*.7:0)}return m};
  // Voz kechish: chiroq va sirena o'chadi, ekipajlar birin-ketin, ko'zga tashlanmay yo'qoladi
  CH.ket=()=>{CH.on=CH.yoq=false;snd.siren(0);let k=0;for(const q of A)if(q.on){q.ket=1;q.kd=2+k++*3.5;q.mt=0;q.path=[];q.m.userData.bar?.forEach(b=>b.emissiveIntensity=.1)}};
  CH.tarqal=dt=>{if(CH.on||!A.some(q=>q.ket))return 0;CH.D=G.dost?.()||[];CH.rb=(CH.rb||0)-dt;const c=cam();let n=0;A.forEach((q,i)=>{if(!q.ket)return;const D=step(q,i,dt);if(!q.on)return;q.kd-=dt;const dx=q.x-P.x,dz=q.z-P.z;if(q.kd<0&&(D>190||(dx*c[0]+dz*c[1])/(D||1)<.2&&D>25))off(q);else n++});return n};
  // Patrul: migalka yoki sirena bilan yurgan o'yinchiga yaqin ko'chadan oddiy YPX mashinasi chiqib keladi. Ko'rib qolsa, joyini qaytaradi va quvish o'shandan boshlanadi
  CH.patrul=dt=>{if(CH.on||A.some(q=>q.ket))return null;const q=A[0];CH.rb=(CH.rb||0)-dt;if(!q.pat){if((CH.pk=(CH.pk||0)-dt)>0)return null;if(!spawn(q)){CH.pk=1.5;return null}q.pat=1;q.pv=0;q.mt=0;q.m.userData.bar?.forEach(b=>b.emissiveIntensity=.1)}CH.D=G.dost?.()||[];CH.mah=mahalla();const D=step(q,0,dt);if((q.pv+=dt)>50||D>430||q.pv>7&&D>300){off(q);return 0}return D<80&&kor(q)?{x:q.x,z:q.z,h:q.h,v:q.v}:null};
  CH.patBos=()=>{if(A[0].pat)off(A[0])};
  // qurshash: mashinalar o'yinchi atrofiga joylashadi. Birinchisi (dpc) alohida turadi
  CH.ring=sig=>{const c=Math.cos(P.h),s=Math.sin(P.h),Q=[[6.4,-.7,2.55],[5.6,4.0,-2.3],[-9.6,4.3,.35],[-16.5,.4,.1],[10.5,2.4,2.9],[-22.5,.3,0],[13,-1.2,3.0]];let k=0;for(const q of A){let ok=0;while(q.on&&k<Q.length&&!ok){const p=Q[k++],x=P.x+c*p[0]-s*p[1],z=P.z+s*p[0]+c*p[1],h=P.h+p[2];if(!sig(x,z,h,2.5))continue;ok=1;q.x=x;q.z=z;q.h=h;q.v=0;q.fx=1;const y=Math.max(.01,W.yo(x,z))+W.tp(x,z);q.m.visible=true;q.m.rotation.z=0;setObj(q.m,x,y,z,q.h)}if(ok)continue;q.on=0;q.x=q.z=9999;q.m.visible=false}CH.on=false};
  CH.still=()=>{A.forEach((q,i)=>{if(q.on)CH.bars(q.m,i*.17)})};CH.clear=()=>{for(const q of A)off(q)};
  return CH}
