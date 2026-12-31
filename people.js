// Odamlar: oddiy piyodalar va YPX xodimi (rasmiy belgilarsiz, o'yin uchun o'ylab topilgan)
import * as T from 'three';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {std0 as std} from './util.js';
import {telefon} from './gildirak.js';
import OD from './cars/odam.js';
const mat=std({vertexColors:true,roughness:.8});
const C=(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const cap=(r,l,c,x,y,z,sx=1,sz=1)=>C(new T.CapsuleGeometry(r,l,5,12).scale(sx,1,sz).translate(x,y,z),c),sph=(r,c,x,y,z,a=1,b=1,d=1)=>C(new T.SphereGeometry(r,18,12).scale(a,b,d).translate(x,y,z),c),box=(w,h,d,c,x,y,z)=>C(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
// ---------- Odam yurishi: qadam sikli bo'yicha bo'g'im burchaklari (gradus; 0 = tovon yerga tegishi, 60% = oyoq uchi uzilishi) ----------
const GW={h:[29,25,18,8,-3,-11,-8,10,25,31,29],k:[4,16,17,9,5,11,36,61,50,17,4],a:[0,-6,3,7,10,3,-17,-8,0,1,0]},GR={h:[36,30,17,2,-11,-6,14,38,52,48,36],k:[20,40,40,25,18,46,86,104,80,36,20],a:[4,18,20,4,-20,-18,-6,2,5,5,4]};
const cur=(T0,p)=>{p=(p%1+1)%1*10;const i=p|0,f=p-i,a=T0[(i+9)%10],b=T0[i],c=T0[i+1],d=T0[i+2>10?i-8:i+2];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))},RD=Math.PI/180,BG={TH:.42,SHK:.43,FT:.10,A:90};
const US0=[1,0,1];
const mixT=(k,p,r)=>cur(GW[k],p)*(1-r)+cur(GR[k],p)*r;
// Tirik turish: og'irlik bir oyoqdan boshqasiga o'tadi, bosh atrofga qaraydi, qo'llar vaqti-vaqti bilan ishga tushadi (soatga qarash, orqaga olish, qo'l qovushtirish)
const ORQA={sL:-24,sR:-24,eL:0,eR:0,cf:62,bL:8,bR:8};
const xs=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},TIR=new Set(['idle','phone','film','film2','gap','tingla']);
function tirik(o,t,J,m){const f=J.ph,w=Math.tanh(2.6*Math.sin(t*.42+f)),film=m[0]=='f',L=Math.max(0,w),R=Math.max(0,-w),br=Math.sin(t*1.5),k=film?.6:1;
  o.sx=w*.034*k;o.roll=w*3.1*k;o.hL=1.5+L*8;o.kL=3+L*14;o.aL=o.kL-o.hL;o.hR=1.5+R*8;o.kR=3+R*14;o.aR=o.kR-o.hR;o.yaw=w*2.5;o.tw=-w*3+Math.sin(t*.31+f)*3;o.lean=(film?o.lean:-1.2)+br*.8;
  if(film)return;const s2=t/2.4+f,h=xs(s2|0,f);o.hd=h<.4?0:(h-.7)*110;o.nod=(xs(s2|0,f+3)-.6)*9;
  const go=(e,d)=>{for(const q in d)o[q]+=(d[q]-o[q])*e};
  if(m=='gap'){const g=.5+.5*Math.sin(t*.8+f);o.sR=30+Math.sin(t*2.3)*13+Math.sin(t*5.1)*5;o.eR=72+Math.sin(t*2.9+1)*19;o.bR=5+Math.sin(t*1.7)*9;o.sL=4+g*(22+Math.sin(t*2.1+2)*10);o.eL=16+g*(50+Math.sin(t*3.3)*15);o.bL=6;o.hd=Math.sin(t*.9)*7;o.nod=-2+Math.sin(t*3.1)*3.5;o.lean=-3+Math.sin(t*1.2)*2;return}
  if(m=='tingla'){o.hd*=.25;o.nod=-3-6*Math.max(0,Math.sin(t*4.4))*(Math.sin(t*.9+f)>.2?1:0);if(f<3)go(1,{sL:26,sR:32,eL:98,eR:98,bL:-9,bR:-9});else go(1,ORQA);return}
  const c=t/7.5+f*3,z=c-Math.floor(c),e=Math.min(1,Math.max(0,Math.min(z*7,(.82-z)*7))),q=xs(c|0,f+9);
  if(m=='phone'){o.nod=-5+Math.sin(t*2.7)*2;o.hd*=.5;go(q<.6?e:0,{sL:24+Math.sin(t*2.2)*13,eL:62+Math.sin(t*3.1)*20,bL:8});return}
  o.sL=2+Math.sin(t*.9+f)*2.5;o.sR=2-Math.sin(t*.8+f)*2.5;
  go(e,q<.2?{sL:31,eL:84,bL:-8,nod:-18,hd:-12}:q<.42?ORQA:q<.60?{sL:26,sR:32,eL:98,eR:98,bL:-9,bR:-9}:q<.70?{sR:62,eR:132,bR:26,nod:-6}:{})}
// bo'g'imlar: h son, k tizza, a to'piq, s yelka, e tirsak, b qo'lni chetga ochish; tana: lean, yaw, roll, tw, hd
function motion(J,mode,sp,dt){const G=J.G||BG,TH=G.TH,SHK=G.SHK,FT=G.FT,M=J.M??={w:0,p:Math.random(),c:{},y:0},t=J.t+=dt,walk=WK.has(mode)&&sp>.05,r=Math.max(0,Math.min(1,(sp-2.1)/1.3)),amp=(Math.max(.55,Math.min(1.08,.50+.40*sp)))*(1-r)+Math.min(1.1,.78+.075*sp)*r;
  M.w+=((walk?1:0)-M.w)*Math.min(1,dt*(walk?7:6));if(walk){M.sp=sp;M.r=r;M.amp=amp}const R=M.r||0,A0=M.amp||1,st=((1.10*A0+.10)*(1-R)+(1.42+.29*(M.sp||0))*R)*(TH+SHK)/.85;M.p+=(M.w>.02?(M.sp||0)*Math.max(.35,M.w)/st:0)*dt;
  const br=Math.sin(t*1.5),sw=Math.sin(t*.55+(J.ph||0)),o={hL:1.5+sw*1.2,kL:3+Math.max(0,sw)*5,aL:1.5,hR:1.5-sw*1.2,kR:3+Math.max(0,-sw)*5,aR:1.5,sL:2+br*.8,sR:2-br*.8,eL:13,eR:13,bL:7,bR:7,lean:-1+br*.5,yaw:sw*2,roll:sw*1.4,tw:-sw*2,hd:Math.sin(t*.31+(J.ph||0)*2)*13,nod:0,wr:0,sx:sw*.018,to:7,fw:0,cf:0};
  const D=DOF[mode];if(D)D(o,t);if(J.tirik&&TIR.has(mode))tirik(o,t,J,mode);const us=J.tirik?J.us??=[.72+Math.random()*.5,Math.random()*5-2.5,.75+Math.random()*.6]:US0;
  const w=M.w;if(w>.004){const p=M.p,P=p+.5,c=Math.cos(p*6.2832),sn=Math.sin(p*6.2832),arm=(17+Math.min(9,(M.sp||0)*4))*us[0]*(1-R)+44*R,g={hL:mixT('h',p,R)*A0,kL:mixT('k',p,R)*(R>.5?A0:Math.min(1,.4+.6*A0)),aL:mixT('a',p,R)*A0,hR:mixT('h',P,R)*A0,kR:mixT('k',P,R)*(R>.5?A0:Math.min(1,.4+.6*A0)),aR:mixT('a',P,R)*A0,
     sL:-2-arm*Math.cos(p*6.2832-.16)*1.02,sR:-2+arm*Math.cos(p*6.2832-.16),eL:(20-13*Math.cos(p*6.2832-.62))*(1-R)+(86-14*c)*R,eR:(20+13*Math.cos(p*6.2832-.62))*(1-R)+(86+14*c)*R,bL:6+1.6*sn+3*R,bR:6-1.6*sn+3*R,lean:-(3+7*R)+us[1]*(1-R),yaw:c*-(6-1.5*R)*A0,roll:(sn*3.6*us[2]+Math.sin(p*12.566+.6)*.5)*(1-R*.45),tw:c*10*(.8+.5*R),hd:(J.tirik?(xs(t/2.8+J.ph|0,J.ph)<.55?0:(xs(t/2.8+J.ph|0,J.ph)-.775)*150):Math.sin(t*.4+(J.ph||0))*5)*(1-R),nod:Math.cos(p*12.566+.5)*1.1*(1-R),wr:0,sx:-sn*.030*(1-R*.6)*A0,to:6-3*R,fw:Math.sin(p*12.566)*.010*(1-R)};const up=mode=='walk'||!D;for(const k in g){if(!up&&'sLsReLeRbLbRhdnodwr'.includes(k)&&k!='h')continue;o[k]+=(g[k]-o[k])*w}}
  // silliq o'tish
  const c=M.c,q=Math.min(1,dt*(walk?22:mode=='jump'||mode=='land'?17:8));for(const k in o)c[k]=c[k]===undefined?o[k]:c[k]+(o[k]-c[k])*q;
  if(mode=='bike'){const f=J.cr||0,hx=-.17,hy=.965;for(const[s,p]of[['R',f+Math.PI],['L',f]]){const ax=-.018+Math.cos(p)*.152-.05-hx,ay=.289+Math.sin(p)*.152+.10-hy,D=Math.min(TH+SHK-.012,Math.hypot(ax,ay)),al=Math.atan2(ax,-ay),h=al+Math.acos((TH*TH+D*D-SHK*SHK)/(2*TH*D)),k=Math.PI-Math.acos((TH*TH+SHK*SHK-D*D)/(2*TH*SHK));c['h'+s]=h/RD;c['k'+s]=k/RD;c['a'+s]=k/RD-h/RD-6+Math.sin(p)*8}c.fw=0;c.py=0;return c}
  // eng past nuqta (tovon yoki oyoq uchi) doim yerda: chanoq o'zi ko'tarilib tushadi
  let mn=9;for(const s of['L','R']){const a=c['h'+s]*RD,b=a-c['k'+s]*RD,f=b+c['a'+s]*RD,y=-TH*Math.cos(a)-SHK*Math.cos(b),x0=Math.sin(f),k0=Math.cos(f);mn=Math.min(mn,y-.055*x0-FT*k0,y+.19*x0-FT*k0)}
  c.py=-mn-(TH+SHK+FT)+(R>0?Math.abs(Math.sin(M.p*6.2832+.9))*.055*R*w:0);return c}
const WK=new Set(['walk','jet','mitt','hold','cuff','text','film','carry','taslim']);
const DOF={jump:(o,t)=>{o.hL=46;o.kL=74;o.aL=-24;o.hR=14;o.kR=52;o.aR=-30;o.sL=-34;o.sR=58;o.eL=44;o.eR=52;o.bL=20;o.bR=22;o.lean=-9;o.nod=-2;o.hd=0;o.roll=o.yaw=o.tw=o.sx=0},land:o=>{o.hL=o.hR=46;o.kL=o.kR=66;o.aL=o.aR=-18;o.sL=o.sR=-14;o.eL=o.eR=34;o.bL=o.bR=16;o.lean=-20;o.nod=8;o.hd=0;o.roll=o.yaw=o.tw=o.sx=0},fold:o=>{o.sL=26;o.sR=32;o.eL=98;o.eR=98;o.bL=o.bR=-9;o.hd=0;o.nod=2;o.lean=3;o.hL=o.hR=1.5;o.kL=o.kR=2;o.aL=o.aR=0;o.roll=o.yaw=o.tw=o.sx=0;o.to=16},sip:(o,t)=>{o.sR=48;o.eR=122;o.bR=-24;o.nod=6;o.hd=0},holdit:(o,t)=>{o.sR=18;o.eR=74;o.bR=2},jet:(o,t)=>{o.sR=48+Math.sin(t*2.3)*9;o.eR=26;o.bR=-4;o.sL=52+Math.sin(t*2.3)*9;o.eL=46;o.bL=-14;o.lean=-7;o.nod=-8;o.hd=0},mitt:(o,t)=>{o.sR=62+Math.sin(t*5.2)*20;o.eR=22;o.bR=6+Math.cos(t*5.2)*16;o.sL=34;o.eL=34;o.bL=4;o.lean=-20;o.nod=-10;o.hd=0},sitel:o=>{o.hL=o.hR=86;o.kL=o.kR=88;o.aL=o.aR=2;o.sR=36;o.eR=88;o.bR=-3;o.sL=24;o.eL=66;o.nod=-24;o.hd=0;o.lean=-2;o.roll=o.yaw=0},
  coffee:(o,t)=>{const q=(t%7)/7,u=Math.max(0,Math.sin(Math.min(1,q*2)*Math.PI));o.hL=o.hR=86;o.kL=o.kR=88;o.aL=o.aR=2;o.sL=30;o.eL=26;o.bL=2;o.sR=28+u*18;o.eR=70+u*56;o.bR=-2-u*24;o.lean=-2+u*4;o.nod=u*7;o.hd=0;o.roll=o.yaw=0},type2:(o,t)=>{o.sL=36+Math.sin(t*9)*3;o.sR=36+Math.sin(t*11)*3;o.eL=o.eR=62;o.nod=-14;o.hd=0},point2:(o,t)=>{o.sR=84+Math.sin(t*1.3)*6;o.eR=16;o.bR=4;o.hd=0;o.nod=4},
  prone:o=>{o.sL=o.sR=-30;o.eL=o.eR=0;o.cf=74;o.bL=o.bR=6;o.lean=-7;o.nod=4;o.hd=58;o.hL=o.hR=-2;o.kL=4;o.kR=9;o.aL=o.aR=-52;o.roll=o.yaw=o.tw=o.sx=0},
  kneel:(o,t)=>{o.hL=82;o.kL=84;o.aL=2;o.hR=4;o.kR=92;o.aR=-34;o.sL=46+Math.sin(t*5)*3;o.sR=52+Math.sin(t*6)*4;o.eL=22;o.eR=18;o.bL=o.bR=-2;o.lean=-32;o.nod=-14;o.hd=0;o.roll=o.yaw=o.tw=o.sx=0},
  taslim:(o,t)=>{o.sL=158+Math.sin(t*2.1)*1.5;o.sR=158+Math.sin(t*1.8)*1.5;o.eL=o.eR=22;o.bL=o.bR=24;o.hd=Math.sin(t*.9)*7;o.nod=-5;o.lean=-1},kamera:(o,t)=>{o.sL=66;o.eL=52;o.sR=66;o.eR=52;o.bL=o.bR=-4;o.hd=Math.sin(t*.4)*2;o.nod=-5},tik:(o,t)=>{o.sL=o.sR=-24;o.eL=o.eR=0;o.cf=62;o.bL=o.bR=8;o.lean=1.5;o.nod=0;o.hd=Math.sin(t*.27)*9;o.roll=o.yaw=o.tw=0},write2:(o,t)=>{const k=Math.sin(t*3.1);o.sR=58+k*5;o.eR=38+k*9;o.bR=9;o.sL=4;o.eL=16;o.nod=-3+k*2;o.hd=0;o.lean=-3;o.roll=o.yaw=o.tw=0},uzr:(o,t)=>{o.sL=20;o.sR=22;o.eL=o.eR=56;o.bL=o.bR=-13;o.nod=-11+Math.sin(t*1.25)*4+Math.sin(t*2.9)*1.2;o.hd=Math.sin(t*.43)*4;o.lean=-3;o.roll=o.yaw=o.tw=o.sx=0},
  sign:o=>{o.sL=o.sR=27;o.eL=o.eR=74;o.bL=o.bR=11;o.hd=0;o.nod=0;o.roll=o.yaw=o.tw=o.sx=0},film:(o,t)=>{o.sR=74+Math.sin(t*.9)*2;o.eR=46+Math.sin(t*.7)*2;o.bR=-3;o.hd=Math.sin(t*.23)*3;o.nod=-3},
  film2:(o,t)=>{o.sL=62+Math.sin(t*.8)*2;o.eL=58;o.sR=62+Math.sin(t*.8)*2;o.eR=58;o.bL=-9;o.bR=-9;o.hd=0;o.nod=-3},
  text:o=>{o.sR=32;o.eR=92;o.bR=-3;o.nod=-24;o.hd=0},
  point:(o,t)=>{o.sR=78+Math.sin(t*2)*3;o.eR=8;o.bR=6;o.hd=0},
  cuff:o=>{o.sL=o.sR=-30;o.eL=o.eR=0;o.cf=74;o.bL=o.bR=6;o.lean=-17;o.nod=-14;o.hd=0},
  hold:o=>{o.sL=44;o.eL=34;o.sR=36;o.eR=44;o.bL=0;o.bR=-6;o.lean=-6;o.hd=0},
  bike:o=>{o.sL=o.sR=62;o.eL=o.eR=12;o.bL=o.bR=2;o.lean=-26;o.nod=12;o.hd=0;o.yaw=o.roll=o.tw=o.sx=0},
  scoot:o=>{o.hL=17;o.kL=12;o.hR=-9;o.kR=10;o.aL=-4;o.aR=16;o.sL=o.sR=43;o.eL=o.eR=24;o.bL=o.bR=3;o.lean=-5;o.hd=0;o.yaw=o.roll=o.tw=o.sx=0;o.to=3},stop:(o,t)=>{o.sR=88+Math.sin(t*6)*14;o.eR=10;o.bR=12;o.sL=2;o.hd=0},
  salute:o=>{o.sR=62;o.bR=68;o.eR=128;o.wr=1;o.sL=0;o.eL=4;o.hd=0;o.lean=1},
  write:(o,t)=>{o.sL=34;o.eL=78;o.sR=36;o.eR=82+Math.sin(t*12)*4;o.bL=3;o.bR=3;o.nod=-24;o.hd=0},
  photo:o=>{o.sL=66;o.eL=52;o.sR=66;o.eR=52;o.bL=-4;o.bR=-4;o.hd=0;o.nod=-6},
  ber:(o,t)=>{o.sR=63+Math.sin(t*1.7)*1.2;o.eR=9;o.bR=-3;o.lean=-5;o.nod=-7;o.hd=0},
  wave:(o,t)=>{o.sR=150;o.bR=22;o.eR=28+Math.sin(t*6.5)*24;o.hd=0},
  beg:(o,t)=>{o.sR=44;o.eR=62;o.sL=40;o.eL=66;o.nod=-6},
  phone:o=>{o.sR=46;o.bR=16;o.eR=136;o.nod=-5},
  sit:o=>{o.hL=o.hR=86;o.kL=o.kR=88;o.aL=o.aR=2;o.sL=o.sR=26;o.eL=o.eR=62;o.lean=-3;o.roll=o.yaw=0},
  type:(o,t)=>{o.hL=o.hR=86;o.kL=o.kR=88;o.aL=o.aR=2;o.sL=38+Math.sin(t*9)*2;o.sR=38+Math.sin(t*11)*2;o.eL=o.eR=58;o.lean=-6;o.nod=-12;o.roll=o.yaw=0},
  lie:(o,t)=>{o.hL=24;o.kL=48;o.hR=4;o.kR=8;o.aL=o.aR=-24;o.sL=40;o.bL=58;o.eL=52;o.sR=-8;o.bR=42;o.eR=24;o.lean=0;o.hd=34;o.roll=o.yaw=0},
  fall:(o,t)=>{o.hL=58;o.kL=66;o.hR=-14;o.kR=44;o.sL=74;o.bL=66;o.eL=36;o.sR=60;o.bR=72;o.eR=30;o.lean=12;o.roll=8}};

/* ---------- Tana: tayyor model (CREDITS.md), suyaklar o'yin uchun soddalashtirilgan ---------- */
const BN=OD.bones,BI=Object.fromEntries(BN.map((n,i)=>[n,i])),PAR={Hips:null,Spine:'Hips',Spine1:'Spine',Spine2:'Spine1',Neck:'Spine2',Head:'Neck',LeftShoulder:'Spine2',LeftArm:'LeftShoulder',LeftForeArm:'LeftArm',LeftHand:'LeftForeArm',RightShoulder:'Spine2',RightArm:'RightShoulder',RightForeArm:'RightArm',RightHand:'RightForeArm',LeftUpLeg:'Hips',LeftLeg:'LeftUpLeg',LeftFoot:'LeftLeg',LeftToeBase:'LeftFoot',RightUpLeg:'Hips',RightLeg:'RightUpLeg',RightFoot:'RightLeg',RightToeBase:'RightFoot'};
const ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;let PT;
const partsOf=()=>PT??=Object.fromEntries(Object.entries(OD.parts).map(([k,o])=>{const P=Float32Array.from(new Int16Array(ub(o.p)),x=>x/10000),I=new Uint16Array(ub(o.i)),n=P.length/3,N=new Float32Array(n*3),H=new Map(),K=[];for(let i=0;i<n;i++){const q=[P[i*3],P[i*3+1],P[i*3+2]].map(v=>Math.round(v*3000)).join();K.push(q);if(!H.has(q))H.set(q,[0,0,0])}
  for(let t=0;t<I.length;t+=3){const[a,b,c]=[I[t]*3,I[t+1]*3,I[t+2]*3],ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],f=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];for(const q of[a,b,c]){const h=H.get(K[q/3]);h[0]+=f[0];h[1]+=f[1];h[2]+=f[2]}}
  for(let i=0;i<n;i++){const h=H.get(K[i]),l=Math.hypot(...h)||1;N[i*3]=h[0]/l;N[i*3+1]=h[1]/l;N[i*3+2]=h[2]/l}return[k,{P,N,I,U:Float32Array.from(new Uint16Array(ub(o.u)),x=>x/65535),W:Float32Array.from(new Uint8Array(ub(o.w)),x=>x/255),B:new Uint8Array(ub(o.b))}]}));
const AT=(()=>{const t=new T.Texture();const i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true};i.src=OD.img;t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;return t})();
export const bodyMat=std({map:AT,vertexColors:true,roughness:.78,side:2});const WU=[.004,.009],GC=new Map();
function bodyGeo(o){const key=JSON.stringify(o);if(GC.has(key))return GC.get(key);const Q=partsOf(),p=[],n=[],u=[],c=[],si=[],sw=[],ix=[],col=new T.Color();
  const add=(k,cell,cc,f,push=0)=>{const q=Q[k],m=new Map();col.set(cc);const[cx,cy]=OD.cell[cell]||[0,0];for(let t=0;t<q.I.length;t+=3){const a=[q.I[t],q.I[t+1],q.I[t+2]];if(f&&!f((q.U[a[0]*2]+q.U[a[1]*2]+q.U[a[2]*2])/3,(q.U[a[0]*2+1]+q.U[a[1]*2+1]+q.U[a[2]*2+1])/3,a.map(i=>[q.P[i*3],q.P[i*3+1],q.P[i*3+2]])))continue;for(const i of a){let z=m.get(i);if(z===undefined){z=p.length/3;m.set(i,z);for(let j=0;j<3;j++){p.push(q.P[i*3+j]+q.N[i*3+j]*push);n.push(q.N[i*3+j])}cell=='W'?u.push(...WU):u.push((cx+.004+q.U[i*2]*.992)/5,(cy+.004+q.U[i*2+1]*.992)/2);c.push(col.r,col.g,col.b);for(let j=0;j<4;j++){si.push(q.B[i*4+j]);sw.push(q.W[i*4+j])}}ix.push(z)}}};
  const solid=(g,cc,w)=>{g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal;col.set(cc);for(let i=0;i<P.count;i++){ix.push(p.length/3);p.push(P.getX(i),P.getY(i),P.getZ(i));n.push(N.getX(i),N.getY(i),N.getZ(i));u.push(...WU);c.push(col.r,col.g,col.b);const e=typeof w=='string'?[[BI[w],1]]:w(P.getX(i),P.getY(i),P.getZ(i));for(let j=0;j<4;j++){si.push(e[j]?e[j][0]:0);sw.push(e[j]?e[j][1]:0)}}};
  // yelek: ko'ylak ustidan silliq qobiq, chiziqlari tekis
  const vestShell=()=>{const q=Q.material,NA=36,ys=[1.03,1.095,1.0951,1.145,1.1451,1.225,1.2251,1.275,1.2751,1.33,1.385,1.43],rad=ys.map(()=>Array(NA).fill(0)),cx=-.03;for(let i=0;i<q.P.length;i+=3){const x=q.P[i]-cx,y=q.P[i+1],z=q.P[i+2];if(Math.abs(z)>.185)continue;const a=(Math.atan2(z,x)/6.2832+1)%1*NA,r=Math.hypot(x,z);ys.forEach((Y,j)=>{if(Math.abs(Y-y)<.05)for(let k=-1;k<=1;k++){const K=(Math.round(a)+k+NA)%NA;rad[j][K]=Math.max(rad[j][K],r)}})}
    for(const R of rad){for(let t=0;t<3;t++)for(let k=0;k<NA;k++){const a=R[(k+NA-1)%NA],b=R[(k+1)%NA];if(!R[k])R[k]=Math.max(a,b);else R[k]=Math.max(R[k]*.5+(a+b)*.25,R[k]-.012)}}
    const V=(j,k)=>{const a=k/NA*6.2832,r=rad[j][k%NA]+.013;return[cx+Math.cos(a)*r,ys[j],Math.max(-.178,Math.min(.178,Math.sin(a)*r))]};for(let j=0;j<ys.length-1;j++){const w=j==2||j==6;col.set(w?'#eef1f3':'#c4ea2a');for(let k=0;k<NA;k++){const b0=p.length/3;for(const[J1,K1]of[[j,k],[j+1,k],[j+1,k+1],[j,k+1]]){const v=V(J1,K1),a=K1/NA*6.2832;p.push(...v);n.push(Math.cos(a),0,Math.sin(a));u.push(...WU);c.push(col.r,col.g,col.b);const t=Math.max(0,Math.min(1.999,(v[1]-1.10)/.12)),i=t|0,f=t-i,S=['Spine','Spine1','Spine2'];si.push(BI[S[i]],BI[S[Math.min(2,i+1)]],0,0);sw.push(1-f,f,0,0)}ix.push(b0,b0+1,b0+2,b0,b0+2,b0+3)}}};
  // mahkum kepkasi: yumshoq gardish va soyabon
  const kepka=()=>{const M='#00ff00',q=[[1.690,.1140],[1.716,.1152],[1.718,.1172],[1.748,.1165],[1.774,.1070],[1.792,.0860],[1.801,.0500],[1.803,.0010]].map(([y,r])=>new T.Vector2(r,y));solid(new T.LatheGeometry(q,30).scale(1,1,.90).translate(.008,0,0).deleteAttribute('uv'),M,'Head');const g=new T.CylinderGeometry(.118,.121,.007,22,1,false,.28,Math.PI-.56),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setXYZ(i,.048+x*.98,p.getY(i)+1.697-Math.max(0,x)*.16-z*z*1.1,z*.80)}g.computeVertexNormals();solid(g.deleteAttribute('uv'),M,'Head')};
  // to'n, belbog', do'ppi va etik. Yo'l-yo'l mato va do'ppi naqshi shaderda chiziladi: yashil - to'n, ko'k - do'ppi
  const tonli=()=>{const lat=z=>{const t=Math.max(0,Math.min(1,(z+.13)/.26));return t*t*(3-2*t)},sm_=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
    // etak oyoqqa ergashadi: yurganda ikki yoni oz-ozdan, o'tirganda to'liq
    const og=(x,y,z)=>{const R=.24+.52*lat(z),k=1-sm_(.74,.985,y),m=(1-sm_(.38,.62,y))*.70;const l=k>=.999&&m>.001?[[BI.RightUpLeg,R*(1-m)],[BI.LeftUpLeg,(1-R)*(1-m)],[BI.RightLeg,R*m],[BI.LeftLeg,(1-R)*m]]:[[BI.Hips,1-k],[BI.RightUpLeg,k*R],[BI.LeftUpLeg,k*(1-R)]];return l};
    const halqa=(prof,NA,cc,w,o2={})=>{const n0=2,E=(a,rx,rz)=>{const c=Math.cos(a),s=Math.sin(a),q=o2.n||n0,d=Math.pow(Math.pow(Math.abs(c),q)+Math.pow(Math.abs(s),q),-1/q);return[c*d*rx,s*d*rz]};col.set(cc);const b0=p.length/3;prof.forEach(([y,cx,rx,rz],j)=>{for(let k=0;k<=NA;k++){const a=k/NA*6.2832,[ex,ez]=E(a,rx,rz),q=prof[Math.min(prof.length-1,j+1)],q0=prof[Math.max(0,j-1)],dr=(q[2]-q0[2]),dy=(q[0]-q0[0])||1e-4,L=Math.hypot(dr,dy),up=dy>0?1:-1,nx=Math.cos(a)*Math.abs(dy)/L,nz=Math.sin(a)*Math.abs(dy)/L,ny=-dr/L*up,yy=y+(o2.dy?o2.dy(a,j):0),X=cx+ex,Z=ez;p.push(X,yy,Z);n.push(nx,ny,nz);u.push(...WU);c.push(col.r,col.g,col.b);const e=w(X,yy,Z);for(let i=0;i<4;i++){si.push(e[i]?e[i][0]:0);sw.push(e[i]?e[i][1]:0)}}});
      const S=NA+1;for(let j=0;j<prof.length-1;j++)for(let k=0;k<NA;k++){const A=b0+j*S+k,B=A+1,C_=A+S,D=C_+1;prof[1][0]>prof[0][0]?ix.push(A,C_,B,B,C_,D):ix.push(A,B,C_,B,D,C_)}};
    // yuqori qismi: gavda va yenglar
    add('material','W','#00ff00',(U,V,a)=>!a.every(v=>v[1]>1.512&&Math.abs(v[2])<.16)&&!a.some(v=>Math.abs(v[2])>.69),.012);
    for(const s of[-1,1]){const P0=[[.30,.062],[.45,.061],[.60,.059],[.705,.061],[.712,.055]];const NA=16,b0=p.length/3;col.set('#00ff00');P0.forEach(([z,R])=>{for(let k=0;k<=NA;k++){const a=k/NA*6.2832,yA=1.419-.028*Math.min(1,(z-.19)/.5),X=-.064+Math.cos(a)*R,Y=yA+Math.sin(a)*R;p.push(X,Y,s*z);n.push(Math.cos(a),Math.sin(a),0);u.push(...WU);c.push(0,1,0);const t=sm_(.40,.50,z),A=BI[(s>0?'Right':'Left')+'Arm'],F=BI[(s>0?'Right':'Left')+'ForeArm'];si.push(A,F,0,0);sw.push(1-t,t,0,0)}});const S=NA+1;for(let j=0;j<P0.length-1;j++)for(let k=0;k<NA;k++){const A=b0+j*S+k,B=A+1,C_=A+S,D=C_+1;s>0?ix.push(A,B,C_,B,D,C_):ix.push(A,C_,B,B,C_,D)}}
    // etak
    halqa([[1.06,.046,.140,.184],[1.00,.044,.146,.192],[.92,.040,.153,.199],[.82,.034,.158,.204],[.72,.027,.162,.208],[.62,.019,.166,.212],[.52,.011,.171,.216],[.42,.004,.177,.221],[.33,-.002,.183,.226],[.262,-.005,.187,.230],[.236,-.006,.189,.231],[.232,-.006,.180,.222]].reverse(),44,'#00ff00',og);
    // belbog' va uchlari
    const bw=(x,y,z)=>{const k=sm_(1.0,1.12,y);return[[BI.Hips,1-k*.6],[BI.Spine,k*.6]]};halqa([[.958,.043,.144,.190],[.963,.043,.157,.203],[1.01,.044,.163,.206],[1.056,.045,.159,.201],[1.076,.045,.155,.196],[1.081,.045,.142,.184]],40,o.uz,bw);
    solid(new T.SphereGeometry(.034,12,8).scale(.62,.95,1.05).translate(.212,1.012,.012),o.uz,bw);
    for(const[z,h,t]of[[.040,.225,.17],[-.018,.195,-.12]]){const g=new T.BoxGeometry(.012,h,.062,1,5,1),q=g.attributes.position;for(let i=0;i<q.count;i++){const d=.5-q.getY(i)/h;q.setZ(i,q.getZ(i)*(.45+.75*d)+Math.sin(d*2.2)*t*.28);q.setX(i,q.getX(i)+Math.sin(d*3)*.008)}g.computeVertexNormals();g.translate(.214,1.0-h/2,z);solid(g,o.uz,(x,y,Z)=>{const k=(1-sm_(.80,.97,y))*.8;return[[BI.Hips,1-k],[BI.RightUpLeg,k*.52],[BI.LeftUpLeg,k*.48]]})}
    // etik
    add('Bottom','W','#1b1c1f',(U,V,a)=>a.every(v=>v[1]<.66),.006);
    add('Hair','Hair',o.hair,(U,V,a)=>!a.every(v=>v[1]>1.735));
    // do'ppi
    const hd=[[BI.Head,1]];halqa([[1.688,.012,.1165,.1015],[1.700,.012,.1185,.1035],[1.750,.011,.1170,.1022],[1.778,.010,.1120,.0975],[1.792,.009,.1000,.0865],[1.799,.008,.0700,.0600],[1.801,.008,.0010,.0010]],36,'#0000ff',()=>hd,{n:3.1,dy:(a,j)=>.007*Math.cos(a)*(j<3?1:.6)})};
  const inn=(U,V,a)=>a.every(v=>v[1]<1.40&&Math.abs(v[2])<.23);
  if(o.of)add('Body','Body',o.skin);else{add('Body',o.f?'FBODY':'Body',o.skin,(U,V,a)=>!inn(U,V,a));if(!o.uz)add('Body','W',o.f?o.dress:o.pants,inn)}if(o.uz)add('Shoes','W','#17181b',0,.004);else if(o.he)add('Shoes','W','#f1f2f3');else add('Shoes','Shoes',o.of?'#ffffff':'#d8d0c8');
  if(o.of){add('material','material','#ffffff');add('Bottom','Bottom','#ffffff');add('material_3','material_3','#ffffff');add('Hair','Hair','#ffffff');
    if(o.vest)vestShell();if(0){const tor=(U,V,a)=>a.every(v=>v[1]>1.03&&v[1]<1.47&&Math.abs(v[2])<.185);add('material','W','#c9ee2e',tor,.014);const band=(a,b)=>(U,V,v)=>tor(U,V,v)&&(v[0][1]+v[1][1]+v[2][1])/3>a&&(v[0][1]+v[1][1]+v[2][1])/3<b;add('material','W','#e9edf0',band(1.10,1.145),.017);add('material','W','#e9edf0',band(1.23,1.275),.017)}}
  else if(o.uz)tonli();
  else{add('material','TOP',o.top,U=>U<.925);add('Bottom','BOT',o.pants,(U,V,a)=>V>.29&&U<.87&&(!o.f||a[0][1]<.72));if(o.mk){add('Hair','Hair',o.hair,(U,V,a)=>!a.every(v=>v[1]>1.735));kepka()}else if(!o.f)add('Hair','Hair',o.hair);
    const HD=OD.joints[BI.Head];if(o.he){const ey=1.655,K='#111214';for(const s of[-1,1]){solid(new T.TorusGeometry(.0245,.0032,6,22).scale(1.12,.92,1).rotateY(Math.PI/2+s*-.10).translate(.1335,ey,s*.0345),K,'Head');solid(new T.CylinderGeometry(.0026,.0026,.115,6).rotateZ(Math.PI/2-.05).rotateY(s*.13).translate(.074,ey+.007,s*.0735),K,'Head')}solid(new T.CylinderGeometry(.0028,.0028,.020,6).rotateX(Math.PI/2).translate(.1375,ey+.006,0),K,'Head');
      solid(new T.CylinderGeometry(.066,.076,.055,20,1,true).scale(1.06,1,.96).translate(-.030,1.505,0),o.top,'Neck')}
    if(o.f){const[hx,hy]=HD;solid(new T.SphereGeometry(.135,20,14).scale(.93,1.12,.86).translate(hx-.012,hy+.115,0).deleteAttribute('uv'),o.dress,'Head');solid(new T.CylinderGeometry(.075,.15,.17,16,2,true).translate(hx-.03,hy-.045,0),o.dress,(x,y)=>[[BI.Neck,.6],[BI.Spine2,.4]]);
      solid(new T.CylinderGeometry(.172,.262,.80,24,9,true).scale(.88,1,1.04).translate(-.012,.70,0),o.dress,(x,y,z)=>{const d=Math.min(1,Math.max(0,(.98-y)/.62))*.80,r=Math.min(1,Math.max(0,z/.2+.5));return[[BI.Hips,1-d],[BI.RightUpLeg,d*r],[BI.LeftUpLeg,d*(1-r)]]})}
    if(o.hat){const[hx,hy]=HD;solid(new T.CylinderGeometry(.095,.121,.072,4,1).rotateY(.785).translate(hx-.012,hy+.188,0),'#14161a','Head');solid(new T.CylinderGeometry(.1195,.1225,.011,4,1).rotateY(.785).translate(hx-.012,hy+.158,0),'#d9d5c6','Head')}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('skinIndex',new T.Uint8BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setIndex(ix);GC.set(key,g);return g}
const AX=new T.Vector3,TV=new T.Vector3,TM=new T.Matrix4,TP=new Set(['film','film2','text','phone','sitel']);
function poser(J,b,HY){const G=J.G||BG,R=RD,sa=Math.sin(G.A*R),ca=Math.cos(G.A*R);return(mode,sp,dt)=>{J.ps=mode;J.pv=sp;
    // ko'rinmayotgan o'tkinchining bo'g'imlari hisoblanmaydi, ko'ringanda yig'ilgan vaqt bilan davom etadi
    if(J.xalq&&J.root._ko===0&&J.root.visible&&(J._ac||0)<60){J._ac=(J._ac||0)+dt;return}if(J._ac){dt+=J._ac;J._ac=0}
    const c=motion(J,mode,sp,dt),H=b('Hips');if(mode=='bike')H.position.set(-.17,.985,0);else H.position.set(c.fw+(G.x||0),HY+c.py,c.sx);H.rotation.set(c.roll*R,c.yaw*R,0);
    for(const[s,S]of[['L','Left'],['R','Right']]){const k=s=='L'?-1:1;b(S+'UpLeg').rotation.set(-c.roll*R+Math.atan2(c.sx,G.TH+G.SHK)+k*(.022*J.M.w+(G.l||0)),-c.yaw*R-k*c.to*R*(G.to??.9),c['h'+s]*R);b(S+'Leg').rotation.z=-c['k'+s]*R;b(S+'Foot').rotation.z=c['a'+s]*R;b(S+'ToeBase').rotation.z=Math.max(0,-(c['h'+s]-c['k'+s]+c['a'+s]))*R*.55*(J.M.w>.1?1:0);
      b(S+'Shoulder').rotation.set(k*.06*(G.A/90),k*c['s'+s]*R*-.10,0);b(S+'Arm').rotation.set(k*(G.A-c['b'+s]+(G.b||0)-(J.yb||0)*Math.max(0,1-Math.abs(c['s'+s])/42))*R,0,c['s'+s]*R);if(c.cf>1)b(S+'ForeArm').quaternion.setFromAxisAngle(AX.set(k,0,0),c.cf*R);else b(S+'ForeArm').quaternion.setFromAxisAngle(AX.set(0,k*sa,ca),c['e'+s]*R);b(S+'Hand').rotation.set(k*.12,0,0)}
    b('Spine').rotation.set(-c.roll*.55*R,c.tw*.35*R,c.lean*.5*R);b('Spine1').rotation.set(-c.roll*.4*R,c.tw*.4*R,c.lean*.3*R);b('Spine2').rotation.set(-c.roll*.1*R,c.tw*.35*R,c.lean*.2*R);b('Neck').rotation.set(0,(-c.tw*.55-c.yaw*.5+c.hd*.4)*R,c.nod*.4*R-c.lean*.3*R);b('Head').rotation.set(0,(-c.tw*.55-c.yaw*.5+c.hd*.6)*R,c.nod*.6*R-c.lean*.4*R);
    if(J.tel){const v=J.tel.visible=TP.has(mode)||mode=='walk'&&!!J.tc;if(v){const L=mode=='film2',h=b('RightHand');J.root.updateWorldMatrix(true,false);for(const n of['Hips','Spine','Spine1','Spine2','RightShoulder','RightArm','RightForeArm','RightHand'])b(n).updateMatrix();TM.identity();for(const n of['Hips','Spine','Spine1','Spine2','RightShoulder','RightArm','RightForeArm','RightHand'])TM.multiply(b(n).matrix);TV.set(0,0,.085).applyMatrix4(TM);const t=J.tel;t.position.copy(TV);t.rotation.order='YXZ';if(L){t.position.z=0;t.position.y+=.03;t.position.x+=.02;t.rotation.set(0,-Math.PI/2,Math.PI/2)}else if(mode=='film'){t.position.y+=.045;t.rotation.set(-.05,-Math.PI/2,0)}else if(mode=='text'||mode=='sitel'){t.position.y+=.03;t.rotation.set(-.85,-Math.PI/2,0)}else if(mode=='phone')t.rotation.set(0,Math.PI,.35);else t.rotation.set(0,0,0)}}
    if(J.pad)J.pad.visible=mode=='write'||mode=='photo';if(J.baton)J.baton.visible=!J.nb&&!/write|salute|photo|sit|type|phone|hold|kneel/.test(mode)}}
// old tomoni +x
export function makePerson({top='#3a5570',pants='#23262d',skin='#c08d68',hair='#17120f',dress=0,hat=0,hero=0,officer=0,vest=1,scale=0,mahkum=0,belbog='#2440b4'}={}){
  const o=new T.Group(),tint=new T.Color(skin);tint.r=Math.min(1.12,tint.r/.60);tint.g=Math.min(1.12,tint.g/.36);tint.b=Math.min(1.12,tint.b/.24);const sk='#'+tint.clone().multiplyScalar(.92).getHexString();
  const B=BN.map((n,i)=>{const b=new T.Bone();b.name=n;b.rotation.order=/Arm$/.test(n)&&!/Fore/.test(n)?'ZXY':'YXZ';return b});BN.forEach((n,i)=>{const q=PAR[n],a=OD.joints[i],z=q?OD.joints[BI[q]]:[0,0,0];B[i].position.set(a[0]-z[0],a[1]-z[1],a[2]-z[2]);q&&B[BI[q]].add(B[i])});
  const m=new T.SkinnedMesh(bodyGeo(officer?{of:1,vest:vest?1:0,skin:'#f2e2d6'}:hero?{he:1,uz:belbog,top:'#16264f',pants:'#131f42',skin:sk,hair:'#ffffff'}:mahkum?{mk:1,top:'#00ff00',pants:'#00ff00',skin:sk,hair}:{f:dress?1:0,top:dress||top,pants:dress?'#2a2530':pants,skin:sk,hair:'#ffffff',dress:dress||0,hat:hat?1:0}),hero?heroMat:mahkum?zekMat():bodyMat);m.castShadow=true;m.frustumCulled=false;m.add(B[0]);o.add(m);o.updateMatrixWorld(true);m.bind(new T.Skeleton(B));o.scale.setScalar(scale||(dress?.93:1));
  const J=o.userData,b=n=>B[BI[n]];J.t=Math.random()*9;J.ph=Math.random()*6;J.bones=B;
  const hand=(n,gs)=>{const x=new T.Mesh(mergeGeometries(gs),mat);x.castShadow=true;b(n).add(x);return x};
  if(officer){const st=[];for(let i=0;i<6;i++)st.push(C(new T.CylinderGeometry(.016,.016,.085,8).rotateX(Math.PI/2).translate(.015,-.02,.10+i*.085),i%2?'#f4f4f4':'#101010'));J.baton=hand('RightHand',st);J.pad=hand('LeftHand',[box(.24,.015,.17,'#20242b',.06,.035,-.10),box(.21,.004,.145,'#dfe7ee',.06,.045,-.10)]);J.pad.visible=false}
  J.root=o;J.giveTel=()=>{if(!J.tel){J.tel=telefon();o.add(J.tel)}return J.tel};
  J.pose=poser(J,b,OD.joints[0][1]);
  J.pose('idle',0,1);return o}
// Mahkum formasi: to'q rangli roba, ko'krak, yeng va pochasida och hoshiya, ko'kragida ism yorlig'i. Faqat qamoqxona ochilganda yasaladi
let ZM;const zekMat=()=>ZM??=std({map:AT,vertexColors:true,roughness:.86,side:2},{vHead:'varying vec3 vR;',vMain:'\n vR=position;',fHead:`varying vec3 vR;
float yo_(float v,float a,float b){float w=fwidth(v)+.0004;return smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v));}`,color:`
 if(vColor.g>.9&&vColor.r<.1&&vColor.b<.1){float L=clamp(diffuseColor.g*1.5,0.,1.),az=abs(vR.z);vec3 c=vec3(.040,.046,.060);
   float s=yo_(vR.y,1.232,1.272)*(1.-step(.205,az));s=max(s,yo_(az,.350,.386)*step(1.25,vR.y));s=max(s,yo_(vR.y,.430,.466)*step(vR.y,.7));c=mix(c,vec3(.46,.48,.47),s);
   if(vR.x>.02&&az<.2){float o=yo_(vR.z,-.0035,.0035)*yo_(vR.y,.93,1.42);c*=1.-.65*o;for(int i=0;i<5;i++){float d=length(vec2(vR.z-.013,vR.y-(1.005+float(i)*.088)));c=mix(vec3(.10,.10,.10),c,smoothstep(.0052,.0066,d));}
     float t=yo_(vR.z,-.140,-.056)*yo_(vR.y,1.352,1.384);float yz=step(.35,fract(sin(floor((vR.z+.14)*330.)*12.9)*43.7))*yo_(vR.y,1.361,1.375)*yo_(vR.z,-.133,-.066);c=mix(c,mix(vec3(.74,.74,.70),vec3(.07),yz),t);}
   c*=.42+.78*L;c*=.95+.05*sin(vR.y*1300.)*sin(vR.z*1300.);diffuseColor.rgb=c;}`});
// O'yinchi qahramoni: yo'l-yo'l to'n, oq ko'ylak, belbog', do'ppi va qora etik
const heroMat=std({map:AT,vertexColors:true,roughness:.80,side:2},{vHead:'varying vec3 vR;',vMain:'\n vR=position;',fHead:`varying vec3 vR;
vec3 yol_(float u){float w=clamp(min(fwidth(fract(u)),fwidth(fract(u+.5)))*10.,.05,9.);u=fract(u)*10.;vec3 K[10]=vec3[10](vec3(.020,.024,.020),vec3(.62,.62,.38),vec3(.026,.044,.030),vec3(.47,.035,.11),vec3(.024,.048,.030),vec3(.042,.055,.17),vec3(.62,.62,.38),vec3(.018,.022,.018),vec3(.10,.17,.09),vec3(.42,.040,.13));
 int i=int(u);float f=u-float(i);vec3 c=mix(K[i],K[(i+1)%10],smoothstep(1.-w*.5-.06,1.,f)*.5);c=mix(c,K[(i+9)%10],(1.-smoothstep(0.,w*.5+.06,f))*.5);return mix(c,vec3(.18,.165,.135),smoothstep(1.4,5.,w));}`,color:`
 if(vColor.g>.9&&vColor.r<.1&&vColor.b<.1){float az=abs(vR.z);vec3 c;const vec3 HOSH=vec3(.018,.018,.020);
   if(az>.215&&vR.y>1.2){float yA=1.419-.028*clamp((az-.19)/.5,0.,1.);float a=atan(vR.y-yA,vR.x+.064);c=yol_(a*.4775+.1);c=mix(c,HOSH,smoothstep(.683,.686,az));}
   else{float a=atan(vR.z/1.22,vR.x-.03);c=yol_(a*1.4324+.05);
     // yoqa o'yig'i, oq ko'ylak va qora hoshiya
     float k=clamp((vR.y-1.13)/.37,0.,1.),w=.088*pow(k,.85),d=vR.x>.0?abs(vR.z)-w:1.;float fw=fwidth(vR.z)+.0008;
     if(vR.y>1.13&&vR.x>0.){c=mix(c,HOSH,1.-smoothstep(.021-fw,.021+fw,d));c=mix(c,vec3(.80,.81,.83)*(vR.y>1.468?1.:.94+.06*sin(vR.y*210.)),1.-smoothstep(-fw,fw,d));}
     else if(vR.x>0.){c=mix(c,HOSH,1.-smoothstep(.0125-fw,.0125+fw,abs(vR.z-.012)));}
     {float dn=length(vec2(vR.x+.045,vR.z*.94));if(vR.y>1.483&&(vR.x<=.0||abs(vR.z)>.075))c=mix(c,HOSH,1.-smoothstep(.104,.107,dn));}c=mix(HOSH,c,smoothstep(.262,.265,vR.y));
     // belbog' ostida to'planish
     c*=1.-.10*smoothstep(.95,.80,vR.y)*(.5+.5*sin(a*17.));}
   c*=.93+.07*sin(vR.y*900.)*sin(vR.z*900.);diffuseColor.rgb=c;}
 else if(vColor.b>.9&&vColor.r<.1&&vColor.g<.1){vec3 c=vec3(.012,.012,.014);vec2 q=vec2(vR.x-.010,vR.z)*vec2(1.,1.14);float y=vR.y-1.700-.007*clamp(q.x/.1165,-1.,1.),a=atan(q.y,q.x),r=length(q),aa;
   if(y<.077){float n=a*1.9099*1.3334+.5,s=(fract(n)-.5)*.0460;vec2 e=vec2(s,y-.006);float d=length(e),t=atan(e.y,e.x);aa=fwidth(d)+.0004;float w=1.-smoothstep(aa*.5,aa*1.5,abs(d-.0205)-.0011);w=max(w,1.-smoothstep(aa*.5,aa*1.5,abs(d-.0165)-.0006));w=max(w,(1.-smoothstep(aa*.5,aa*1.5,abs(d-.0070)-.0010)));w=max(w,step(.0085,d)*step(d,.0150)*smoothstep(.55,.85,abs(cos(t*4.5))));
     w=max(w,1.-smoothstep(.0010,.0010+aa,abs(y-.0030)));w=max(w,1.-smoothstep(.0008,.0008+aa,abs(y+.0025)));vec2 g=vec2((fract(n+.5)-.5)*.0460,y-.031);w=max(w,1.-smoothstep(.0022,.0022+aa,length(g)));float uz=smoothstep(.0022,.0062,aa);w=mix(clamp(w,0.,1.),y<.028?.46:0.,uz);c=mix(c,vec3(.80,.81,.82),w);}
   else{float h=a+.7854,k=fract(h/1.5708)*1.5708-.7854;vec2 e=vec2(cos(k),sin(k))*r-vec2(.056,0.);e.y*=1.55-e.x*9.;float d=length(e);aa=fwidth(d)+.0005;float w=1.-smoothstep(.0009,.0009+aa,abs(d-.0225));w=max(w,1.-smoothstep(.0009,.0009+aa,abs(d-.0150)));w=max(w,1.-smoothstep(.0030,.0030+aa,length(e+vec2(.004,0.))));c=mix(c,vec3(.78,.79,.80),w);}
   diffuseColor.rgb=c;}
 else if(vR.y>.94&&vR.y<1.09&&abs(vR.z)<.21&&vColor.r+vColor.g+vColor.b>.12)diffuseColor.rgb*=.80+.20*sin(vR.y*175.+sin(atan(vR.z,vR.x)*3.)*2.4);
 if(vR.y<.024&&abs(vR.z)<.3)diffuseColor.rgb*=.62;`});
export function makeHero(belbog){const o=makePerson({hero:1,skin:'#d3a27e',...(belbog?{belbog}:{})});o.userData.yb=9;return o}
