// Elektromobil: zaryadlash stansiyasida 15 soniyalik zaryadlash, uning belgilari va benzin yoki metanga kirganda chiqadigan yozuv.
// Belgilar birinchi zaryadlashda yasaladi va faqat zaryadlash paytida chiziladi.
import * as T from 'three';
import {clamp} from './util.js';
// yoqilg'i va batareya oldingidan 40% ko'proqqa yetadi
export const SARF=1/1.4;
const VAQT=15,NARX=480,QARZ=15;
// services.js dagi ustunlar (mahalliy x) va shoxobcha.js dagi o'rinlar
const UX=[0,-4,4,-8,8],OZ=-1.5;
const dun=(s,x,z)=>{const c=Math.cos(s.a),n=Math.sin(s.a);return[s.x+x*c+z*n,s.z-x*n+z*c]};
// (x,z) shoxobcha hovlisining ichidami: yo'ldan o'tib ketayotgan mashina hisoblanmaydi
export const hovlida=(s,x,z,m=0)=>{const a=x-s.x,b=z-s.z,c=Math.cos(s.a),n=Math.sin(s.a),X=a*c-b*n,Z=a*n+b*c,y=s.yo;return Math.abs(X)<y.w+m&&Z>y.o-1-m&&Z<y.ze-1+m};
const CSS='#zar{display:grid;grid-template-columns:auto auto;align-items:center;gap:1px 11px;padding:7px 14px 8px 11px;text-align:left}#zar[hidden]{display:none}#zar b,#zar span{white-space:nowrap}#zar .b{grid-row:1/3;position:relative;width:46px;height:24px;border:2px solid #eafff3;border-radius:6px;padding:2px}#zar .b::after{content:"";position:absolute;right:-6px;top:6px;width:3px;height:8px;border-radius:0 2px 2px 0;background:#eafff3}#zar .b i{display:block;height:100%;border-radius:2px;background:#2fe58a;transform-origin:0 0}#zar .b svg{position:absolute;inset:0;margin:auto;width:15px;height:15px;fill:#fff;stroke:#0c2b1b;stroke-width:1.6;animation:zar 1s ease-in-out infinite alternate}#zar b{font-size:15px;font-weight:800;line-height:1.2;font-variant-numeric:tabular-nums}#zar span{font-size:12.5px;line-height:1.25;font-variant-numeric:tabular-nums}.cine #zar{display:none}.touch #zar{padding:5px 12px 6px 9px}.touch #zar b{font-size:13.5px}.touch #zar span{font-size:11.5px}@keyframes zar{from{opacity:.45}to{opacity:1}}@media(prefers-reduced-motion:reduce){#zar .b svg{animation:none}}';
/** ok(): hozir zaryadlash mumkinmi; ev(): elektromobilmi; cu(): mashina; orin(x,z): o'rin bo'shmi; bosh(x,z): o'rindagi bot mashinani olib tashlaydi */
export function makeZaryad({W,P,save,scene,cam,money,fmt,toast,banner,snd,YB,$,saqla,ok,ev,cu,botlar,oyinchi,devor,bosh}){
  let C=null,V=null,E=null,kt=0,ich=null;
  const foiz=v=>Math.round(v)+'%',dona=n=>Math.round(n/500)*500;
  const uzoq=s=>Math.hypot(s.x-P.x,s.z-P.z),yaqin=()=>W.zones.filter(z=>z.t=='ev').sort((a,b)=>uzoq(a)-uzoq(b))[0];
  // qancha zaryad olinadi: puli yetganicha, puli yo'q bo'lsa ham yo'lda qolib ketmasligi uchun 15 foizgacha
  function reja(){const a=save.fuel,n=dona((100-a)*NARX);if(save.money>=n)return{a,b:100,n};const b=a+save.money/NARX;const q=b<QARZ;/* 0,4: to'lgan zahoti "kam qoldi" xabari chiqmasin */return(q?QARZ:b)-a<1?null:{a,b:q?QARZ+.4:b,n:save.money,q}}
  function boshla(z){const r=reja();if(!r)return toast('Hisobingizda pul yo‘q');C={...r,z,t:0,to:0,s:0};P.chg=1;P.vx=P.vz=P.v=0;snd.tone(880,0,.12);snd.tone(1320,.12,.2);toast(r.b<100?`Kabel ulandi. Batareya ${foiz(r.b)} gacha zaryadlanadi.`:'Kabel ulandi. Zaryadlanmoqda…');ulash();oyna()}
  // to'langan puli va olgan quvvati doim bir vaqtda saqlanadi
  const tola=u=>{const d=Math.round(C.n*u)-C.to;if(d>0){C.to+=d;money(-Math.min(d,save.money))}};
  function tugat(toliq){tola(toliq?1:C.t/VAQT);const q=C;C=null;P.chg=0;if(V)V.G.visible=false;if(E)E.hidden=true;saqla();if(toliq){snd.tone(988,0,.14);snd.tone(1319,.14,.28);toast(q.q?`Pulingiz yetmadi. Stansiya ${QARZ} foizgacha qarzga zaryadlab berdi.`:q.b<100?`Pulingiz yetganicha zaryadlandi: ${foiz(save.fuel)}`:'Batareya to‘ldi. Oq yo‘l!')}else toast(`Zaryadlash to‘xtadi: ${foiz(save.fuel)}`)}
  /* ---- Ekrandagi belgi ---- */
  function oyna(){if(!E){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);E=document.createElement('div');E.id='zar';E.className='glass';E.setAttribute('role','status');E.innerHTML='<div class="b"><i></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 2 5 13.500h5.500L9 22l9-12h-6z"/></svg></div><b></b><span></span>';$('goal').after(E)}E.hidden=false;yoz(1)}
  const yoz=h=>{const m=Math.ceil(VAQT-C.t-1e-6),f=Math.round(save.fuel);if(h||C.yf!=f){C.yf=f;E.children[1].textContent=`Zaryadlanmoqda: ${f}%`;E.firstChild.firstChild.style.transform=`scaleX(${f/100})`}if(h||C.ym!=m){C.ym=m;E.children[2].textContent=`Yana ${m} soniya`}};
  /* ---- Mashina yonidagi belgilar: kabel, unda yurgan nurlar, yerdagi yo'laklar va tepadagi batareya ---- */
  function yasa(){const G=new T.Group(),yash=new T.MeshBasicMaterial({color:0x35ff95,toneMapped:false}),xira=new T.MeshBasicMaterial({color:0x0d4a2b,toneMapped:false}),qora=new T.MeshBasicMaterial({color:0x101416}),p=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(.5,0,0),sh=new T.SphereGeometry(.055,8,6);for(const m of[yash,xira]){m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=-4}
    const k=document.createElement('canvas');k.width=256;k.height=128;const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;const B=new T.Mesh(new T.PlaneGeometry(1.3,.65),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));B.renderOrder=19;
    const tag=[-1,1].map(()=>new T.Mesh(p,xira)),yol=[-1,1].map(()=>new T.Mesh(p,yash)),nur=Array.from({length:7},()=>new T.Mesh(sh,yash)),uch=new T.Mesh(new T.SphereGeometry(.085,10,8),yash),chiroq=new T.Mesh(new T.BoxGeometry(.66,.07,.46),yash),K=new T.Mesh(new T.BufferGeometry(),qora);
    G.add(...tag,...yol,...nur,uch,chiroq,K,B);G.traverse(o=>{o.frustumCulled=false;o.castShadow=o.receiveShadow=false});scene.add(G);return{G,t,B,tag,yol,nur,uch,chiroq,K,q:-1}}
  // batareya rasmi: 10 bo'lak, faqat yangi bo'lak yonganda qayta chiziladi
  function rasm(q,k){const g=V.t.image.getContext('2d');g.clearRect(0,0,256,128);g.fillStyle='rgba(8,20,14,.86)';g.beginPath();g.roundRect(6,14,226,100,20);g.fill();g.strokeStyle='#eafff3';g.lineWidth=7;g.stroke();g.fillStyle='#eafff3';g.beginPath();g.roundRect(236,44,14,40,6);g.fill();for(let i=0;i<10;i++){g.fillStyle=i<q?'#2fe58a':i==q&&k?'#1f8f59':'rgba(234,255,243,.14)';g.fillRect(22+i*20,30,15,68)}
    g.fillStyle='#fff';g.strokeStyle='#0c2b1b';g.lineWidth=8;g.lineJoin='round';g.beginPath();for(const[x,y]of[[128,24],[92,70],[114,70],[106,106],[148,56],[124,56]])g.lineTo(x,y);g.closePath();g.stroke();g.fill();V.t.needsUpdate=true}
  function ulash(){V??=yasa();V.q=-1;const s=C.z,S=cu().S,c=Math.cos(P.h),n=Math.sin(P.h),L=(f,r)=>[P.x+c*f-n*r,P.z+n*f+c*r];
    // eng yaqin ustun: bot mashina turgan o'rinniki emas
    const U=UX.map(x=>[x,...dun(s,x+.36,-4.8)]),b=botlar(),bo=U.filter(u=>{const[x,z]=dun(s,u[0],OZ);return!b.some(a=>a.st=='bay'&&Math.hypot(a.x-x,a.z-z)<2)}),[ux,ax,az]=(bo.length?bo:U).sort((p,q)=>Math.hypot(p[1]-P.x,p[2]-P.z)-Math.hypot(q[1]-P.x,q[2]-P.z))[0];
    // uya ustundan uzoqdagi yon tomonda: kabel mashina yonidan o'tib, orqadan ham ko'rinadi
    const lf=(ax-P.x)*c+(az-P.z)*n,lr=-(ax-P.x)*n+(az-P.z)*c,k=lr<0?-1:1,hw=S.W/2,pf=-S.L*.355*(lf<-.5?-1:1),port=[...L(pf,k*(hw-.03)),(S.gh?.y??1.6)*.57],y=(x,z)=>YB(x,z)+.035,v=(x,z,h)=>new T.Vector3(x,h,z);
    const Q=[v(ax,az,1.15)],ich=Math.abs(lr)<hw+.55;{const[x,z]=L(Math.sign(lf)*(S.L/2+.3),k*(hw+.64)),d=Math.hypot(x-ax,z-az)||1;Q.push(v(ax+(x-ax)/d*.3,az+(z-az)/d*.3,.42));if(ich)Q.push(v(x,z,y(x,z)))}{const[x,z]=L(pf,k*(hw+.6)),o=Q[Q.length-1],d=Math.hypot(x-o.x,z-o.z);if(d>2.2)Q.push(v(o.x+(x-o.x)*.5,o.z+(z-o.z)*.5,y(o.x+(x-o.x)*.5,o.z+(z-o.z)*.5)));Q.push(v(x,z,y(x,z)+.16))}
    Q.push(v(port[0],port[1],(P.y||0)+port[2]));V.cur=new T.CatmullRomCurve3(Q,false,'centripetal');V.K.geometry.dispose();V.K.geometry=new T.TubeGeometry(V.cur,40,.028,6);V.uz=V.cur.getLength();
    V.uch.position.copy(Q[Q.length-1]);{const[x,z]=dun(s,ux,-5);V.chiroq.position.set(x,2.06,z);V.chiroq.rotation.y=s.a}
    for(const[i,q]of[-1,1].entries()){const[x,z]=L(-S.L/2,q*(hw+.34));for(const m of[V.tag[i],V.yol[i]]){m.position.set(x,y(x,z)+(m==V.yol[i]?.012:0),z);m.rotation.y=-P.h;m.scale.set(S.L,1,.13)}}V.bal=(S.gh?.y??1.6)+.72;V.G.visible=true}
  const _p=new T.Vector3();
  function chiz(){const u=clamp(save.fuel/100,0,1),n=V.nur.length,t=C.t*1.5/V.uz;for(let i=0;i<n;i++){V.cur.getPointAt((t+i/n)%1,_p);V.nur[i].position.copy(_p)}const m=.75+.45*Math.abs(Math.sin(C.t*3));V.uch.scale.setScalar(m);V.chiroq.visible=C.t%1<.7;for(const o of V.yol)o.scale.x=Math.max(.01,V.tag[0].scale.x*u);
    const q=Math.floor(u*10+1e-6),k=C.t%1<.55?1:0;if(q!=V.q||k!=V.k){V.q=q;V.k=k;rasm(q,k)}V.B.position.set(P.x,(P.y||0)+V.bal+Math.sin(C.t*2)*.04,P.z);V.B.quaternion.copy(cam.quaternion)}
  return{yaqin,get C(){return C},get V(){return V},
    act(z){if(!hovlida(z,P.x,P.z))return null;if(P.chg)return{t:'Zaryadlashni to‘xtatish',f:()=>tugat(0)};if(save.fuel>=99)return null;const r=reja();return{t:r?r.q?`Zaryadlash, ${QARZ}% gacha qarzga`:`Zaryadlash, ${foiz(r.b)} gacha ${fmt(r.n)} so‘m`:'Zaryadlash uchun pulingiz yo‘q',f:()=>boshla(z)}},
    // har kadr: zaryad, pul, belgilar va noto'g'ri shoxobchaga kirish
    tick(dt){if(C){if(!P.chg||!ok()||!ev())tugat(0);else{C.t+=dt;const u=Math.min(1,C.t/VAQT);save.fuel=C.a+(C.b-C.a)*u;if(u==1)tugat(1);else if((C.t|0)!=C.s){C.s=C.t|0;if(save.money<=0&&C.to<C.n&&save.fuel>=QARZ)tugat(0);else tola(u)}if(C){chiz();yoz()}}}
      if((kt-=dt)<0){kt=.2;if(!ev()||!ok()){if(ich&&!hovlida(ich,P.x,P.z,2))ich=null}else if(!ich||!hovlida(ich,P.x,P.z,2)){ich=W.zones.find(z=>(z.t=='fuel'||z.t=='metan')&&hovlida(z,P.x,P.z))||null;if(ich)xabar(ich)}}},
    xabar,
    // evakuator qo'yadigan o'rin: bo'sh ustun oldi; hammasi band bo'lsa, bot mashinaning o'rni, keyin hovlining o'rtasi
    joy(s){const b=botlar(),h=Math.atan2(-Math.cos(s.a),-Math.sin(s.a)),q=UX.map(x=>dun(s,x,OZ)).filter(([x,z])=>!oyinchi(x,z)),o=q.find(([x,z])=>!b.some(a=>Math.hypot(a.x-x,a.z-z)<3))||q[0];if(o){bosh(o[0],o[1]);return[...o,h]}const y=[0,-6,6,-11,11].map(x=>dun(s,x,6.6)),r=y.find(([x,z])=>!oyinchi(x,z)&&devor(x,z))||y[0];return[...r,-s.a]}};
  function xabar(z){banner('Mashinangiz elektr quvvati talab qiladi',`Bu yerda ${z.af?'benzin va metan':z.t=='fuel'?'benzin':'metan'} quyiladi. Zaryadlash stansiyasi xaritada E belgisi bilan ko‘rsatilgan.`)}
}
