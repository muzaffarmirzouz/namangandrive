// Ijara skuterlari: yo'laklarda turadi, telefondagi ilova orqali pul to'lab haydaladi
import {clamp,lerp} from './util.js';
import {skuter,riderLights} from './gildirak.js';
export const START=3000,PERMIN=700;
export function makeRent(G){
  const {scene,F,W,near,at,roads,inJ,free,save,money,fmt,toast,snd,hero,setObj,panel,$,rand,U,low}=G,S=[],V=[],K={S,on:null,app:0};
  // joylar: katta ko'chalar yo'lagida uchtadan
  for(const r of roads){if(r.st||r.lk||r.el||r.park||r.id=='Z'||r.len<120)continue;let sd=1;for(let s=52;s<r.len-30;s+=low?260:185){sd=r.one?1:-sd;const L=[];for(let i=0;i<3;i++){const a=at(r,s+i*.75,sd*(r.hw+2.75));if(near(a.x,a.z,r.id).d<2||a.e>.02||inJ(a.x,a.z,6)||!free(a.x,a.z,.5)||W.trees.some(t=>Math.abs(t[0]-a.x)<.9&&Math.abs(t[1]-a.z)<.9)||W.bstops.some(b=>Math.hypot(b.x-a.x,b.z-a.z)<9))break;L.push({x:a.x,z:a.z,h:Math.atan2(a.dz,a.dx)+Math.PI/2*-sd+.18*(i-1),b:35+rand()*65|0})}if(L.length==3)S.push(...L)}}
  const n=low?6:12;for(let i=0;i<n;i++){const m=skuter();m.visible=false;scene.add(m);V.push({m,s:null})}
  let t0=0;const place=(v,s)=>{v.s=s;s.v=v;v.m.visible=true;v.m.rotation.order='YXZ';v.m.position.set(s.x,near(s.x,s.z).d>.05&&near(s.x,s.z).d<3.6?.165:.01,s.z);v.m.rotation.set(.09,-s.h,0)};
  K.act=()=>{if(K.on)return{t:'Skuterni qoldirish',f:()=>K.stop()};for(const s of S)if(s.v&&Math.hypot(s.x-F.x,s.z-F.z)<1.9)return{t:'Skuterni ilova orqali olish',f:()=>app(s)};return null};
  function app(s){K.app=1;K.s=s;hero.userData.giveTel();const ok=save.money>=START+PERMIN,no=()=>{K.app=0;$('dlg').hidden=true;$('c').focus()};
    panel('Skuter ilovasi',ok?'QR-kod o‘qildi. Skuter bo‘sh, haydashga tayyor.':'Hisobingizda pul yetmaydi. Pulsiz skuter ochilmaydi.',`<ul><li><span>Quvvati</span><b>${Math.round(s.b)}%</b></li><li><span>Boshlash</span><b>${fmt(START)} so‘m</b></li><li><span>Har daqiqa</span><b>${fmt(PERMIN)} so‘m</b></li><li><span>Hisobingiz</span><b>${fmt(save.money)} so‘m</b></li></ul>`,[...(ok?[[`To‘lash va boshlash`,()=>{$('dlg').hidden=true;K.app=2;K.t=0;money(-START);snd.cash()},1]]:[]),['Yopish',no]])}
  K.stop=msg=>{const s=K.on;if(!s)return;K.on=null;s.x=F.x;s.z=F.z;s.h=F.h;s.b=Math.max(5,s.b);const c=Math.cos(F.h),n=Math.sin(F.h);place(s.v,s);F.x-=-n*.75;F.z-=c*.75;F.v=0;hero.rotation.z=0;hero.rotation.x=0;toast(msg||`Safar tugadi: ${Math.max(1,Math.ceil(K.t/60))} daqiqa`);snd.tone(880,0,.1);snd.tone(660,.1,.16)};
  // quti: x,y joystik/klavisha: old (f) va yon (r)
  K.ride=(dt,f,r,mag)=>{const s=K.on;K.t+=dt;K.pay=(K.pay||0)+dt;if(K.pay>60/PERMIN*100){K.pay=0;if(save.money<100)return K.stop('Hisobingizda pul tugadi, skuter o‘chdi');money(-100)}s.b-=dt*.05;
    const an=K.an,vt=f<0?-1.2:Math.max(0,f)*7.2;F.v+=clamp(vt-F.v,-dt*(f<0?6:2.4),dt*2.3);const tr=clamp(r,-1,1)*lerp(2.1,1.15,clamp(F.v/7,0,1))*Math.min(1,Math.abs(F.v)*.6)*(F.v<0?-1:1);K.tr=(K.tr||0)+(tr-(K.tr||0))*Math.min(1,dt*7);F.h+=K.tr*dt};
  K.draw=dt=>{const s=K.on,c=Math.cos(F.h),n=Math.sin(F.h);K.rl=(K.rl||0)+(clamp((K.tr||0)*F.v*.05,-.26,.26)-(K.rl||0))*Math.min(1,dt*7);const m=s.v.m;m.rotation.order='YXZ';m.position.set(F.x+c*.13,F.y,F.z+n*.13);m.rotation.set(K.rl,-F.h,0);hero.rotation.order='YXZ';hero.position.set(F.x,F.y+.165,F.z);hero.rotation.set(K.rl,-F.h,0);hero.userData.pose('scoot',0,dt)};
  K.tick=(dt,M,show)=>{if((t0-=dt)<0){t0=.7;const L=show?S.filter(s=>s!=K.on).map(s=>[Math.hypot(s.x-M.x,s.z-M.z),s]).filter(a=>a[0]<120).sort((a,b)=>a[0]-b[0]).slice(0,n-1).map(a=>a[1]):[];for(const v of V)if(v.s&&v.s!=K.on&&!L.includes(v.s)){v.s.v=null;v.s=null;v.m.visible=false}for(const s of L)if(!s.v){const v=V.find(v=>!v.s);if(v)place(v,s)}}
    if(K.app==2){K.t+=dt;if(K.t>1.5){K.app=0;K.on=K.s;K.t=0;K.pay=0;F.h=F.cy=K.s.h;F.x=K.s.x;F.z=K.s.z;F.v=0;snd.tone(660,0,.1);snd.tone(990,.1,.18);toast('Skuter ochildi. Haydang! Tushish uchun yana shu tugmani bosing.')}}
    if(K.on)riderLights(U.night.value>0)};
  return K}
