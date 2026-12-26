import * as T from 'three';
import {EffectComposer} from './lib/EffectComposer.js';
import {RenderPass} from './lib/RenderPass.js';
import {UnrealBloomPass} from './lib/UnrealBloomPass.js';
import {OutputPass} from './lib/OutputPass.js';
import {ShaderPass} from './lib/ShaderPass.js';
import {buildWorld,roads,R,at,near,inJ,project} from './world.js';
import {makeCar,makeTow,dent,undent} from './car.js';
import {Radio,STN} from './radio.js';
import {makePerson,makeHero} from './people.js';
import {loadHi,hasHi} from './models.js';
import {U,NL,clamp,lerp,sm,rng} from './util.js';
import {Sound} from './sound.js';
import {PARK,POOLS,RES,LOT} from './data.js';

const $=id=>document.getElementById(id),touch=matchMedia('(pointer:coarse)').matches,rand=rng(Date.now()&65535||7);
const fmt=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,' ');
const store={get(){try{return JSON.parse(localStorage.getItem('namangandrive'))||{}}catch{return{}}},set(v){try{localStorage.setItem('namangandrive',JSON.stringify(v))}catch{}}};
const save=Object.assign({money:200000,rides:0,fines:0,color:0,time:'tun'},store.get());if(!(save.money>=0))save.money=0;

/* ---------- Sahna ---------- */
const ren=new T.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'});
let pr=Math.min(devicePixelRatio||1,touch?1.25:1.5);ren.setPixelRatio(pr);ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene();scene.fog=new T.FogExp2(0x0d1322,.003);
const cam=new T.PerspectiveCamera(58,1,.25,3200);
const comp=new EffectComposer(ren,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:touch?2:4}));
comp.addPass(new RenderPass(scene,cam));
// Buzuq (NaN) piksel nur effektiga tushsa, ekranda katta qora to'rtburchak bo'lib tarqaladi. Shu yerda tozalanadi.
const guard=new ShaderPass(new T.ShaderMaterial({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;
bool bad(vec3 c){return any(equal(floatBitsToUint(c)&uvec3(0x7f800000u),uvec3(0x7f800000u)));}
void main(){vec3 c=texture2D(tDiffuse,u).rgb;if(bad(c)){vec2 p=1./vec2(textureSize(tDiffuse,0));vec3 s=vec3(0.);float n=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec3 q=texture2D(tDiffuse,u+vec2(i,j)*p).rgb;if(!bad(q)){s+=min(q,vec3(40.));n+=1.;}}c=s/max(n,1.);}gl_FragColor=vec4(clamp(c,0.,40.),1.);}`}));comp.addPass(guard);const bloom=new UnrealBloomPass(new T.Vector2(4,4),.34,.62,1.05);comp.addPass(bloom);comp.addPass(new OutputPass());
const size=()=>{const w=innerWidth,h=innerHeight;ren.setPixelRatio(pr);ren.setSize(w,h,false);comp.setPixelRatio(pr);comp.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};addEventListener('resize',size);
const hemi=new T.HemisphereLight(0xffffff,0x222222,1),sun=new T.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);const sc=sun.shadow.camera;sc.left=sc.bottom=-62;sc.right=sc.top=62;sc.near=10;sc.far=420;sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;scene.add(hemi,sun,sun.target);
const W=buildWorld(scene,touch);

const TIMES={
 tun:{top:'#050a1c',mid:'#0e1a38',hor:'#33324a',hill:'#090e1c',sun:[-.4,.62,-.5],sunC:'#8fa8e0',sunI:.34,sc:'#5a6fa8',st:1,hs:'#4a5f98',hg:'#2a2018',hi:.42,fog:'#151a2c',fd:.0030,exp:1.22,lamp:1,env:.55},
 kech:{top:'#24407a',mid:'#c07a78',hor:'#ffb063',hill:'#4a4766',sun:[-.93,.13,-.28],sunC:'#ffac5c',sunI:3.0,sc:'#ff9a48',st:.12,hs:'#a08cb0',hg:'#5a4030',hi:.95,fog:'#c98f74',fd:.0021,exp:.92,lamp:.55,env:.9},
 kun:{top:'#2566b8',mid:'#6ea7e0',hor:'#d5e4ee',hill:'#8ea5b8',sun:[.45,.72,.42],sunC:'#fff0d8',sunI:3.6,sc:'#fff4d8',st:0,hs:'#bcd6f2',hg:'#8a7c66',hi:1.25,fog:'#c4d6e4',fd:.0014,exp:.80,lamp:0,env:1}};
const pm=new T.PMREMGenerator(ren);let tm=TIMES.tun,sunV=new T.Vector3;
function setTime(k){tm=TIMES[k]||TIMES.tun;save.time=k;const u=W.sky.material.uniforms;for(const n of['top','mid','hor','hill'])u[n].value.set(tm[n]);u.sc.value.set(tm.sc);u.st.value=tm.st;sunV.set(...tm.sun).normalize();u.sun.value.copy(sunV);
  sun.color.set(tm.sunC);sun.intensity=tm.sunI;hemi.color.set(tm.hs);hemi.groundColor.set(tm.hg);hemi.intensity=tm.hi;scene.fog.color.set(tm.fog);scene.fog.density=tm.fd;ren.toneMappingExposure=tm.exp;
  U.lampOn.value=tm.lamp*1.75;U.night.value=k=='tun'?1:k=='kech'?.8:0;W.headMat.emissiveIntensity=tm.lamp*9;W.glow.material.opacity=tm.lamp*.55;W.signMat.emissiveIntensity=[0,.5,.85][k=='kun'?0:k=='kech'?1:2];W.asphalt.color.set(k=='kun'?0xf4efe6:0xa9abb2);W.asphalt.envMapIntensity=k=='kun'?.12:k=='kech'?.6:1;W.asphalt.roughness=k=='kun'?.95:.5;W.gateMat.emissiveIntensity=k=='kun'?.35:1.3;W.globe.emissiveIntensity=tm.lamp*3.4;W.poolMat.emissiveIntensity=k=='kun'?.12:.6;W.stGlass.emissiveIntensity=k=='kun'?0:.55;W.stSign.emissiveIntensity=k=='kun'?.6:2;W.canopyLight.emissiveIntensity=k=='kun'?.5:3;W.svSigns.forEach(m=>m.emissiveIntensity=k=='kun'?.15:1);W.words.forEach(m=>m.emissiveIntensity=m.userData.em*(k=='kun'?.45:.72));W.plGlass.emissiveIntensity=k=='kun'?.03:.2;W.tube.emissiveIntensity=k=='kun'?.12:.9;W.train.emissiveIntensity=k=='kun'?0:.7;W.lake.emissiveIntensity=k=='tun'?.12:.35;W.waters.forEach(m=>m.emissiveIntensity=k=='kun'?.12:.9);W.led.forEach(m=>m.emissiveIntensity=k=='kun'?1.1:.95);bloom.strength=k=='tun'?.36:k=='kech'?.2:.08;
  const es=new T.Scene();const sk=W.sky.clone();es.add(sk);const fl=new T.Mesh(new T.CircleGeometry(900,24),new T.MeshBasicMaterial({color:k=='tun'?0x0b0b0e:k=='kech'?0x3a2e2a:0x55524c}));fl.rotation.x=-Math.PI/2;fl.position.y=-3;es.add(fl);
  if(k!='kun')for(let i=0;i<12;i++){const m=new T.Mesh(new T.BoxGeometry(7,2,2),new T.MeshBasicMaterial({color:new T.Color(1,.8,.55).multiplyScalar(k=='tun'?26:12)}));const a=i/12*6.283;m.position.set(Math.cos(a)*44,16,Math.sin(a)*44);es.add(m)}
  scene.environment?.dispose?.();scene.environment=pm.fromScene(es,0,.1,2500).texture;scene.environmentIntensity=tm.env;
  document.querySelectorAll('#times button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==k))}

/* ---------- O'yinchi ---------- */
const COLORS=[['Sadaf oq',0xf1f0ea],['Atirgul',0xb3123f],['Tun ko‘ki',0x12305f],['Qora marvarid',0x111215],['Anor',0x7c0f16],['Kumush',0x9aa1a8]];
save.own??=[0];if(!save.own.includes(save.car|0))save.own.push(save.car|0);save.up??={};save.fuel??=100;save.dmg??=0;save.dm??={};
const PRICE=[0,1500000,400000,600000,2500000,900000,250000,1200000,2200000],UPN=[['e','Dvigatel'],['b','Tormoz'],['t','Shina']],UPC=[150000,350000,700000];
const upg=k=>(save.up[save.car]||{})[k]||0;
// Garaj: nomlari va shakllari o'zimizniki
const GAR=[['nexia2','Norin','Klassik sedan',109,185,6.0,51],['onix','Chortoq','Yangi sedan',132,200,7.0,55],['spark','Pop','Tyuning xetchbek',85,165,5.4,46],['damas','Chust','Mikroavtobus',52,130,4.1,36],['captiva','Zomin','Yo‘ltanlamas',167,190,6.7,53],['cobalt','Kosonsoy','Shahar sedani',106,180,5.8,50],['cielo','Uychi','Eski sedan',75,163,5.0,45],['dolphin','Mingbuloq','Yangi xetchbek',75,150,6.4,42],['equinox','Yangiqo‘rg‘on','Katta krossover',175,205,6.9,56]];
await loadHi(GAR[clamp(save.car|0,0,8)][0]).catch(()=>{});
let car,cu,CAR;function setCar(i){save.car=i;CAR=GAR[i];if(car)scene.remove(car);if(!hasHi(CAR[0]))loadHi(CAR[0]).then(()=>{if(CAR[0]==GAR[i][0]){const v=car.visible;setCar(i);car.visible=v;if(mode=='play')showDmg()}}).catch(()=>{});car=makeCar(CAR[0],COLORS[save.color][1],{hi:true});scene.add(car);cu=car.userData;try{fixN(car)}catch{}}setCar(clamp(save.car|0,0,GAR.length-1));
const spot=new T.SpotLight(0xffecd2,0,85,.56,.75,1.35);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.camera.near=.6;spot.shadow.camera.far=80;spot.shadow.bias=-.0008;spot.shadow.normalBias=.03;scene.add(spot,spot.target);
const P={x:0,z:0,h:0,vx:0,vz:0,v:0,st:0,y:0,pitch:0,roll:0,gear:1,rpm:900,lights:true,blink:0,hb:false,spin:0};
const place=(id,s,o,dir=1)=>{const p=at(R[id],s,o);P.x=p.x;P.z=p.z;P.h=Math.atan2(p.dz*dir,p.dx*dir);P.vx=P.vz=P.v=0;P.st=0};
const F={on:false,x:9999,z:9999,h:0,v:0,cy:0,len:.6,y:0,ride:null},me=()=>F.on?F:P;
const keys={},inp={l:0,r:0,g:0,b:0};
const bs=new Map();

/* ---------- Transport oqimi ---------- */
const SB=(id,x,y)=>project(R[id],x,-y).s;
const seg=(id,s0,s1,o)=>{const a=[],d=Math.sign(s1-s0),n=Math.max(1,Math.abs(s1-s0)/7|0);for(let i=0;i<=n;i++){const p=at(R[id],lerp(s0,s1,i/n),o*d);a.push([p.x,p.z])}return a};
const E=id=>R[id].len,ll=a=>a.map(([x,y])=>[x,-y]);
const RT=[
 {p:seg('B',4,E('B')-4,0),n:11},{p:seg('B',4,E('B')-4,3.5),n:8},{p:seg('B',4,E('B')-4,-3.5),n:5},{p:seg('A',4,E('A')-4,0),n:11},{p:seg('A',4,E('A')-4,-3.5),n:7},{p:[...seg('H',26,E('H')-20,1.7),...seg('G',20,E('G')-34,1.7)],n:7,loop:1},{p:[...seg('U',22,E('U')-6,1.8),...seg('Z',E('Z')*.31,E('Z')*.70,1),...seg('X',14,E('X')-4,1.8)],n:7},{p:[...seg('Y',4,E('Y')-8,1.8),...seg('Z',E('Z')*.05,E('Z')*.17,1),...seg('V',14,E('V')-4,1.8)],n:7},
 {p:[...seg('Y',4,E('Y')-8,-1.8),...seg('Z',E('Z')*.05,E('Z')*.44,0),...seg('Q',20,E('Q')-4,5)],n:4},{p:[...seg('Q',E('Q')-4,20,2),...seg('Z',E('Z')*.56,E('Z')*.70,1),...seg('X',14,E('X')-4,-1.8)],n:4},
 {p:[...seg('B',SB('B',-300,-73),E('B')-8,3.5),...seg('I',12,E('I')-14,5),...seg('Y',SB('Y',452,-818),E('Y')-8,1.8),...seg('Z',E('Z')*.05,E('Z')*.17,1),...seg('V',14,E('V')-4,1.8)],n:6},
 {p:[...seg('I',E('I')-10,8,2),...seg('A',10,E('A')*.34,0)],n:4},{p:seg('D',12,E('D')-26,2.1),n:3},{p:seg('D',E('D')-26,12,2.1),n:3},
 {p:[...seg('O',E('O')-4,SB('O',-70,48),1.9),...seg('B',SB('B',30,-15),E('B')-4,3.5)],n:4},
 {p:[...seg('A',4,SB('A',30,-1),3.5),...seg('O',SB('O',-84,59),E('O')-4,5.4)],n:4},
 {p:[...seg('A',SB('A',372,-268),SB('A',32,-2),3.5),...ll([[2,8],[-14,28],[-16,48]]),...seg('K',SB('K',22,118),E('K')*0+SB('K',318,425),5.4),...seg('P',22,E('P')-22,2.2),...seg('M',22,E('M')-24,5)],n:9,loop:1},
 {p:[...seg('P',E('P')-20,22,2.2),...seg('K',SB('K',318,425),SB('K',-6,86),1.9),...seg('O',SB('O',-88,62),E('O')-4,1.9)],n:4},
 {p:seg('S',10,E('S')-26,2.1),n:2},{p:seg('S',E('S')-26,10,2.1),n:2},{p:seg('N',E('N')-4,16,2.1),n:1},{p:seg('M',E('M')-26,24,1.8),n:3}];
for(const r of RT){const c=new T.CatmullRomCurve3(r.p.map(p=>new T.Vector3(p[0],0,p[1])),!!r.loop,'centripetal');c.arcLengthDivisions=r.p.length*10;r.len=c.getLength();const n=Math.round(r.len/2);r.q=c.getSpacedPoints(n);r.st=r.len/n;const m=r.q.length;
  r.vm=r.q.map((p,i)=>{const a=r.q[Math.max(0,i-3)],b=r.q[Math.min(m-1,i+3)],h1=Math.atan2(p.z-a.z,p.x-a.x),h2=Math.atan2(b.z-p.z,b.x-p.x);let d=Math.abs(h2-h1);d=Math.min(d,6.283-d);return clamp(Math.sqrt(2.6/(d/6+.001)),3.6,15)});for(let i=m-2;i>=0;i--)r.vm[i]=Math.min(r.vm[i],Math.sqrt(r.vm[i+1]**2+2*2.2*r.st));
  r.stops=[];for(const g of W.signals){const a=at(g.r,g.s);let hit=-1;for(let i=1;i<m;i++){const p=r.q[i];if((p.x-a.x)**2+(p.z-a.z)**2>200)continue;const u=r.q[i-1],f=((p.x-a.x)*a.dx+(p.z-a.z)*a.dz)*g.dir,f0=((u.x-a.x)*a.dx+(u.z-a.z)*a.dz)*g.dir,o=Math.abs((p.x-a.x)*-a.dz+(p.z-a.z)*a.dx);if(f0<0&&f>=0&&o<g.r.hw){hit=i;break}}if(hit>0)r.stops.push({s:hit*r.st,g})}
  r.at=s=>{const k=clamp(s/r.st,0,m-1.001),i=k|0,f=k-i,a=r.q[i],b=r.q[i+1];return{x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f),i}}}
const TC=[0xf2f2ee,0xf2f2ee,0xe9e9e4,0xc9ccd0,0x8d9399,0x17181b,0x23415f,0x6d1420,0xd8d3c6,0x3f5a48],TY=['cobalt','cobalt','cobalt','nexia2','nexia2','cielo','cielo','spark','spark','damas','damas','captiva','equinox','dolphin'];
const cars=[];for(const[ri,r]of RT.entries())for(let i=0;i<Math.ceil(r.n*(touch?.6:1));i++){const ty=TY[rand()*TY.length|0],tx=rand()<.16&&(ty=='cobalt'||ty=='nexia2'),m=makeCar(ty,tx?0xffc61a:TC[rand()*TC.length|0],{taxi:tx});scene.add(m);cars.push({r,s:(i+.2+rand()*.5)/r.n*r.len,v:9,m,ud:m.userData,vb:.86+rand()*.28,wait:0,x:0,z:0,h:0,len:m.userData.S.L})}
const veh=[P,F,...cars];P.len=4.6;

/* ---------- Piyodalar ---------- */
const SK=['#c99570','#b8835f','#d3a37f'],peds=[];for(let i=0;i<(touch?9:18);i++){const w=i%3==0;const m=makePerson(w?{top:['#a2264f','#2c6e73','#c98a2b'][i%9/3|0],dress:['#8a1d42','#235a5e','#b3701c'][i%9/3|0],skin:SK[i%3]}:{top:['#37506b','#6b3a34','#50584a','#c9c5ba','#23262c'][i%5],pants:['#1f2229','#30343c','#4a4338'][i%3],skin:SK[(i+1)%3],hat:i%4==1});scene.add(m);peds.push({m,on:0})}
function spawnPed(p,first){for(let k=0;k<70;k++){const PW=W.inPark(me().x,me().z)&&rand()<.8,r=PW?W.pways[rand()*W.pways.length|0]:roads[rand()*roads.length|0],s=rand()*r.len,sd=r.one?1:rand()<.5?-1:1,o=sd*(r.hw+1.2+rand()*1.6),a=at(r,s,o),d=Math.hypot(a.x-me().x,a.z-me().z);if(d>150||d<(first?14:55)||near(a.x,a.z,r.id).d<1)continue;Object.assign(p,{r,s,o,d:rand()<.5?-1:1,v:1.1+rand()*.5,on:1});return}p.on=0}

/* ---------- YPX ---------- */
const posts=[['B',SB('B',128,-54)],['A',SB('A',-190,-37)],['K',250],['O',250],['M',170],['B',SB('B',-1330,-38)],['A',SB('A',-1750,95)],['H',330],['U',330],['I',90],['Q',120]].map(([id,s])=>{const r=R[id],a=at(r,s,r.hw+1.35),b=at(r,s-9,r.hw+1.9),h=Math.atan2(b.dz,b.dx),pc=makeCar('sedan',0xf4f5f3,{police:true}),of=makePerson({officer:1,skin:SK[1]});scene.add(pc,of);
  const o={r,s,home:{x:a.x,z:a.z,h:Math.atan2(a.dz,a.dx)+Math.PI},carHome:{x:b.x,z:b.z,h},pc,of,x:b.x,z:b.z,h,ox:a.x,oz:a.z,oh:Math.atan2(a.dz,a.dx)+Math.PI,mode:'idle'};return o});
const setObj=(m,x,y,z,h)=>{m.position.set(x,y,z);m.rotation.y=-h};
const Y={st:'off',t:0,post:null,viol:[],cool:0,trail:[],warn:0};
const FINE={speed:[['Tezlikni oshirish',100000],['Tezlikni keskin oshirish',200000]],red:['Qizil chiroqda o‘tish',150000],flee:['To‘xtash talabiga bo‘ysunmaslik',300000]};
function violate(v){if(D.st!='off')return;if(Y.st=='signal'||Y.st=='chase'){if(!Y.viol.some(q=>q[0]==v[0]))Y.viol.push(v);return}if(Y.st!='off'||Y.cool>0)return;let b=null,d=1e9;for(const p of posts){const e=Math.hypot(p.x-P.x,p.z-P.z);if(e<d){d=e;b=p}}
  if(d>(v[0]==FINE.red[0]?260:105))return;Y.st='signal';Y.t=0;Y.post=b;Y.viol=[v];Y.trail=[];snd.whistle();banner('YPX: to‘xtang!','Chetga olib, mashinani to‘xtating',1)}
const ACC=new T.Vector3;
function ypx(dt){Y.cool-=dt;const p=Y.post;
  for(const q of posts){const act=q==p&&Y.st!='off',fl=act||q.mode!='idle';const k=performance.now()/1000*2.6%1;q.pc.userData.bar.forEach((m,i)=>m.emissiveIntensity=fl?((k<.5)==(i==0)&&(k*8%1)<.6?14:.2):((k*.5%1<.25)==(i==0)?2.2:.1));
    const seen=Math.hypot(q.x-P.x,q.z-P.z)<230;q.pc.visible=q.of.visible=seen;if(!seen)continue;setObj(q.pc,q.x,q.py||.17,q.z,q.h);q.pc.userData.lights(U.night.value>0,false,0,0);setObj(q.of,q.ox,q.oy??.17,q.oz,q.oh);
    if(!act){q.of.userData.pose('idle',0,dt)}}
  if(Y.st=='off')return;Y.t+=dt;const O=p.of.userData,slow=Math.abs(P.v)<.7;
  if(Y.st=='signal'){O.pose('stop',0,dt);p.oh=Math.atan2(P.z-p.oz,P.x-p.ox);Y.trail.push([P.x,P.z]);if(slow){Y.sl=(Y.sl||0)+dt;if(Y.sl>1)startStop()}else Y.sl=0;
    if(Y.t>15||(Y.t>5&&Math.hypot(P.x-p.x,P.z-p.z)>150)){Y.st='chase';Y.t=0;Y.viol.push(FINE.flee);p.mode='chase';p.of.visible=false;snd.siren(1);p.py=.02;banner('Quvish boshlandi','To‘xtang yoki 260 metrdan uzoqlashing',1)}}
  else if(Y.st=='chase'){const L=Y.trail,l=L[L.length-1];if(!l||Math.hypot(P.x-l[0],P.z-l[1])>3)L.push([P.x,P.z]);p.cv=lerp(p.cv||8,clamp(Math.abs(P.v)*1.02+5,9,40),dt*1.2);let mv=p.cv*dt;const D=Math.hypot(P.x-p.x,P.z-p.z);if(D<8)mv=0;
    while(mv>0&&L.length>1){const[a,b]=L[0],e=Math.hypot(a-p.x,b-p.z);if(e<.01){L.shift();continue}const nh=Math.atan2(b-p.z,a-p.x);let dh=nh-p.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));p.h+=dh*Math.min(1,dt*7);const k=Math.min(mv,e);p.x+=(a-p.x)/e*k;p.z+=(b-p.z)/e*k;mv-=k;if(k==e)L.shift()}
    setObj(p.pc,p.x,.02,p.z,p.h);p.pc.visible=true;p.of.visible=false;snd.sirenVol(clamp(1-D/160,0,1));if(slow){Y.sl=(Y.sl||0)+dt;if(Y.sl>1&&D<45)startStop()}else Y.sl=0;
    if(D>260){Y.st='off';snd.siren(0);resetPost(p);Y.cool=12;const s=Y.viol.reduce((a,v)=>a+v[1],0);save.fines++;money(-s);toast(`Qochib qutuldingiz, lekin kamera raqamni yozib oldi: −${fmt(s)} so‘m`)}}
  else if(Y.st=='walk'){const c=Math.cos(P.h),s=Math.sin(P.h),wp=Y.wp;const[tx,tz]=wp[0],dx=tx-p.ox,dz=tz-p.oz,d=Math.hypot(dx,dz);if(d>.12){p.oh=Math.atan2(dz,dx);const k=Math.min(d,dt*2.1);p.ox+=dx/d*k;p.oz+=dz/d*k;O.pose('walk',2.1,dt)}else{wp.shift();if(!wp.length){Y.st='salute';Y.t=0;p.oh=P.h+Math.PI/2}}}
  else if(Y.st=='salute'){O.pose('salute',0,dt);if(Y.t>1.5){Y.st='talk';O.pose('idle',0,.1);dialog()}}
  else if(Y.st=='talk')O.pose('idle',0,dt);
  else if(Y.st=='write'){O.pose('write',0,dt);const n=Math.min(1,Y.t/3.2),v=Y.sum;$('sum').textContent=fmt(v*n)+' so‘m';if(n==1&&!Y.done){Y.done=1;snd.stamp();$('acts').innerHTML='<button id="go" class="main">Yo‘lga chiqish</button>';$('go').onclick=()=>finish(true)}}
  else if(Y.st=='bye'){O.pose('wave',0,dt);if(Y.t>2.2){Y.st='off';Y.cool=25;Y.rp=p}}}
function resetPost(p){p.mode='idle';p.cv=0;p.py=.17;p.oy=.17;Object.assign(p,p.carHome);p.ox=p.home.x;p.oz=p.home.z;p.oh=p.home.h}
function startStop(){const p=Y.post,c=Math.cos(P.h),s=Math.sin(P.h),L=(f,r)=>[P.x+c*f-s*r,P.z+s*f+c*r];P.vx=P.vz=0;snd.siren(0);[p.x,p.z]=L(-10.5,.1);p.h=P.h;p.py=.01;p.oy=.01;[p.ox,p.oz]=L(-8.6,-1.5);Y.wp=[L(-3,-1.65),L(.05,-1.42)];Y.st='walk';Y.t=0;Y.sl=0;p.mode='stop';bannerOff();Y.cam=rand()<.5?0:1;document.body.classList.add('cine');snd.door()}
function dialog(){const sp=Y.viol.map(v=>`<li><span>${v[0]}</span><b>${fmt(v[1])} so‘m</b></li>`).join('');Y.sum=Y.viol.reduce((a,v)=>a+v[1],0);const soft=Y.viol.length==1&&Y.viol[0]==FINE.speed[0]&&!Y.warn;
  $('dlg').innerHTML=`<h2>YPX xodimi</h2><p>Assalomu alaykum, haydovchi. Hujjatlaringizni ko‘rsating. ${Y.over?`Tezligingiz ${Y.over} km/soat edi, bu yerda 60 ruxsat.`:Y.viol.some(v=>v==FINE.red)?'Siz qizil chiroqda o‘tib ketdingiz.':''}</p><ul>${sp}</ul><p id="sumrow" hidden>Bayonnoma: <b id="sum">0 so‘m</b></p><div id="acts"><button id="pay" class="main">Bayonnomaga rozi bo‘lish</button><button id="sorry">Uzr so‘rash</button></div>`;$('dlg').hidden=false;$('pay').focus({preventScroll:true});
  $('pay').onclick=()=>{Y.st='write';Y.t=0;Y.done=0;$('sumrow').hidden=false;$('acts').innerHTML='<span>Bayonnoma yozilmoqda…</span>';snd.pen()};
  $('sorry').onclick=()=>{if(soft){Y.warn=1;Y.sum=0;$('dlg').querySelector('p').textContent='Mayli, bu safar ogohlantirish bilan cheklanamiz. Tezlikka rioya qiling, oq yo‘l!';$('dlg').querySelector('ul').remove();$('acts').innerHTML='<button id="go" class="main">Rahmat, yo‘lga chiqish</button>';$('go').onclick=()=>finish(false)}else{$('dlg').querySelector('p').textContent='Uzringiz qabul, lekin qoida hammaga bir xil. Bayonnoma yozishga majburman.';$('sorry').remove()}}}
function finish(paid){if(paid){save.fines++;money(-Y.sum);toast(`Jarima to‘landi: −${fmt(Y.sum)} so‘m`)}$('dlg').hidden=true;document.body.classList.remove('cine');Y.st='bye';Y.t=0;Y.over=0;$('c').focus()}

/* ---------- Navigatsiya ---------- */
const ND=[];for(const r of roads){let prev=-1;for(let i=0;i<r.pts.length;i+=4){const p=r.pts[i],k=ND.push({x:p.x,z:p.z,r,s:p.s,e:[]})-1;if(prev>=0){ND[prev].e.push([k,10]);if(!r.one)ND[k].e.push([prev,10])}prev=k}}
ND.forEach((a,i)=>ND.forEach((b,j)=>{if(i<j&&a.r!=b.r){const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<17){a.e.push([j,d+4]);b.e.push([i,d+4])}}}));
const nn=(x,z)=>{let b=0,d=1e9;ND.forEach((n,i)=>{const e=(n.x-x)**2+(n.z-z)**2;if(e<d){d=e;b=i}});return b};
function route(x,z,tx,tz){const s=nn(x,z),t=nn(tx,tz),D=ND.map(()=>1e9),F=[],Q=new Set([s]);D[s]=0;while(Q.size){let u=-1,m=1e9;for(const q of Q)if(D[q]<m){m=D[q];u=q}Q.delete(u);if(u==t)break;for(const[v,w]of ND[u].e)if(D[u]+w<D[v]){D[v]=D[u]+w;F[v]=u;Q.add(v)}}const o=[];if(D[t]>=1e9)return{p:[],len:0};for(let k=t;k!==undefined;k=F[k])o.unshift([ND[k].x,ND[k].z]);return{p:o,len:D[t]}}

/* ---------- Taksi ---------- */
const J={on:false,st:'none',t:0,who:null,dst:null,nav:[]};
const mk=new T.Group();{const m=new T.Mesh(new T.CylinderGeometry(2.6,2.6,5,40,1,true),new T.ShaderMaterial({transparent:true,side:2,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float y;void main(){float a=pow(1.-y,2.2);gl_FragColor=vec4(vec3(1.,.22,.42)*a*1.5,a*.8);}'}));m.position.y=2.5;mk.add(m);mk.visible=false;scene.add(mk)}
const rider=makePerson({top:'#d8cdb8',pants:'#2b3340',skin:SK[0],hat:1});rider.visible=false;scene.add(rider);
const spotOn=(min,max)=>{for(let k=0;k<200;k++){const r=roads[rand()*roads.length|0],s=30+rand()*(r.len-60),sd=r.one?1:rand()<.5?-1:1,a=at(r,s,sd*(r.hw+1.1)),c=at(r,s,sd*(r.hw-1.6)),d=Math.hypot(a.x-P.x,a.z-P.z);if(d<min||d>max||near(a.x,a.z,r.id).d<3||inJ(a.x,a.z,14))continue;const q=route(P.x,P.z,a.x,a.z);if(q.len<min||q.len>2600)continue;return{x:c.x,z:c.z,px:a.x,pz:a.z,h:Math.atan2(c.z-a.z,c.x-a.x),name:r.name,len:q.len}}};
function newJob(){J.who=spotOn(110,520);if(!J.who){J.t=2;J.st='wait';return}J.st='pick';rider.visible=true;setObj(rider,J.who.px,.17,J.who.pz,J.who.h);mk.position.set(J.who.x,0,J.who.z);mk.visible=true;goal('Yo‘lovchini oling',J.who.name);J.rt=0}
function taxi(dt){if(!J.on)return;if(J.st=='wait'){if((J.t-=dt)<0)newJob();return}const g=J.st=='pick'?J.who:J.dst;if(!g)return;const d=Math.hypot(P.x-g.x,P.z-g.z);
  if((J.rt-=dt)<0){J.rt=1.1;J.nav=route(P.x,P.z,g.x,g.z).p}
  if(J.st=='pick'){rider.userData.pose(d<45?'wave':'idle',0,dt);if(!F.on&&d<5.5&&Math.abs(P.v)<.8&&Y.st=='off'){snd.door();rider.visible=false;let q;for(let k=0;k<5&&!q;k++)q=spotOn(350,1500);J.dst=q||spotOn(100,1500);J.fare=Math.round((12000+J.dst.len*17)/500)*500;J.left=J.dst.len/8.2+28;J.st='drive';J.rt=0;mk.position.set(J.dst.x,0,J.dst.z);goal('Yo‘lovchini eltib qo‘ying',J.dst.name);toast(`Yo‘lovchi: «${['Assalomu alaykum, tezroq bora qolaylik','Ukam, sekin yuring, shoshilmaymiz','Yaxshimisiz? Shu manzilga','Bozordan keyin uyga ketyapman'][rand()*4|0]}»`)}}
  else if(J.st=='drive'){J.left-=dt;if(!F.on&&d<5.5&&Math.abs(P.v)<.8&&Y.st=='off'){const tip=J.left>0?Math.min(Math.round(J.fare*.4/500)*500,Math.round(J.left*180/500)*500):0;money(J.fare+tip);save.rides++;snd.cash();toast(`Yo‘l haqi +${fmt(J.fare)} so‘m`+(tip?`, tez yetkazganingiz uchun +${fmt(tip)}`:''));snd.door();J.st='wait';J.t=3;mk.visible=false;J.nav=[];goal('Yangi buyurtma kutilmoqda','')}}}

/* ---------- Interfeys ---------- */
const snd=new Sound();let mode='menu',camMode=0,paused=false,shake=0;
const money=n=>{save.money=Math.max(0,Math.round(save.money+n));$('money').textContent=fmt(save.money).replace(/^-/,'−')+' so‘m';const e=$('money').parentElement;e.classList.remove('up','dn');void e.offsetWidth;e.classList.add(n<0?'dn':'up');store.set(save)};
let tt;const toast=s=>{$('toast').textContent=s;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,5200)};
let bt;const banner=(a,b,k)=>{$('ban').innerHTML='<b></b><span></span>';$('ban').firstChild.textContent=a;$('ban').lastChild.textContent=b;$('ban').hidden=false;clearTimeout(bt);if(!k)bt=setTimeout(bannerOff,4000)},bannerOff=()=>{$('ban').hidden=true};
const goal=(a,b)=>{$('goal').hidden=!a;$('g1').textContent=a;$('g2').textContent=b};
$('money').textContent=fmt(save.money).replace(/^-/,'−')+' so‘m';
$('cols').innerHTML=COLORS.map((c,i)=>`<button data-c="${i}" aria-label="${c[0]}" title="${c[0]}" aria-pressed="${i==save.color}" style="--k:#${c[1].toString(16).padStart(6,'0')}"></button>`).join('');
$('cols').onclick=e=>{const b=e.target.closest('button');if(!b)return;save.color=+b.dataset.c;cu.paint.color.setHex(COLORS[save.color][1]);$('cols').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x==b));store.set(save)};
const carUI=(msg)=>{$('cn').textContent=CAR[1];$('cs').textContent=msg||`${CAR[2]}, ${CAR[3]} ot kuchi, ${CAR[4]} km/soat`;const own=save.own.includes(save.car);$('bal').textContent='Hisobingiz: '+fmt(save.money)+' so‘m';$('ups').innerHTML='';
  if(!own){const b=document.createElement('button');b.className='buy';b.textContent=`Sotib olish: ${fmt(PRICE[save.car])} so‘m`;b.onclick=()=>{if(save.money<PRICE[save.car])return carUI('Pul yetmaydi. Taksi qilib ishlab oling.');money(-PRICE[save.car]);save.own.push(save.car);save.last=save.car;store.set(save);carUI('Tabriklaymiz, mashina sizniki!')};$('ups').append(b)}
  else for(const[k,n]of UPN){const l=upg(k),b=document.createElement('button');b.innerHTML='<b></b><span></span>';b.firstChild.textContent=`${n} ${l}/3`;b.lastChild.textContent=l<3?fmt(UPC[l]):'to‘liq';b.disabled=l>2;b.onclick=()=>{if(save.money<UPC[l])return carUI('Pul yetmaydi. Taksi qilib ishlab oling.');money(-UPC[l]);(save.up[save.car]??={})[k]=l+1;store.set(save);carUI(`${n} kuchaytirildi`)};$('ups').append(b)}};carUI();
for(const[id,d]of[['cp',-1],['cx',1]])$(id).onclick=()=>{setCar((save.car+d+GAR.length)%GAR.length);fixN(car);carUI();store.set(save)};
const plUI=()=>document.querySelectorAll('#pls button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p==(save.place||'bozor')));plUI();$('pls').onclick=e=>{const b=e.target.closest('button');if(b){save.place=b.dataset.p;plUI();menuPos();store.set(save)}};
$('times').onclick=e=>{const b=e.target.closest('button');if(b){setTime(b.dataset.t);P.lights=b.dataset.t!='kun';store.set(save)}};
const spotAt=()=>save.place=='fav'?place('Y',R.Y.len-150,1.8):save.place=='park'?place('B',SB('B',-2215,-135),3.4):save.place=='mas'?place('H',R.H.len-120,1.7):place('B',SB('B',-190,-49),3.4);
function start(taxiOn){mode='play';J.on=taxiOn;document.body.classList.add('play');spotAt();P.lights=save.time!='kun';if(taxiOn){J.st='wait';J.t=.8;goal('Buyurtma qidirilmoqda','')}else{goal('Erkin haydash','Tezlik chegarasi 60 km/soat')}camSnap=true;save.imp=0;if(!save.own.includes(save.car)){setCar(save.last??save.own[0]);carUI()}save.last=save.car;undent(car);save.dmg=save.dm[save.car]||0;showDmg();for(const q of cars)if(Math.hypot(q.x-P.x,q.z-P.z)<26)q.s=(q.s+70)%q.r.len;snd.start();if(save.radio&&save.radio<4)radio.set(save.radio);$('rd').textContent=save.radio&&save.radio<4?STN[save.radio][0]:'Radio';$('c').focus()}
const radio=new Radio(snd);function radioNext(i){const k=i??((radio.i+1)%STN.length);radio.set(k);save.radio=k;$('rd').textContent=k?STN[k][0]:'Radio';if(k==4&&!radio.list.length){$('mf').click();toast('Qurilmangizdan qo‘shiq fayllarini tanlang. Ular hech qayerga yuklanmaydi.')}else toast(k?`${STN[k][0]}: ${STN[k][1]}`:'Radio o‘chirildi');store.set(save)}
$('rd').onclick=()=>radioNext();$('mf').onchange=e=>{if(e.target.files.length){radio.files(e.target.files);radio.set(4)}};
$('tl').onclick=()=>P.blk=P.blk<0?0:-1;$('tr2').onclick=()=>P.blk=P.blk>0?0:1;$('th').onclick=()=>P.haz=!P.haz;$('tb').onclick=()=>P.lights=!P.lights;{const h=$('hn');h.onpointerdown=()=>snd.horn(1);h.onpointerup=h.onpointerleave=()=>snd.horn(0)}
$('crb').onclick=()=>$('crd').showModal();$('b1').onclick=()=>start(false);$('b2').onclick=()=>start(true);
const pause=v=>{if(mode!='play')return;paused=v;$('pause').hidden=!v;snd.mute(v||muted);if(radio.i==4)v||muted?radio.el.pause():radio.el.play().catch(()=>{});if(v)$('res').focus();else $('c').focus()};let muted=false;
$('bp').onclick=()=>pause(true);$('res').onclick=()=>pause(false);$('menu').onclick=()=>{pause(false);mode='menu';J.on=false;J.st='none';J.nav=[];mk.visible=rider.visible=false;goal('');document.body.classList.remove('play','cine');if(Y.st!='off'){snd.siren(0);resetPost(Y.post);Y.st='off';$('dlg').hidden=true;bannerOff()}if(F.ride)rideOff();if(F.on)getIn();$('say').hidden=true;if(D.st!='off')dtpEnd();menuPos();snd.stop();radio.set(0);carUI()};
$('bm').onclick=()=>{muted=!muted;snd.mute(muted);$('bm').setAttribute('aria-pressed',muted)};$('bc').onclick=()=>{camMode=(camMode+1)%3};
const reset=()=>{const n=near(P.x,P.z,0,1);let r=n.r||R.B,q=project(r,P.x,P.z);place(r.id,q.s,r.one?0:r.hw/2)};
addEventListener('keydown',e=>{if(e.target.closest?.('button')&&(e.code=='Enter'||e.code=='Space')&&mode!='play')return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)&&mode=='play'&&$('dlg').hidden&&!paused)e.preventDefault();if(e.repeat)return;keys[e.code]=1;if(mode!='play')return;if(e.code=='KeyE')action();if(e.code=='KeyY')talk();if(e.code=='KeyC')camMode=(camMode+1)%3;if(e.code=='KeyL')P.lights=!P.lights;if(e.code=='KeyZ')P.blk=P.blk<0?0:-1;if(e.code=='KeyB')P.blk=P.blk>0?0:1;if(e.code=='KeyX')P.haz=!P.haz;if(e.code=='KeyN')radioNext();if(e.code=='KeyR'&&Y.st=='off'&&!F.on)reset();if(e.code=='KeyH')snd.horn(1);if(e.code=='Escape'||e.code=='KeyP')pause(!paused)});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code=='KeyH')snd.horn(0)});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;snd.horn(0)});
for(const b of document.querySelectorAll('[data-k]')){const k=b.dataset.k,f=v=>e=>{e.preventDefault();inp[k]=v;if(k=='h')snd.horn(v)};b.onpointerdown=f(1);b.onpointerup=b.onpointercancel=b.onpointerleave=f(0);b.oncontextmenu=e=>e.preventDefault()}
if(touch)document.body.classList.add('touch');
let look=0,lookT=0,drag=null;$('c').onpointerdown=e=>{drag=[e.clientX,look];$('c').setPointerCapture(e.pointerId)};$('c').onpointermove=e=>{if(drag){if(F.on){F.cy-=(e.clientX-drag[0])*.007;drag[0]=e.clientX;F.lt=2.5}else{look=drag[1]-(e.clientX-drag[0])*.007;lookT=1.6}}};$('c').onpointerup=()=>drag=null;

/* ---------- Mini xarita ---------- */
const MS=1.0,mapC=document.createElement('canvas');mapC.width=3700;mapC.height=2200;{const g=mapC.getContext('2d');g.translate(2800,900);g.fillStyle='#1d4a3a';g.beginPath();PARK.forEach((v,i)=>i%2||g.lineTo(v,-PARK[i+1]));g.fill();g.strokeStyle='#b9a88c';g.lineWidth=8;for(const r of W.pways){g.beginPath();r.pts.forEach(p=>g.lineTo(p.x,p.z));g.stroke()}g.fillStyle='#596074';g.beginPath();LOT.forEach((v,i)=>i%2||g.lineTo(v,-LOT[i+1]));g.fill();g.fillStyle='#1f7a72';g.beginPath();RES.forEach((v,i)=>i%2||g.lineTo(v,-RES[i+1]));g.fill();g.fillStyle='#ff5c8a';g.beginPath();g.arc(374,896,22,0,7);g.fill();g.fillStyle='#2aa3c9';g.beginPath();g.arc(374,896,10,0,7);g.fill();for(const p of POOLS){g.beginPath();p.forEach((v,i)=>i%2||g.lineTo(v,-p[i+1]));g.fill()}g.fillStyle='rgba(255,255,255,.07)';for(const c of W.cols){g.save();g.translate(c.x,c.z);g.rotate(-Math.atan2(c.s,c.c));g.fillRect(-c.w,-c.d,c.w*2,c.d*2);g.restore()}g.lineCap=g.lineJoin='round';for(const[w,c]of[[3,'#0c0f1a'],[0,'#8d93a8']])for(const r of roads){g.lineWidth=r.w+w;g.strokeStyle=c;g.beginPath();r.pts.forEach((p,i)=>i?g.lineTo(p.x,p.z):g.moveTo(p.x,p.z));g.stroke()}}
const mc=$('map'),mx=mc.getContext('2d');mc.width=mc.height=380;
function minimap(){const g=mx,M=F.on?{x:F.x,z:F.z,h:F.cy}:P,Z=F.on?1.9:1.25;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,380,380);g.fillStyle='#131726';g.fillRect(0,0,380,380);g.translate(190,240);g.scale(Z,Z);g.rotate(-M.h-Math.PI/2);g.translate(-M.x,-M.z);g.drawImage(mapC,-2800,-900);
  if(J.nav.length){g.strokeStyle='#ff3d72';g.lineWidth=6;g.lineJoin='round';g.beginPath();J.nav.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()}
  for(const s of W.signals){const p=at(s.r,s.s);g.fillStyle=['#ff4433','#ffb020','#35ff85'][s.state];g.beginPath();g.arc(p.x,p.z,3.4,0,7);g.fill()}
  for(const p of posts){g.fillStyle='#3f7bff';g.beginPath();g.arc(p.x,p.z,5,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke()}
  g.font='700 9px Arial';g.textAlign='center';for(const r of W.rides){g.fillStyle='#ffc93c';g.beginPath();g.arc(r.x,r.z,5,0,7);g.fill()}
  if(F.on){g.fillStyle='#fff';g.strokeStyle='#ff3d72';g.lineWidth=2.5;const dx=P.x-M.x,dz=P.z-M.z,d=Math.hypot(dx,dz)||1,k=Math.min(1,84/d);g.beginPath();g.arc(M.x+dx*k,M.z+dz*k,5,0,7);g.fill();g.stroke()}
  for(const z of W.zones){g.save();g.translate(z.x,z.z);g.rotate(M.h+Math.PI/2);g.fillStyle={fuel:'#1fa463',serv:'#f08a1d',yard:'#b3261e'}[z.t];g.beginPath();g.roundRect(-7,-7,14,14,4);g.fill();g.fillStyle='#fff';g.font='800 11px Arial';g.textAlign='center';g.fillText({fuel:'B',serv:'S',yard:'J'}[z.t],0,4);g.restore()}
  if(mk.visible){g.fillStyle='#ff3d72';g.strokeStyle='#fff';g.lineWidth=2;const dx=mk.position.x-M.x,dz=mk.position.z-M.z,d=Math.hypot(dx,dz),k=Math.min(1,128/d);g.beginPath();g.arc(M.x+dx*k,M.z+dz*k,7,0,7);g.fill();g.stroke()}
  g.setTransform(1,0,0,1,190,240);g.fillStyle='#fff';g.strokeStyle='#131726';g.lineWidth=3;g.beginPath();g.moveTo(0,-17);g.lineTo(12,13);g.lineTo(0,7);g.lineTo(-12,13);g.closePath();g.stroke();g.fill()}

/* ---------- To'qnashuv ---------- */
let hitN=[1,0];function hitCircle(cx,cz,r,ox,oz,or,k=1){const dx=cx-ox,dz=cz-oz,d=Math.hypot(dx,dz);if(d<r+or&&d>.001)resolve(dx/d,dz/d,(r+or-d)*k)}
function resolve(nx,nz,p){if(F.on||D.st!='off'&&D.st!='pre')return;P.x+=nx*p;P.z+=nz*p;const vn=P.vx*nx+P.vz*nz;if(vn<0){P.vx-=nx*vn*1.25;P.vz-=nz*vn*1.25;const i=-vn;if(i>2){snd.crash(Math.min(1,i/14));shake=Math.min(1,i/12);hitN=[nx,nz];onHit(i)}}}
const hash=new Map();for(const[x,z]of W.trees){const k=(x/20|0)+','+(z/20|0);(hash.get(k)||hash.set(k,[]).get(k)).push([x,z,.24])}for(const l of W.lamps)if(!l.hide){const k=(l.px/20|0)+','+(l.pz/20|0);(hash.get(k)||hash.set(k,[]).get(k)).push([l.px,l.pz,.16])}
function collide(){const c=Math.cos(P.h),s=Math.sin(P.h);for(const f of[1.35,-1.35]){let x=P.x+c*f,z=P.z+s*f;for(const b of W.bNear(x,z)){const dx=x-b.x,dz=z-b.z,u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c,cu_=clamp(u,-b.w,b.w),cv=clamp(v,-b.d,b.d);let ex=u-cu_,ez=v-cv,d=Math.hypot(ex,ez);if(d>=.92)continue;let p;if(d<.001){const a=b.w-Math.abs(u),q=b.d-Math.abs(v);if(a<q){ex=Math.sign(u);ez=0;p=a+.92}else{ex=0;ez=Math.sign(v);p=q+.92}}else{ex/=d;ez/=d;p=.92-d}resolve(ex*b.c+ez*b.s,-ex*b.s+ez*b.c,p);x=P.x+c*f;z=P.z+s*f}
    const i=x/20|0,j=z/20|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const o of hash.get((i+a)+','+(j+b))||[])hitCircle(x,z,.85,o[0],o[1],o[2]);
    for(const q of cars){if(Math.abs(q.x-x)>6||Math.abs(q.z-z)>6)continue;const qc=Math.cos(q.h),qs=Math.sin(q.h);for(const g of[1.2,-1.2])hitQ=q,hitCircle(x,z,.85,q.x+qc*g,q.z+qs*g,.85),hitQ=null,(Math.hypot(x-q.x-qc*g,z-q.z-qs*g)<1.75&&(q.hit=1.5))}
    for(const q of posts){if(q.mode=='chase'||Math.abs(q.x-x)>6)continue;for(const g of[1.2,-1.2])hitCircle(x,z,.85,q.x+Math.cos(q.h)*g,q.z+Math.sin(q.h)*g,.85)}}}

/* ---------- Piyoda yurish ---------- */
const hero=makeHero();hero.visible=false;scene.add(hero);
const NAMES=[['Zulfiya opa',52],['Jamshid',27],['Botir aka',44],['Nodira',31],['Sherzod',19],['Usta Karim',61],['Madina',24],['Ilhom aka',38],['Doniyor',22],['Oydin xola',58],['Rustam',33],['Aziza',28],['Hoji ota',70],['Kamola',35],['Bekzod',21],['Farrux aka',47],['Dilnoza',26],['Otabek',30]];
const SAY=['Assalomu alaykum! Yaxshi yuribsizmi?','Afsonalar vodiysiga bordingizmi? Charxpalakdan butun shahar ko‘rinadi.','Ehtiyot bo‘ling, chorrahada YPX turibdi.','Yangi bozorda bugun non issiqqina ekan.','Kechqurun favvoralar oldi juda chiroyli bo‘ladi.','Namangan gullar shahri-da, uka!','Piyodaga yo‘l bering, zebrani unutmang.','Mashinangiz zo‘r ekan, haydab yuring!','Bolalarni karuselga olib boryapman.','Taksi qilsangiz, bozor tomonda yo‘lovchi ko‘p.','Osh tayyor bo‘lay dedi, shoshilyapman.','Oq yo‘l! Salomat bo‘ling.'];
let act=null,tk=null,ov={p:new T.Vector3,up:new T.Vector3(0,1,0),yaw:0,pitch:0,dir:null},sayT=0;
const free=(x,z,r)=>{for(const b of W.bNear(x,z)){const dx=x-b.x,dz=z-b.z;if(Math.abs(dx*b.c-dz*b.s)<b.w+r&&Math.abs(dx*b.s+dz*b.c)<b.d+r)return false}return true};
function getOut(){const c=Math.cos(P.h),s=Math.sin(P.h);let k=-1;if(!free(P.x+s*1.5,P.z-c*1.5,.35))k=1;F.x=P.x-s*1.5*k;F.z=P.z+c*1.5*k;F.h=F.cy=P.h;F.v=0;F.on=true;F.y=0;F.snap=true;hero.visible=true;snd.door();P.vx=P.vz=0;document.body.classList.add('foot');$('hint').hidden=false;setTimeout(()=>$('hint').hidden=true,7000)}
function getIn(){F.on=false;F.x=F.z=9999;hero.visible=false;snd.door();camSnap=true;document.body.classList.remove('foot');$('hint').hidden=true}
function rideOn(r){if(save.money<r.price){toast('Pul yetmaydi. Taksi qilib ishlab oling.');return}money(-r.price);F.ride=W.riding=r;F.rt=r.dur;F.lk=0;r.begin();hero.visible=false;document.body.classList.add('ride');toast(r.id=='coaster'?'Mahkam ushlang!':'Atrofga qarash uchun ekranni suring');snd.cash()}
function rideOff(){const r=F.ride;F.ride=W.riding=null;hero.visible=true;document.body.classList.remove('ride');const a=Math.atan2(F.z-r.z,F.x-r.x)||0;F.x=r.x+Math.cos(a)*(r.r-2);F.z=r.z+Math.sin(a)*(r.r-2);F.snap=true}
function action(){if(mode!='play'||paused||D.st!='off'||Y.st!='off'&&Y.st!='bye')return;if(F.ride)return rideOff();if(!F.on){const z=carAct();if(z){z.f();return}if(Math.abs(P.v)<1)getOut();else toast('Avval mashinani to‘xtating');return}if(act)act.f()}
function talk(){if(!F.on||F.ride||!tk)return;const p=tk.p,n=NAMES[tk.i%NAMES.length];p.talk=5;p.k=(p.k??(rand()*SAY.length|0));const i=p.k++%SAY.length;$('say').innerHTML='<b></b><span></span>';$('say').firstChild.textContent=`${n[0]}, ${n[1]}`;$('say').lastChild.textContent=SAY[i];$('say').hidden=false;sayT=5}
$('act').onclick=()=>action();$('tlk').onclick=()=>talk();
function foot(dt){sayT-=dt;if(sayT<0)$('say').hidden=true;
  if(!F.on){act=tk=null;return}
  if(F.ride){F.rt-=dt;if(F.rt<0)rideOff();else F.ride.view(ov);return}
  const f=(keys.KeyW||keys.ArrowUp||inp.g?1:0)-(keys.KeyS||keys.ArrowDown||inp.b?1:0),r=(keys.KeyD||keys.ArrowRight||inp.r?1:0)-(keys.KeyA||keys.ArrowLeft||inp.l?1:0),mv=f||r,run=keys.ShiftLeft||keys.ShiftRight||(touch&&f>0);
  F.v+=((mv&&!paused?(run?5.2:1.9):0)-F.v)*Math.min(1,dt*9);if(mv){const w=F.cy+Math.atan2(r,f);let d=w-F.h;d=Math.atan2(Math.sin(d),Math.cos(d));F.h+=d*Math.min(1,dt*10)}
  F.lt=(F.lt||0)-dt;if(mv&&F.lt<0&&!drag&&f>=0){let d=F.h-F.cy;d=Math.atan2(Math.sin(d),Math.cos(d));F.cy+=d*Math.min(1,dt*1.7)}
  F.x+=Math.cos(F.h)*F.v*dt;F.z+=Math.sin(F.h)*F.v*dt;
  const push=(x,z,q)=>{const dx=F.x-x,dz=F.z-z,d=Math.hypot(dx,dz);if(d<q&&d>.001){F.x=x+dx/d*q;F.z=z+dz/d*q}};
  for(const b of W.bNear(F.x,F.z)){const dx=F.x-b.x,dz=F.z-b.z,u=dx*b.c-dz*b.s,v=dx*b.s+dz*b.c,a=b.w+.35-Math.abs(u),q=b.d+.35-Math.abs(v);if(a>0&&q>0){const e=a<q?[Math.sign(u)*a,0]:[0,Math.sign(v)*q];F.x+=e[0]*b.c+e[1]*b.s;F.z+=-e[0]*b.s+e[1]*b.c}}
  const i=F.x/20|0,j=F.z/20|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const o of hash.get((i+a)+','+(j+b))||[])push(o[0],o[1],o[2]+.3);
  for(const q of[P,...cars])if(Math.abs(q.x-F.x)<5&&Math.abs(q.z-F.z)<5)for(const g of[1.3,0,-1.3])push(q.x+Math.cos(q.h)*g,q.z+Math.sin(q.h)*g,1.12);
  F.x=clamp(F.x,-2620,830);F.z=clamp(F.z,-660,1235);const e=near(F.x,F.z).d;F.y+=((e>.1&&e<3.6&&!W.inPark(F.x,F.z)?.17:0)-F.y)*Math.min(1,dt*14);
  setObj(hero,F.x,F.y,F.z,F.h);hero.userData.pose(F.v>.25?'walk':'idle',F.v,dt);
  const dc=Math.hypot(F.x-P.x,F.z-P.z);act=dc<3.4?(save.imp?{t:'Avval budkada to‘lov qiling',f:()=>toast('Mashina jarima maydonida. To‘lovni budkada qilasiz.')}:{t:'Mashinaga o‘tirish',f:getIn}):null;if(save.imp&&Math.hypot(W.yard.booth[0]-F.x,W.yard.booth[1]-F.z)<4.5){const c=Math.min(100000,save.money);act={t:`Mashinani olish, ${fmt(c)} so‘m`,f:()=>{save.imp=0;money(-c);snd.cash();toast(save.dmg>30?'Mashinangizni oling. Uni servisda ta’mirlashni unutmang.':'Mashinangizni olishingiz mumkin')}}}if(!act)for(const q of W.rides)if(Math.hypot(q.x-F.x,q.z-F.z)<q.r)act={t:`${q.to} chiqish, ${fmt(q.price)} so‘m`,f:()=>rideOn(q)};
  tk=null;let m=3;peds.forEach((p,k)=>{if(!p.on)return;const d=Math.hypot(p.m.position.x-F.x,p.m.position.z-F.z);if(d<m){m=d;tk={p,i:k}}})}
let puT='';function prompts(){let a='',b='';if(F.ride)a='Tushish';else if(F.on){a=act?act.t:'';if(tk&&!(tk.p.talk>0))b='Gaplashish: '+NAMES[tk.i%NAMES.length][0]}else if(Math.abs(P.v)<1&&Y.st=='off'&&D.st=='off'){const z=carAct();a=z?z.t:'Mashinadan tushish'}if(a+b!=puT){puT=a+b;$('act').hidden=!a;$('act').lastChild.textContent=a;$('tlk').hidden=!b;$('tlk').lastChild.textContent=b}}

/* ---------- Zarar, benzin, garaj iqtisodi ---------- */
let hitQ=null,hitT=0;P.blk=0;
function setDmg(v){save.dmg=save.dm[save.car]=clamp(v,0,100);if(save.dmg>28&&cu.crackMesh)cu.crackMesh.visible=true;smoke.visible=save.dmg>42}
const showDmg=()=>{if(save.dmg>5)for(let i=0;i<3;i++)dent(car,cu.S.L/2,.55,(i-1)*.55,save.dmg*.0032);setDmg(save.dmg)};
const smoke=(()=>{const n=90,g=new T.BufferGeometry(),k=new Float32Array(n*3),p=new Float32Array(n*3);for(let i=0;i<n;i++){k[i*3]=i/n;k[i*3+1]=Math.random()-.5;k[i*3+2]=Math.random()-.5}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('k',new T.BufferAttribute(k,3));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:U.time,o:{value:new T.Vector3()},w:{value:new T.Vector3()},a:{value:.3},c:{value:.35},pr:{value:1}},vertexShader:'attribute vec3 k;uniform float time,pr;uniform vec3 o,w;varying float t;void main(){t=fract(time*.34+k.x);vec3 p=o+vec3(k.y*(.5+t*1.5),t*2.9,k.z*(.5+t*1.5))+w*t;p.x+=sin(time+k.x*40.)*t*.3;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(pr*(160.+620.*t)/-m.z,1.,260.);}',fragmentShader:'uniform float a,c;varying float t;void main(){float d=smoothstep(.5,.0,length(gl_PointCoord-.5));gl_FragColor=vec4(vec3(c),d*d*a*(1.-t)*smoothstep(0.,.08,t));}'});const s=new T.Points(g,m);s.frustumCulled=false;s.visible=false;s.renderOrder=9;scene.add(s);return s})();
function onHit(i){const now=time;if(now-hitT<.28)return;hitT=now;const c=Math.cos(P.h),s=Math.sin(P.h),lx=-(hitN[0]*c+hitN[1]*s),lz=-(-hitN[0]*s+hitN[1]*c),t=Math.min(cu.S.L/2/Math.max(.01,Math.abs(lx)),cu.S.W/2/Math.max(.01,Math.abs(lz)));
  if(i>2.6){dent(car,lx*t,.58,lz*t,Math.min(.42,i*.028));setDmg(save.dmg+(i-2)*2.3);if(J.st=='drive')J.left-=8;store.set(save)}
  if(hitQ&&i>5.2&&D.st=='off'&&Y.st=='off'&&D.cool<=0){D.q=hitQ;D.imp=i;D.st='pre';D.t=0;hitQ.dtp=true;P.haz=true}}
function repair(cost){money(-cost);undent(car);fixN(car);setDmg(0);snd.stamp();toast(cost?`Mashina ta’mirlandi va yuvildi: −${fmt(cost)} so‘m`:'Mashina ta’mirlandi')}
const repCost=()=>Math.round((20000+save.dmg*2600)/1000)*1000;
/* yaqin joy: shoxobcha yoki servis */
function carAct(){if(F.on||Math.abs(P.v)>1||D.st!='off')return null;for(const z of W.zones){if(Math.hypot(z.x-P.x,z.z-P.z)>13)continue;
    if(z.t=='fuel'&&save.fuel<97){const c=Math.round((100-save.fuel)*1200/500)*500;return{t:`Benzin quyish, ${fmt(c)} so‘m`,f:()=>{const pay=Math.min(c,save.money),k=pay/c;money(-pay);save.fuel+=(100-save.fuel)*k;if(k<.05){save.fuel=Math.max(save.fuel,15);toast('Pulingiz yo‘q ekan. Shoxobcha 15 foiz benzinni qarzga quyib berdi.')}else toast(k<1?'Pulingiz yetganicha quyildi':'Bak to‘ldi. Oq yo‘l!');snd.pump();store.set(save)}}}
    if(z.t=='serv'&&save.dmg>1){const c=repCost();return{t:`Ta’mirlash va yuvish, ${fmt(c)} so‘m`,f:()=>repair(Math.min(c,save.money))}}}
  if(save.fuel<=0)return{t:'Benzin chaqirish, 40 000 so‘m',f:()=>{money(-40000);save.fuel=20;snd.pump();toast('Yetkazib beruvchi 20 foiz benzin quyib ketdi')}};
  if(save.dmg>=100)return{t:'Evakuator chaqirish',f:()=>{D.q=null;D.plan='serv';D.st='tow';D.t=0;towStart()}};return null}

/* ---------- Avariya: YPX, tez yordam, evakuator ---------- */
const D={st:'off',t:0,cool:0,q:null,k:0},dpc=makeCar('sedan',0xf4f5f3,{police:true}),dof=makePerson({officer:1,skin:SK[1]}),amb=makeCar('van',0xf6f7f8,{amb:true}),med=makePerson({top:'#d7edf0',pants:'#1f5f73',skin:SK[0]}),tow=makeTow();for(const o of[dpc,dof,amb,med,tow]){o.visible=false;scene.add(o)}
const Lp=(f,r)=>[P.x+Math.cos(P.h)*f-Math.sin(P.h)*r,P.z+Math.sin(P.h)*f+Math.cos(P.h)*r],flash=()=>{$('fl').hidden=false;$('fl').style.animation='none';void $('fl').offsetWidth;$('fl').style.animation='';snd.shutter()};
const panel=(h,p,body,btns)=>{$('dlg').innerHTML=`<h2></h2><p></p>${body||''}<div id="acts"></div>`;$('dlg').children[0].textContent=h;$('dlg').children[1].textContent=p;btns.forEach(([t,f,m],i)=>{const b=document.createElement('button');b.textContent=t;if(m)b.className='main';b.onclick=f;$('acts').append(b)});$('dlg').hidden=false};
const cine=v=>document.body.classList.toggle('cine',v);
function dtpAsk(){const pay=Math.round((30000+D.imp*7000)/1000)*1000;D.pay=pay;cine(true);D.st='ask';D.t=0;P.vx=P.vz=0;
  panel('Avariya bo‘ldi',`Boshqa mashina bilan urildingiz. Mashinangiz zarari ${Math.round(save.dmg)} foiz. Nima qilasiz?`,'',[['YPX chaqirish (102)',()=>{$('dlg').hidden=true;come(dpc,'polin');D.plan=save.dmg>45?'yard':'fine'},1],['Tez yordam chaqirish (103)',()=>{$('dlg').hidden=true;come(amb,'ambin')}],[`Kelishish, ${fmt(pay)} so‘m`,()=>{money(-pay);toast('Haydovchi bilan kelishdingiz');dtpEnd()}]])}
function come(v,st){D.v=v;D.st=st;D.t=0;v.visible=true;v.userData.lights?.(U.night.value>0,false,0,0);snd.siren(1)}
function dtpEnd(){$('dlg').hidden=true;cine(false);for(const o of[dpc,dof,amb,med,tow])o.visible=false;if(D.q)D.q.dtp=false;D.q=null;D.st='off';D.cool=12;P.haz=false;snd.siren(0);camSnap=true;D.carry=null;P.lights=save.time!='kun';$('c').focus()}
function towStart(){P.lights=false;if(D.q){D.q.s=(D.q.s+55)%D.q.r.len;D.q.dtp=false;D.q=null}D.st='tow';D.t=0;cine(true);tow.visible=true;snd.siren(0);D.from={x:P.x,z:P.z,h:P.h};dof.visible=D.plan=='yard'}
const DOCS=[['Haydovchi','Namangan Drive o‘yinchisi'],['Guvohnoma','B toifa, amal qiladi'],['Mashina','' ],['Sug‘urta','bor']];
function tablet(){D.st='tab';D.t=0;DOCS[2][1]=`${CAR[1]}, 50 N 777 DR`;const fine=120000;D.fine=fine;
  panel('Bayonnoma','YPX xodimi hujjatlaringizni planshetda tekshirdi va mashinani to‘rt tomondan suratga oldi.',`<ul>${DOCS.map(d=>`<li><span>${d[0]}</span><b>${d[1]}</b></li>`).join('')}<li><span>Zarar</span><b>${Math.round(save.dmg)} foiz</b></li><li><span>Avariya uchun jarima</span><b>${fmt(fine)} so‘m</b></li></ul><p class="tiny">O‘yin hujjati, haqiqiy emas.</p>`,[[D.plan=='yard'?'Rozi, evakuator kelsin':'Jarimani to‘lash',()=>{save.fines++;money(-fine);snd.stamp();$('dlg').hidden=true;if(D.plan=='yard')towStart();else{toast(`Jarima to‘landi: −${fmt(fine)} so‘m`);dtpEnd()}},1]])}
function toYard(){const y=W.yard;$('fade').classList.add('on');setTimeout(()=>{const serv=D.plan=='serv';let z=y;if(serv)z=W.zones.filter(q=>q.t=='serv').sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0]||y;D.carry=null;P.vx=P.vz=P.v=0;
    if(serv&&z!=y){const c=Math.min(save.money,repCost()+50000);const n=[Math.sin(z.a),Math.cos(z.a)];P.x=z.x+n[0]*4;P.z=z.z+n[1]*4;P.h=Math.atan2(n[1],n[0]);repair(c);dtpEnd()}
    else{[P.x,P.z]=y.slot;P.h=y.h;dtpEnd();save.imp=1;store.set(save);getOut();[F.x,F.z]=y.out;F.h=F.cy=Math.atan2(y.booth[1]-F.z,y.booth[0]-F.x);F.snap=true;toast('Mashinangiz jarima maydonida. Budka yoniga borib, to‘lovni qiling.')}
    $('fade').classList.remove('on')},650)}
function dtp(dt){D.cool-=dt;if(D.st=='off')return;D.t+=dt;const k=performance.now()/1000*2.6%1;for(const v of[dpc,amb])if(v.visible)v.userData.bar.forEach((m,i)=>m.emissiveIntensity=(k<.5)==(i==0)?13:.2);
  if(D.st=='pre'){if(D.t>.9)dtpAsk();return}
  if(D.st=='polin'||D.st=='ambin'){const u=1-(1-Math.min(1,D.t/3))**2,f=-62+(62-11)*u,[x,z]=Lp(f,D.st=='ambin'?.6:0);setObj(D.v,x,.01,z,P.h);snd.sirenVol(Math.min(1,.2+u*.6));if(D.t>3.3){snd.siren(0);snd.door();if(D.st=='polin'){D.st='photo';D.k=0;D.t=0;dof.visible=true}else{D.st='med';D.t=0;med.visible=true}}}
  else if(D.st=='photo'){const pt=[[4.9,-1.1],[.2,-3.9],[-4.9,1.1],[.2,3.7]][D.k],[x,z]=Lp(...pt);setObj(dof,x,.01,z,Math.atan2(P.z-z,P.x-x));dof.userData.pose('photo',0,dt);if(D.t>.95&&!D.sh){D.sh=1;flash()}if(D.t>1.7){D.t=0;D.sh=0;if(++D.k>3){tablet()}}}
  else if(D.st=='tab'){const[x,z]=Lp(.3,-1.75);setObj(dof,x,.01,z,P.h+Math.PI/2);dof.userData.pose('write',0,dt)}
  else if(D.st=='med'){const u=Math.min(1,D.t/3),[x,z]=Lp(-8+8.2*u,-1.75);setObj(med,x,.01,z,u<1?P.h:P.h+Math.PI/2);med.userData.pose(u<1?'walk':D.t<5.2?'write':'wave',2.6,dt);if(D.t>5.6&&!D.sh){D.sh=1;panel('Tez yordam','Tekshirib chiqdik, hammangiz sog‘-omonsiz. Endi avariyani rasmiylashtirish kerak.','',[['YPX chaqirish (102)',()=>{$('dlg').hidden=true;amb.visible=med.visible=false;D.sh=0;D.plan=save.dmg>45?'yard':'fine';come(dpc,'polin')},1],[`Kelishish, ${fmt(D.pay)} so‘m`,()=>{D.sh=0;money(-D.pay);dtpEnd()}]])}}
  else if(D.st=='tow'){const o=D.from,c=Math.cos(o.h),s=Math.sin(o.h),at2=f=>[o.x+c*f,o.z+s*f],t=D.t;const f=t<2.2?40-(40-8.6)*(1-(1-t/2.2)**2):t<5.2?8.6:8.6+(t-5.2)**2*3.4,[x,z]=at2(f);setObj(tow,x,.01,z,o.h);tow.userData.beacon.emissiveIntensity=k<.5?7:.6;tow.userData.van.userData.lights(U.night.value>0,t<5.2,1,t<2.2);
    if(t>2.6){const u=sm(2.6,4.9,t),g=f-1.2,cf=t<5.2?lerp(0,g,u):g,[cx,cz]=at2(cf);D.carry=[cx,1.03*sm(.35,.8,u),cz,o.h,Math.sin(Math.PI*clamp((u-.3)/.6,0,1))*.16];if(!D.w1){D.w1=1;snd.winch()}}if(dof.visible){const[ox,oz]=[o.x+c*-1-s*-3.4,o.z+s*-1+c*-3.4];setObj(dof,ox,.01,oz,o.h+Math.PI/2);dof.userData.pose('write',0,dt)}
    if(t>7.6&&!D.w2){D.w2=1;toYard();setTimeout(()=>{D.w1=D.w2=0},900)}}}
function dtpCam(){const L=(f,r,y,v)=>{const[x,z]=D.from&&D.st=='tow'?[D.from.x+Math.cos(D.from.h)*f-Math.sin(D.from.h)*r,D.from.z+Math.sin(D.from.h)*f+Math.cos(D.from.h)*r]:Lp(f,r);v.set(x,y,z)};
  if(D.st=='photo'){const a=[[7.4,-2.2,1.75,0,.2],[1.5,-6.4,1.8,.1,0],[-7.4,2.2,1.75,0,-.2],[-1.4,6.2,1.8,.1,0]][D.k]||[7,-2,1.7,0,0];L(a[0],a[1],a[2],cp);L(a[3],a[4],.75,ct)}else if(D.st=='tow'){const n=innerWidth<innerHeight;L(3.5,n?-17:-9.6,n?4:2.5,cp);L(4.2,0,1,ct)}else if(D.st=='tab'||D.st=='med'&&D.t>3){if(innerWidth>760){L(2.7,-3.7,1.65,cp);L(-.9,-2.1,1.2,ct)}else{L(2.7,-3.9,1.8,cp);L(0,-1.3,.75,ct)}}else{const w=D.t*.05;L(5.2-w,-4.6,1.9,cp);L(innerWidth>760?-1.2:0,-.9,.6,ct)}camP.copy(cp);camT.copy(ct)}

/* ---------- Yangilash ---------- */
let camSnap=true,time=0,ftick=0,lastSig=null;const cp=new T.Vector3,ct=new T.Vector3,camP=new T.Vector3,camT=new T.Vector3;
function drive(dt){const lock=Y.st=='walk'||Y.st=='salute'||Y.st=='talk'||Y.st=='write'||mode!='play'||F.on||D.st!='off';let g=0,b=0,l=0;P.hb=false;
  if(!lock){g=keys.KeyW||keys.ArrowUp||inp.g?1:0;b=keys.KeyS||keys.ArrowDown||inp.b?1:0;l=((keys.KeyD||keys.ArrowRight||inp.r)?1:0)-((keys.KeyA||keys.ArrowLeft||inp.l)?1:0);P.hb=!!keys.Space}
  const c=Math.cos(P.h),s=Math.sin(P.h);let vf=P.vx*c+P.vz*s,vl=-P.vx*s+P.vz*c;const sp=Math.abs(vf),off=near(P.x,P.z).d>.2;
  let a=0;P.brake=false;if(g)a+=vf<-.3?9:(save.fuel>0&&save.dmg<100?1:0)*CAR[5]*(1+upg('e')*.14)*(1-save.dmg*.0045)*(1-Math.min(1,(sp/(CAR[6]*(1+upg('e')*.05)))**1.7))*(off?.7:1);if(b){if(vf>.4){a-=9.2*(1+upg('b')*.13);P.brake=true}else if(vf>-8)a-=3.6}if(lock){a-=clamp(vf*6,-9,9);P.brake=true}a-=vf*(.035+(g||b?0:.10))+Math.sign(vf)*Math.min(sp*2,(off?.9:.16));vf+=a*dt;if(!g&&!b&&Math.abs(vf)<.12)vf=0;if(P.hb){vf-=clamp(vf*2,-5.5,5.5)*dt;P.brake=true}
  const mx=.60/(1+(sp/11)**1.5);P.st+=(l*mx-P.st)*Math.min(1,dt*(l?5.2:8));let yaw=vf/2.6*Math.tan(P.st);const gl=(P.hb?13:9.2*(1+upg('t')*.09))/Math.max(sp,2.5);yaw=clamp(yaw,-gl,gl)*(P.hb&&sp>4?1.55:1);P.h+=yaw*dt;
  const nc=Math.cos(P.h),ns=Math.sin(P.h);let vx=c*vf-s*vl,vz=s*vf+c*vl;vf=vx*nc+vz*ns;vl=-vx*ns+vz*nc;vl*=Math.exp(-dt*(P.hb?1.5:sp>18?6:11));P.vx=nc*vf-ns*vl;P.vz=ns*vf+nc*vl;P.x+=P.vx*dt;P.z+=P.vz*dt;P.v=vf;P.slip=Math.abs(vl);
  collide();P.x=clamp(P.x,-2620,830);P.z=clamp(P.z,-660,1235);
  P.pitch+=(clamp(-a*.0052,-.05,.05)-P.pitch)*Math.min(1,dt*6);P.roll+=(clamp(yaw*sp*.0062,-.065,.065)-P.roll)*Math.min(1,dt*6);
  const G=[0,3.6,2.1,1.42,1.05,.82],up=[0,9,17,26,36,99];if(sp>up[P.gear]&&P.gear<5)P.gear++;else if(P.gear>1&&sp<up[P.gear-1]*.74)P.gear--;const tr=clamp(850+sp*G[P.gear]*195,850,6400);P.rpm+=(tr+(g?350:0)-P.rpm)*Math.min(1,dt*7);P.thr=g;
  if(mode=='play'&&!F.on&&save.fuel>0){const f0=save.fuel;save.fuel=Math.max(0,save.fuel-(Math.abs(vf)*.0085*(.8+sp*.012)+(sp<1?.004:0))*dt);if(f0>=15&&save.fuel<15){const z=W.zones.filter(q=>q.t=='fuel').sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];toast('Benzin kam qoldi. Eng yaqin shoxobcha xaritada ko‘rsatildi.');if(z&&!J.on)J.nav=route(P.x,P.z,z.x,z.z).p}if(save.fuel<=0)toast('Benzin tugadi! To‘xtab, benzin chaqiring.')}
  const gy=(q=>q>.1&&q<3.6?.165:0)(near(P.x,P.z).d);P.y+=(gy-P.y)*Math.min(1,dt*13)
  car.userData===cu&&setObj(car,P.x,P.y,P.z,P.h);cu.body.rotation.set(P.roll,0,P.pitch);cu.body.position.y=Math.sin(time*41)*.0012*(1+sp*.05);P.spin-=vf*dt/cu.S.r;for(const w of cu.wheels){w.sp.rotation.z=P.spin*w.s;if(w.front)w.g.rotation.y=(w.s<0?Math.PI:0)-P.st}
  P.blink=l&&sp<16&&sp>.5?1:0;const bl=time*2.6%1<.5,tk2=P.haz||P.blk||P.blink;if(tk2&&bl!=P.lb&&mode=='play'&&!F.on)snd.tick(bl);P.lb=bl;cu.lights(P.lights,P.brake||(b&&vf>0),tk2&&bl,vf<-.2);if(P.blk&&l==-P.blk)P.blT=1;else if(P.blT&&!l){P.blk=0;P.blT=0}
  if(D.carry){const q=D.carry;car.position.set(q[0],q[1],q[2]);car.rotation.set(0,-q[3],q[4]*-1)}else car.rotation.x=car.rotation.z=0;if(smoke.visible){smoke.material.uniforms.o.value.set(car.position.x+Math.cos(P.h)*cu.S.L*.36,car.position.y+.85,car.position.z+Math.sin(P.h)*cu.S.L*.36);smoke.material.uniforms.w.value.set(-P.vx*.35,0,-P.vz*.35);smoke.material.uniforms.a.value=(save.dmg-35)/65*.42;smoke.material.uniforms.c.value=U.night.value?.30:.62;smoke.material.uniforms.pr.value=pr}if(F.on)cu.tm.emissiveIntensity=P.lights?1.2:.05;
  spot.intensity=P.lights&&U.night.value>0?230:0;spot.visible=spot.intensity>0;spot.position.set(P.x+nc*(cu.S.L/2-.3),P.y+.74,P.z+ns*(cu.S.L/2-.3));spot.target.position.set(P.x+nc*26,-.6,P.z+ns*26);
  snd.engine(P.rpm,g,sp,P.slip>1.6&&sp>5?Math.min(1,P.slip/5):0);
  if(mode=='play'&&!lock){const k=sp*3.6;Y.max=k;if(Y.st=='off'&&k>66&&posts.some(q=>q.mode=='idle'&&Math.hypot(q.ox-P.x,q.oz-P.z)<62)){Y.over=Math.round(k);violate(k>90?FINE.speed[1]:FINE.speed[0])}
    for(const g of W.signals){const a=at(g.r,g.s),f=((P.x-a.x)*a.dx+(P.z-a.z)*a.dz)*g.dir,o=(-(P.x-a.x)*a.dz+(P.z-a.z)*a.dx)*g.dir;if(g.pf!==undefined&&g.pf<1.2&&f>=1.2&&f<6&&(g.r.one?Math.abs(o)<g.r.hw:o>0&&o<g.r.hw)&&g.state==0&&vf>1.5)violate(FINE.red);g.pf=f}}}
function traffic(dt){for(const q of cars){const r=q.r;let lim=r.vm[Math.min(r.vm.length-1,(q.s/r.st|0)+2)]*q.vb;const c=Math.cos(q.h),s=Math.sin(q.h);let gap=99;
    for(const o of veh){if(o==q)continue;const dx=o.x-q.x,dz=o.z-q.z;if(Math.abs(dx)>32||Math.abs(dz)>32)continue;const f=dx*c+dz*s,l=Math.abs(-dx*s+dz*c);if(f>0&&f<30&&l<1.7+f*.012){const same=Math.cos((o.h||0)-q.h);if(q.wait>7&&same<.3)continue;gap=Math.min(gap,f-(o.len+q.len)/2)}}
    if(Y.st!='off'&&Y.post.mode=='stop'){const o=Y.post,dx=o.x-q.x,dz=o.z-q.z,f=dx*c+dz*s,l=Math.abs(-dx*s+dz*c);if(f>0&&f<25&&l<1.9)gap=Math.min(gap,f-4.6)}
    for(const t of r.stops){const d=t.s-q.s-q.len/2-.6;if(d>-.8&&d<42&&(t.g.state==0||(t.g.state==1&&d>9)))gap=Math.min(gap,d+1.6)}
    if(q.dtp)gap=0;if(q.hit>0){q.hit-=dt;gap=0}
    if(gap<40)lim=Math.min(lim,Math.max(0,Math.sqrt(Math.max(0,gap-1.7)*2*3)));const a=clamp((lim-q.v)*2,-8,2.4);q.v=Math.max(0,q.v+a*dt);if(q.v<.3)q.wait+=dt;else q.wait=0;q.brk=a<-1||q.v<.3;q.s+=q.v*dt;
    if(q.s>r.len-1){if(r.loop)q.s-=r.len;else{const p=r.at(1);if(Math.hypot(p.x-me().x,p.z-me().z)>120&&!cars.some(o=>o!=q&&o.r==r&&o.s<14))q.s=1;else{q.s=r.len-1;q.v=0;q.m.visible=false;q.x=9999;continue}}}
    const p=r.at(q.s),f=r.at(Math.min(r.len,q.s+1.6)),b=r.at(Math.max(0,q.s-1.6));q.x=p.x;q.z=p.z;const nh=Math.atan2(f.z-b.z,f.x-b.x);let dh=nh-q.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));q.h=q.init?q.h+dh*Math.min(1,dt*8):nh;q.init=1;
    const d=Math.hypot(q.x-camP.x,q.z-camP.z);q.m.visible=d<(U.night.value?330:480);if(q.m.visible){setObj(q.m,q.x,0,q.z,q.h);q.ud.lights(U.night.value>0,q.brk,(q.dtp||Math.abs(dh)>.05)&&time*2.6%1<.5,0);for(const g of q.ud.gl)if(d>200)g.visible=g.visible&&g.userData.f>0}}}
function walkers(dt,first){for(const p of peds){if(p.talk>0){p.talk-=dt;p.m.rotation.y=-Math.atan2(F.z-p.m.position.z,F.x-p.m.position.x);p.m.userData.pose(p.talk>3.6?'wave':'idle',0,dt);continue}if(!p.on){spawnPed(p,first);p.m.visible=!!p.on;if(!p.on)continue}p.s+=p.d*p.v*dt;const a=at(p.r,p.s,p.o),d=Math.hypot(a.x-me().x,a.z-me().z);if(p.s<2||p.s>p.r.len-2||near(a.x,a.z,p.r.id).d<.8){p.d*=-1;p.s+=p.d*1.5}if(d>170){p.on=0;continue}setObj(p.m,a.x,p.r.park?0:.17,a.z,Math.atan2(a.dz*p.d,a.dx*p.d));p.m.userData.pose('walk',p.v,dt)}}
function lights(){const L=[];for(const g of W.signals){const d=(g.pos.x-camP.x)**2+(g.pos.z-camP.z)**2;if(d<14000)L.push([d*.35,g.pos,g.col.r*2.4,g.col.g*2.4,g.col.b*2.4])}
  const fx=camT.x-camP.x,fz=camT.z-camP.z;for(const l of W.lamps){if(l.hide)continue;const dx=l.x-camP.x,dz=l.z-camP.z,d=dx*dx+dz*dz;if(d<9000&&dx*fx+dz*fz>-30)L.push([d,{x:l.x,y:8.6,z:l.z},l.c[0]*2.6,l.c[1]*2.6,l.c[2]*2.6])}
  L.sort((a,b)=>a[0]-b[0]);for(let i=0;i<NL;i++){const l=L[i];if(l){U.sl.value[i].set(l[1].x,l[1].y,l[1].z);U.sc.value[i].set(l[2],l[3],l[4])}else U.sc.value[i].set(0,0,0)}}
function camera(dt){const c=Math.cos(P.h),s=Math.sin(P.h),sp=Math.abs(P.v);let fov=58;
  if(mode=='menu'){const a=save.place=='fav'?Math.atan2(P.z-896,P.x-374)+.42+Math.sin(time*.09)*.12:save.place=='park'?-.62+Math.sin(time*.09)*.22:save.place=='mas'?-1.25+Math.sin(time*.09)*.12:time*.07+2.45,wide=innerWidth>820;cp.set(P.x+Math.cos(a)*6.3,1.35+Math.sin(time*.11)*.25,P.z+Math.sin(a)*6.3);const rx=-(P.z-cp.z)/6.3,rz=(P.x-cp.x)/6.3,k=wide?-1.7:0;ct.set(P.x+rx*k,wide?.75:.15,P.z+rz*k);fov=wide?42:56;camP.copy(cp);camT.copy(ct)}
  else if(D.st!='off'&&D.st!='pre'){dtpCam();fov=D.st=='tow'?52:46}
  else if(document.body.classList.contains('cine')){const L=(f,r,y,v)=>v.set(P.x+c*f-s*r,y,P.z+s*f+c*r),t=Y.t;if(Y.st=='walk')Y.cam?L(4.6,-3.7,1.35,cp)&&L(-3,-.6,1.0,ct):L(-6.2,-4.9,1.5,cp)&&L(-.4,-.7,1.0,ct);else if(innerWidth>760)L(2.5,-3.5,1.62,cp),L(-.9,-2.05,1.22,ct);else L(2.6,-3.7,1.75,cp),L(-.1,-1.2,.75,ct);fov=Y.st=='walk'?46:42;const k=Y.st=='walk'?1:Math.min(1,dt*3);if(Y.st=='walk'&&Y.t<.1||k==1){camP.copy(cp);camT.copy(ct)}else{camP.lerp(cp,k);camT.lerp(ct,k)}}
  else if(F.on&&F.ride){camP.copy(ov.p);const o=F.ride;F.lk=F.lk||0;if(o.id=='coaster')ct.copy(ov.p).addScaledVector(ov.dir,10);else{const a=ov.yaw+(F.cy-(F.c0??=F.cy)),k=Math.cos(ov.pitch);ct.set(ov.p.x+Math.cos(a)*10*k,ov.p.y+Math.sin(ov.pitch)*10,ov.p.z+Math.sin(a)*10*k)}camT.copy(ct);cam.up.lerp(ov.up,Math.min(1,dt*8));fov=74}
  else if(F.on){F.c0=undefined;cam.up.set(0,1,0);const ca=Math.cos(F.cy),sa=Math.sin(F.cy),run=F.v>3?1:0;let D=3.5+run*.7;cp.set(F.x-ca*D-sa*.45,F.y+2.0,F.z-sa*D+ca*.45);for(let k=0;k<5&&!free(cp.x,cp.z,.25);k++){D*=.7;cp.set(F.x-ca*D-sa*.3,F.y+1.9,F.z-sa*D+ca*.3)}ct.set(F.x+ca*2.2,F.y+1.35,F.z+sa*2.2);const k=F.snap?1:1-Math.exp(-dt*9);F.snap=false;camP.lerp(cp,k);camT.lerp(ct,F.v<.1&&k==1?1:1-Math.exp(-dt*14));if(k==1)camT.copy(ct);fov=60+run*5}
  else{cam.up.set(0,1,0);lookT-=dt;if(lookT<0&&!drag)look*=Math.exp(-dt*3);const rv=P.v<-1.5?0:0,a=P.h+look,ca=Math.cos(a),sa=Math.sin(a);if(camMode==2){cp.set(P.x+c*.35-s*-.33,P.y+(CAR[0]=='van'?1.5:CAR[0]=='suv'?1.42:1.19),P.z+s*.35+c*-.33);ct.set(cp.x+ca*10,cp.y-.35,cp.z+sa*10);camP.copy(cp);camT.copy(ct);fov=68}
    else{const D=camMode?9.6:6.3,H=camMode?3.5:2.15;cp.set(P.x-ca*D,P.y+H,P.z-sa*D);ct.set(P.x+c*3.2,P.y+1.05,P.z+s*3.2);if(Math.abs(look)>.3)ct.set(P.x,1,P.z);fov=57+Math.min(14,sp*.42);
      if(camSnap){camP.copy(cp);camT.copy(ct);camSnap=false}else{const k=1-Math.exp(-dt*(5.5+sp*.12));camP.lerp(cp,k);const dx=camP.x-P.x,dz=camP.z-P.z,d=Math.hypot(dx,dz)||1,m=clamp(d,D*.82,D*1.22);camP.x=P.x+dx/d*m;camP.z=P.z+dz/d*m;camT.lerp(ct,1-Math.exp(-dt*11))}
      for(const b of W.bNear(camP.x,camP.z)){const dx=camP.x-b.x,dz=camP.z-b.z;if(Math.abs(dx*b.c-dz*b.s)<b.w+.3&&Math.abs(dx*b.s+dz*b.c)<b.d+.3&&b.h>camP.y){camP.x=lerp(camP.x,P.x,.45);camP.z=lerp(camP.z,P.z,.45)}}}}
  cam.position.copy(camP);if(shake>.01){cam.position.x+=(Math.random()-.5)*shake*.25;cam.position.y+=(Math.random()-.5)*shake*.2;shake*=Math.exp(-dt*7)}cam.lookAt(camT);if(Math.abs(cam.fov-fov)>.05){cam.fov+=mode=='play'&&!document.body.classList.contains('cine')?(fov-cam.fov)*Math.min(1,dt*4):fov-cam.fov;cam.updateProjectionMatrix()}
  W.sky.position.copy(cam.position);car.visible=true;cu.body.visible=!(camMode==2&&mode=='play'&&!document.body.classList.contains('cine'))}
let hudT=0;function hud(dt){if((hudT-=dt)>0)return;hudT=.07;const k=Math.round(Math.abs(P.v)*3.6);$('spd').textContent=k;$('spdw').classList.toggle('over',k>66);$('gear').textContent=P.v<-.3?'R':k==0?'N':P.gear;$('fu').style.width=save.fuel+'%';$('fu').parentElement.classList.toggle('low',save.fuel<15);$('fut').textContent=Math.round(save.fuel)+'%';$('dm').hidden=save.dmg<1;$('dm').textContent='Zarar '+Math.round(save.dmg)+'%';for(const[i,v]of[['tl',P.haz||P.blk<0],['th',P.haz],['tr2',P.haz||P.blk>0],['tb',P.lights]])$(i).setAttribute('aria-pressed',!!v);$('rpm').style.transform=`scaleX(${clamp(P.rpm/6500,0,1)})`;const M=me(),n=near(M.x,M.z,0,1);$('street').textContent=n.r&&n.d<9?n.r.name:W.inPark(M.x,M.z)?'Afsonalar vodiysi':n.r&&n.d<25?n.r.name:'Mahalla';if(J.on&&(J.st=='pick'||J.st=='drive')){const g=J.st=='pick'?J.who:J.dst,d=Math.hypot(P.x-g.x,P.z-g.z);let L=0;for(let i=1;i<J.nav.length;i++)L+=Math.hypot(J.nav[i][0]-J.nav[i-1][0],J.nav[i][1]-J.nav[i-1][1]);const m=Math.max(d,L);$('g3').textContent=(m>950?(m/1000).toFixed(1).replace('.',',')+' km':Math.round(m/10)*10+' m')+(J.st=='drive'?`, ${fmt(J.fare)} so‘m`:'')}else $('g3').textContent='';minimap();prompts();if(F.on){const d=Math.hypot(F.x-P.x,F.z-P.z);$('g1').textContent=F.ride?F.ride.name:'Piyoda';$('g2').textContent=F.ride?`Yana ${Math.ceil(F.rt)} soniya`:'Mashinangizgacha '+Math.round(d)+' m';$('goal').hidden=false;F.lb=1}else if(F.lb){F.lb=0;if(J.on)goal(J.st=='drive'?'Yo‘lovchini eltib qo‘ying':J.st=='pick'?'Yo‘lovchini oling':'Yangi buyurtma kutilmoqda',J.st=='drive'?J.dst.name:J.st=='pick'?J.who.name:'');else goal('Erkin haydash','Tezlik chegarasi 60 km/soat')}}
function step(dt){time+=dt;U.time.value=time;W.updateSignals(time);drive(dt);foot(dt);traffic(dt);walkers(dt);ypx(dt);dtp(dt);taxi(dt);W.parkUpdate(time,me().x,me().z);W.stationUpdate(me().x,me().z);if(ftick%20==0)for(const o of W.inst){const b=o.boundingSphere;o.visible=Math.hypot(b.center.x-me().x,b.center.z-me().z)<b.radius+520}camera(dt);if(Y.rp&&Math.hypot(Y.rp.x-P.x,Y.rp.z-P.z)>38){resetPost(Y.rp);Y.rp=null}
  if(ftick++%5==0)lights();const q=mode=='menu'?0:1;sun.target.position.set(me().x+Math.cos(F.on?F.cy:P.h)*22*q,0,me().z+Math.sin(F.on?F.cy:P.h)*22*q);sun.position.copy(sun.target.position).addScaledVector(sunV,190);if(mode=='play')hud(dt)}
let last=0,acc=0,fr=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(document.hidden)return;if(!paused)step(dt);comp.render(dt);
  acc+=dt;if(++fr==70){const f=fr/acc;if(f<34&&pr>.7){pr=Math.max(.7,pr*.84);size()}fr=0;acc=0}}
function menuPos(){if(save.place=='fav')place('Z',R.Z.len*.09,1);else if(save.place=='park'){place('B',4,0);P.x=-2060;P.z=14;P.h=-1.9}else if(save.place=='mas'){place('H',4,0);P.x=-1430;P.z=738;P.h=2.9}else place('B',SB('B',-98,-31),3.5);P.lights=save.time!='kun';camSnap=true}
menuPos();size();setTime(save.time);W.updateSignals(0);walkers(.01,true);
const fixN=root=>root.traverse(o=>{const g=o.geometry,n=g&&g.attributes.normal;if(!n||g.userData.nf)return;g.userData.nf=1;const a=n.array;for(let i=0;i<a.length;i+=3){const l=a[i]**2+a[i+1]**2+a[i+2]**2;if(!(l>1e-6)){a[i]=a[i+2]=0;a[i+1]=1}}});fixN(scene);
window.__g={D,dtp,onHit,setDmg,radio,carAct,PRICE,T,bloom,F,action,talk,rideOn,rideOff,peds,prompts,setCar,carUI,GAR,menuPos,Y,J,P,W,R,cam,step,keys,start,setTime,violate,FINE,posts,cars,place,SB,ren,comp,save,startStop,scene,camP,camT,get mode(){return mode},render(){comp.render(.016)},noLoop:false};
const boot=()=>{$('load').remove();document.body.classList.add('ready');if(!location.hash.includes('test'))requestAnimationFrame(loop)};
ren.compile(scene,cam);requestAnimationFrame(()=>{step(.016);comp.render(.016);boot()});
