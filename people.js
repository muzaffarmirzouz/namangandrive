// Odamlar: oddiy piyodalar va YPX xodimi (rasmiy belgilarsiz, o'yin uchun o'ylab topilgan)
import * as T from 'three';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {std} from './util.js';
import PM from './cars/person.js';
import OD from './cars/odam.js';
import {geo} from './models.js';
const mat=std({vertexColors:true,roughness:.8});
const C=(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const cap=(r,l,c,x,y,z,sx=1,sz=1)=>C(new T.CapsuleGeometry(r,l,5,12).scale(sx,1,sz).translate(x,y,z),c),sph=(r,c,x,y,z,a=1,b=1,d=1)=>C(new T.SphereGeometry(r,18,12).scale(a,b,d).translate(x,y,z),c),box=(w,h,d,c,x,y,z)=>C(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
// ---------- Odam yurishi: qadam sikli bo'yicha bo'g'im burchaklari (gradus; 0 = tovon yerga tegishi, 60% = oyoq uchi uzilishi) ----------
const GW={h:[29,25,18,8,-3,-11,-8,10,25,31,29],k:[4,16,17,9,5,11,36,61,50,17,4],a:[0,-6,3,7,10,3,-17,-8,0,1,0]},GR={h:[36,30,17,2,-11,-6,14,38,52,48,36],k:[20,40,40,25,18,46,86,104,80,36,20],a:[4,18,20,4,-20,-18,-6,2,5,5,4]};
const cur=(T0,p)=>{p=(p%1+1)%1*10;const i=p|0,f=p-i,a=T0[(i+9)%10],b=T0[i],c=T0[i+1],d=T0[i+2>10?i-8:i+2];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))},RD=Math.PI/180,TH=.42,SHK=.43;
const mixT=(k,p,r)=>cur(GW[k],p)*(1-r)+cur(GR[k],p)*r;
// bo'g'imlar: h son, k tizza, a to'piq, s yelka, e tirsak, b qo'lni chetga ochish; tana: lean, yaw, roll, tw, hd
function motion(J,mode,sp,dt){const M=J.M??={w:0,p:Math.random(),c:{},y:0},t=J.t+=dt,walk=mode=='walk'&&sp>.05,r=Math.max(0,Math.min(1,(sp-2.1)/1.3)),amp=(Math.max(.55,Math.min(1.08,.50+.40*sp)))*(1-r)+Math.min(1.1,.78+.075*sp)*r;
  M.w+=((walk?1:0)-M.w)*Math.min(1,dt*(walk?7:6));if(walk){M.sp=sp;M.r=r;M.amp=amp}const R=M.r||0,A0=M.amp||1,st=(1.28*A0+.12)*(1-R)+(1.55+.33*(M.sp||0))*R;M.p+=(M.w>.02?(M.sp||0)*Math.max(.35,M.w)/st:0)*dt;
  const br=Math.sin(t*1.5),sw=Math.sin(t*.55+(J.ph||0)),o={hL:1.5+sw*1.2,kL:3+Math.max(0,sw)*5,aL:1.5,hR:1.5-sw*1.2,kR:3+Math.max(0,-sw)*5,aR:1.5,sL:2+br*.8,sR:2-br*.8,eL:13,eR:13,bL:7,bR:7,lean:-1+br*.5,yaw:sw*2,roll:sw*1.4,tw:-sw*2,hd:Math.sin(t*.31+(J.ph||0)*2)*13,nod:0,wr:0};
  const D=DOF[mode];if(D)D(o,t);
  const w=M.w;if(w>.004){const p=M.p,P=p+.5,c=Math.cos(p*6.2832),sn=Math.sin(p*6.2832),arm=(17+Math.min(9,(M.sp||0)*4))*(1-R)+44*R,g={hL:mixT('h',p,R)*A0,kL:mixT('k',p,R)*(R>.5?A0:Math.min(1,.4+.6*A0)),aL:mixT('a',p,R)*A0,hR:mixT('h',P,R)*A0,kR:mixT('k',P,R)*(R>.5?A0:Math.min(1,.4+.6*A0)),aR:mixT('a',P,R)*A0,
     sL:-4-arm*c,sR:-4+arm*c,eL:(16-10*c)*(1-R)+88*R,eR:(16+10*c)*(1-R)+88*R,bL:6+3*R,bR:6+3*R,lean:-(3+7*R),yaw:c*-5*A0,roll:sn*2.6*(1-R*.5),tw:c*9*(.8+.5*R),hd:0,nod:0,wr:0};const up=mode=='walk'||!D;for(const k in g){if(!up&&'sLsReLeRbLbRhdnodwr'.includes(k)&&k!='h')continue;o[k]+=(g[k]-o[k])*w}}
  // silliq o'tish
  const c=M.c,q=Math.min(1,dt*(walk?22:8));for(const k in o)c[k]=c[k]===undefined?o[k]:c[k]+(o[k]-c[k])*q;
  // eng past nuqta (tovon yoki oyoq uchi) doim yerda: chanoq o'zi ko'tarilib tushadi
  let mn=9;for(const s of['L','R']){const a=c['h'+s]*RD,b=a-c['k'+s]*RD,f=b+c['a'+s]*RD,y=-TH*Math.cos(a)-SHK*Math.cos(b),x0=Math.sin(f),k0=Math.cos(f);mn=Math.min(mn,y-.055*x0-.10*k0,y+.19*x0-.10*k0)}
  c.py=-mn-(TH+SHK+.10)+(R>0?Math.abs(Math.sin(M.p*6.2832+.9))*.055*R*w:0);return c}
const DOF={stop:(o,t)=>{o.sR=88+Math.sin(t*6)*14;o.eR=10;o.bR=12;o.sL=2;o.hd=0},
  salute:o=>{o.sR=62;o.bR=68;o.eR=128;o.wr=1;o.sL=0;o.eL=4;o.hd=0;o.lean=1},
  write:(o,t)=>{o.sL=34;o.eL=78;o.sR=36;o.eR=82+Math.sin(t*12)*4;o.bL=3;o.bR=3;o.nod=-24;o.hd=0},
  photo:o=>{o.sL=66;o.eL=52;o.sR=66;o.eR=52;o.bL=-4;o.bR=-4;o.hd=0;o.nod=-6},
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
  const inn=(U,V,a)=>a.every(v=>v[1]<1.40&&Math.abs(v[2])<.23);
  if(o.of)add('Body','Body',o.skin);else{add('Body',o.f?'FBODY':'Body',o.skin,(U,V,a)=>!inn(U,V,a));add('Body','W',o.f?o.dress:o.pants,inn)}add('Shoes','Shoes',o.of?'#ffffff':'#d8d0c8');
  if(o.of){add('material','material','#ffffff');add('Bottom','Bottom','#ffffff');add('material_3','material_3','#ffffff');add('Hair','Hair','#ffffff');
    if(o.vest)vestShell();if(0){const tor=(U,V,a)=>a.every(v=>v[1]>1.03&&v[1]<1.47&&Math.abs(v[2])<.185);add('material','W','#c9ee2e',tor,.014);const band=(a,b)=>(U,V,v)=>tor(U,V,v)&&(v[0][1]+v[1][1]+v[2][1])/3>a&&(v[0][1]+v[1][1]+v[2][1])/3<b;add('material','W','#e9edf0',band(1.10,1.145),.017);add('material','W','#e9edf0',band(1.23,1.275),.017)}}
  else{add('material','TOP',o.top,U=>U<.925);add('Bottom','BOT',o.pants,(U,V,a)=>V>.29&&U<.87&&(!o.f||a[0][1]<.72));if(!o.f)add('Hair','Hair',o.hair);
    const HD=OD.joints[BI.Head];if(o.f){const[hx,hy]=HD;solid(new T.SphereGeometry(.135,20,14).scale(.93,1.12,.86).translate(hx-.012,hy+.115,0).deleteAttribute('uv'),o.dress,'Head');solid(new T.CylinderGeometry(.075,.15,.17,16,2,true).translate(hx-.03,hy-.045,0),o.dress,(x,y)=>[[BI.Neck,.6],[BI.Spine2,.4]]);
      solid(new T.CylinderGeometry(.172,.262,.80,24,9,true).scale(.88,1,1.04).translate(-.012,.70,0),o.dress,(x,y,z)=>{const d=Math.min(1,Math.max(0,(.98-y)/.62))*.80,r=Math.min(1,Math.max(0,z/.2+.5));return[[BI.Hips,1-d],[BI.RightUpLeg,d*r],[BI.LeftUpLeg,d*(1-r)]]})}
    if(o.hat){const[hx,hy]=HD;solid(new T.CylinderGeometry(.095,.121,.072,4,1).rotateY(.785).translate(hx-.012,hy+.188,0),'#14161a','Head');solid(new T.CylinderGeometry(.1195,.1225,.011,4,1).rotateY(.785).translate(hx-.012,hy+.158,0),'#d9d5c6','Head')}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('skinIndex',new T.Uint8BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setIndex(ix);GC.set(key,g);return g}
// old tomoni +x
export function makePerson({top='#3a5570',pants='#23262d',skin='#c08d68',hair='#17120f',dress=0,hat=0,officer=0,vest=1,scale=0}={}){
  const o=new T.Group(),tint=new T.Color(skin);tint.r=Math.min(1.12,tint.r/.60);tint.g=Math.min(1.12,tint.g/.36);tint.b=Math.min(1.12,tint.b/.24);const sk='#'+tint.clone().multiplyScalar(.92).getHexString();
  const B=BN.map((n,i)=>{const b=new T.Bone();b.name=n;b.rotation.order=/Arm$/.test(n)&&!/Fore/.test(n)?'ZXY':'YXZ';return b});BN.forEach((n,i)=>{const q=PAR[n],a=OD.joints[i],z=q?OD.joints[BI[q]]:[0,0,0];B[i].position.set(a[0]-z[0],a[1]-z[1],a[2]-z[2]);q&&B[BI[q]].add(B[i])});
  const m=new T.SkinnedMesh(bodyGeo(officer?{of:1,vest:vest?1:0,skin:'#f2e2d6'}:{f:dress?1:0,top:dress||top,pants:dress?'#2a2530':pants,skin:sk,hair:'#ffffff',dress:dress||0,hat:hat?1:0}),bodyMat);m.castShadow=true;m.frustumCulled=false;m.add(B[0]);o.add(m);o.updateMatrixWorld(true);m.bind(new T.Skeleton(B));o.scale.setScalar(scale||(dress?.93:1));
  const J=o.userData,b=n=>B[BI[n]];J.t=Math.random()*9;J.ph=Math.random()*6;J.bones=B;
  const hand=(n,gs)=>{const x=new T.Mesh(mergeGeometries(gs),mat);x.castShadow=true;b(n).add(x);return x};
  if(officer){const st=[];for(let i=0;i<6;i++)st.push(C(new T.CylinderGeometry(.016,.016,.085,8).rotateX(Math.PI/2).translate(.015,-.02,.10+i*.085),i%2?'#f4f4f4':'#101010'));J.baton=hand('RightHand',st);J.pad=hand('LeftHand',[box(.24,.015,.17,'#20242b',.06,.035,-.10),box(.21,.004,.145,'#dfe7ee',.06,.045,-.10)]);J.pad.visible=false}
  const P=OD.joints[0][1];J.pose=(mode,sp,dt)=>{const c=motion(J,mode,sp,dt),R=RD;const H=b('Hips');H.position.y=P+c.py-(.0);H.rotation.set(c.roll*R,c.yaw*R,0);
    for(const[s,S]of[['L','Left'],['R','Right']]){const k=s=='L'?-1:1;b(S+'UpLeg').rotation.set(-c.roll*R,-c.yaw*R*.7,c['h'+s]*R);b(S+'Leg').rotation.z=-c['k'+s]*R;b(S+'Foot').rotation.z=c['a'+s]*R;b(S+'ToeBase').rotation.z=Math.max(0,-(c['h'+s]-c['k'+s]+c['a'+s]))*R*.55*(J.M.w>.1?1:0);
      b(S+'Shoulder').rotation.x=k*.06;b(S+'Arm').rotation.set(k*(90-c['b'+s])*R,0,c['s'+s]*R);b(S+'ForeArm').rotation.y=k*c['e'+s]*R;b(S+'Hand').rotation.set(k*.12,0,0)}
    b('Spine').rotation.set(-c.roll*.5*R,c.tw*.35*R,c.lean*.5*R);b('Spine1').rotation.set(-c.roll*.3*R,c.tw*.4*R,c.lean*.3*R);b('Spine2').rotation.set(0,c.tw*.35*R,c.lean*.2*R);b('Neck').rotation.set(0,(-c.tw*.5-c.yaw*.5+c.hd*.4)*R,c.nod*.4*R-c.lean*.3*R);b('Head').rotation.set(0,(-c.tw*.5-c.yaw*.5+c.hd*.6)*R,c.nod*.6*R-c.lean*.4*R);
    if(J.pad)J.pad.visible=mode=='write'||mode=='photo';if(J.baton)J.baton.visible=!J.nb&&!/write|salute|photo|sit|type|phone/.test(mode)};
  J.pose('idle',0,1);return o}
function rig(o,body,aL,aR,lL,lR){const J=o.userData;J.t=Math.random()*9;J.ph=0;J.pose=(mode,sp,dt)=>{const c=motion(J,mode,sp,dt),R=RD;for(const[l,s]of[[lL,'L'],[lR,'R']]){l[0].rotation.z=c['h'+s]*R;l[1].rotation.z=-c['k'+s]*R}
    aL[0].rotation.set(.10-(c.bL-7)*R,0,c.sL*R);aR[0].rotation.set(-.10+(c.bR-7)*R,0,c.sR*R);aL[1].rotation.z=c.eL*R;aR[1].rotation.z=c.eR*R;body.rotation.set(0,(c.yaw*.4+c.tw*.6)*R,c.lean*R);o.children[0].position.y=c.py*.92;o.children[0].rotation.x=c.roll*R*.6};J.pose('idle',0,1);return o}

// O'yinchi qahramoni: tayyor model (CREDITS.md), kiyimi o'zgartirilgan; suyaklar shu yerda ulanadi
let HG;
export function makeHero(){
  const o=new T.Group(),g=HG?.clone()||(HG=geo(PM,false)).clone(),p=g.attributes.position,n=p.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  const SH=[1.335,.165],A=.80,EL=.27,HP=[.84,.09],KN=.45,B=(x,y,z,par)=>{const b=new T.Bone();b.position.set(x,y,z);par?.add(b);return b};
  // suyaklar: 0 tana, 1-2 chap qo'l, 3-4 o'ng qo'l, 5-6 chap oyoq, 7-8 o'ng oyoq
  const root=B(0,0,0),arm=s=>{const a=B(0,SH[0],s*SH[1],root);a.rotation.x=-s*A;return[a,B(0,-EL,0,a)]},leg=s=>{const a=B(0,HP[0],s*HP[1],base);return[a,B(0,KN-HP[0],0,a)]};const base=new T.Group();const aL=arm(-1),aR=arm(1),lL=leg(-1),lR=leg(1);
  for(let i=0;i<n;i++){const y=p.getY(i),z=p.getZ(i),s=z<0?0:1,az=Math.abs(z),dy=SH[0]-y,dz=az-SH[1],d=dy*Math.cos(A)+dz*Math.sin(A),w=y>.72&&y<1.46?sm(.0,.10,d)*sm(.135,.185,az+Math.max(0,y-1.2)*.10):0,e=sm(EL-.05,EL+.05,d);const L=sm(.86,.74,y),k=sm(KN+.06,KN-.06,y);
    const put=(a,b)=>{for(let j=0;j<4;j++){si[i*4+j]=a[j]||0;sw[i*4+j]=b[j]||0}};
    if(w>0&&(az>.215||y>1.05))put([0,1+s*2,2+s*2],[1-w,w*(1-e),w*e]);else if(L>0&&az<.32)put([0,5+s*2,6+s*2],[1-L,L*(1-k),L*k]);else put([0],[1])}
  g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));
  const m=new T.SkinnedMesh(g,std({vertexColors:true,roughness:.75}));m.castShadow=true;m.frustumCulled=false;o.add(base);base.add(root);base.add(m);o.updateMatrixWorld(true);m.bind(new T.Skeleton([root,...aL,...aR,...lL,...lR]),new T.Matrix4());
  aL[0].rotation.x=.10;aR[0].rotation.x=-.10;return rig(o,root,aL,aR,lL,lR)}
