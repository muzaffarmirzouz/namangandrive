// Viloyat sudi zali: sudya minbari, ayblanuvchi joyi, kotiba va prokuror stollari, tinglovchilar o'rindiqlari. Bo'lim sahnasining bir chetida turadi.
import * as T from 'three';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {cv,tex} from './util.js';
export const SX=-60; // bo'lim xonasidan uzoqda
// Sudya kayfiyati: 0 - g'azabda ... 4 - xushkayfiyat. jar - jarima (ming so'm), huq - haydash huquqi necha daqiqaga to'xtatiladi, may - mashina jarima maydoniga
export const KAYF=[
 {n:'G‘azabda',c:'#c3271f',jar:2000,may:1,huq:5},
 {n:'Jahli chiqqan',c:'#dd6b1f',jar:1500,may:1,huq:0},
 {n:'Jiddiy',c:'#c9a01c',jar:1000,may:0,huq:3},
 {n:'Xotirjam',c:'#6fa52c',jar:600,may:0,huq:0},
 {n:'Kayfiyati yaxshi',c:'#2f9a4c',jar:300,may:0,huq:0}];
// o'rtachasi ko'proq uchraydi
export const kayfTanla=(r=Math.random())=>r<.14?0:r<.36?1:r<.66?2:r<.88?3:4;
// ayblanuvchining javoblari kayfiyatni ko'pi bilan bir pog'ona o'zgartiradi
export const kayfYakun=(m,d)=>Math.max(0,Math.min(4,m+Math.sign(d)));
export const kayfBar=m=>`<div class="kayf" role="img" aria-label="Sudyaning kayfiyati: ${KAYF[m].n}"><span>Sudyaning kayfiyati</span><b style="color:${KAYF[m].c}">${KAYF[m].n}</b><i>${KAYF.map((k,i)=>`<u style="background:${i<=m?KAYF[m].c:'#d8d0c1'}"></u>`).join('')}</i></div>`;
const bx=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z),cy=(a,b,h,x,y,z,n=20)=>new T.CylinderGeometry(a,b,h,n).translate(x,y,z),J=l=>mergeGeometries(l.map(g=>{const q=g.index?g.toNonIndexed():g;return q}));
export function sudZali(low){const G=new T.Group,M=(c,r=.6,m=0,x={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...x}),add=(g,m,sh=1)=>{const o=new T.Mesh(g,m);o.castShadow=!!sh;o.receiveShadow=true;G.add(o);return o};
  const yog=M(0x6b4226,.42),yogt=M(0x4a2c18,.45),och=M(0x9a6a40,.45),dev=M(0xe9e2d2,.9),olt=M(0xc79a3c,.35,.6),qora=M(0x17181c,.5),qiz=M(0x6e1a22,.95),oq=M(0xf5f3ec,.7);
  // pol, gilam, shift
  const pol=tex(cv(512,512,g=>{for(let i=0;i<8;i++)for(let j=0;j<4;j++){const v=((i*5+j*7)%6)*5;g.fillStyle=`rgb(${150+v},${112+v},${74+v})`;g.fillRect(i*64,j*128+(i%2)*64-64,64,128);g.fillRect(i*64,j*128+(i%2)*64+448,64,64);g.strokeStyle='rgba(60,36,18,.55)';g.lineWidth=2;g.strokeRect(i*64,j*128+(i%2)*64-64,64,128)}}),{rep:1}),pg=new T.PlaneGeometry(12,13).rotateX(-Math.PI/2).translate(0,0,1),u=pg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*6,u.getY(i)*6.5);add(pg,M(0xffffff,.42,0,{map:pol}),0);
  add(bx(1.5,.012,8.6,0,.007,3.0),qiz,0);add(J([bx(.05,.014,8.6,-.68,.008,3),bx(.05,.014,8.6,.68,.008,3)]),olt,0);
  // devorlar: pasti yog'och, tepasi och rang
  add(J([bx(12,2.9,.1,0,2.55,-5.45),bx(.1,2.9,13,-5.95,2.55,1),bx(.1,2.9,13,5.95,2.55,1),bx(12,2.9,.1,0,2.55,7.45)]),dev,0);add(J([bx(12,1.12,.14,0,.56,-5.43),bx(.14,1.12,13,-5.93,.56,1),bx(.14,1.12,13,5.93,.56,1),bx(12,1.12,.14,0,.56,7.43)]),och,0);
  {const l=[bx(12,.07,.19,0,1.14,-5.41),bx(.19,.07,13,-5.91,1.14,1),bx(.19,.07,13,5.91,1.14,1),bx(12,.14,.18,0,.07,-5.41),bx(.18,.14,13,-5.91,.07,1),bx(.18,.14,13,5.91,.07,1)];for(let i=0;i<13;i++)for(const s of[-1,1])l.push(bx(.17,1,.05,s*5.92,.6,-5.2+i));for(let i=-5;i<=5;i++)l.push(bx(.05,1,.17,i*1.05,.6,-5.42));add(J(l),yog,0)}
  add(new T.PlaneGeometry(12,13).rotateX(Math.PI/2).translate(0,4,1),M(0xf2efe7,1,0,{emissive:0xffffff,emissiveIntensity:.16}),0);
  {const l=[];for(const x of[-3.4,0,3.4])for(const z of[-3.2,.2,3.6])l.push(bx(1.7,.03,.34,x,3.97,z));add(J(l),new T.MeshBasicMaterial({color:new T.Color(1.5,1.46,1.36)}),0)}
  // derazalar va pardalar yon devorda
  {const nur=new T.MeshBasicMaterial({color:0xcfe0ee}),r=[],o=[],p=[];for(const s of[-1,1])for(const z of[-1.2,2.2]){o.push(bx(.02,1.9,1.35,s*5.885,2.3,z));r.push(bx(.06,1.98,.06,s*5.87,2.3,z),bx(.06,.06,1.4,s*5.87,2.3,z),bx(.08,.07,1.5,s*5.87,1.32,z),bx(.08,.07,1.5,s*5.87,3.28,z));for(const e of[-1,1])for(let k=0;k<4;k++)p.push(cy(.055,.065,2.5,s*5.80,2.18,z+e*(.60+k*.10),8))}add(J(o),nur,0);add(J(r),oq,0);add(J(p),qiz)}
  // sudya supasi, minbar va baland suyanchiqli kreslo
  add(J([bx(6.4,.3,3.0,0,.15,-3.9),bx(6.8,.15,.4,0,.075,-2.25)]),yogt);
  {const l=[bx(4.5,1.0,.1,0,.80,-2.62),bx(.1,1.0,.75,-2.2,.80,-2.98),bx(.1,1.0,.75,2.2,.80,-2.98)],t=[bx(4.8,.07,.96,0,1.33,-2.92),bx(4.7,.14,.2,0,.37,-2.6)];for(let i=0;i<5;i++)t.push(bx(.66,.64,.05,(i-2)*.86,.84,-2.555));add(J(l),yog);add(J(t),yogt);const f=[];for(let i=0;i<5;i++)for(const e of[-1,1])f.push(bx(.60,.02,.02,(i-2)*.86,.84+e*.28,-2.525),bx(.02,.56,.02,(i-2)*.86+e*.29,.84,-2.525));add(J(f),olt,0)}
  const kr=new T.Group;kr.position.y=.25;G.add(kr);const ad=(g,m)=>{const o=add(g,m);kr.add(o)};ad(J([bx(.72,1.55,.12,0,1.35,-4.22),bx(.62,.12,.6,0,.72,-3.92),bx(.09,.34,.5,-.36,.88,-3.92),bx(.09,.34,.5,.36,.88,-3.92),bx(.5,.6,.5,0,.36,-3.95)]),yogt);ad(J([bx(.54,1.2,.05,0,1.42,-4.15),bx(.54,.05,.5,0,.80,-3.92)]),qiz);ad(J([bx(.76,.05,.14,0,2.14,-4.22),cy(.05,.05,.12,-.36,2.2,-4.22,12),cy(.05,.05,.12,.36,2.2,-4.22,12)]),olt);
  // minbar ustida: hujjatlar, mikrofon, suv, bolg'acha tagligi
  add(J([bx(.32,.05,.23,-.85,1.39,-2.95),bx(.30,.04,.22,-.84,1.435,-2.94),bx(.21,.012,.30,.02,1.372,-2.92)]),oq);add(J([bx(.34,.03,.25,-.85,1.375,-2.95),cy(.045,.06,.03,.33,1.38,-2.72),cy(.008,.008,.22,.33,1.48,-2.76,8),new T.SphereGeometry(.024,10,8).translate(.33,1.6,-2.77)]),qora);add(cy(.075,.085,.035,.55,1.385,-2.90),yog);add(cy(.03,.026,.11,-1.35,1.42,-2.9,14),M(0xcfe4ee,.08,0,{transparent:true,opacity:.45}),0);
  // devordagi yozuv va tarozi
  const bd=(w,h,X,f,x,y,z)=>{const o=add(new T.PlaneGeometry(w,h),M(0xffffff,.6,0,{map:tex(cv(low?X/2:X,Math.round((low?X/2:X)*h/w),(g,W,H)=>{g.save();g.scale(W/X,W/X);f(g,X,X*h/w);g.restore()}),{clamp:1})}),0);o.position.set(x,y,z);return o};
  add(J([bx(4.3,.50,.05,0,3.66,-5.38)]),yogt);bd(4.2,.46,1680,(g,W,H)=>{g.fillStyle='#4a2c18';g.fillRect(0,0,W,H);g.fillStyle='#e8c46a';g.textAlign='center';g.textBaseline='middle';g.font='800 104px Georgia,"Times New Roman",serif';g.fillText('NAMANGAN VILOYAT SUDI',W/2,H*.54,W-70)},0,3.66,-5.35);
  add(cy(.56,.56,.05,0,0,0,48).rotateX(Math.PI/2).translate(0,2.78,-5.37),yogt);{const o=bd(1.1,1.1,512,(g,W)=>{const c=W/2;g.fillStyle='#16386f';g.fillRect(0,0,W,W);g.strokeStyle='#e0b858';g.lineWidth=14;g.beginPath();g.arc(c,c,c-14,0,7);g.stroke();g.lineWidth=4;g.beginPath();g.arc(c,c,c-34,0,7);g.stroke();g.fillStyle='#f0cd78';g.strokeStyle='#f0cd78';g.lineWidth=11;g.beginPath();g.moveTo(c,120);g.lineTo(c,372);g.moveTo(c-122,166);g.lineTo(c+122,166);g.stroke();g.beginPath();g.arc(c,116,15,0,7);g.fill();g.fillRect(c-66,368,132,18);g.fillRect(c-40,350,80,20);g.lineWidth=4;for(const s of[-1,1]){const x=c+s*118;g.beginPath();g.moveTo(x,166);g.lineTo(x-50,282);g.moveTo(x,166);g.lineTo(x+50,282);g.stroke();g.beginPath();g.arc(x,280,54,0,Math.PI);g.fill()}},0,2.78,-5.33);o.geometry=new T.CircleGeometry(.51,48)}
  // bayroq
  {add(J([cy(.022,.022,2.5,-2.75,1.55,-4.7,12),cy(.17,.2,.05,-2.75,.33,-4.7)]),olt);const g=new T.PlaneGeometry(.95,1.45,20,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+.475;p.setZ(i,Math.sin(x*15)*.055);p.setX(i,x*.62)}g.computeVertexNormals();const o=add(g,M(0xffffff,.8,0,{side:2,map:tex(cv(290,440,(g,w,h)=>{const s=(c,a,b)=>{g.fillStyle=c;g.fillRect(a*w,0,(b-a)*w+1,h)};s('#0099b5',0,.32);s('#ce1126',.32,.34);s('#fff',.34,.66);s('#ce1126',.66,.68);s('#1eb53a',.68,1)}),{clamp:1})}));o.position.set(-2.73,2.0,-4.7)}
  // kotiba (chapda) va prokuror (o'ngda) stollari
  {const l=[],t=[],q=[];for(const s of[-1,1]){t.push(bx(.8,.05,1.6,s*3.5,.77,-.9));l.push(bx(.05,.72,1.5,s*3.14,.39,-.9),bx(.62,.72,.05,s*3.5,.39,-1.65),bx(.62,.72,.05,s*3.5,.39,-.15));q.push(bx(.5,.07,.5,s*4.3,.46,-.9),bx(.06,.5,.48,s*4.55,.78,-.9),bx(.05,.44,.05,s*4.3,.22,-.9),bx(.46,.04,.46,s*4.3,.03,-.9))}add(J(l),yog);add(J(t),yogt);add(J(q),qora);add(J([bx(.02,.24,.36,-3.30,.93,-.9),bx(.24,.016,.36,-3.43,.80,-.9)]),M(0x9aa0a8,.35,.6));add(J([bx(.22,.03,.3,3.42,.81,-.7),bx(.21,.012,.3,3.45,.80,-1.15)]),oq);
    for(const[s,y]of[[-1,'KOTIBA'],[1,'PROKUROR']]){const o=bd(.62,.13,512,(g,W,H)=>{g.fillStyle='#4a2c18';g.fillRect(0,0,W,H);g.fillStyle='#e8c46a';g.textAlign='center';g.textBaseline='middle';g.font='800 72px Arial';g.fillText(y,W/2,H*.55)},s*3.105,.56,-.9);o.rotation.y=-s*Math.PI/2}}
  // ayblanuvchi minbari va to'siq
  add(J([bx(.95,.06,.42,0,1.03,.62),bx(.8,.98,.06,0,.51,.50),bx(.05,.98,.3,-.42,.51,.62),bx(.05,.98,.3,.42,.51,.62)]),yog);add(J([cy(.04,.05,.02,.2,1.07,.55),cy(.007,.007,.2,.2,1.16,.6,8),new T.SphereGeometry(.022,10,8).translate(.2,1.27,.63)]),qora);
  {const l=[],s=[];for(const e of[-1,1]){l.push(bx(4.6,.08,.1,e*3.4,.9,2.35),bx(4.6,.08,.08,e*3.4,.1,2.35),bx(.13,1,.13,e*1.12,.5,2.35));for(let i=0;i<15;i++)s.push(cy(.022,.03,.76,e*(1.35+i*.31),.5,2.35,8))}add(J(l),yogt);add(J(s),yog)}
  // tinglovchilar o'rindiqlari
  {const l=[],t=[];for(const z of[3.75,5.15])for(const e of[-1,1]){t.push(bx(3.5,.06,.46,e*3.0,.45,z));l.push(bx(3.5,.55,.06,e*3.0,.80,z+.27),bx(.07,.92,.55,e*3.0-1.76,.46,z+.02),bx(.07,.92,.55,e*3.0+1.76,.46,z+.02),bx(3.4,.3,.05,e*3.0,.28,z+.1))}add(J(l),yog);add(J(t),och)}
  // eshik
  add(bx(1.7,2.4,.1,0,1.2,7.38),yogt,0);add(J([bx(.72,2.2,.04,-.4,1.15,7.32),bx(.72,2.2,.04,.4,1.15,7.32)]),yog,0);
  return{G}}
// sudya bolg'achasi: qo'lga beriladi
export function bolgacha(){const g=mergeGeometries([new T.CylinderGeometry(.013,.017,.27,10).rotateX(Math.PI/2).translate(0,0,.13).toNonIndexed(),new T.CylinderGeometry(.043,.043,.13,16).translate(0,0,.27).toNonIndexed()]),o=new T.Mesh(g,new T.MeshStandardMaterial({color:0x5a3018,roughness:.35}));o.castShadow=true;return o}
