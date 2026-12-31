// Zapravkadagi tartib: navbatsiz kirgan o'yinchiga kutib turgan haydovchilar urishib beradi. Shoxobcha xodimlari ham shu yerda.
import {clamp} from './util.js';
const ich=(s,x,z)=>{const c=Math.cos(s.a),n=Math.sin(s.a),dx=x-s.x,dz=z-s.z;return[dx*c-dz*n,dx*n+dz*c]};
// shoxobcha hovlisi va quyish joyi (mahalliy o'qlar: +z yo'l tomon, mashinalar +x dan kiradi; HOV dagi ikkinchi son yo'l chetidan hisoblanadi)
const HOV={metan:[33.5,2.2,-14],fuel:[18.6,2.2,-6.4]},QUY={metan:[13,11,-11],fuel:[7.5,9.4,-6]},bor=(q,X,Z)=>Math.abs(X)<q[0]&&Z<q[1]&&Z>q[2],hovli=(s,X,Z)=>{const q=HOV[s.t];return Math.abs(X)<q[0]&&Z<s.yo.ze-q[1]&&Z>q[2]};
// l yo'lida (x,z) nuqtaga eng yaqin joy: [yo'l boshidan masofa, yon masofa, yo'nalish]
export function yolda(p,x,z){let b=1e9,k=0;for(let i=0;i<p.q.length;i+=3){const d=(p.q[i][0]-x)**2+(p.q[i][1]-z)**2;if(d<b){b=d;k=i}}for(let i=Math.max(0,k-3);i<=Math.min(p.q.length-1,k+3);i++){const d=(p.q[i][0]-x)**2+(p.q[i][1]-z)**2;if(d<b){b=d;k=i}}
  const a=p.q[Math.max(0,k-1)],c=p.q[Math.min(p.q.length-1,k+1)];return[k*p.st,Math.sqrt(b),Math.atan2(c[1]-a[1],c[0]-a[0])]}
export function makeNavbat({VIS,P,F,dost,OV,gapir,gapda,gaplar,ishla,scene,makePerson,setObj,goTo,turnTo,skin,low,touch,rand}){
  const ST=VIS.S.filter(T=>HOV[T.s.t]),X={T:null,kj:null,nv:0,ay:0,ot:0,t0:0,n:0,son:0},DM=new Map;let tk=0,pre=null;
  const kutgan=T=>VIS.A.filter(a=>a.T==T&&a.st=='in'&&a.kt);
  // o'yinchi turgan qator: eng yaqin yo'l, yo'nalishi ham mos bo'lsa
  const qator=(T,q)=>{let b=null;for(const l of T.lanes){const y=yolda(l.p,q.x,q.z);if(y[1]<2.7&&Math.cos(y[2]-q.h)>.25&&(!b||y[1]<b.d-.05))b={l,u:y[0],d:y[1]}}return b};
  /* ---- o'zimizning mashina: kimdan keyin kelgani aniq hisoblanadi ---- */
  function tekshir(T,h){const Q=qator(T,P),K=kutgan(T),[LX,LZ]=ich(T.s,P.x,P.z),ichda=hovli(T.s,LX,LZ),quy=bor(QUY[T.s.t],LX,LZ);
    // navbatga turdi: oldida mashina bor (yoki navbat umuman yo'q)
    if(Q&&X.kj===null){const tash=Q.u<Q.l.gate,old=VIS.A.some(a=>a.T==T&&a.st=='in'&&a.u>Q.u&&a.u-Q.u<17&&(a.l==Q.l||tash&&a.u<a.l.gate+3)),bosh=tash?!K.some(a=>a.u<a.l.gate):!K.some(a=>a.u<a.l.gate||a.l==Q.l);if((old||bosh)&&!K.some(a=>a.u<Q.u-1&&(a.l==Q.l||a.u<a.l.gate)))X.kj=VIS.V.t}
    // nv: oldidagi mashina ortida rostdan kutgan vaqti
    if(Q&&Math.abs(P.v)<1.6&&Q.u<Q.l.bay[0]-3&&VIS.A.some(a=>a.T==T&&a.st!='out'&&a.l==Q.l&&a.u>Q.u&&a.u-Q.u<12))X.nv+=h;
    if(!Q&&!ichda){if(++X.ot>24){X.kj=null;X.nv=0}}else X.ot=0;
    if(!ichda)return[];
    // undan oldin kelib, hali ham kutayotganlar. Oxirgi shart: hech kimning ortida turmay, to'g'ri quyish joyiga kirgan
    const E=K.filter(a=>(X.kj===null||a.kj<X.kj)&&(a.u<a.l.gate-1.5||(Q?Q.l==a.l&&Q.u>a.u+2:quy&&(X.kj===null||LX<ich(T.s,a.x,a.z)[0]-2))));if(!E.length&&quy&&X.nv<2.5){const N=K.filter(a=>a.v<.4&&LX<ich(T.s,a.x,a.z)[0]-2);if(N.length>1)return N}return E}
  /* ---- boshqa o'yinchi: navbatda sekin yurgan yoki to'xtagan bo'lsa, navbat bilan kirgan ---- */
  function boshqa(T,p,q,dt){let e=DM.get(p);if(!e)DM.set(p,e={x:q.x,z:q.z,s:0,t:-99});const v=Math.hypot(q.x-e.x,q.z-e.z)/dt;e.x=q.x;e.z=q.z;if(v>45)return[];const[LX,LZ]=ich(T.s,q.x,q.z),uz=Math.hypot(LX,LZ)>150;if(uz){e.s=0;return[]}
    const Q=qator(T,q);if(Q&&v<1.6&&Q.u<Q.l.bay[0]-3)e.s+=dt;if(e.s>3.5||!hovli(T.s,LX,LZ))return[];let K=kutgan(T).filter(a=>a.u<a.l.gate-1.5||Q&&Q.l==a.l&&Q.u>a.u+2);if(!K.length&&bor(QUY[T.s.t],LX,LZ)){K=kutgan(T).filter(a=>a.v<.4&&LX<ich(T.s,a.x,a.z)[0]-2);if(K.length<2)K=[]}if(!K.length||VIS.V.t-e.t<60)return[];e.t=VIS.V.t;return K}
  // yaqin turgan haydovchilar birin-ketin gapiradi, har biri o'z ovozi va o'z joyidan. Navbatda bir kishi bo'lsa, quyayotganlar ham qo'shiladi
  function urish(K,q,n){const ya=l=>l.map(a=>[Math.hypot(a.x-q.x,a.z-q.z),a]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]),Y=[...ya(K),...ya(VIS.A.filter(a=>a.T==K[0].T&&a.st=='bay'))],L=X.son++%2?[1,0,3]:[0,1,2];L.slice(0,n).forEach((g,i)=>{const a=Y[Math.min(i,Y.length-1)];gapir([gaplar[g]],{add:i,at:[a.x,a.z],g:.12,jim:1})})}
  const tick=dt=>{odamlar(dt);if((tk-=dt)>0)return;const h=.15-tk;tk=.15;if(!ishla()){X.ay=0;return}
    const M=F.on?F:P;let T=null,d=1e9;for(const q of ST){const e=Math.hypot(q.x-M.x,q.z-M.z);if(e<d){d=e;T=q}}if(!T||!T.on||d>170){X.T=null;X.kj=null;X.n=0;X.ay=0;return}
    if(T!=X.T){X.T=T;X.kj=null;X.nv=0;X.ay=0;X.n=0;X.ot=0;DM.clear()}if(pre!=T&&d<110&&OV.ok()){pre=T;OV.pre(gaplar)}
    if(!F.on){const K=tekshir(T,h);if(K.length){X.ay+=h;if(X.ay>.45&&!gapda()&&(!X.n||X.n<3&&VIS.V.t-X.t0>22)){urish(K,P,X.n?1:3);X.n++;X.t0=VIS.V.t;return}}else X.ay=0;if(!K.length&&d>75)X.n=0}else X.ay=0
    for(const p of dost()){const K=boshqa(T,p.p,p,h);if(K.length&&d<70&&!gapda()){urish(K,p,2);break}}};

  /* ---------- xodimlar: biri kirishda mashinalarni yo'naltiradi, qolganlari quyish joylarida ishlaydi ---------- */
  const N=low?2:touch?3:5,O=[...Array(N)].map((_,i)=>{const m=makePerson({top:'#e0561b',pants:'#1f2632',skin:skin[i%skin.length],hat:i==1});m.visible=false;scene.add(m);return{m,i,w:[0,0,0],st:'bosh',t:rand()*4,y:[]}});let OT=null,ot=0;
  // orolchalar: [z, o'tish joyi x, yonidagi qatorlar]
  const ORL={metan:[[5.4,3],[-.2,3],[-5.8,3]],fuel:[[4.05,.4],[-.95,.4]]},KIR=s=>s.t=='metan'?[24.2,s.yo.ze-5]:[9.6,s.yo.ze-4.8];
  const L=(s,x,z)=>[s.x+x*Math.cos(s.a)+z*Math.sin(s.a),s.z-x*Math.sin(s.a)+z*Math.cos(s.a)],yon=(s,h)=>h-s.a;
  function joylash(T){OT=T;const E=ORL[T.s.t];for(const o of O){o.m.visible=true;o.y.length=0;o.a=null;o.st='kut';o.t=1+rand()*3;if(!o.i){const[x,z]=KIR(T.s);o.lx=x;o.lz=z;o.lh=0}else{o.or=E[(o.i-1)%E.length];o.bn=o.i-1>=E.length?-1:1;o.lx=o.or[1]-o.bn*3.2;o.lz=o.or[0]+o.bn*1.15;o.lh=o.bn>0?Math.PI/2:-Math.PI/2}const p=L(T.s,o.lx,o.lz);o.w=[p[0],p[1],yon(T.s,o.lh)]}}
  // orol chetidan yurish: narigi betiga faqat ochiq joydan o'tadi
  const yoz=(o,x,z)=>{const[oz,ox]=o.or;o.y=Math.sign(z-oz)==Math.sign(o.lz-oz)?[[x,z]]:[[ox,o.lz],[ox,z],[x,z]]};
  function odamlar(dt){const M=F.on?F:P;if((ot-=dt)<0){ot=.6;let T=null,d=low?80:120;for(const q of ST){const e=Math.hypot(q.x-M.x,q.z-M.z);if(e<d){d=e;T=q}}if(T!=OT){if(T)joylash(T);else{OT=null;for(const o of O)o.m.visible=false}}}
    if(!OT)return;const s=OT.s;for(const o of O){const U=o.m.userData;o.t-=dt;
      // o'yinchi mashinasi ustiga kelsa, chetga chiqadi
      if(!F.on){const dx=o.w[0]-P.x,dz=o.w[1]-P.z,c=Math.cos(P.h),k=Math.sin(P.h),f=dx*c+dz*k,l=-dx*k+dz*c;if(Math.abs(f)<3&&Math.abs(l)<1.5){const e=(l<0?-1:1)*(1.5-Math.abs(l));o.w[0]+=-k*e;o.w[1]+=c*e;const q=ich(s,o.w[0],o.w[1]);o.lx=q[0];o.lz=q[1]}}
      if(!o.i){// kirishdagi: qo'li bilan yo'l ko'rsatadi
        const[x,z]=KIR(s),p=L(s,x,z);if(!goTo(o.m,o.w,p[0],p[1],1.3,dt,'walk',.02))continue;o.lx=x;o.lz=z;const a=VIS.A.find(a=>a.T==OT&&a.st=='in'&&a.v>.6&&Math.hypot(a.x-o.w[0],a.z-o.w[1])<17);turnTo(o.w,a?Math.atan2(a.z-o.w[1],a.x-o.w[0]):yon(s,.35),dt,4);setObj(o.m,o.w[0],.02,o.w[1],o.w[2]);U.pose(a?(o.t%6>3?'point':'stop'):o.t%17>12?'phone':'idle',0,dt);if(o.t<-900)o.t=0;continue}
      if(o.y.length){const p=L(s,...o.y[0]);if(goTo(o.m,o.w,p[0],p[1],1.35,dt,'walk',.02)){[o.lx,o.lz]=o.y.shift()}continue}
      if(o.a&&(o.a.st!='bay'||!VIS.A.includes(o.a)))o.a=null;
      if(o.a){// mashina yonida: shlangni ulaydi, keyin chek yozadi
        o.q+=dt;const h=Math.atan2(o.a.z-o.w[1],o.a.x-o.w[0]);turnTo(o.w,h,dt,6);setObj(o.m,o.w[0],.02,o.w[1],o.w[2]);U.pose(o.q<5?'hold':o.q%11<4?'write':o.q%11<6?'point':'idle',0,dt);if(o.q>9+o.i*2){o.ox=o.a;o.a=null;o.t=1.5+rand()*3}continue}
      turnTo(o.w,yon(s,o.lz>o.or[0]?-Math.PI/2:Math.PI/2),dt,3);setObj(o.m,o.w[0],.02,o.w[1],o.w[2]);U.pose(o.t<-6&&o.t%14<-9?'phone':'idle',0,dt);
      if(o.t<0){const E=VIS.A.filter(a=>a.T==OT&&a.st=='bay'&&a!=o.ox&&!O.some(q=>q.a==a)).map(a=>[ich(s,a.x,a.z),a]).filter(([q])=>Math.abs(q[1]-o.or[0])<3.6);if(E.length){const[q,a]=E[rand()*E.length|0];o.a=a;o.q=0;yoz(o,clamp(q[0]+1.3,-14,12),o.or[0]+Math.sign(q[1]-o.or[0])*1.12)}else{o.ox=null;o.t=2+rand()*3}}}}
  return{tick,X,O,tekshir,qator}}
