// Hokim korteji: oldinda YPX Malibu, o'rtada qora Tahoe (raqami tahoe.js da), orqada YPX Gentra. Sirena va karnay bilan keladi, yo'ldagilar chetga oladi.
// Jadval umumiy soatdan (server vaqti) hisoblanadi: hamma o'yinchi bitta kortejni bir vaqtda bir joyda ko'radi, serverga hech narsa yuborilmaydi.
import {U,clamp} from './util.js';
import {makeTahoe} from './tahoe.js';
import {yoqot} from './car.js';
/* ---- Jadval: har DAVR soniyada bitta kortej, yo'nalishlar navbat bilan ---- */
export const DAVR=600;
const J={hokimlik:[2711,730],tibbiyot:[1762,455],favvora:[374,896],bozor:[-119,-34],park:[-1690,360],imran:[-3188,800],texnika:[-3970,1174],chorsu:[3330,480],sardoba:[2180,1690],uychi:[4131,161]};
export const YON=[['hokimlik','tibbiyot','favvora','bozor'],['texnika','imran','park','bozor'],['uychi','chorsu','hokimlik','sardoba'],['bozor','favvora','park','imran'],['sardoba','hokimlik','tibbiyot','bozor'],['bozor','park','imran','texnika']];
const YAQIN=480,UZOQ=600,ESHIT=560;// metr: mashinalar yasaladi, bo'shatiladi, sirena eshitila boshlaydi
export function makeKarvon(G){
  const {scene,P,me,cars,W,near,elev,makeCar,setObj,nodes,cam,rand,net,peds,free}=G,A=[],K={A,on:false,yaq:false,s:0,v:0,dx:0,L:0,p:null,sl:-1,N:[]};let yk=0,ish=null;
  // sinov uchun: manzil oxiriga ?kortej qo'shilsa, kortej 15 soniyadan keyin yaqin atrofdan boshlanadi
  K.sinov=/[?&]kortej/.test(globalThis.location?.search||'')?14:0;
  const soat=()=>net.clock?.()??Date.now()/1000;
  // mashinalar faqat kortej yaqinlashganda yasaladi, ketgach videokartadan bo'shatiladi
  let nav_=0;const load=()=>{if(yk)return;const n=yk=++nav_;Promise.all([import('./cars/z/malibu.js').catch(()=>0),makeTahoe()]).then(([,t])=>{if(n!=yk||!K.on||!K.yaq){t.userData.bosh();return}for(const[m,l]of[[makeCar('malibu',0xf4f5f3,{police:true}),4.9],[t,5.36],[makeCar('gentra',0xf4f5f3,{police:true}),4.5]]){m.visible=false;scene.add(m);A.push({m,x:9999,z:9999,h:0,v:0,y:0,e:0,len:l,so:1,krv:1,d:0,on:0})}joyla()}).catch(()=>{if(n==yk)yk=null})};
  const bosh=()=>{K.yaq=false;K.N=[];for(const q of A){scene.remove(q.m);if(q.m.userData.bosh)q.m.userData.bosh();else yoqot(q.m)}A.length=0;yk=0;G.siren(0);for(const o of cars)if(o.kv){o.kv=o.kvy=0;o.to=0}};
  /* ---- Yo'l tanlash: keng ko'chalar afzal. Telefonda o'yin to'xtab qolmasin uchun bo'lib-bo'lib hisoblanadi ---- */
  function*yolTop(L){const n=nodes.length,eng=([x,z])=>{let b=0,d=1e18;for(let i=0;i<n;i++){const q=nodes[i];if(q.r.lk||(q.y||0)>.1||tor(q.r))continue;const e=(q.x-x)**2+(q.z-z)**2;if(e<d){d=e;b=i}}return b},tor=r=>r.one?r.hw<4.4:r.hw<5.4;
    const X=[];for(const k of L){X.push(eng(J[k]));yield}const yo=[];let old=-1;
    for(let k=0;k<X.length-1;k++){const a=X[k],b=X[k+1],D=new Float64Array(n).fill(1e15),F=new Int32Array(n).fill(-1),H=[[0,a]];D[a]=0;let son=0;
      const push=v=>{let i=H.push(v)-1;while(i){const p=i-1>>1;if(H[p][0]<=v[0])break;H[i]=H[p];i=p}H[i]=v},pop=()=>{const r=H[0],v=H.pop();if(H.length){let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[c][0]>=v[0])break;H[i]=H[c];i=c}H[i]=v}return r};
      while(H.length){const[d,u]=pop();if(u==b)break;if(d>D[u])continue;for(const[v,w]of nodes[u].e){let q=d+w*(nodes[v].r.lk?1.3:tor(nodes[v].r)?3.5:1);/* kelgan yo'liga qaytib burilmasin */if(u==a&&v==old)q+=900;const f=F[u];if(f>=0&&nodes[f].r==nodes[v].r&&f!=v){const g=nodes[u],e=nodes[f],h=nodes[v];if((g.x-e.x)*(h.x-g.x)+(g.z-e.z)*(h.z-g.z)<0)q+=400}if(q<D[v]){D[v]=q;F[v]=u;push([q,v])}}if(++son%700==0)yield}
      if(D[b]>=1e15)return null;const o=[];for(let i=b;i>=0;i=F[i])o.unshift(i);old=o[o.length-2]??-1;for(const i of k?o.slice(1):o)yo.push(nodes[i]);yield}
    return yol(yo)}
  // har 2 metrdagi eng katta tezlik (burilishga qarab) va boshidan shu yergacha ketadigan vaqt
  const jadval=p=>{const n=p.length,v=new Float64Array(n),t=new Float64Array(n);for(let i=0;i<n;i++){const a=p[Math.max(0,i-4)],b=p[i],c=p[Math.min(n-1,i+4)],u=Math.atan2(b[1]-a[1],b[0]-a[0]),w=Math.atan2(c[1]-b[1],c[0]-b[0]),d=Math.abs(Math.atan2(Math.sin(w-u),Math.cos(w-u)));v[i]=clamp(Math.sqrt(3.4*8/Math.max(d,.02)),6,18.5)}
    for(let i=n-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*2*2.6));for(let i=1;i<n;i++){v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*2*1.7));t[i]=t[i-1]+4/(v[i]+v[i-1])}K.vm=v;K.T=t};
  // jadval bo'yicha u-soniyada qayerda bo'lishi kerak
  const jad=u=>{const T=K.T;let a=0,b=T.length-1;if(u>=T[b])return b*2;while(b-a>1){const m=a+b>>1;if(T[m]<=u)a=m;else b=m}return 2*(a+(u-T[a])/Math.max(1e-6,T[b]-T[a]))};
  const at=s=>{const p=K.p,i=clamp(s/2|0,0,p.length-2),t=clamp(s/2-i,0,1),a=p[i],b=p[i+1];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
  // yo'l o'qi bo'yicha emas: bir tomonli yo'lda chap qator, ikki tomonli yo'lda o'rta chiziqqa yaqin
  function yol(q){let raw=[];for(let i=0;i<q.length;i++){const n=q[i],a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l,r=n.r,o=r.lk?null:r.one?-(r.hw-2.15):r.id=='I'?2.0:r.hw>5.5?.95:r.hw*.45;raw.push([n.x,n.z,nx,nz,o])}
    let l=0;for(const p of raw)if(p[4]!==null){l=p[4];break}for(const p of raw){if(p[4]===null)p[4]=l*.6;l=p[4]}
    let c=raw.map(p=>[p[0]+p[2]*p[4],p[1]+p[3]*p[4]]);for(let k=0;k<3;k++){const o=[],n=c.length;let d=0;o.push(c[0]);for(let i=1;i<n;i++){let[x0,z0]=c[i-1],[x1,z1]=c[i];const e=Math.hypot(x1-x0,z1-z0);if(e<1e-6)continue;while(d+e>=2*o.length){const t=(2*o.length-d)/e;o.push([x0+(x1-x0)*t,z0+(z1-z0)*t])}d+=e}const w=k?3:5;c=o.map((_,i)=>{let x=0,z=0,m=0;const W2=Math.min(w,i,o.length-1-i);for(let j=-W2;j<=W2;j++){x+=o[i+j][0];z+=o[i+j][1];m++}return[x/m,z/m]})}
    return c}
  K.boshla=(p,t0)=>{K.p=p;K.L=p.length*2-4;jadval(p);K.t0=t0;K.oxir=K.T[p.length-1];K.on=true;K.yaq=false;K.s=clamp(jad(soat()-t0),46,K.L);K.v=0;K.g=0};
  // mashinalar yo'lga qo'yiladi: jadvaldagi joyiga, yo'lidagi oqim mashinalari olib tashlanadi
  const joyla=()=>{K.hz=soat();K.s=clamp(jad(soat()-K.t0),46,K.L);K.v=K.vm[Math.min(K.vm.length-1,K.s/2|0)];K.t=K.bt=K.dx=K.wx=K.stk=0;K.D=new Map;A.forEach((q,i)=>{q.s=K.s-i*13;q.d=0;q.init=0;q.on=1});for(const o of cars)if(!o.off&&!o.bus)for(const q of A){const[x,z]=at(q.s);if(Math.hypot(o.x-x,o.z-z)<9){free(o);break}}};
  K.end=()=>{K.on=false;K.p=null;bosh()};
  // jadval: hozir qaysi kortej yo'lda bo'lishi kerak. Yangi bo'lsa, yo'li hisoblanadi
  const navbat=()=>{const t=soat(),sl=Math.floor(t/DAVR);if(ish){const e=performance.now();let r;do r=ish.g.next();while(!r.done&&performance.now()-e<2.5);if(!r.done)return;const w=ish;ish=null;if(r.value&&r.value.length>60)K.boshla(r.value,w.t0);return}
    if(K.sl==sl)return;K.sl=sl;ish={g:yolTop(YON[sl%YON.length]),t0:sl*DAVR}};
  const sinov=()=>{K.sinov=0;const M=me();let b=null,d=1e9;for(const k in J){const e=Math.hypot(J[k][0]-M.x,J[k][1]-M.z);if(e>350&&e<d){d=e;b=k}}let c=null;d=1e9;for(const k in J){const e=Math.hypot(J[k][0]-M.x,J[k][1]-M.z);if(k!=b&&e>300&&-e<d){d=-e;c=k}}J.men=[M.x,M.z];if(b&&c){K.sl=Math.floor(soat()/DAVR);ish={g:yolTop([b,'men',c]),t0:soat()}}};
  // yo'lakdagi eng yaqin to'siq: [masofa, kim]
  const oldi=(s,dx,mx)=>{let b=mx,w=null;const F=s+3;for(const o of K.N){for(let u=2;u<mx+6;u+=2.5){const[x,z]=at(s+u);if(Math.abs(o.x-x)>5||Math.abs(o.z-z)>5)continue;const[X,Z]=at(s+u+2),l=Math.hypot(X-x,Z-z)||1,c=(X-x)/l,k=(Z-z)/l,ox=o.x-x,oz=o.z-z,f=ox*c+oz*k,lt=-ox*k+oz*c-dx;if(Math.abs(f)<1.6&&Math.abs(lt)<(o.gz||o.cr||o.pd?1.6:2.05)){const g=u-2.6-(o.len||(o.pd?.6:4.4))/2;if(g<b){b=g;w=o}break}}}return[b,w]};
  const ustun=(s,dx)=>{const[x,z]=at(s),[X,Z]=at(s+2),l=Math.hypot(X-x,Z-z)||1,a=x-(Z-z)/l*dx,b=z+(X-x)/l*dx,n=near(a,b);return n.d<-1.05&&!W.brd(a,b)&&!W.bNear(a,b).some(q=>{const u=(a-q.x)*q.c-(b-q.z)*q.s,v=(a-q.x)*q.s+(b-q.z)*q.c;return Math.abs(u)<q.w+1.1&&Math.abs(v)<q.d+1.1})};
  // oqimdagi mashina korteyjga yo'l beradi; traffic() har kadr chaqiradi. Qaytaradi: tezlik chegarasi
  K.yol=(q,dt)=>{if(!K.yaq||!A.length){if(q.kv){q.kv=q.kvy=0;q.to=0}return 99}if((q.kt=(q.kt||0)-dt)>0)return q.kl??99;q.kt=.15+rand()*.1;q.kl=99;const L=A[0],D=Math.hypot(q.x-L.x,q.z-L.z);if(D>200){if(q.kv){q.kv=q.kvy=0;q.to=0}return 99}
    let bd=1e9,bs=0;for(let s=Math.max(0,Math.min(K.s-52,A[2].s-15));s<K.s+185&&s<K.L;s+=5){const[x,z]=at(s),d=(x-q.x)**2+(z-q.z)**2;if(d<bd){bd=d;bs=s}}if(bd>50*50)return 99;const[x,z]=at(bs),[X,Z]=at(bs+2),l=Math.hypot(X-x,Z-z)||1,c=(X-x)/l,k=(Z-z)/l,lt=-(q.x-x)*k+(q.z-z)*c,co=Math.cos(q.h)*c+Math.sin(q.h)*k,ds=bs-K.s;
    if(bs<A[2].s-9||bs<K.s-90){if(q.kv){q.kv=q.kvy=0;q.to=0}return 99}
    if(Math.sqrt(bd)>17){const f=Math.hypot(q.x+Math.cos(q.h)*8-x,q.z+Math.sin(q.h)*8-z)<Math.sqrt(bd);if(f&&Math.sqrt(bd)<34&&ds<95&&Math.abs(co)<.8)q.kl=0;return q.kl??99}
    if(Math.abs(co)<.55){if(Math.abs(lt)>6.5&&ds<95){const f=-(Math.cos(q.h)*-k+Math.sin(q.h)*c)*Math.sign(lt);if(f>0)q.kl=0}return q.kl}
    const yon=co>0?lt:-lt,need=3.1-yon;if(q.bus)return q.kl=need>0?5:7;if(Math.abs(lt)<7.5){if(need>0){q.kv=1;q.to=clamp((q.o||0)+need,-1.5,4.6)}else q.kv=q.kv?1:0;q.kl=ds>110?9:ds>75?6:need>0?3.2:ds<-6&&need<-.2?4:2.4;/* chetga chiqolmay qolgani (qizil chiroqdagi navbat) oldinga o'tib, keyin chetga oladi */if(need>.5&&ds>-3&&ds<70&&(q.wait>1.2||q.kvy>0)){q.kvy=q.wait>1.2?3:q.kvy-.2;q.kl=10}else q.kvy=0}return q.kl};
  K.step=(dt,play)=>{if(!play){if(K.yaq)bosh();return}if(K.sinov&&(K.sinov-=dt)<=0)sinov();if(!K.on){navbat();return}
    if(!K.yaq||!A.length){// uzoqda: faqat jadvaldagi joyi hisoblanadi
      const u=soat()-K.t0;if(u>K.oxir||u<-5){K.end();return}K.s=clamp(jad(u),46,K.L);const M=me(),[x,z]=at(K.s),D=Math.hypot(x-M.x,z-M.z);if(!K.yaq&&D<YAQIN&&K.s<K.L-80){K.yaq=true;K.g=0;load()}else if(K.yaq&&D>UZOQ)bosh();if(K.yaq)ovoz(x,z,D,dt);return}
    const M=me(),hz=soat();if(hz-K.hz>3||hz<K.hz-3)joyla();/* sahifa yashirin turgan yoki o'yinchi binoda bo'lgan */K.hz=hz;K.t+=dt;const L=A[0];K.N=[];for(const o of cars)if(!o.off&&Math.abs(o.x-L.x)<70&&Math.abs(o.z-L.z)<70)K.N.push(o);if(!P.hid)K.N.push(P);for(const o of net.pl.values())if(o.x!==undefined)K.N.push(o);for(const o of peds())if(o.on&&!o.dn&&o.x!==undefined&&Math.hypot(o.x-L.x,o.z-L.z)<50&&near(o.x,o.z).d<0)K.N.push({x:o.x,z:o.z,pd:1});
    // to'siqni yon tomondan aylanib o'tish
    if((K.bt-=dt)<0){K.bt=.25;let bs=-1e9,bx=K.wx;for(const d of[0,.8,-.8,1.6,-1.6,2.5,3.4,-2.5]){if(!ustun(K.s+8,d)||!ustun(K.s+16,d))continue;const v=Math.min(45,oldi(K.s,d,45)[0])-Math.abs(d)*3.2-Math.abs(d-K.dx)*1.6;if(v>bs){bs=v;bx=d}}K.wx=bx}
    K.dx+=clamp((K.wx-K.dx)*1.4,-1,1)*Math.min(1.8,.25+K.v*.22)*dt;const[g,w]=oldi(K.s,K.dx,72);K.gap=g;K.kim=w;/* jadvaldan qolgan bo'lsa tezlashadi, o'zib ketgan bo'lsa sekinlashadi */const qol=jad(soat()-K.t0)-K.s,kt=qol>4?1+Math.min(.28,qol*.006):1+Math.max(-.35,qol*.02);let lim=kt*Math.min(18.5,...[0,8,16,26].map(u=>K.vm[Math.min(K.vm.length-1,(K.s+u)/2|0)]+u*.28));lim=Math.min(lim,Math.sqrt(Math.max(0,g-2.2)*2*3.6)+(w&&w.v>0&&w!==P&&Math.cos((w.h||0)-L.h)>.5?w.v*.6:0));
    const v0=K.v;K.v=Math.max(0,K.v+clamp((lim-K.v)*2.2,-7.5,2.4)*dt);K.s+=K.v*dt;K.D.set(K.s*2|0,K.dx);K.stk=K.v<.5?(K.stk||0)+dt:0;
    // yo'l berolmay qolgan mashina o'yinchiga ko'rinmasa (orqada yoki uzoqda) darrov, ko'rinib tursa ancha tiqilgandan keyin olib tashlanadi
    if(w&&w!==P&&w.id!==undefined&&!w.bus&&(K.stk>2.5||g<15&&w.v<1&&K.v<8)){const c=cam(),f=(w.x-M.x)*c[0]+(w.z-M.z)*c[1],dm=Math.hypot(w.x-M.x,w.z-M.z);if(f<0&&dm>25||dm>120||K.stk>2.5&&(f<0||dm>70)||K.stk>10){free(w);K.stk=Math.min(K.stk,2)}}
    A.forEach((q,i)=>{const s0=q.s;if(!i)q.s=K.s;else{const d=A[i-1].s-q.s,t=11.2+K.v*.34;q.s+=Math.max(0,Math.min(K.v+3,K.v+(d-t)*.9))*dt;if(d<8.4)q.s=Math.max(s0,Math.min(q.s,A[i-1].s-8.4));const y=K.t>1?oldi(s0,q.d,10):[10];if(y[0]<4&&y[1]!==P&&!(K.stk>9))q.s=Math.min(q.s,s0+Math.max(0,y[0]-.6)*1.6*dt)}let d=K.dx;if(i){let u=q.s*2|0;for(let n=0;n<40&&!K.D.has(u);n++)u++;d=K.D.get(u)??q.d}q.d+=(d-q.d)*Math.min(1,dt*6);const[x,z]=at(q.s),[X,Z]=at(q.s+2.5),l=Math.hypot(X-x,Z-z)||1,nx=x-(Z-z)/l*q.d,nz=z+(X-x)/l*q.d;let h=Math.atan2(Z-z,X-x);q.v=(q.s-s0)/Math.max(dt,.001);if(q.init){const mv=Math.hypot(nx-q.x,nz-q.z);if(mv>.02){const hm=Math.atan2(nz-q.z,nx-q.x);h+=clamp(Math.atan2(Math.sin(hm-h),Math.cos(hm-h)),-.3,.3)*.8}const dh=Math.atan2(Math.sin(h-q.h),Math.cos(h-q.h));q.h+=dh*Math.min(1,dt*6)}else q.h=h;q.init=1;q.x=nx;q.z=nz;
      const E=elev(q.x,q.z,q.e);q.e=E?E.h:0;const gy=E&&Math.abs(E.h)>.03?E.h:.01+W.hill(q.x,q.z);q.y+=(gy-q.y)*Math.min(1,dt*12);setObj(q.m,q.x,q.y,q.z,q.h);if(E&&Math.abs(E.h)>.05){q.m.rotation.order='YXZ';q.m.rotation.z=Math.atan(E.g*(Math.cos(q.h)*E.p.dx+Math.sin(q.h)*E.p.dz))}else q.m.rotation.z=0;const br=K.v<v0-1.6*dt;q.m.userData.lights(U.night.value>0,br,0,0);G.bars(q.m,i*.21);q.m.visible=Math.hypot(q.x-M.x,q.z-M.z)<420});
    const D=Math.min(...A.map(q=>Math.hypot(q.x-M.x,q.z-M.z)));ovoz(L.x,L.z,D,dt,g,w);
    // uzoqlashdi yoki manzilga yetdi: ko'z oldida yo'qolib qolmaydi
    if(D>UZOQ)bosh();else if(K.s>K.L-34){const c=cam(),f=(L.x-M.x)*c[0]+(L.z-M.z)*c[1];if(D>160||f<-8||soat()-K.t0>DAVR-8)K.end()}else if(soat()-K.t0>DAVR-4)K.end()};
  /* ---- Sirena va karnay: yo'l bo'shatish avvaldan, kortej ko'rinmasdan oldin aytiladi ---- */
  const ovoz=(x,z,D,dt,g=99,w=null)=>{const M=me(),c=cam(),k=Math.max(0,1-D/ESHIT);G.siren(k<=0?0:.05+.95*k**2.2,clamp((-(x-M.x)*c[1]+(z-M.z)*c[0])/Math.max(25,D)*.8,-.8,.8));
    if((K.ot=(K.ot||0)-dt)>0)return;K.ot=.25;const now=G.time();let m=0,bd=1e9;for(let s=Math.max(0,K.s-80);s<Math.min(K.L,K.s+640);s+=6){const[a,b]=at(s),d=(a-M.x)**2+(b-M.z)**2;if(d<bd){bd=d;m=s}}const ol=m-K.s;K.old=ol;
    if(K.g<9&&ol<-46){if(K.g>0&&bd<30*30){G.ayt('rah')}K.g=9;return}if(K.g>8)return;
    if(w===P&&g<16&&now>(K.st_||0)){K.st_=now+8;K.gt=now;G.ayt('sen');return}
    // yo'l yaqinidagilar 400 metrdan boshlab eshitadi, har 9 soniyada takrorlanadi
    if(bd<60*60&&ol>12&&ol<400&&(!K.g||now>K.gt+9)){K.gt=now;G.ayt('yol',K.g%4,bd<26*26);K.g=Math.min(8,K.g+1)}};
  return K}
