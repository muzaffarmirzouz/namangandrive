// Qayta jihozlangan mashina: YPX uni taniydi, qochish yozib boriladi, bo'limda o'sha "video" ko'rsatiladi, ikkinchi marta ushlansa mashina 3 daqiqa nazoratda turadi.
import {clamp} from './util.js';
import {TUNG} from './gaplar.js';
import {nurli,olinadi,yopiq,mayoqli,UZB} from './tuning.js';
export const NAZ=180000,CHEK=5;
// qayta jihozlash: faqat migalka, sirena va antenna. Disk va UZB raqami sabab emas, yopilgan raqam esa alohida qoidabuzarlik: avtoraqamsiz harakatlanish.
// Antenna va yopilgan raqam yaqindan, migalka yoki sirena uzoqdan taniladi
const KOR=46,KORM=95,HZ=.1,XOT=300;
export function makeQoch(G){
  const {P,F,Y,D,Q,CH,W,cam,save,$,snd,OV,gapir,pick,posts,near,FINE,EN,comp,ren,hero}=G,Z=[];let zt=0,tin=8,tekshir=0,pt=12,S=null,kut=null,anim=0,naz=0,ushl=0,olin=0,ochil=0,xab='';
  /* Olib qo'yilgan mashinalar: save.olg[mashina]=1, unga yana migalka, sirena yoki antenna o'rnatilmaguncha YPX jihoz sababli tegmaydi.
     Ilgari 5-martada antenna mashinada qolardi: shunday qolgani -(antenna turi) bilan belgilanadi va keyingi ushlanishda, sanoqsiz, darrov olinadi */
  const tun=()=>save.tun?.[save.car],belgi=()=>{const c=save.car;if(!save.olg||typeof save.olg!='object'){if(save.tq!==0)return 0;save.olg={};for(const k in save.tun||{}){const t=save.tun[k];if(!nurli(t))save.olg[k]=t?.a?-t.a:1}}
    const t=tun(),o=save.olg[c]|0;if(o&&olinadi(t)&&(nurli(t)||o!=-t.a)){delete save.olg[c];return 0}return o},bor=()=>olinadi(tun())&&belgi()<1,qoldi=()=>Math.max(0,Math.min(NAZ,(save.nz||0)-Date.now()));
  /* Ilgari disk va yopilgan raqam ham sabab edi. Shular uchun yozilgan ogohlantirish va nazorat bir marta o'chiriladi:
     migalka, sirena yoki antennaniki save.tq bilan birga yurgani uchun undan ajratiladi */
  if(!save.yj){save.yj=1;save.tj=Math.min(save.tj|0,(save.tq|0)%2);if(save.nz>Date.now()&&!olinadi(tun())&&!save.olg?.[save.car])save.nz=0}
  /* ---------- Yozib borish: soniyasiga 10 marta mashina va ekipajlar o'rni ---------- */
  const yoz=dt=>{if((zt-=dt)>0)return;zt=HZ;const v=Math.hypot(P.vx,P.vz);const o=Z[Z.length-1];if(o&&Math.hypot(o.x-P.x,o.z-P.z)>14)Z.length=0;else if(o&&v<.6&&o.v<.6)return;const a=[];CH.A.forEach((q,i)=>{if(q.on&&Math.hypot(q.x-P.x,q.z-P.z)<120)a.push([i,q.x,q.y||0,q.z,q.h])});Z.push({x:P.x,y:P.y,z:P.z,h:P.h,v,a});if(Z.length>XOT)Z.shift()};
  // eng tomoshabop bo'lak: tez ketgan va ortida ekipaj ko'ringan joyi, hozirgi joydan uzoq bo'lmasin
  const tanla=n=>{if(Z.length<=n)return Z.slice();let b=0,bs=-1e9;for(let i=0;i+n<=Z.length;i+=5){let s=0;for(let j=i;j<i+n;j+=3){const q=Z[j],d=Math.hypot(q.x-P.x,q.z-P.z);s+=Math.min(q.v,34)+Math.min(3,q.a.filter(e=>Math.hypot(e[1]-q.x,e[3]-q.z)<45).length)*9-(d>380?60:0)}s+=i*.02;if(s>bs){bs=s;b=i}}return Z.slice(b,b+n)};
  const ochiq=(x,z,y,q)=>{const dx=q.x-x,dz=q.z-z,L=Math.hypot(dx,dz);for(let u=0;u<L-2;u+=3){const X=x+dx*u/L,K=z+dz*u/L;for(const b of W.bNear(X,K)){if(b.h<y+.4||(b.y0||0)>y+1)continue;const e=X-b.x,f=K-b.z;if(Math.abs(e*b.c-f*b.s)<b.w+.3&&Math.abs(e*b.s+f*b.c)<b.d+.3)return 0}}return 1};
  // yo'lovchi telefoni: yo'l chetidan burilib oladi; joy topilmasa orqadagi mashinadan
  const joyi=R=>{let B=null,bs=.6;for(const k of[.55,.45,.65,.35]){const m=R[R.length*k|0],o=R[Math.max(0,(R.length*k|0)-4)],l=Math.hypot(m.x-o.x,m.z-o.z)||1,nx=-(m.z-o.z)/l,nz=(m.x-o.x)/l;for(const s of[1,-1])for(const d of[6,8.5,11,14]){const x=m.x+nx*d*s,z=m.z+nz*d*s,y=m.y+1.75;let n=0,c=0;for(let i=0;i<R.length;i+=4){c++;n+=ochiq(x,z,1.7,R[i])}const w=n/c-(near(x,z).d<.4?.25:0)-d*.006;if(w>bs){bs=w;B=[x,y,z]}}}return B};
  /* ---------- Kadrlar: ekran qorong'i payt har kadrda bittadan chiziladi ---------- */
  const X={bor,qoldi,
    /* qo'lga olindi: raqami yopilgan bo'lsa jarimaga qo'shiladi va xodim uni ochib qo'yadi (chiqdi). Bu 5 martalik sanoqqa ham, nazoratga ham kirmaydi */
    ushlandi(){ochil=yopiq(tun())?1:0;if(ochil&&!Y.viol.includes(FINE.raq))Y.viol.push(FINE.raq)},
    get ish(){return!!kut},get S(){return S},vaqt:7000,
    tayyorla(){if(!bor())return Promise.resolve();ushl=1;if(!Y.viol.includes(FINE.tun))Y.viol.unshift(FINE.tun);if(!Z.length||kut)return Promise.resolve();return new Promise(ok=>{const n=Math.min(Z.length,G.low?36:48),R=tanla(n),w=G.touch?288:320,h=w*9/16,c=document.createElement('canvas'),U_=8;c.width=w*U_;c.height=h*Math.ceil(R.length/U_);if(!c.getContext('2d'))return ok();let bitdi=0;const tugat=()=>{if(bitdi++)return;S.n=S.i||S.n;kut=null;clearTimeout(tm);ok()},tm=setTimeout(tugat,X.vaqt);S?.c&&(S.c.width=0);S={c,w,h,U:U_,n:R.length,i:0,q:1};kut={R,J:joyi(R),i:0,k:0,tugat,t0:performance.now(),sp:0}})},
    kadr(){const K=kut;if(performance.now()-K.t0<420)return false;const q=K.R[K.i],car=G.car(),cu=car.userData,E=ren.domElement,w=E.width,h=E.height,sq=[],ber=o=>{sq.push([o,o.position.clone(),o.rotation.clone(),o.visible])},p0=cam.position.clone(),k0=cam.quaternion.clone(),f0=cam.fov;
      if(!K.i)for(const s of['FL','FR','RL','RR'])try{G.openDoor(car,s,0,99)}catch{}
      ber(car);for(const o of[hero,...G.yashir()]){ber(o);o.visible=false}car.visible=true;G.setObj(car,q.x,q.y,q.z,q.h);cu.body.visible=true;K.sp-=q.v*HZ/cu.S.r;for(const v of cu.wheels)v.sp.rotation.z=K.sp*v.s;for(const a of CH.A)ber(a.m),a.m.visible=false;for(const[i,x,y,z,a]of q.a){const m=CH.A[i].m;m.visible=true;G.setObj(m,x,y,z,a);m.userData.bar?.forEach((e,j)=>e.emissiveIntensity=(K.i>>1)%2==j?14:.2)}
      const t=K.i*HZ,sx=Math.sin(t*5.1)*.5+Math.sin(t*8.7+1)*.35,sy=Math.sin(t*6.3+2)*.45+Math.sin(t*11)*.25;let d;cam.up.set(0,1,0);if(K.J){cam.position.set(...K.J);d=Math.hypot(q.x-K.J[0],q.z-K.J[2]);const e=.012*d+.05;cam.lookAt(q.x-Math.cos(q.h)*1.4+sx*e,q.y+.75+sy*e,q.z-Math.sin(q.h)*1.4+sx*e)}else{const j=K.R[Math.max(0,K.i-7)],l=Math.max(9,Math.hypot(q.x-j.x,q.z-j.z)),b=Math.min(1,15/l),x=l>9.1?q.x+(j.x-q.x)*b:q.x-Math.cos(q.h)*11,z=l>9.1?q.z+(j.z-q.z)*b:q.z-Math.sin(q.h)*11;cam.position.set(x,q.y+3.1,z);cam.lookAt(q.x+sx*.2,q.y+.8+sy*.15,q.z);d=13}
      const vf=clamp(2*Math.atan(3.9/d)*57.3,12,52),A=16/9,kw=Math.min(w,h*A),kh=kw/A;cam.fov=2*Math.atan(Math.tan(vf*Math.PI/360)*h/kh)*57.2958;cam.updateProjectionMatrix();cam.updateMatrixWorld();W.sky.position.copy(cam.position);W.sky.updateMatrixWorld();
      try{EN.tick(1);EN.before();try{comp.render(.016)}finally{EN.after()}const g=S.c.getContext('2d');g.drawImage(E,(w-kw)/2,(h-kh)/2,kw,kh,K.k%S.U*S.w,(K.k/S.U|0)*S.h,S.w,S.h)}catch(e){console.error(e);K.xato=1}
      for(const[m,a,b,v]of sq){m.position.copy(a);m.rotation.copy(b);m.visible=v}cam.position.copy(p0);cam.quaternion.copy(k0);cam.fov=f0;cam.updateProjectionMatrix();cam.updateMatrixWorld();S.i=++K.k;K.i+=S.q;/* kuchsiz qurilmada kadrlar siyrakroq olinadi, video uzunligi o'zgarmaydi */if(K.k==1)K.t1=performance.now();else if(K.k==4&&X.vaqt<9e3){const m=(performance.now()-K.t1)/3,q=Math.ceil(m*(K.R.length-4)/4600);if(q>1){S.q=q;K.i=q;K.k=S.i=1}}if(K.xato||K.i>=K.R.length)K.tugat();return true},
    /* ---------- Bo'limda: kanaldagi post, keyin ogohlantirish yoki nazorat ---------- */
    get video(){return!!ushl},
    korsat(keyin){ushl=0;const s=S;gapir([TUNG.video],{fx:'xona',cb:()=>{if(!G.OF.on||S!=s)return;const ayt=()=>{const ikki=(save.tj|0)+1>=2;save.tj=ikki?0:1;if(ikki){naz=1;save.nz=Date.now()+NAZ}
      /* migalka, sirena yoki antenna bilan ushlanganlar sanaladi: CHEK-marta uchalasi birga olib qo'yiladi va sanoq boshidan boshlanadi */
      const t=tun(),qol=belgi()<0,son=olinadi(t)?(save.tq|0)+1:0,oxir=qol||son>=CHEK,ovoz=nurli(t);if(son){save.tq=oxir?0:son;const L=[mayoqli(t)&&'migalka',t.s&&'sirena',t.a&&'antenna'].filter(Boolean),q=L.length>1?L.slice(0,-1).join(', ')+' va '+L.at(-1):L[0];xab=oxir?`${q[0].toUpperCase()+q.slice(1)} olib qo‘yildi. Yangisini o‘rnatmaguningizcha YPX bu sabab bilan to‘xtatmaydi.`:`Migalka, sirena yoki antenna bilan ${son}-marta ushlandingiz, yana ${CHEK-son} martadan keyin hammasi olib qo‘yiladi.`}if(oxir){t.m=t.f=t.o=t.s=t.a=0;(save.olg??={})[save.car]=1;olin=1}G.stamp();
      // ovozli gaplar faqat migalka va sirenani aytadi: yolg'iz antenna uchun ular o'qilmaydi
      gapir([TUNG.men,...(ikki?[son>2?TUNG.yana:TUNG.ikki]:oxir&&ovoz?[]:[TUNG.bir]),...(!ovoz?[]:oxir?[TUNG.olindi]:[TUNG.qoldi[CHEK-son]])],{fx:'xona',cb:()=>{X.bosh();if(G.OF.on)keyin()}})};if(!s||s.n<4)return ayt();const k=$('kpc'),g=k.getContext('2d'),d=new Date;let t0=performance.now(),yop=0,sav=0;$('kpt').textContent=`Namanganda qayta jihozlangan mashina YPX ekipajlaridan qochdi. Raqami: ${tun()?.r&&tun().r!=UZB?'yopib qo‘yilgan':G.raqam()}.`;$('kpv').textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');$('kpost').hidden=false;snd.tone(660,0,.10);snd.tone(990,.10,.16);
      const nx=()=>{if(yop++)return;cancelAnimationFrame(anim);if(!G.OF.on)return;$('kpost').hidden=true;$('c').focus();ayt()};
      const chiz=()=>{if(yop)return;if(!G.OF.on||S!=s||!s.c.width){$('kpost').hidden=true;return}anim=requestAnimationFrame(chiz);const t=(performance.now()-t0)/1000,i=Math.floor(t/HZ/s.q)%s.n;g.drawImage(s.c,i%s.U*s.w,(i/s.U|0)*s.h,s.w,s.h,0,0,k.width,k.height);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(0,k.height-6,k.width,6);g.fillStyle='#ff3b30';g.fillRect(0,k.height-6,k.width*(i+1)/s.n,6);const c=Math.round(18400*Math.min(1,t/6)**1.5)+1,m=c>999?(c/1000).toFixed(1).replace('.',',')+' ming':String(c);if(m!=sav)$('kko').textContent=sav=m;if(t>s.n*s.q*HZ*2+.6)nx()};
      $('kpb').onclick=nx;chiz()}})},
    bosh(){if(S?.c)S.c.width=S.c.height=0;S=null},
    // bo'limdan chiqqanda: uch daqiqa shu paytdan boshlanadi
    chiqdi(){Z.length=ushl=0;tin=60;X.bosh();if(ochil){ochil=0;const t=tun();if(yopiq(t)){const s=`Xodim raqam ustidagi ${t.r==1?'plyonkani':'ramkani'} olib tashladi, o‘z raqamingiz ochildi.`;t.r=0;olin=1;xab=xab?xab+' '+s:s}}if(olin){olin=0;G.taq()}if(xab){const s=xab;xab='';setTimeout(()=>G.toast(s),naz?5200:1800)}if(naz){naz=0;save.nz=Date.now()+NAZ;G.stamp();return true}},
    yopildi(){tin=Math.max(tin,14)},
    tick(dt){if(G.erkin())return CH.patBos();if(tin>0)tin-=dt;const jh=bor(),rq=yopiq(tun());if(!jh&&Z.length)Z.length=0;if(!jh&&!rq||F.on){CH.patBos();return}/* qo'lga olish sahnasida mashina ochiqroq joyga suriladi: yozuv shu paytgacha */if(jh&&D.st=='off')yoz(dt);
      if(Y.st=='chase'){tin=20;if(Y.tn&&Y.t>10&&Math.hypot(P.vx,P.vz)>4&&!Y.viol.includes(FINE.flee))Y.viol.push(FINE.flee);return}
      if(tin>0||Y.st!='off'||Y.cool>0||D.st!='off'||Q.st)return CH.patBos();const jn=nurli(tun());/* migalka va sirena chiroqqa ulangan: chirog'ini o'chirib yurganni YPX bilmay o'tkazib yuboradi, lekin yopilgan raqam baribir ko'rinadi */const sb=jh&&!(jn&&!P.lights),osh=sb&&jn;if(!sb&&!rq)return CH.patBos();const K=osh?KORM:KOR,quv=(q,j)=>{snd.whistle();if(j)CH.joy=j;if(!sb){G.quv(q,[TUNG.raq,pick(TUNG.qab)],'Diqqat! Avtoraqamsiz harakatlanmoqda');Y.tn=1;Y.viol=[FINE.raq];pt=25;return}G.quv(q,[pick(TUNG.kor),pick(TUNG.qab)]);Y.tn=1;Y.viol=[FINE.tun];OV.pre({a:TUNG.video,b:TUNG.men,c:TUNG.bir,d:(save.tq|0)>1?TUNG.yana:TUNG.ikki,...(nurli(tun())?(save.tq|0)+1>=CHEK?{e:TUNG.olindi}:{e:TUNG.qoldi[CHEK-1-(save.tq|0)]}:{})});pt=25};
      // shaharda postlar kam: migalka bilan yurganga patrul mashinasi ham uchraydi
      if(osh&&(pt-=dt)<0&&Math.abs(P.e||0)<.2){const j=CH.patrul(dt);if(j)return quv(null,j);if(j===0)pt=4+Math.random()*10}
      if((tekshir-=dt)>0)return;tekshir=.2;
      for(const q of posts){if(q.mode!='idle')continue;const x=q.home.x-P.x,z=q.home.z-P.z;if(Math.hypot(x,z)>K||Math.abs(P.e||0)>1.5)continue;if(!ochiq(q.home.x,q.home.z,1.7,P))continue;quv(q);return}}};
  return X}
