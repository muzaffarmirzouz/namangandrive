// Migalkalarning yangi turlari va joylari: tomdagi panellar, old bamperdagi va orqa oyna tepasidagi chiroqlar. Hammasi kod bilan chizilgan.
// Fayl o'yin ochilishida yuklanmaydi: tuning.js uni shunday migalkali mashina birinchi marta ko'ringanda yoki avtoservisga yaqinlashganda oladi.
// Old va orqa chiroqlar kuzov shaklining o'zidan o'lchanadi: har bo'lagi bamper yoki oyna egri chizig'iga yotib turadi.
import * as T from 'three';
import {glowTex} from './car.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {RJ} from './raqamjoy.js';
import {kes,qismlar,kesh,ust} from './tuning.js';
const Kq=(c,w,h,d,x,y,z)=>c(new T.BoxGeometry(w,h,d).translate(x,y,z));
// old yoki orqa yuza bo'ylab joylar: har biri [x, y, z, burilish, qiyalik]. y0 - balandligi, h va d - bo'lakning bo'yi va eni, Z - markazlari (chapdan o'ngga)
const yuza=(car,s,y0,h,d,Z,nom)=>kesh(car,nom,u=>{const M=qismlar(u),en=(a,b)=>a===null?b:b===null?a:s>0?Math.max(a,b):Math.min(a,b),
    // bo'lak egallagan joyning eng chiqib turgan nuqtasi olinadi: panjara yoki bamper qirrasi chiroqni yopib qo'ymaydi
    L=Z.map(z=>{let x=null;for(const e of s>0?[-.45,0,.45]:[0])for(const f of s>0?[-.46,-.23,0,.23,.46]:[-.4,.4])x=en(x,kes(u,M,0,y0+e*h,z+f*d,s));return x}),b=L.findIndex(x=>x!==null);if(b<0)return null;for(let i=b-1;i>=0;i--)L[i]??=L[i+1];for(let i=1;i<L.length;i++)L[i]??=L[i-1];
  // orasi chuqur joyga tushib qolsa, chiroq ikki chetidagi bo'laklarga tayanib to'g'ri o'tadi
  const n=L.length,X=L.map((x,i)=>{let v=x;for(let j=0;j<=i;j++)for(let k=i;k<n;k++)if(k>j)v=en(v,L[j]+(L[k]-L[j])*(Z[i]-Z[j])/(Z[k]-Z[j]));return v});
  const o=n>>1,q=s<0?[y0-h,y0+h*.3].map(y=>kes(u,M,0,y,Z[o],s)):[null],e=s<0&&q[0]!==null&&q[1]!==null?Math.max(0,Math.min(1.2,Math.atan2(q[1]-q[0],h*1.3))):0;
  return Z.map((z,i)=>{const i0=Math.max(0,i-1),i1=Math.min(n-1,i+1);return[X[i],y0,z,i1>i0?-Math.atan2(X[i1]-X[i0],Z[i1]-Z[i0]):0,e]})});
// Orqa oynaning yuqori qirrasi: orqadan qaralganda pastdan tepaga qadam-baqadam yurib topiladi. Shunda tomdagi shisha (lyuk) bilan adashmaydi, spoyler tagidagi oyna ham to'g'ri chiqadi
// Uchqo'rg'onning orqa oynasi alohida shisha emas, qora bo'lak ichida: uning o'lchami tayyor yozilgan
const OYNA={tang:{y:1.545,zm:.5}},oyna=car=>OYNA[car.userData.type]||kesh(car,'oy',u=>{const m=u.oyna;if(!m)return null;const M=qismlar(u),kor=(y,z)=>{const a=kes(u,[m],0,y,z,-1);return a!==null&&a<-.6&&a<=kes(u,M,0,y,z,-1)+.012};let y=0;
  for(const z of[.22,-.22]){let b=0,t=0;for(let q=.75;q<2.1;q+=.015){if(kor(q,z)){b||=q;t=q}else if(b&&q-t>.055){if(t-b>.12)break;b=0}}y=Math.max(y,t)}if(!y)return null;let w=.3;for(let z=.3;z<.9;z+=.03)if(kor(y-.07,z))w=z;/* spoyler osilib tursa, chiroq uning tagidan oynaning o'ziga tushadi */const y1=y;for(let k=0;k<7&&[-.8,-.5,-.2,.2,.5,.8].filter(e=>kor(y-.04,e*w)).length<5;k++)y-=.02;if(y1-y>.13)y=y1;return{y,zm:w}});
/* ---------- Umumiy yig'uvchi: linzalar material bo'yicha bitta shaklga birlashadi ---------- */
const yig=(D,R)=>{const q=[],L=new Map,S=[];return{q,R,
    quti:(c,w,h,d,x,y,z)=>q.push(Kq(g=>R(g,c),w,h,d,x,y,z)),qos:(g,c)=>q.push(R(g,c)),
    linza(g,k,j){const i=k+','+j;if(!L.has(i))L.set(i,[]);g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');L.get(i).push(g)},nur(k,j,x,y,z,s,b=s){S.push([k,j,x,y,z,s,b])},
    tugat(x0=0,y0=0,soya=false){const G=new T.Group(),o=new T.Mesh(mergeGeometries(q).translate(-x0,-y0,0),D.qora);o.castShadow=soya;G.position.set(x0,y0,0);for(const[i,g]of L){const[k,j]=i.split(',').map(Number),m=new T.Mesh(mergeGeometries(g).translate(-x0,-y0,0),D.nur[k][j]);m.userData.nk=[k,j];G.add(m)}G.add(o);
      for(const[k,j,x,y,z,s,b]of S){const m=new T.Sprite(D.yog[k][j]);m.position.set(x-x0,y-y0,z);m.scale.set(s,b,1);m.renderOrder=8;m.userData.sk=[k,j];G.add(m)}return G}}};
const aylan=(g,bur,qiya,x,y,z)=>{if(qiya)g.rotateZ(qiya);if(bur)g.rotateY(bur);return g.translate(x,y,z)};
/* ---------- Tomdagi yangi turlar ---------- */
export function tomdagi(m,car,t,W,D,R){const Y=yig(D,R),x0=(t.xf+t.xr)/2+.16,u=(x,z)=>ust(car,x,z,t.y(x)),y0=Math.max(u(x0,0),u(x0,.2),u(x0,-.2)),oyoq=(z,y1,w=.09)=>{const b=u(x0,z)-.02;Y.quti('#1b1e22',w,Math.max(.03,y1-b),.05,x0,(b+y1)/2,z)};
  if(m==6){// qanotli panel: o'rtasi oldinda, ikki qanoti orqaga qayrilgan
    const a=.30,n=5,y=y0+.055,H=.085,d=(W/2-.10)/n,C=Math.cos(a),N=Math.sin(a);for(const s of[-1,1]){const jo=(r,g)=>aylan(g,s*a,0,x0+.05-N*r,0,s*(.10+C*r)),l=d*n;Y.qos(jo(l/2,new T.BoxGeometry(.25,.032,l+.05).translate(0,y,0)),'#101215');Y.qos(jo(l/2,new T.BoxGeometry(.19,.016,l+.03).translate(0,y+.022+H,0)),'#101215');
      for(let i=0;i<n;i++)Y.linza(jo((i+.5)*d,new T.BoxGeometry(.235,H-.006,d-.010).translate(0,y+.014+H/2,0)),s<0?7:6,(i+(s>0))%2);Y.qos(jo(l+.02,new T.CylinderGeometry(.095,.125,H+.03,16,1,false,s>0?-Math.PI/2:Math.PI/2,Math.PI).scale(1,1,.55).translate(0,y+.008+H/2,0)),'#101215');Y.nur(s<0?7:6,0,x0-.02,y+.10,s*W*.22,1.5);Y.nur(s<0?7:6,1,x0-.08,y+.10,s*W*.40,1.5);oyoq(s*W*.36,y)}
    Y.qos(new T.BoxGeometry(.26,.032,.24).translate(x0+.05,y,0),'#101215');Y.linza(new T.BoxGeometry(.24,H-.006,.19).translate(x0+.05,y+.014+H/2,0),5,0);Y.qos(new T.BoxGeometry(.20,.016,.22).translate(x0+.05,y+.022+H,0),'#101215');Y.nur(5,0,x0+.16,y+.06,0,1.1)}
  else if(m==7){// eski militsiya "lyustra"si: naycha ustida ikki ko'k mayoq va o'rtada karnay qutisi
    const y=y0+.085,z1=Math.min(.43,W*.38);for(const e of[-1,1])Y.qos(new T.CylinderGeometry(.014,.014,z1*2+.24,10).rotateX(Math.PI/2).translate(x0+e*.05,y,0),'#c7ccd2');for(const s of[-1,1]){oyoq(s*(z1-.13),y,.13);const z=s*z1;Y.qos(new T.CylinderGeometry(.095,.11,.05,24).translate(x0,y+.025,z),'#e4e8ec');Y.qos(new T.CylinderGeometry(.088,.088,.02,24).translate(x0,y+.058,z),'#17191d');Y.qos(new T.CylinderGeometry(.018,.018,.10,8).translate(x0,y+.11,z),'#c7ccd2');
      Y.linza(mergeGeometries([new T.CylinderGeometry(.070,.084,.13,24).translate(x0,y+.13,z),new T.SphereGeometry(.070,24,8,0,Math.PI*2,0,Math.PI/2).scale(1,.5,1).translate(x0,y+.195,z)].map(g=>g.toNonIndexed())),6,s<0?0:1);Y.nur(6,s<0?0:1,x0,y+.15,z,1.5)}
    Y.quti('#e4e8ec',.15,.15,.30,x0-.01,y+.095,0);Y.quti('#17191d',.012,.11,.25,x0+.068,y+.095,0);for(let i=0;i<5;i++)Y.quti('#aab0b6',.008,.008,.25,x0+.076,y+.052+i*.021,0)}
  else if(m==8||m==11){// yupqa LED panel: 8 ko'k-oq, 11 sariq-oq
    const am=m==11,y=y0+.05,h=.05,dx=am?.16:.13,n=am?10:12,d=(W-.06)/n;Y.quti('#101215',dx+.03,.026,W+.02,x0,y,0);Y.quti(am?'#1b1e22':'#c7ccd2',dx+.012,.012,W+.02,x0,y+.020+h,0);for(const s of[-1,1]){oyoq(s*W*.40,y);Y.qos(new T.CylinderGeometry(dx/2+.015,dx/2+.015,h+.038,16,1,false,s>0?-Math.PI/2:Math.PI/2,Math.PI).translate(x0,y+.007+h/2,s*W/2),'#101215')}
    for(let i=0;i<n;i++){const z=-W/2+.03+(i+.5)*d,o=i<n/2?0:1,oq=am?i==n/2-1||i==n/2:i%3==1;Y.linza(new T.BoxGeometry(dx,h,d-.009).translate(x0,y+.013+h/2,z),oq?5:am?0:4,am&&!oq?i%2:o)}
    for(const s of[-1,1]){Y.nur(am?0:4,s<0?0:1,x0,y+.05,s*W*.32,1.8);Y.nur(5,s<0?0:1,x0+.05,y+.05,s*W*(am?.06:.18),am?1:1.5)}}
  else if(m==9){// kapsula: yumaloq uzun qizil va ko'k gumbaz
    const y=y0+.05,r=.062,cap=(z0,z1)=>new T.CapsuleGeometry(r,z1-z0-2*r,6,18).rotateX(Math.PI/2).scale(1.75,1.12,1).translate(x0,y+.075,(z0+z1)/2),z1=W/2;Y.qos(new T.CapsuleGeometry(.05,W-.08,4,16).rotateX(Math.PI/2).scale(2.3,.45,1).translate(x0,y+.005,0),'#101215');for(const s of[-1,1]){oyoq(s*W*.36,y);Y.linza(cap(...(s<0?[-z1,-.085]:[.085,z1])),s<0?7:6,s<0?0:1);Y.nur(s<0?7:6,s<0?0:1,x0,y+.10,s*W*.30,2)}Y.linza(cap(-.075,.075),5,1);Y.nur(5,1,x0+.08,y+.08,0,.9)}
  else if(m==10){// kichik magnitli panel
    const y=y0+.012,w=.44,h=.062,sh=new T.Shape();for(const[i,[a,b]]of[[.10,-w/2+.05],[.10,w/2-.05],[.055,w/2],[-.055,w/2],[-.10,w/2-.05],[-.10,-w/2+.05],[-.055,-w/2],[.055,-w/2]].entries())sh[i?'lineTo':'moveTo'](a,b);const pl=(k,e,yy)=>{const g=new T.ExtrudeGeometry(sh,{depth:e,bevelEnabled:false}).rotateX(Math.PI/2).scale(k,1,k);return g.translate(x0,yy+e,0)};
    Y.qos(pl(1.04,.045,y-.02),'#101215');Y.qos(pl(.80,.014,y+.024+h),'#101215');for(const s of[-1,1]){for(const[i,zz]of[.085,.155].entries())Y.linza(new T.BoxGeometry(.185-.03*i,h,.064).translate(x0,y+.025+h/2,s*zz),s<0?7:6,s<0?i:1-i);Y.nur(s<0?7:6,s<0?0:1,x0,y+.07,s*.12,1.35)}Y.linza(new T.BoxGeometry(.19,h,.088).translate(x0,y+.025+h/2,0),5,0);Y.nur(5,0,x0+.08,y+.06,0,.8)}
  return Y.tugat(0,0,true)}
/* ---------- Old bamper: 1 - raqamning ikki yonida kuchli strobo, 2 - raqam ustida keng panel. Kuchli ko'k va oq ---------- */
export function oldgi(f,car,D,R){const u=car.userData,Y=yig(D,R),yr=RJ[u.type]?.[0][0]??.45,y=f==1?yr:yr+.100,h=f==1?.080:.048,n=f==1?3:7,d=f==1?.075:Math.min(.092,(u.S.W||1.7)*.66/14),b0=f==1?.285:0,Z=[];for(let i=-n;i<n;i++)Z.push(i<0?-b0+(i+.5)*d:b0+(i+.5)*d);
  const P=yuza(car,1,y,h+.02,d,Z,'o'+f);if(!P)return null;let x0=-9;
  for(const[i,[x,,z,bur]]of P.entries()){x0=Math.max(x0,x);const j=i<n?0:1,k=j?i-n:n-1-i,qo=g=>aylan(g,bur,0,x,y,z);Y.qos(qo(new T.BoxGeometry(.05,h+.020,d+.014).translate(.004,0,0)),'#101215');
    if(f==1)for(const e of[-1,1])Y.linza(qo(new T.BoxGeometry(.014,h/2-.006,d-.010).translate(.031,e*h/4,0)),e>0==k%2<1?4:5,j);else Y.linza(qo(new T.BoxGeometry(.014,h-.004,d-.010).translate(.031,0,0)),k%2?5:4,j)}
  // shu'la yerga botib kesilmasin: bo'yi past, eni keng
  const b=y*2+.1;for(const j of[0,1]){const m=P[j?n+(n>>1):n-1-(n>>1)];Y.nur(4,j,m[0]+.14,y,m[2],4.4,b);Y.nur(4,j,m[0]+.18,y,m[2],1.3,Math.min(1.1,b));Y.nur(5,j,m[0]+.16,y,m[2],f==1?2.4:2.6,Math.min(1.5,b))}
  return Y.tugat(x0,y)}
/* ---------- Orqa oynaning tepasi: 1 - ko'k-oq, 2 - qizil-ko'k ---------- */
export function orqadagi(o,car,D,R){const w=oyna(car);if(!w)return null;const Y=yig(D,R),n=10,W=Math.min(1.02,w.zm*2*.92),d=W/n,y=w.y-.040,P=yuza(car,-1,y,.05,d,Array.from({length:n},(_,i)=>-W/2+(i+.5)*d),'r');if(!P)return null;let x0=0;
  for(const[i,[x,,z,bur,q]]of P.entries()){x0=Math.min(x0,x);const j=i<n/2?0:1,oq=o==1?i%3==1:0;Y.qos(aylan(new T.BoxGeometry(.034,.056,d+.006).translate(-.008,0,0),bur,-q,x,y,z),'#101215');Y.linza(aylan(new T.BoxGeometry(.012,.036,d-.010).translate(-.027,0,0),bur,-q,x,y,z),o==1?oq?5:4:j?6:7,o==1?j:i%2)}
  for(const s of[-1,1]){const m=P[s<0?2:n-3],j=s<0?0:1;Y.nur(o==1?4:j?6:7,o==1?j:0,m[0]-.12,y,m[2],1.5);if(o==1)Y.nur(5,j,m[0]-.13,y,m[2],1.1);else Y.nur(j?6:7,1,m[0]-.12,y,m[2]*.5,1.2)}
  return Y.tugat(x0,y)}
/* ---------- Asfaltdagi shu'la: old bamperdagi chiroq yo'lni yoritadi. Ekran emas, faqat mashina oldidagi yer yorishadi ---------- */
let YM;const yerMat=()=>YM??=[0x2b62ff,0xdfeaff].map(c=>new T.MeshBasicMaterial({map:glowTex,color:c,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
let YG;export const shula=car=>{YG??=(()=>{const g=new T.PlaneGeometry(11,8,8,4).rotateX(-Math.PI/2);g.userData.keep=1;return g})();const G=new T.Group();for(const m of yerMat()){const o=new T.Mesh(YG,m);o.renderOrder=6;G.add(o)}G.position.set(car.userData.S.L/2+3.0,.03,0);return G};
// kuchli ko'k-oq maromi: ko'k ikki marta qisqa, keyin oq bir marta, so'ng narigi tomoni. Oq har tomonda 0,9 soniyada bir marta yonadi, chetlari yumshoq: ko'zni charchatmaydi
const CH=.9,top=(t,a,b)=>{const k=(t-a)/(b-a);return k<=0||k>=1?0:Math.min(1,Math.sin(k*Math.PI)*1.7)};
export const kuchli=t=>{const V=[[0,0],[0,0]];for(const j of[0,1]){const k=(t/CH+j*.5)%1;V[0][j]=Math.max(top(k,0,.13),top(k,.15,.28));V[1][j]=top(k,.29,.47)}return V};
export const yerNur=(t,tun)=>{if(!YM)return;YM[0].visible=YM[1].visible=!!tun;const k=(t/CH*2)%1;YM[0].opacity=(tun?.95:0)*top(k,0,.58);YM[1].opacity=(tun?.45:0)*top(k,.56,.98)};
