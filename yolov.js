// Do'stning mashinasiga yo'lovchi bo'lib chiqish: eshik ochiladi, qahramon o'tiradi, keyin mashina bilan birga yuradi
import {sm} from './util.js';
import {yolov} from './net.js';
export function makeYol({net,F,hero,openDoor,seat,goTo,doorAt,toast,free}){
  const Y={on:0,st:'',id:0,k:'FR',o:1,io:0,w:null},JOY=['FR','RL','RR'],P=()=>net.pl.get(Y.id),oxir=p=>p.b[p.b.length-1];
  const eshik=(p,k,d)=>{const[lx,lz,sd]=doorAt(p.car,k),c=Math.cos(p.h),s=Math.sin(p.h);return[p.x+c*(lx-.4)-s*(lz+sd*d),p.z+s*(lx-.4)+c*(lz+sd*d)]};
  const yaqin=()=>{let b=null,m=1.9;for(const p of net.pl.values()){const l=oxir(p);if(!p.car||!p.car.visible||!l||l.foot||p.kl||p.yl||p.x===undefined)continue;const S=p.car.userData.S,c=Math.cos(p.h),s=Math.sin(p.h),dx=F.x-p.x,dz=F.z-p.z,d=Math.hypot(Math.max(0,Math.abs(dx*c+dz*s)-S.L/2),Math.max(0,Math.abs(-dx*s+dz*c)-S.W/2));if(d<m){m=d;b=p}}return b};
  const tamom=t=>{Y.on=0;Y.st='';F.yol=null;hero.visible=true;document.body.classList.remove('ride');F.v=0;F.snap=true;F.lx=undefined;if(t)toast(t)};
  Y.act=()=>{if(!net.on)return null;const p=yaqin();if(!p)return null;if(Math.abs(p.v)>1.3)return null;return{t:`${p.n}: mashinasiga o‘tirish`,f:()=>chiq(p)}};
  function chiq(p){const band=new Set([...net.pl.values()].filter(q=>q.yl&&q.yl.d==p.id).map(q=>q.yl.o)),J=JOY.map((k,i)=>[k,i+1,Math.hypot(...eshik(p,k,.7).map((v,j)=>v-(j?F.z:F.x)))]).filter(j=>!band.has(j[1])).sort((a,b)=>a[2]-b[2]);if(!J.length)return toast('Mashinada bo‘sh joy qolmabdi');
    Object.assign(Y,{on:1,id:p.id,k:J[0][0],o:J[0][1],st:'in',io:0,t:0,w:[F.x,F.z,F.h]});F.yol=Y;F.v=0;openDoor(p.car,Y.k,1,2.2)}
  Y.tush=(maj)=>{const p=P();if(Y.st!='go')return;if(!p)return tamom();if(!maj&&Math.abs(p.v)>1.6)return toast('Tushish uchun mashina to‘xtashi kerak');Y.st='out';Y.io=0;Y.w=null;hero.visible=true;openDoor(p.car,Y.k,1,2.2)};
  // haydovchi yonidan majburan chiqarish: aloqa uzildi yoki mashina sakrab ketdi
  Y.uz=t=>{if(!Y.on)return;const p=P();if(p&&p.car&&Y.st=='go'&&t!=0){const w=eshik(p,Y.k,1);if(free(w[0],w[1],.4)){F.x=w[0];F.z=w[1]}}tamom(t||'')};
  // piyoda qadami o'rnida ishlaydi
  Y.tick=dt=>{const p=P();F.v=0;if(!p||!p.car||p.x===undefined){tamom('Do‘stingiz bilan aloqa uzildi, mashinadan tushdingiz');return}const l=oxir(p);Y.t+=dt;
    if(Y.st=='in'){const[x,z]=eshik(p,Y.k,.6);if(l.foot){tamom();return}if(!Y.io){if(Math.abs(p.v)>2.4||Math.hypot(x-Y.w[0],z-Y.w[1])>9){tamom(`${p.n} jo‘nab ketdi`);return}if(goTo(hero,Y.w,x,z,2.4,dt)||Y.t>5)Y.io=.001}else{Y.io+=dt;seat(hero,p.car,p,Y.k,sm(.1,1,Y.io),dt,.6);if(Y.io>1.15||Math.abs(p.v)>3){Y.st='go';Y.io=0;openDoor(p.car,Y.k,0);hero.visible=false;document.body.classList.add('ride');F.cy=p.h;F.snap=true;toast(`${p.n}ning mashinasidasiz. Tushish uchun mashina to‘xtasin.`)}}F.x=Y.w[0];F.z=Y.w[1];return}
    if(Y.st=='go'){if(l.foot){Y.ft=(Y.ft||0)+dt;if(Y.ft>.5)Y.tush(1)}else Y.ft=0;return}
    if(Y.st=='out'){Y.io+=dt;if(Y.io<1.15)Y.w=[...seat(hero,p.car,p,Y.k,1-sm(.15,1.05,Y.io),dt,.75),p.h+(Y.k[1]=='R'?1:-1)*1.2];else{openDoor(p.car,Y.k,0);F.h=F.cy=Y.w[2];F.y=hero.position.y;tamom()}if(Y.w){F.x=Y.w[0];F.z=Y.w[1]}}};
  // tarmoq yangilangandan keyin: mashina qayerda bo'lsa, yo'lovchi ham o'sha yerda
  Y.ergash=()=>{if(Y.st!='go')return;const p=P();if(!p||p.x===undefined)return;if(Math.hypot(p.x-F.x,p.z-F.z)>90)F.snap=true;F.x=p.x;F.z=p.z;F.h=p.h;F.y=p.car?.position.y||0;F.e=F.y>1?F.y:0};
  Y.band=()=>Y.st=='go'?yolov(F.x,F.z,Y.id,Y.o):null;Y.h=()=>P()?.h??F.h;Y.matn=()=>{const p=P();return[p?`${p.n}ning mashinasi`:'',p?`${Math.round(Math.abs(p.v)*3.6)} km/soat`:'']};
  return Y}
