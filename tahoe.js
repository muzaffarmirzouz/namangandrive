// Viloyat hokimining qora yo'ltanlamasi: kuzov shakli cars/tahoe.js da (yasa/tahoe.py yasaydi), oyna, chiroq, tirqish va bamperlari shu yerda chiziladi.
import * as T from 'three';
import {std0 as std,cv,tex} from './util.js';
import {plate} from './raqam.js';
import {glowTex,shMat} from './car.js';
import {faraNur} from './effekt.js';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
// Davlat raqami: faqat shu yerda o'zgartiriladi (chapdagi 50 hudud kodi o'zi yoziladi)
export const HOKIM_RAQAM='010 DAV';
const raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,WX=[1.687,-1.385],R=.417;
/* ---- Rasm: bitta 1024 lik varaqda yon, orqa, old va tepa ko'rinish. Hammasi metrda chiziladi ---- */
// [x0,y0,eni,bo'yi (0..1), chap chet, tepa chet, metr eni, metr bo'yi]
const V={yon:[0,0,1,.30,-2.78,1.98,5.56,1.70],orqa:[0,.302,.60,.45,-1.06,1.98,2.12,1.59],old:[.604,.302,.396,.30,-1.06,1.98,2.12,1.606],tepa:[0,.756,1,.242,-2.78,1.06,5.56,2.12]};
const uv=(k,a,b)=>{const v=V[k];return[v[0]+(a-v[4])/v[6]*v[2],1-(v[1]+(v[5]-b)/v[7]*v[3])]};
// f(chizuvchi) metrdagi koordinatalarda: P - ko'pburchak, L - chiziq
const varaq=(g,w,h,fon,f)=>{g.fillStyle=fon;g.fillRect(0,0,w,h);for(const k in V){const v=V[k],sx=v[2]*w/v[6],sy=v[3]*h/v[7];g.save();g.beginPath();g.rect(v[0]*w,v[1]*h,v[2]*w,v[3]*h);g.clip();g.translate(v[0]*w-v[4]*sx,v[1]*h+v[5]*sy);g.scale(sx,-sy);
  const yo=(p,j,ik)=>{g.beginPath();p.forEach((q,i)=>{const x=(ik&&!q[0]?-.01:q[0])*j;i?g.lineTo(x,q[1]):g.moveTo(x,q[1])})};
  const P=(p,c,ik)=>{for(const j of ik?[1,-1]:[1]){yo(p,j,ik);g.closePath();g.fillStyle=c;g.fill()}},L=(p,c,q=.008,ik)=>{for(const j of ik?[1,-1]:[1]){yo(p,j,ik);g.lineWidth=q;g.strokeStyle=c;g.lineJoin='round';g.stroke()}},Q=(x,y,a,b,c,ik)=>P([[x,y],[x+a,y],[x+a,y+b],[x,y+b]],c,ik);f[k]?.({g,P,L,Q});g.restore()}};
const YB={// yon oynalar
  a:[[1.30,1.355],[.60,1.755],[.10,1.775],[.02,1.375]],b:[[-.05,1.375],[.02,1.775],[-.95,1.775],[-1.05,1.375]],c:[[-1.30,1.385],[-1.10,1.77],[-2.02,1.745],[-2.36,1.42],[-2.32,1.392]]};
const CH={// orqa chiroq: orqadan (z,y) va yondan (x,y)
  o:[[.690,1.445],[.735,1.462],[.99,1.462],[.99,1.080],[.725,1.080],[.700,1.115],[.722,1.335]],y:[[-2.75,1.462],[-2.47,1.462],[-2.44,1.43],[-2.52,1.17],[-2.50,1.080],[-2.75,1.080]]};
const ORQA_OYNA=[[0,1.435],[.735,1.440],[.665,1.735],[.60,1.752],[0,1.768]];
const QORA='#0a0b0d',TIRQ='#000',YUZ='#1b1e22',OYN='#11161b';
const rang=(g,w,h)=>varaq(g,w,h,QORA,{
  yon({P,L,Q}){Q(-2.78,.28,5.56,.13,'#0b0c0d');P(YB.a,'#161c21');P(YB.b,OYN);P(YB.c,OYN);for(const k in YB)L([...YB[k],YB[k][0]],'#020203',.022);L([[1.50,1.300],[-2.38,1.362]],'#2a2d31',.012);
    // eshik tirqishlari
    for(const p of[[[1.17,1.31],[1.19,.95],[1.10,.62],[1.06,.42]],[[-.015,1.37],[.0,.42]],[[-1.10,1.375],[-1.02,1.05],[-.86,.72],[-.80,.42]],[[1.06,.425],[-.80,.425]],[[1.50,1.27],[2.42,1.115]]]){L(p,TIRQ,.012);L(p.map(q=>[q[0]-.010,q[1]]),YUZ,.005)}L([[-1.98,1.21],[-1.76,1.21],[-1.76,1.04],[-1.98,1.04],[-1.98,1.21]],'#020203',.008);
    P(CH.y,'#5c0a0e');P([[-2.75,1.345],[-2.49,1.345],[-2.50,1.330],[-2.75,1.330]],'#d9d4d6');P([[-2.75,1.32],[-2.52,1.31],[-2.545,1.10],[-2.75,1.10]],'#8d1015');L([[-2.62,1.44],[-2.62,1.10]],'#b81a1f',.02);L([...CH.y],'#020203',.012);
    P([[2.75,1.085],[2.40,1.095],[2.33,1.070],[2.42,1.020],[2.75,1.00]],'#8f989f');P([[2.40,1.087],[2.35,1.07],[2.41,1.035],[2.46,1.032]],'#b0610f');Q(2.42,.50,.33,.20,'#050606');Q(-2.75,.42,.45,.30,'#121314');P([[-2.75,.748],[-2.44,.740],[-2.40,.725],[-2.44,.722],[-2.75,.728]],'#8b9095');Q(-2.60,.675,.10,.045,'#7a0d10')},
  orqa({P,L,Q,g}){P(ORQA_OYNA,'#1a2026',1);L(ORQA_OYNA,'#020203',.020,1);Q(-.20,1.838,.40,.018,'#4a0a0c');
    // qopqoq chekkasi, uchinchi stop, ko'ndalang qirralar
    L([[0,1.422],[.700,1.426]],'#020203',.012,1);L([[.700,1.430],[.690,1.11],[.728,.985],[.722,.838],[0,.838]],TIRQ,.014,1);L([[.688,1.430],[.678,1.11],[.716,.985],[.710,.852]],YUZ,.005,1);
    L([[0,1.040],[.60,1.044]],'#3b4046',.010,1);L([[0,1.374],[.62,1.378]],'#24282d',.006,1);L([[0,1.325],[.58,1.330]],'#24282d',.006,1);
    P([[0,1.205],[.40,1.205],[.62,1.235],[.655,1.19],[.62,1.07],[0,1.062]],'#050607',1);P([[.40,1.200],[.60,1.222],[.625,1.18],[.585,1.10],[.45,1.075]],'#020303',1);
    Q(-.165,.892,.33,.066,'#050607');L([[-.165,.892],[.165,.892],[.165,.958],[-.165,.958],[-.165,.892]],'#33383d',.007);
    // pastki bamper: ingichka xrom chiziq, xira plastmassa, qaytargichlar, tirkama qopqog'i
    P([[0,.752],[.80,.748],[1.06,.722],[1.06,.25],[0,.25]],'#141516',1);L([[0,.758],[.62,.757],[.86,.744],[1.0,.722]],'#a9afb5',.013,1);L([[0,.700],[.235,.700],[.275,.575],[.255,.525],[0,.525]],'#050506',.012,1);P([[.52,.672],[.76,.680],[.75,.708],[.51,.704]],'#a3141a',1);P([[.78,.715],[.90,.705],[.86,.610],[.80,.625]],'#050506',1);for(let i=0;i<4;i++)L([[.80,.695-i*.02],[.88,.690-i*.02]],'#2b2e31',.005,1);for(const z of[.28,.56])g.fillStyle='#1d2023',g.beginPath(),g.arc(z,.800,.012,0,7),g.arc(-z,.800,.012,0,7),g.fill();
    // chiroq: tepasi va tashqi tomoni qizil, ichkarida tiniq qismi, o'rtasida oq tasma
    P(CH.o,'#6b0c10',1);P([[.70,1.445],[.99,1.455],[.99,1.350],[.722,1.350]],'#4b1114',1);P([[.722,1.349],[.99,1.349],[.99,1.334],[.722,1.334]],'#f3eef0',1);
    P([[.712,1.325],[.752,1.325],[.752,1.112],[.728,1.095],[.706,1.118]],'#9c1116',1);P([[.765,1.300],[.865,1.300],[.865,1.115],[.765,1.115]],'#a99793',1);P([[.772,1.292],[.858,1.292],[.858,1.200],[.772,1.200]],'#b98f78',1);for(let i=0;i<7;i++)L([[.772,1.285-i*.026],[.858,1.285-i*.026]],'#6e6361',.004,1);P([[.875,1.325],[.99,1.325],[.99,1.090],[.875,1.090]],'#8a0f14',1);L([[.765,1.330],[.765,1.100],[.875,1.100]],'#d02228',.012,1);L([...CH.o,CH.o[0]],'#020203',.014,1)},
  old({P,L,Q}){// faralar: ingichka tepa qism, pastga tushgan yorug' ilmoq
    P([[0,1.055],[.62,1.060],[.70,1.02],[.66,.765],[.60,.745],[0,.745]],'#030404',1);for(let i=0;i<9;i++)L([[0,.775+i*.032],[.66,.775+i*.032]],i==4?'#6d747a':'#17191c',i==4?.018:.010,1);for(let i=0;i<11;i++)L([[i*.062,.76],[i*.062,1.05]],'#0e1012',.008,1);
    P([[.60,1.105],[1.06,1.085],[1.06,1.010],[.70,1.030]],'#6f7a83',1);P([[.66,1.088],[.80,1.082],[.80,1.045],[.70,1.050]],'#eef3f6',1);P([[.83,1.080],[.95,1.075],[.95,1.035],[.83,1.042]],'#dfe7ec',1);L([[.985,1.02],[.80,1.015],[.735,.985],[.765,.80],[.86,.775]],'#eef4f8',.030,1);
    P([[.72,.735],[.93,.745],[.90,.62],[.74,.60]],'#050607',1);P([[0,.605],[.56,.605],[.60,.545],[.54,.480],[0,.480]],'#030404',1);for(let i=0;i<4;i++)L([[0,.500+i*.03],[.55,.500+i*.03]],'#1a1d20',.008,1);L([[0,.455],[.62,.458],[.78,.50]],'#555b61',.020,1);P([[0,.44],[1.06,.44],[1.06,.25],[0,.25]],'#0c0d0e',1)},
  tepa({P,L}){// old oyna, kapot tirqishi, lyuk
    P([[1.44,0],[1.33,.80],[.70,.70],[.63,0]],'#12181d');P([[1.44,0],[1.33,-.80],[.70,-.70],[.63,0]],'#12181d');for(const s of[1,-1]){L([[1.40,s*.80],[2.0,s*.79],[2.40,s*.74]],TIRQ,.012);L([[1.55,s*.52],[2.45,s*.40]],YUZ,.012)}L([[1.50,-.82],[1.60,0],[1.50,.82]],'#020203',.03);
    P([[.35,-.42],[.35,.42],[-.75,.42],[-.75,-.42]],'#0e1317');L([[.35,-.42],[.35,.42],[-.75,.42],[-.75,-.42],[.35,-.42]],'#020203',.012)}});
// R - lok qatlami, G - g'adir-budurlik, B - metallik
const sirt=(g,w,h)=>varaq(g,w,h,'rgb(255,70,60)',{yon({P,Q}){Q(-2.78,.28,5.56,.13,'rgb(20,175,0)');for(const k in YB)P(YB[k],'rgb(255,14,0)');Q(-2.75,.42,.45,.30,'rgb(20,165,0)')},orqa({P}){P(ORQA_OYNA,'rgb(255,14,0)',1);P([[0,.752],[.80,.748],[1.06,.722],[1.06,.25],[0,.25]],'rgb(20,165,0)',1);P(CH.o,'rgb(255,30,0)',1)},old({P}){P([[0,1.055],[.62,1.060],[.66,.765],[0,.745]],'rgb(60,130,40)',1);P([[0,.44],[1.06,.44],[1.06,.25],[0,.25]],'rgb(20,165,0)',1)},tepa({P}){for(const s of[1,-1])P([[1.44,0],[1.33,s*.80],[.70,s*.70],[.63,0]],'rgb(255,14,0)')}});
const nur=(g,w,h)=>varaq(g,w,h,'#000',{yon({P,L}){P([[-2.75,1.32],[-2.54,1.31],[-2.56,1.10],[-2.75,1.10]],'#c00a08');P([[2.75,1.080],[2.45,1.085],[2.48,1.04],[2.75,1.02]],'#9fb4c8')},orqa({P,L,Q}){P([[.712,1.325],[.752,1.325],[.752,1.112],[.728,1.095],[.706,1.118]],'#d80c0a',1);P([[.875,1.325],[.99,1.325],[.99,1.090],[.875,1.090]],'#d80c0a',1);L([[.72,1.341],[.99,1.341]],'#ff3a30',.014,1);L([[.765,1.100],[.875,1.100]],'#ff1a14',.016,1);Q(-.20,1.838,.40,.018,'#e01410')},old({P,L}){L([[.985,1.02],[.80,1.015],[.735,.985],[.765,.80],[.86,.775]],'#cfe2f5',.026,1);P([[.66,1.088],[.80,1.082],[.80,1.045],[.70,1.050]],'#bcd0e6',1)}});
let TX=null;const rasmlar=()=>TX??={c:tex(cv(1024,1024,rang),{clamp:1}),s:tex(cv(512,512,sirt),{clamp:1,linear:1}),n:tex(cv(512,512,nur),{clamp:1})};
/* ---- Shakl ---- */
function kuzov(D){const P=new Int16Array(raw(D.p)),N=new Int8Array(raw(D.q)),I=new Uint16Array(raw(D.i)),p=[],n=[],u=[],ix=[],M=new Map();
  for(const s of[1,-1])for(let t=0;t<I.length;t+=3){const T_=s>0?[I[t],I[t+1],I[t+2]]:[I[t+1],I[t],I[t+2]];let a=0,b=0,c=0;for(const i of T_){a+=N[i*3];b+=N[i*3+1];c+=N[i*3+2]}const q=Math.hypot(a,b,c)||1,x=(P[T_[0]*3]+P[T_[1]*3]+P[T_[2]*3])/3e4;a/=q;b/=q;c/=q;
    const C=Math.abs(c),y=(P[T_[0]*3+1]+P[T_[1]*3+1]+P[T_[2]*3+1])/3e4,B=Math.abs(b),k=x<-2.35&&y>.45&&y<1.80&&C<Math.max(-a,B)*1.1?'orqa':x>2.3&&y>.45&&y<1.11&&C<Math.max(a,B)*1.25?'old':x<-2.35&&a<-.5?'orqa':x>2.3&&a>.5?'old':b>.62||b<-.75?'tepa':C>.3?'yon':a<0?'orqa':'tepa';
    for(const i of T_){const m=i+k+s;let j=M.get(m);if(j===undefined){j=p.length/3;M.set(m,j);const X=P[i*3]/1e4,Y=P[i*3+1]/1e4,Z=s*P[i*3+2]/1e4;p.push(X,Y,Z);n.push(N[i*3]/127,N[i*3+1]/127,s*N[i*3+2]/127);u.push(...(k=='yon'?uv(k,X,Y):k=='tepa'?uv(k,X,Z):uv(k,Z,Y)))}ix.push(j)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g}
const boya=(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
// qirrasi yumaloq quti
const quti=(l,h,d,r,q=2)=>{const s=new T.Shape(),a=l/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);const g=new T.ExtrudeGeometry(s,{depth:d-r,bevelThickness:r/2,bevelSize:r/2,bevelSegments:q>1?2:1,curveSegments:q>1?3:1,steps:1});return g.translate(0,0,-(d-r)/2)};
function mayda(){const L=[],Q='#08090b';for(const s of[-1,1]){
    // ko'zgu
    L.push(boya(quti(.12,.185,.235,.052).rotateY(s*.16).translate(1.03,1.370,s*1.105),Q),boya(quti(.12,.045,.20,.016).translate(1.03,1.285,s*1.0),Q),boya(new T.PlaneGeometry(.185,.130).rotateY(-Math.PI/2).rotateY(s*.16).translate(.962,1.372,s*1.106),'#5c666e'));
    // tom reylingi
    L.push(boya(quti(2.62,.030,.042,.012).rotateZ(-.004).translate(-.78,1.893,s*.650),'#15171a'));for(const x of[.50,-.55,-1.35,-2.05])L.push(boya(quti(.13,.045,.036,.010).translate(x,1.872,s*.650),'#0d0e10'));
    // eshik tutqichlari, zinapoya
    for(const x of[.17,-.93])L.push(boya(quti(.215,.030,.030,.012).translate(x,1.180,s*1.005),'#0e1012'));L.push(boya(quti(1.95,.045,.16,.018).translate(.14,.335,s*.955),'#101112'));
    // tomning orqa qismidagi ikki kalta antenna: poydevor, kesik konus va qopqoq
    const ax=-2.02,az=s*.350,y=1.866;L.push(boya(new T.CylinderGeometry(.052,.056,.014,20).translate(ax,y,az),'#0a0b0c'),boya(new T.CylinderGeometry(.043,.049,.058,20).translate(ax,y+.036,az),'#1b1d1f'),boya(new T.CylinderGeometry(.031,.043,.020,20).translate(ax,y+.075,az),'#23262a'),boya(new T.CylinderGeometry(.0455,.0455,.005,20).translate(ax,y+.066,az),'#060708'))}
  return mergeGeometries(L)}
function gildirak(){const L=[],W=.285,lt=(p,c,n=36)=>boya(new T.LatheGeometry(p.reverse().map(q=>new T.Vector2(q[0],q[1])),n).rotateX(Math.PI/2),c);
  L.push(lt([[.292,W*.42],[.330,W*.50],[.375,W*.49],[.404,W*.40],[R,W*.26],[R,-W*.26],[.404,-W*.40],[.375,-W*.49],[.292,-W*.42]],'#101112'),lt([[.268,-W*.42],[.262,W*.30],[.284,W*.46],[.296,W*.44]],'#0c0d0f'),lt([[0,-.02],[.262,-.02]],'#050506',24),lt([[0,W*.36],[.046,W*.36],[.062,W*.30],[.066,.02]],'#0b0c0e',18));
  for(let i=0;i<6;i++)for(const s of[-1,1]){const a=i*Math.PI/3+s*.135,g=quti(.225,.040,.030,.008,1).rotateZ(s*.10).translate(.165,0,W*.33);g.rotateZ(a);L.push(boya(g,'#0d0e10'));const e=new T.PlaneGeometry(.20,.012).rotateZ(s*.10).translate(.168,0,W*.33+.0165).rotateZ(a);L.push(boya(e,'#4b5157'))}
  L.push(boya(new T.CylinderGeometry(.175,.175,.02,20).rotateX(Math.PI/2).translate(0,0,.03),'#3a3d40'));for(const q of L)q.computeVertexNormals&&0;return mergeGeometries(L)}
let SH=null;
export async function makeTahoe(){const o=new T.Group(),body=new T.Group();o.add(body);SH??=(await import('./cars/tahoe.js').then(m=>({k:kuzov(m.default),m:mayda(),g:gildirak()})));const t=rasmlar();
  const m=new T.MeshPhysicalMaterial({map:t.c,roughness:1,metalness:1,roughnessMap:t.s,metalnessMap:t.s,clearcoat:1,clearcoatMap:t.s,clearcoatRoughness:.04,emissive:0xffffff,emissiveMap:t.n,emissiveIntensity:.05}),b=new T.Mesh(SH.k,m);b.castShadow=b.receiveShadow=true;
  const mm=std({vertexColors:true,roughness:.30,metalness:.35}),d=new T.Mesh(SH.m,mm);d.castShadow=true;body.add(b,d);
  const wm=std({vertexColors:true,roughness:.42,metalness:.30}),ax=WX.map(x=>{const a=new T.Group();for(const s of[-1,1]){const w=new T.Mesh(SH.g,wm);w.castShadow=true;w.position.z=s*.862;if(s<0)w.rotation.y=Math.PI;a.add(w)}a.position.set(x,R,0);o.add(a);return a}),dk=std({color:0x0b0c0e,roughness:.6});
  for(const[s,x,y]of[[1,2.688,.690],[-1,-2.628,1.135]]){const q=new T.Mesh(new T.BoxGeometry(.012,.126,.534),dk);q.position.set(x,y,0);const p=new T.Mesh(new T.PlaneGeometry(.52,.112),plate(HOKIM_RAQAM));p.position.set(x+s*.0075,y,0);p.rotation.y=s*Math.PI/2;body.add(q,p)}
  const gl=[];for(const f of[1,-1])for(const s of[-1,1]){const x=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:f>0?0xeaf1ff:0xff2418,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));x.scale.setScalar(f>0?1.4:.9);x.position.set(f>0?2.66:-2.76,f>0?1.02:1.22,s*.84);x.userData.f=f;x.visible=false;o.add(x);gl.push(x)}
  const sh=new T.Mesh(new T.PlaneGeometry(6.8,3.3),shMat);sh.rotation.x=-Math.PI/2;sh.position.y=.012;sh.renderOrder=5;o.add(sh);let hz=null;try{hz=faraNur(1.0,.78,2.74);hz.visible=false;o.add(hz)}catch{}
  o.userData={type:'tahoe',body,ax,r:R,S:{L:5.36,W:2.05},raqam:HOKIM_RAQAM,gl,
    lights(on,br){if(hz)hz.visible=!!on;m.emissiveIntensity=br?1.6:on?.85:.10;for(const x of gl){const f=x.userData.f;x.visible=on||f>0||br;x.material.opacity=f>0?(on?.7:.20):br?.95:.45}},
    // videokartadagi joyi bo'shaydi; yana chizilsa, o'zi qayta yuklanadi
    bosh(){for(const g of[SH.k,SH.m,SH.g])g.dispose();for(const k in t)t[k].dispose();m.dispose();mm.dispose();wm.dispose();for(const x of gl)x.material.dispose()}};return o}
