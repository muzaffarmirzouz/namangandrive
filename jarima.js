// Jarima maydoni: "Ma'muriy amaliyot" budkasi, ichidagi xodim, kirishdagi shlagbaum va ruxsatnoma sahnasi (telefonni xodimga berish)
import * as T from 'three';
import {std,cv,tex,sm} from './util.js';
import {telefon} from './gildirak.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
const B=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
// budka devori x=6.2 da, oynasi darvoza tomonga ochiq. z: 7.75..11.25
const KX=6.2,KZ=9.5,EN=4.2,CH=3.5,QX=4.35,QZ=12.35,UCH=-3.7;
// Maydon chegarasi (mahalliy metr, +z yo'l tomon). Oxirgi nuqta bilan birinchisi orasi darvoza
export const YP=[[-5,13],[-17,13],[-17,-14.6],[-13.4,-14.6],[-13.4,-33],[21.6,-33],[21.6,-14.6],[48,-14.6],[48,13],[5,13]];
export const ichkari=(x,z,m=0)=>x>-17-m&&x<48+m&&z>-14.6-m&&z<13+m||x>-13.4-m&&x<21.6+m&&z>-33-m&&z<0;
// o'rinlar: [x, z, tumshug'i qaysi tomonga]. Qatorlar orasida 6 m dan keng yo'lak, darvozadan orqagacha o'rta yo'l bo'sh
const qt=(z,k,x0,n)=>Array.from({length:n},(_,i)=>[+(x0+i*3.2).toFixed(1),z,k]);
export const YK=[...qt(-11.9,1,-15.2,3),...qt(-11.9,1,8.2,12),...qt(-.4,-1,-15.2,3),...qt(4.6,1,-15.2,3),...qt(-.4,-1,16.4,9),...qt(4.6,1,16.4,9),...qt(-17.2,-1,-11.6,2),...qt(-17.2,-1,8.2,4),...qt(-29.9,1,-11.6,10)];
export const YE=[[-11.6,-29.9],[-8.4,-29.9],[14,-29.9],[17.2,-29.9]];
// avval bir oralatib, budkaga yaqin joylar to'ladi, qo'shni o'rinlar keyin
const YJ=YK.filter(([x,z])=>!YE.some(e=>e[0]==x&&e[1]==z)).map(([x,z,k])=>[x,z,k,(Math.round(Math.abs(x+15.2)/3.2)%2)*2+(Math.hypot(x-6,z-6)>27?1:0)]);
export function jarimaBino(W,s,b,{sign,lampM,lampAt}){
  const M={oq:std({color:0xeef0ec,roughness:.5}),ich:std({color:0xdcd6c6,roughness:.8}),kok:std({color:0x15479a,roughness:.4}),kul:std({color:0x8d949b,roughness:.45,metalness:.35}),qora:std({color:0x1c2026,roughness:.45}),yog:std({color:0x9a7047,roughness:.55}),bet:std({color:0xa9aaa6,roughness:.9})},Q={};
  const P=(m,...g)=>(Q[m]??=[]).push(...g),x1=KX+EN,cx=KX+EN/2,z0=KZ-CH/2,z1=KZ+CH/2;
  P('bet',B(EN+.5,.12,CH+.5,cx,.06,KZ));
  // darvoza tomondagi devor: ochiq oyna
  P('oq',B(.1,.92,CH,KX,.58,KZ),B(.1,.52,CH,KX,2.55,KZ),B(.1,1.26,.78,KX,1.67,z0+.39),B(.1,1.26,.78,KX,1.67,z1-.39));
  P('kul',B(.16,.05,1.98,KX,2.27,KZ),B(.16,1.26,.05,KX,1.67,z0+.78),B(.16,1.26,.05,KX,1.67,z1-.78));
  P('yog',B(.62,.05,2.06,KX+.06,1.06,KZ));
  // yo'l tomon: katta deraza; orqa tomon: eshik; yon tomon: yaxlit
  P('oq',B(EN,.92,.1,cx,.58,z1),B(EN,.52,.1,cx,2.55,z1),B(.6,1.26,.1,KX+.3,1.67,z1),B(.6,1.26,.1,x1-.3,1.67,z1),B(.1,2.7,CH,x1,1.47,KZ),B(2.7,2.7,.1,KX+1.35,1.47,z0),B(.45,2.7,.1,x1-.22,1.47,z0),B(1.05,.55,.1,x1-.97,2.54,z0));
  P('kul',B(3.06,.05,.16,cx,2.27,z1),B(3.06,.05,.16,cx,1.06,z1),B(.05,1.2,.14,cx,1.67,z1));for(const k of[0,1])P('kul',B(.05,1.2,.16,KX+.6+k*(EN-1.2),1.67,z1));
  P('kok',B(.98,2.12,.07,x1-.97,1.18,z0),B(EN+.04,.34,.02,cx,.31,z1+.06),B(.02,.34,CH+.04,KX-.06,.31,KZ),B(.02,.34,CH,x1+.06,.31,KZ),B(3.0,.34,.02,KX+1.55,.31,z0-.06));P('kul',B(.04,.16,.12,x1-1.34,1.12,z0-.07));
  // tom va oyna ustidagi soyabon
  P('kok',B(EN+.7,.2,CH+.7,cx,2.92,KZ),B(.95,.09,2.7,KX-.62,2.36,KZ));P('kul',B(.03,.5,.03,KX-.55,2.6,z0+.7),B(.03,.5,.03,KX-.55,2.6,z1-.7));
  // ichi: pol, orqa javon, papkalar, kompyuter, stul
  P('ich',B(EN-.1,.02,CH-.1,cx,.13,KZ),B(.02,2.6,CH-.1,x1-.06,1.45,KZ),B(EN-.1,2.6,.02,cx,1.45,z0+.06));
  for(const y of[.95,1.4,1.85])P('yog',B(.34,.03,2.3,x1-.26,y,KZ+.1));{const cs=['kok','oq','qora','kok','yog','oq'];let k=0;for(const y of[.965,1.415])for(let z=KZ-.95;z<KZ+1.15;z+=.092){k++;if(k%11==7)continue;P(cs[(k*7+(y*10|0))%6],B(.24,.30+(k%3)*.02,.075,x1-.25,y+.16,z))}}
  P('yog',B(1.5,.04,.6,KX+2.2,.80,z1-.42));P('qora',B(.52,.33,.03,KX+2.0,1.16,z1-.42),B(.05,.18,.05,KX+2.0,.92,z1-.42),B(.24,.015,.16,KX+2.0,.83,z1-.42),B(.42,.02,.15,KX+2.0,.835,z1-.66),B(.46,.06,.46,KX+2.05,.52,z1-1.15),B(.44,.5,.05,KX+2.05,.86,z1-1.36),B(.06,.4,.06,KX+2.05,.3,z1-1.15),B(.5,.04,.5,KX+2.05,.15,z1-1.15));
  // peshtaxta ustida: muhr, qog'ozlar
  P('oq',B(.21,.018,.30,KX+.10,1.095,KZ+.72),B(.21,.012,.30,KX+.12,1.11,KZ+.70));P('qora',B(.05,.06,.05,KX+.12,1.12,KZ-.74));P('kok',B(.07,.025,.07,KX+.12,1.10,KZ-.74),B(.018,.09,.018,KX+.12,1.16,KZ-.74));
  for(const m in Q)b.add(mergeGeometries(Q[m].splice(0)),M[m],0,0,0);
  const sc=new T.MeshStandardMaterial({color:0x0a1420,emissive:0x5fa8ff,emissiveIntensity:.7});b.add(B(.48,.29,.01),sc,KX+2.0,1.16,z1-.438,0);b.add(B(1.6,.04,.5),lampM,cx,2.79,KZ,0);b.add(B(.12,.03,1.7),lampM,KX-.62,2.30,KZ,0);
  const gl=new T.MeshStandardMaterial({color:0x9fc0cf,transparent:true,opacity:.20,roughness:.05,metalness:.2,depthWrite:false,side:2}),g1=b.add(new T.PlaneGeometry(3.0,1.18),gl,cx,1.67,z1+.01,0);g1.receiveShadow=false;
  // yozuvlar
  {const t=sign('MA’MURIY AMALIYOT','#123f86','#fff',3.3,.42,92);b.add(t,0,KX-.62-.49,2.60,KZ,0);t.rotation.y=-Math.PI/2;b.add(B(.05,.5,3.4),M.qora,KX-.62-.455,2.60,KZ);
    const u=sign('MA’MURIY AMALIYOT','#123f86','#fff',4.1,.52,92);b.add(u,0,cx,2.58,z1+.085,0);const v=sign('MA’MURIY AMALIYOT','#123f86','#fff',2.9,.38,92);b.add(v,0,KX+1.5,2.45,z0-.065,0);v.rotation.y=Math.PI;
    const w=sign('RUXSATNOMA\nSHU YERDA\nBERILADI','#123f86','#fff',.62,.62,128);b.add(w,0,KX-.057,1.72,z0+.385,0);w.rotation.y=-Math.PI/2}
  b.col(cx,KZ,EN/2+.05,CH/2+.05,3);lampAt(b,KX-.7,KZ,8);
  // shlagbaum qutisi va tayanchi
  b.add(mergeGeometries([B(.40,.98,.36,QX,.60,QZ),B(.48,.10,.44,QX,.05,QZ)]),M.oq,0,0,0);b.add(mergeGeometries([B(.42,.12,.38,QX,1.03,QZ),B(.42,.10,.38,QX,.42,QZ),B(.10,.86,.10,UCH,.43,QZ),B(.10,.16,.03,UCH,.93,QZ-.07),B(.10,.16,.03,UCH,.93,QZ+.07),B(.24,.04,.24,UCH,.03,QZ)]),M.kok,0,0,0);b.col(QX,QZ,.2,.18,1.1);b.col(UCH,QZ,.08,.1,1);
  const ich=(x,z,m=0)=>{const c=Math.cos(s.a),n=Math.sin(s.a);return ichkari((x-s.x)*c-(z-s.z)*n,(x-s.x)*n+(z-s.z)*c,m)};
  W.yard={...s,sc,L:b.L,ich,slot:b.L(-.3,-6),out:b.L(2.6,-1),
    // har kimga alohida o'rin: [x,z, piyoda turadigan joy, navbat]
joy:YJ.map(([x,z,k,q])=>[...b.L(x,z),b.L(x+1.3,z+k*3.4),q,-s.a+k*Math.PI/2]),odam:1,yol:(x,z)=>ich(x,z,3)||Math.abs((x-s.x)*Math.cos(s.a)-(z-s.z)*Math.sin(s.a))<7&&(x-s.x)*Math.sin(s.a)+(z-s.z)*Math.cos(s.a)>0,booth:b.L(KX-.7,KZ-.2),h:-s.a-Math.PI/2+Math.PI};
}

export function makeJarima(G){const{scene,P,F,W,makePerson,setObj,goTo,turnTo,hero,snd,gapir,OV,MAY,toast,say,dostlar,olib,ruxsat,skin}=G,y=W.yard,X={on:false,u:0};
  if(!y)return Object.assign(X,{tick(){},sahna(){},boshla(){},cam(){return false},act(){return null}});
  const c=Math.cos(y.a),n=Math.sin(y.a),L=y.L,I=(x,z)=>{const a=x-y.x,b=z-y.z;return[a*c-b*n,a*n+b*c]},H=(dx,dz)=>Math.atan2(dz*c-dx*n,dx*c+dz*n);
  // xodim
  const of=makePerson({officer:1,vest:0,skin}),U=of.userData,op=L(KX+.61,KZ+.2),ow=[op[0],op[1],H(-1,0)];U.nb=1;U.giveTel();of.visible=false;scene.add(of);let ot=0,sal=0;
  // shlagbaum qanoti: oq-qizil, uchida belgi. O'z guruhida, chunki qimirlaydi
  const g=new T.Group(),q=new T.Group();g.position.set(y.x,0,y.z);g.rotation.y=y.a;g.userData.roll=0;q.position.set(QX,1.06,QZ-.30);g.add(q);scene.add(g);
  const LEN=QX-UCH+.12,oq=[],qz=[],led=[];for(let i=0,x=0;x<LEN-.01;i++,x+=.5)(i%2?oq:qz).push(B(Math.min(.5,LEN-x),.12-.04*x/LEN,.06,-x-Math.min(.5,LEN-x)/2,0,0));for(let x=.75;x<LEN;x+=1.5)led.push(B(.09,.05,.075,-x,.06,0));
  const rq=std({color:0xd0181f,roughness:.4}),ro=std({color:0xf4f4f0,roughness:.4}),rk=std({color:0x2a2f36,roughness:.5}),lm=new T.MeshStandardMaterial({color:0x300505,emissive:0xff2a1a,emissiveIntensity:2.4});
  const me=(l,m)=>{const o=new T.Mesh(l.length>1?mergeGeometries(l):l[0],m);o.castShadow=true;q.add(o);return o};me(oq,ro);me(qz,rq);me(led,lm).castShadow=false;me([B(.62,.22,.12,.30,-.02,0),new T.CylinderGeometry(.13,.13,.34,18).rotateX(Math.PI/2).translate(0,0,.12)],rk);
  {const t=tex(cv(128,128,(g,w)=>{g.fillStyle='#fff';g.beginPath();g.arc(64,64,63,0,7);g.fill();g.fillStyle='#d0181f';g.beginPath();g.arc(64,64,58,0,7);g.fill();g.fillStyle='#fff';g.fillRect(24,52,80,24)}),{clamp:1}),m=std({map:t,roughness:.4,side:2}),d=new T.Mesh(new T.CircleGeometry(.30,28).translate(-LEN*.5,0,.05),m);d.castShadow=true;q.add(d);const e=new T.Mesh(new T.CircleGeometry(.30,28).rotateY(Math.PI).translate(-LEN*.5,0,-.05),m);q.add(e)}
  const mid=L((QX+UCH)/2,QZ),col={x:mid[0],z:mid[1],w:(QX-UCH)/2,d:.12,c,s:n,h:1.1,lo:1};W.bAdd(col);
  // qo'ldan qo'lga o'tadigan narsalar: telefon va ruxsatnoma
  const tl=telefon(),qo=new T.Mesh(new T.PlaneGeometry(.15,.21),std({side:2,roughness:.75,map:tex(cv(150,210,(g,w,h)=>{g.fillStyle='#fbfaf4';g.fillRect(0,0,w,h);g.fillStyle='#123f86';g.fillRect(12,12,126,16);g.font='800 15px Arial';g.textAlign='center';g.fillText('RUXSATNOMA',75,50);g.fillStyle='#8b909a';for(let i=0;i<7;i++)g.fillRect(14,66+i*13,i%3==2?74:122,4);g.strokeStyle='rgba(30,70,190,.85)';g.lineWidth=4;g.beginPath();g.arc(104,172,22,0,7);g.stroke();g.beginPath();g.arc(104,172,13,0,7);g.stroke();g.beginPath();g.moveTo(18,182);g.bezierCurveTo(34,150,42,196,66,170);g.stroke()}),{clamp:1})}));
  for(const o of[tl,qo]){o.visible=false;o.userData.roll=0;o.castShadow=true;scene.add(o)}
  const va=new T.Vector3,vb=new T.Vector3,qol=(o,v)=>{const b=o.userData.bones.find(b=>b.name=='RightHand');b.updateWorldMatrix(true,false);return v.set(0,0,.11).applyMatrix4(b.matrixWorld)};
  // k=0: qahramon qo'lida, k=1: xodim qo'lida
  const orada=(o,k,ty,rx)=>{qol(hero,va);qol(of,vb);o.position.copy(va).lerp(vb,k);o.position.y+=ty+Math.sin(k*Math.PI)*.03;o.rotation.order='YXZ';o.rotation.set(rx,-H(1,0)-Math.PI/2+Math.PI*k,0);o.visible=true};

  /* ---- shlagbaum: ruxsat berilsa ochiladi, mashina chiqib ketgach yopiladi ---- */
  const ichida=(x,z)=>{const[a,b]=I(x,z);return ichkari(a,b)&&b<QZ-.2},darv=(x,z,r)=>{const[a,b]=I(x,z);return Math.abs(a)<6&&Math.abs(b-QZ)<r},haydab=p=>p.car&&p.car.visible&&!(p.man&&p.man.visible)&&!p.kl;let op_=0,ct=0,nk=0,no_=0;
  function shlag(dt){const d=Math.hypot(P.x-y.x,P.z-y.z),fd=F.on?Math.hypot(F.x-y.x,F.z-y.z):d;g.visible=Math.min(d,fd)<420;nk-=dt;no_-=dt;
    if((ct-=dt)<=0){ct=.15;const bd=olib();let o=bd?bd>1:ichida(P.x,P.z);if(!o)for(const p of dostlar())if(haydab(p)&&darv(p.x,p.z,8)){o=true;break}
      if(!o&&op_&&(darv(P.x,P.z,4.6)||dostlar().some(p=>haydab(p)&&darv(p.x,p.z,4.6))))o=true;
      if(o!=!!op_){op_=o?1:0;if(Math.min(d,fd)<45){snd.tone(1180,0,.11,.10);snd.tone(o?1560:880,.14,.16,.10);snd.burst(190,1.4,.16,1.5,'lowpass')}lm.emissive.setHex(o?0x24ff6a:0xff2a1a);lm.color.setHex(o?0x05300f:0x300505)}
      col.x=X.u>.55?1e7:mid[0];
      // ruxsatsiz kirmoqchi bo'lsa
      if(!op_&&!F.on&&!bd&&no_<0&&Math.abs(P.v)<4&&!X.on){const[a,b]=I(P.x,P.z);if(Math.abs(a)<5&&b>QZ+1&&b<QZ+7){no_=40;gapir([MAY.kir],{at:op});U.stop_=3}}
      if(op_&&bd==0&&!F.on&&nk<0&&P.v>.6){const[a,b]=I(P.x,P.z);if(Math.abs(a)<6&&b>3&&b<QZ){nk=60;gapir([MAY.och],{at:op});U.wave_=2.6}}}
    X.u+=Math.max(-dt/1.9,Math.min(dt/1.7,op_-X.u));const k=sm(0,1,X.u);q.rotation.z=-k*1.50;
    // piyoda qanot ostidan o'tmaydi, chetidagi yo'lakdan yuradi
    if(F.on&&!F.ride&&X.u<.45){const[a,b]=I(F.x,F.z),e=b-(QZ-.30);if(a>UCH-.35&&a<QX+.3&&Math.abs(e)<.36){[F.x,F.z]=L(a,QZ-.30+(e<0?-.36:.36))}}}

  /* ---- xodim: kompyuterda ishlaydi, odam kelsa oynaga o'giriladi ---- */
  function xodim(dt){const M=F.on?F:P,d=Math.hypot(M.x-op[0],M.z-op[1]);of.visible=d<95;if(!of.visible){sal=0;return}ot+=dt;if(X.on&&X.st!='bor')return;
    const yq=F.on&&d<6.5;if(yq&&!sal){sal=1;U.sal_=1.5}if(!yq&&d>14)sal=0;for(const k of['sal_','stop_','wave_'])if(U[k]>0)U[k]-=dt;
    const pz=U.sal_>0?'salute':U.stop_>0?'stop':U.wave_>0?'wave':yq?'idle':ot%19<8?'write':'idle';turnTo(ow,yq||U.stop_>0||U.wave_>0?Math.atan2(M.z-ow[1],M.x-ow[0]):H(-1,.25),dt,4);setObj(of,ow[0],.13,ow[1],ow[2]);U.pose(pz,0,dt)}

  /* ---- sahna. tur 'tel': tanishiga telefon qilib, telefonni xodimga beradi; 'pul': to'lovdan keyin ruxsatnoma oladi ---- */
  const joy=L(KX-.60,KZ-.2);
  X.boshla=(tur,cb)=>{if(X.on)return;X.on=true;X.tur=tur;X.cb=cb;X.st='bor';X.t=0;X.w=[F.x,F.z,F.h];X.yol=[];const[a,b]=I(F.x,F.z);if(a>KX-.45){const z=b<KZ?Math.min(b,KZ-CH/2-.6):Math.max(b,KZ+CH/2+.6);X.yol.push(L(a,z),L(KX-1.1,z))}else if(Math.abs(b-KZ)>1.4)X.yol.push(L(KX-1.1,b));X.yol.push(joy);OV.pre(MAY);hero.userData.giveTel()};
  const kes=()=>{X.on=false;tl.visible=qo.visible=false;U.tel_=0};
  const bosq=(s,l)=>{X.st=s;X.t=0;X.s=l;X.f=0};
  X.sahna=dt=>{if(!X.on)return;if(!F.on||!olib()){kes();return}X.t+=dt;F.v=0;const J=hero.userData;
    if(X.st=='bor'){if(goTo(hero,X.w,...X.yol[0],2.1,dt,'walk',F.y))X.yol.shift();if(!X.yol.length||X.t>5){[X.w[0],X.w[1]]=joy;X.snap=1;if(X.tur=='tel'){bosq('gudok',1.0);snd.tone(480,0,.35);snd.tone(480,.6,.35)}else bosq('qog',9)}[F.x,F.z]=X.w;F.h=X.w[2];return}
    turnTo(X.w,H(1,.12),dt,7);turnTo(ow,H(-1,-.12),dt,6);[F.x,F.z]=X.w;F.h=X.w[2];setObj(hero,F.x,F.y,F.z,F.h);setObj(of,ow[0],.13,ow[1],ow[2]);const t=X.t;let a='idle',b='idle';tl.visible=qo.visible=false;
    if(X.st=='gudok'){a='phone';if(t>X.s){bosq('allo',OV.len(MAY.tan[0])+.35);gapir([MAY.tan[0]])}}
    else if(X.st=='allo'){a='phone';if(t>X.s){bosq('ber',Math.max(OV.len(MAY.tan[1])+.35,2.9));gapir([MAY.tan[1]])}}
    else if(X.st=='ber'){a=t<.75?'phone':'ber';b=t>X.s-1.35?'ber':'idle';if(t>.95)orada(tl,sm(X.s-.48,X.s-.24,t),.03,-.2);if(t>X.s){bosq('xodim',OV.len(MAY.tan[2])+.75);X.f=0}}
    else if(X.st=='xodim'){a=t<.35?'ber':'idle';b='phone';if(t<.16)orada(tl,1,.03,-.2);if(t>.4&&!X.f){X.f=1;gapir([MAY.tan[2]])}if(t>X.s)bosq('qayt',1.5)}
    else if(X.st=='qayt'){a=t>.25?'ber':'idle';b='ber';if(t>.2)orada(tl,1-sm(.80,1.04,t),.03,-.2);if(t>X.s)bosq('qog',9)}
    else if(X.st=='qog'){const g=MAY.tan[3],m=X.tur=='tel'?g:MAY.ol;b=t<1.5?'write':'ber';a=t>1.7?'ber':'idle';if(t>1.05&&!X.f){X.f=1;snd.stamp()}if(t>1.35&&X.f<2){X.f=2;gapir([m],{at:op})}if(t>1.72)orada(qo,1-sm(2.40,2.68,t),.06,-.35);if(t>Math.max(3.5,1.5+OV.len(m))){kes();[F.x,F.z]=L(KX-1.75-Math.random()*2.2,KZ-1.1-Math.random()*2.6);F.h=H(-.35,-1);F.cy=H(-.10,-1);F.snap=true;U.wave_=1.6;ruxsat(X.tur);return}}
    J.pose(a,0,dt);U.pose(b,0,dt);if(X.st=='xodim')of.userData.bones.find(b=>b.name=='Head').rotation.z+=Math.max(0,Math.sin(t*3.1))*-.10};
  // kamera: ikkovi yonidan
  X.cam=(cp,ct,tik)=>{if(!X.on||X.st=='bor')return 0;const u=Math.min(1,X.t*.12),yq=X.st=='ber'||X.st=='qayt'||X.st=='qog',A=L(tik?3.1:3.95-(yq?0:.35),tik?6.0:6.75-u*.12),Z=L(KX+.05,KZ-.05);cp.set(A[0],1.72,A[1]);ct.set(Z[0],yq?1.24:1.32,Z[1]);const s=X.snap;X.snap=0;return s?2:1};
  X.act=()=>{if(X.on||olib()||Math.hypot(F.x-joy[0],F.z-joy[1])>2.6)return null;return{t:'Xodim bilan gaplashish',f:()=>{U.sal_=1.4;gapir([MAY.sal],{at:op})}}};
  X.tick=dt=>{const far=Math.min(Math.hypot(P.x-y.x,P.z-y.z),F.on?Math.hypot(F.x-y.x,F.z-y.z):1e9);if(far>460){g.visible=of.visible=false;return}shlag(dt);xodim(dt)};
  X.L=L;X.I=I;X.of=of;X.arm=q;return X}
