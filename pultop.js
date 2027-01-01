// "Pul topar"da yo'lma-yo'l odam tashish: taksi rejimi shart emas, haydovchi o'z yo'lida ketaveradi.
// Yo'l chetida qo'l ko'targan odam yonida to'xtasa, u minadi; yo'li tugagach, mashina chetda birinchi to'xtaganda tushadi va pulini beradi.
// Gavdalar PAX'dan (oqimdagi mashinalar yo'lovchilari bilan umumiy), belgi esa taksidagi nur: yangi shakl ham, rasm ham qo'shilmaydi.
import {YOLOV,ODAM} from './gaplar.js';
export const ORIN=4,KAM=20000,KOP=45000; // nechta odam sig'adi, yo'l haqi (har bir odamdan)
const YOL=[450,1400],EMAS=[1,4],[y1,am,,y1b]=YOLOV.e; // arzon va qimmat yo'l necha metr; PAX'dagi ayollar
const GAP={ayol:[ODAM.a[0].say[0],ODAM.a[0].say[2],ODAM.a[1].say[2]],amaki:[am,YOLOV.gap[2]],yigit:[y1,y1b,YOLOV.gap[0],YOLOV.gap[1]]};
export function makePulTop(G){
  const{P,F,J,Y,D,Q,WS,OF,JM,W,PAX,mk,near,at,project,roads,inJ,free,setObj,YB,Lp,openDoor,doorAt,goTo,seat,money,save,snd,fmt,toast,gapir,gapda,SAH}=G;
  // w: yo'lda kutayotgan odam, L: mashinadagilar, A: tushib ketayotganlar, t: keyingi odamgacha (s), otdi: ketma-ket nechta odam yonidan o'tib ketildi
  const S={w:null,L:[],A:[],t:5,otdi:0,px:0,pz:0,piyoda:0,tur:0,sig:0,ayt:0,izoh:0};
  const ishda=()=>G.mode()=='play'&&!J.on&&G.turi()=='damas'&&!save.qam&&!save.sudk&&!OF.on&&!D.hard&&D.st!='parr'&&D.st!='iib'&&!G.jarimada();
  const band=()=>F.on||D.st!='off'||Y.st!='off'||!!Q.st||WS.on||JM.on;
  const jins=i=>EMAS.includes(i)?'ayol':i==2?'amaki':'yigit',ol=i=>{let o=i===undefined?null:PAX[i];if(!o||o.on){const B=PAX.filter((p,k)=>!p.on&&(i===undefined||jins(k)==jins(i)));o=B[Math.random()*B.length|0]}if(o)o.on=1;return o},qoy=o=>{o.on=0;o.m.visible=false};
  const nur=w=>{if(w){mk.position.set(w.x,0,w.z);mk.scale.set(.5,1,.5)}else mk.scale.set(1,1,1);if(w||!J.on)mk.visible=!!w};
  const ketdi=()=>{if(S.w){if(S.w.yur)openDoor(G.car(),'RR',0);qoy(S.w.o);S.w=null}nur(null)};
  // hammasini tozalash: menyu, hibs, mashina almashishi, taksi rejimi
  S.toza=()=>{ketdi();for(const a of S.A)qoy(a.o);S.A=[];S.L=[];S.t=5;S.otdi=S.piyoda=0};
  // oldinda, haydovchi ketayotgan tomonda, o'ng chetda turadigan joy: bino ichida ham, chorrahada ham emas
  function joy(){const c=Math.cos(P.h),s=Math.sin(P.h),n=near(P.x,P.z);for(let k=0;k<14;k++){const r=n.r&&n.d<2&&k<9?n.r:roads[Math.random()*roads.length|0];if(r.lk||!r.name||r.len<70)continue;
      let q;if(r==n.r){const i=project(r,P.x,P.z),a=at(r,i.s);q=i.s+(a.dx*c+a.dz*s>0?1:-1)*(95+Math.random()*130)}else q=20+Math.random()*(r.len-40);if(q<20||q>r.len-20)continue;
      const m=at(r,q,0),dx=m.x-P.x,dz=m.z-P.z,d=Math.hypot(dx,dz);if(d<85||d>240||(dx*c+dz*s)/d<.72)continue;const sd=m.dx*dx+m.dz*dz>0?1:-1;if(r.one&&sd<0)continue;
      const a=at(r,q,sd*(r.hw+1.1)),b=at(r,q,sd*(r.hw-1.6));if(a.e>.02||near(a.x,a.z,r.id).d<3||inJ(a.x,a.z,14)||!free(a.x,a.z,.5)||W.bstops.some(z=>Math.hypot(z.x-a.x,z.z-a.z)<12))continue;
      return{x:b.x,z:b.z,px:a.x,pz:a.z,h:Math.atan2(b.z-a.z,b.x-a.x)}}return null}
  function chiqar(){const q=joy();if(!q)return;const o=ol();if(!o)return;const w=S.w={...q,o,i:PAX.indexOf(o),p:[q.px,q.pz,q.h],yur:0,u:0};setObj(o.m,q.px,YB(q.px,q.pz),q.pz,q.h);o.m.visible=true;nur(w);
    if(!S.izoh){S.izoh=1;toast(`Yo‘l chetida qo‘l ko‘targan odam yonida to‘xtang: har biri ${fmt(KAM)} so‘mdan ${fmt(KOP)} so‘mgacha beradi`)}}
  // eshik oldi. Chap tomondagi odam mashinaning oldidan aylanib o'tadi
  const eshik=()=>{const[a,b]=doorAt(G.car(),'RR');return Lp(a,b+.55)},old=z=>Lp(G.car().userData.S.L/2+.9,z),yon=(x,z)=>-(x-P.x)*Math.sin(P.h)+(z-P.z)*Math.cos(P.h);
  function kutish(dt,yop){const w=S.w,f=(w.x-P.x)*Math.cos(P.h)+(w.z-P.z)*Math.sin(P.h),l=yon(w.px,w.pz),d=Math.hypot(w.x-P.x,w.z-P.z),m=w.o.m;
    if(w.yur&&(yop||Math.abs(P.v)>1.6||d>16)){w.yur=w.u=0;nur(w);openDoor(G.car(),'RR',0);if(d>16){w.p=[w.px,w.pz,w.h]}}
    if(!w.yur){if(goTo(m,w.p,w.px,w.pz,2,dt)){w.p[2]=w.h;setObj(m,w.px,YB(w.px,w.pz),w.pz,w.h);m.userData.pose(d<70?'wave':'idle',0,dt)}
      if(d>330||f<-45){ketdi();S.otdi++;S.t=S.otdi>2?24+Math.random()*20:9+Math.random()*9;return}
      if(!yop&&Math.abs(P.v)<.8&&Math.abs(f)<9&&Math.abs(l)<6.8&&S.L.length<ORIN&&!S.A.some(a=>a.t<1.2)){w.yur=1;nur(null);w.y=l<0?[-1.1,1.1]:[];openDoor(G.car(),'RR')}return}
    if(!w.u){if(w.y.length){const q=old(w.y[0]);if(goTo(m,w.p,q[0],q[1],2.5,dt))w.y.shift();return}const q=eshik();if(!goTo(m,w.p,q[0],q[1],2.4,dt))return}
    w.u+=dt;seat(m,G.car(),P,'RR',Math.min(1,w.u/.85),dt);if(w.u<1)return;
    const haq=Math.round((KAM+Math.random()*(KOP-KAM))/500)*500;S.L.push({i:w.i,haq,x:P.x,z:P.z,yurdi:0,uz:YOL[0]+(haq-KAM)/(KOP-KAM)*(YOL[1]-YOL[0]),tush:0});w.yur=0;openDoor(G.car(),'RR',0);qoy(w.o);S.w=null;nur(null);S.otdi=0;S.t=12+Math.random()*10;
    if(!SAH()&&!gapda()){const g=GAP[jins(w.i)];gapir([g[S.ayt++%g.length]])}}
  // tushadigan odam: mashina yo'l chetida turgan bo'lsa
  const chetda=()=>{const n=near(P.x,P.z);return !inJ(P.x,P.z,6)&&(!n.r||n.d>-4.2)};
  function tushir(){const k=S.L.findIndex(q=>q.tush),q=S.L[k],o=ol(q.i);if(!o&&(S.sig+=.1)<3)return;S.sig=0;S.L.splice(k,1);save.rides++;money(q.haq,'p');snd.cash();toast(`Yo‘lovchi tushdi: +${fmt(q.haq)} so‘m`+(S.L.length?`. Mashinada yana ${S.L.length} kishi bor`:''));
    if(!SAH()&&!gapda()){const g={yigit:YOLOV.tash[0],amaki:YOLOV.tash[1]}[jins(q.i)];if(g)gapir([g])}if(!o)return;
    // yo'lakka chiqib, yo'l bo'ylab orqaga ketadi
    const n=near(P.x,P.z),R=[];if(n.r&&n.d<0){const i=project(n.r,P.x,P.z),sd=i.o<0?-1:1,z=at(n.r,i.s,sd*(n.r.hw+1.3)),c=(z.dx*Math.cos(P.h)+z.dz*Math.sin(P.h))>0?-1:1;if(yon(z.x,z.z)<0)R.push(old(1.1),old(-1.1));R.push([z.x,z.z]);for(const m of[9,18,30]){const a=at(n.r,i.s+c*m,sd*(n.r.hw+1.5));if(!free(a.x,a.z,.4))break;R.push([a.x,a.z])}}else R.push(Lp(-1,3.4));
    o.m.visible=true;S.A.push({o,t:0,w:null,R});openDoor(G.car(),'RR')}
  function ketish(dt){for(let i=S.A.length;i--;){const a=S.A[i],m=a.o.m;a.t+=dt;if(a.t<1.05&&Math.abs(P.v)<1.6||!a.w){a.w=[...seat(m,G.car(),P,'RR',1-Math.min(1,a.t/1),dt),P.h];continue}if(!a.y){a.y=1;if(!S.L.some(q=>q.tush))openDoor(G.car(),'RR',0)}
      const q=a.R[0];if(q){if(goTo(m,a.w,q[0],q[1],1.5,dt))a.R.shift()}else m.userData.pose('idle',0,dt);if(a.t>26||!q&&a.t>5||Math.hypot(a.w[0]-P.x,a.w[1]-P.z)>70){qoy(a.o);S.A.splice(i,1)}}}
  S.tick=dt=>{const dx=P.x-S.px,dz=P.z-S.pz,sur=Math.hypot(dx,dz);S.px=P.x;S.pz=P.z;if(!ishda()){if(S.w||S.L.length||S.A.length)S.toza();return}
    const yop=band();if(S.A.length)ketish(dt);
    if(F.on&&S.L.length){if((S.piyoda+=dt)>90){S.L=[];S.piyoda=0;toast('Yo‘lovchilar sizni kutmay, tushib ketishdi')}}else S.piyoda=0;
    // mashina sahnada ko'chirilsa (evakuator, boshlash joyi), bu masofa yo'lovchining yo'liga qo'shilmaydi
    for(const q of S.L){if(sur>6){q.x+=dx;q.z+=dz;continue}q.yurdi+=sur;if(q.tush){if(q.yurdi-q.tush>400&&!yop){q.tush=q.yurdi;S.eslat()}continue}q.qoldi=Math.max(0,Math.min(q.uz-Math.hypot(P.x-q.x,P.z-q.z),q.uz*1.7-q.yurdi));if(!q.qoldi&&!yop){q.tush=q.yurdi;S.eslat()}}
    const tur=!yop&&Math.abs(P.v)<.8;S.tur=tur?S.tur+dt:0;
    if(S.tur>.35&&S.L.some(q=>q.tush)&&!S.w?.yur&&!S.A.some(a=>a.t<1.3)&&chetda())tushir();
    if(S.w)kutish(dt,yop);else if(!yop&&Math.abs(P.v)>2&&S.L.length<ORIN&&!S.L.some(q=>q.tush)&&(S.t-=dt)<0){S.t=.5;chiqar()}};
  S.eslat=()=>{snd.tone(880,0,.16);snd.tone(660,.17,.24);toast('Yo‘lovchi shu yerda tushmoqchi. Yo‘l chetida to‘xtang')};
  // ekrandagi yozuv: [nima, izoh, pul]. Yo'lovchi ham, yaqinda kutayotgan odam ham bo'lmasa, hech narsa
  S.matn=()=>{if(!ishda()||band())return null;const n=S.L.length,w=S.w;if(S.L.some(q=>q.tush))return['Yo‘lovchi tushadi',Math.abs(P.v)<.8&&!chetda()?'Yo‘l chetiga yaqinroq to‘xtang':'Yo‘l chetida to‘xtang',fmt(S.L.filter(q=>q.tush).reduce((j,q)=>j+q.haq,0))+' so‘m'];
    if(n)return[`Yo‘lovchilar: ${n} kishi`,`${n>1?'birinchisi tushishiga ':'tushishiga '}${G.km(Math.min(...S.L.map(q=>q.qoldi??q.uz)))}`,fmt(S.L.reduce((j,q)=>j+q.haq,0))+' so‘m'];
    const d=w?Math.hypot(w.x-P.x,w.z-P.z):999;return w&&(w.yur||d<130&&S.otdi<3)?['Yo‘l chetida yo‘lovchi',w.yur?'Kutib turing, minyapti':`${G.km(d)}, yonida to‘xtang`,'']:null};
  return S}
