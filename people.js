// Odamlar: oddiy piyodalar va YPX xodimi (rasmiy belgilarsiz, o'yin uchun o'ylab topilgan)
import * as T from 'three';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {std} from './util.js';
import PM from './cars/person.js';
import {geo} from './models.js';
const mat=std({vertexColors:true,roughness:.8});
const C=(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const cap=(r,l,c,x,y,z,sx=1,sz=1)=>C(new T.CapsuleGeometry(r,l,5,12).scale(sx,1,sz).translate(x,y,z),c),sph=(r,c,x,y,z,a=1,b=1,d=1)=>C(new T.SphereGeometry(r,18,12).scale(a,b,d).translate(x,y,z),c),box=(w,h,d,c,x,y,z)=>C(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
// old tomoni +x
export function makePerson({top='#3a5570',pants='#23262d',skin='#c08d68',hair='#17120f',dress=0,hat=0,officer=0}={}){
  const o=new T.Group(),b=[];
  b.push(cap(.155,.30,top,0,1.22,0,.78,1.18),cap(.15,.10,dress||pants,0,.95,0,.80,1.12),C(new T.CylinderGeometry(.052,.06,.12,10).translate(0,1.50,0),skin));
  b.push(sph(.105,skin,.005,1.645,0,.92,1.18,.84),sph(.112,hair,-.018,1.685,0,.96,1.02,.90),box(.028,.034,.022,skin,.108,1.635,0));
  for(const s of[-1,1])b.push(sph(.012,'#191512',.094,1.665,s*.036),box(.012,.009,.036,hair,.097,1.690,s*.036),sph(.024,skin,-.005,1.64,s*.092,.6,1,.5));
  b.push(box(.008,.008,.044,'#8a4a3f',.100,1.585,0));
  if(dress)b.push(C(new T.CylinderGeometry(.17,.30,.62,16,1,true).translate(0,.70,0),dress),sph(.128,dress,-.03,1.665,0,1,1.12,.92));
  if(hat)b.push(C(new T.CylinderGeometry(.088,.112,.075,4).rotateY(.785).translate(-.01,1.79,0),'#111417'));
  if(officer){b.push(C(new T.CylinderGeometry(.128,.112,.05,20).translate(-.005,1.765,0),'#15233f'),C(new T.CylinderGeometry(.150,.128,.045,20).translate(-.005,1.81,0),'#15233f'),C(new T.CylinderGeometry(.115,.115,.012,20,1,false,0,Math.PI).scale(.75,1,1).translate(.075,1.745,0),'#07090d'),sph(.016,'#e0bd55',.122,1.79,0));
    b.push(cap(.168,.25,'#c9ee2e',0,1.24,0,.80,1.18));for(const y of[1.12,1.27])b.push(C(new T.CylinderGeometry(.171,.171,.045,22).scale(.81,1,1.19).translate(0,y,0),'#e9edf0'));b.push(C(new T.CylinderGeometry(.158,.158,.05,20).scale(.82,1,1.14).translate(0,.985,0),'#0d0f13'))}
  const add=(p,g,x,y,z)=>{const h=new T.Group();h.position.set(x,y,z);const m=new T.Mesh(mergeGeometries(g),mat);m.castShadow=true;h.add(m);p.add(h);return h};
  const body=add(o,b,0,0,0),sl=officer?'#1d3157':top;
  const arm=s=>{const a=add(body,[cap(.050,.22,sl,0,-.13,0)],0,1.40,s*.205),f=add(a,[cap(.041,.17,sl,0,-.10,0),sph(.044,skin,0,-.265,0,.8,1.2,.6)],0,-.28,0);a.rotation.x=-s*.09;return[a,f]};
  const pc=officer?'#1d3157':dress?skin:pants,leg=s=>{const a=add(o,[cap(.073,.30,pc,0,-.20,0)],0,.90,s*.085),f=add(a,[cap(.056,.30,pc,0,-.20,0),box(.25,.075,.09,'#0e0e10',.05,-.425,0)],0,-.42,0);return[a,f]};
  const aL=arm(-1),aR=arm(1),lL=leg(-1),lR=leg(1);
  if(officer){const st=[];for(let i=0;i<6;i++)st.push(C(new T.CylinderGeometry(.017,.017,.085,8).translate(0,-.34-i*.085,0),i%2?'#f4f4f4':'#101010'));o.userData.baton=add(aR[1],st,0,0,0);o.userData.pad=add(aL[1],[box(.02,.24,.17,'#e8e4d8',.03,-.30,.04)],0,0,0);o.userData.pad.visible=false}
  return rig(o,body,aL,aR,lL,lR)}
function rig(o,body,aL,aR,lL,lR){
  const J=o.userData;J.t=Math.random()*9;
  J.pose=(mode,sp,dt)=>{J.t+=dt*(mode=='walk'?sp*4.1:1);const k=Math.min(1,dt*9),q=(h,x)=>h.rotation.z+=(x-h.rotation.z)*k,s=Math.sin(J.t),run=Math.min(1,sp/3.4);
    if(mode=='walk'){const A=.38+.34*run;q(lL[0],s*A);q(lR[0],-s*A);q(lL[1],-Math.max(0,-Math.cos(J.t))*(.7+run*.7));q(lR[1],-Math.max(0,Math.cos(J.t))*(.7+run*.7));q(aL[0],-s*A*.9);q(aR[0],s*A*.9);q(aL[1],.25+run);q(aR[1],.25+run);body.position.y=Math.abs(s)*.025;q(body,-.05-run*.08)}
    else{for(const l of[lL,lR]){q(l[0],0);q(l[1],0)}q(body,0);body.position.y=0;const br=Math.sin(J.t*1.6)*.02;
      if(mode=='stop'){q(aR[0],1.55+Math.sin(J.t*7)*.28);q(aR[1],.1);q(aL[0],.05);q(aL[1],.15)}
      else if(mode=='salute'){q(aR[0],2.2);q(aR[1],2.05);aR[0].rotation.x+=(-.55-aR[0].rotation.x)*k;q(aL[0],0);q(aL[1],0)}
      else if(mode=='write'){q(aL[0],.55);q(aL[1],1.15);q(aR[0],.62);q(aR[1],1.25+Math.sin(J.t*13)*.07)}
      else if(mode=='photo'){q(aL[0],1.25);q(aL[1],.55);q(aR[0],1.25);q(aR[1],.55)}
      else if(mode=='wave'){q(aR[0],2.7);q(aR[1],.3+Math.sin(J.t*6)*.5);q(aL[0],br);q(aL[1],.1)}
      else{q(aL[0],br);q(aR[0],-br);q(aL[1],.14);q(aR[1],.14)}}
    if(mode!='salute')aR[0].rotation.x+=(-.09-aR[0].rotation.x)*k;if(J.pad)J.pad.visible=mode=='write'||mode=='photo';if(J.baton)J.baton.visible=mode!='write'&&mode!='salute'&&mode!='photo'};
  J.pose('idle',0,1);return o}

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
