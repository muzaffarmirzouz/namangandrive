// Kameradagi hofiz: qamoqxona formasidagi mahkum, qo'lida gitara. U haqiqiy o'yinchi emas, to'rt o'rinning birini ham egallamaydi.
// Oyoq va gavda umumiy odam modelidan, qo'llar esa gitaraning torlari va dastasiga har kadrda yetkaziladi (yelka, tirsak, bilak hisoblanadi).
import * as T from 'three';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {cv,tex,rng,clamp,std0} from './util.js';
import {makePerson} from './people.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),E=Math.PI/2;
const rang=(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
/* Gitara: x - dasta tomoni, y - torlarga ko'ndalang, z - oldi. Ko'prikdan bosh yostiqchagacha 65 sm */
const QORIN=k=>{k.moveTo(.235,0);k.bezierCurveTo(.235,.085,.215,.138,.150,.140);k.bezierCurveTo(.085,.142,.070,.112,.030,.114);k.bezierCurveTo(-.020,.117,-.045,.192,-.130,.192);k.bezierCurveTo(-.215,.192,-.252,.110,-.252,0);k.bezierCurveTo(-.252,-.110,-.215,-.192,-.130,-.192);k.bezierCurveTo(-.045,-.192,-.020,-.117,.030,-.114);k.bezierCurveTo(.070,-.112,.085,-.142,.150,-.140);k.bezierCurveTo(.215,-.138,.235,-.085,.235,0)};
export function gitara(low){
  const G=new T.Group,D=.094,s=new T.Shape;QORIN(s);const g=new T.ExtrudeGeometry(s,{depth:D,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2,curveSegments:low?10:18});g.translate(0,0,-D);
  {const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++)if(Math.abs(n.getZ(i))>.8)u.setXY(i,(p.getX(i)+.27)/.52,(p.getY(i)+.21)/.42);else u.setXY(i,.5,.5)}
  const W=low?512:1024,H=Math.round(W*.42/.52),yuz=tex(cv(W,H,(c,w,h)=>{const k=w/.52,X=x=>(x+.27)*k,Y=y=>h-(y+.21)*k,r=rng(31),q=c.createRadialGradient(X(-.06),Y(0),k*.02,X(-.04),Y(0),k*.27);q.addColorStop(0,'#d9a257');q.addColorStop(.55,'#c98a3f');q.addColorStop(1,'#7e4419');c.fillStyle=q;c.fillRect(0,0,w,h);
    for(let i=0;i<150;i++){const y=r()*h;c.strokeStyle=`rgba(${r()<.6?'92,50,16':'255,222,160'},${.05+r()*.12})`;c.lineWidth=.6+r()*1.5;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+(r()-.5)*6,w*.6,y+(r()-.5)*6,w,y);c.stroke()}
    // chetidagi hoshiya
    c.save();c.translate(X(0),Y(0));c.scale(k,-k);const chet=(a,b)=>{c.beginPath();QORIN(c);c.strokeStyle=b;c.lineWidth=a;c.stroke()};chet(.016,'#2a150a');chet(.010,'#e8dcc0');chet(.004,'#2a150a');c.restore();
    // ovoz teshigi va gardishi
    const o=(R,f)=>{c.beginPath();c.arc(X(.062),Y(0),R*k,0,7);c.fillStyle=f;c.fill()};o(.066,'#26140a');o(.063,'#e6d3a6');o(.060,'#5a2f16');o(.056,'#d9c08a');o(.054,'#26140a');o(.049,'#0a0604');
    // chertgich qalqoni, ishqalangan joylar
    c.fillStyle='#1b0f0a';c.beginPath();c.moveTo(X(.085),Y(-.052));c.bezierCurveTo(X(.10),Y(-.10),X(.03),Y(-.118),X(-.025),Y(-.100));c.bezierCurveTo(X(-.045),Y(-.07),X(-.01),Y(-.045),X(.022),Y(-.043));c.bezierCurveTo(X(.040),Y(-.058),X(.060),Y(-.062),X(.085),Y(-.052));c.fill();
    for(let i=0;i<46;i++){c.strokeStyle=`rgba(${r()<.5?'245,214,150':'50,26,10'},${.12+r()*.3})`;c.lineWidth=.6+r()*1.4;const x=X(-.05+r()*.12),y=Y(-.03+r()*.10),a=1.2+r()*.7,l=k*(.006+r()*.03);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}
  }),{clamp:1});yuz.anisotropy=4;
  const old=std0({map:yuz,roughness:.34}),yon=std0({color:0x5a2c12,roughness:.36}),bd=new T.Mesh(g,[old,yon]);bd.castShadow=false;G.add(bd);
  const bx=(w,h,d,c,x,y,z)=>rang(new T.BoxGeometry(w,h,d).translate(x,y,z),c),L=[];
  // ko'prik, dasta, pardalar, bosh qismi
  L.push(bx(.030,.150,.010,'#24120a',-.112,0,.006),bx(.004,.082,.006,'#efe7d2',-.108,0,.013));
  {const n=new T.CylinderGeometry(.026,.030,.345,14,1,false,0,Math.PI).rotateZ(-E).rotateX(E).scale(1,1,.72).translate(.390,0,.004);L.push(rang(n,'#6b3b1b'));L.push(bx(.442,.056,.008,'#1c100a',.318,0,.010))}
  for(let i=1;i<20;i++){const x=.540-.650*(1-Math.pow(2,-i/12));if(x>.10)L.push(bx(.0018,.054,.0022,'#c9c6b8',x,0,.0148))}for(const i of[3,5,7,9]){const m=(.540-.650*(1-Math.pow(2,-(i-.5)/12)));L.push(rang(new T.CylinderGeometry(.0034,.0034,.001,10).rotateX(E).translate(m,0,.0146),'#e9e3d0'))}
  L.push(bx(.006,.054,.012,'#efe7d2',.543,0,.011));{const b=new T.BoxGeometry(.165,.076,.016,1,1,1);b.rotateY(.20).translate(.624,0,-.010);L.push(rang(b,'#3a1c0c'));for(const e of[-1,1])for(let i=0;i<3;i++){const x=.575+i*.045,z=-.001-(x-.55)*.20;L.push(rang(new T.CylinderGeometry(.0032,.0032,.030,8).translate(x,e*.052,z-.004),'#c4c7ca'),rang(new T.SphereGeometry(.0068,8,6).scale(1,.8,.6).translate(x,e*.070,z-.004),'#e6e0cd'),rang(new T.CylinderGeometry(.0036,.0036,.014,8).rotateX(E).translate(x,e*.021,z+.010),'#c4c7ca'))}}
  const a=new T.Mesh(mergeGeometries(L),std0({vertexColors:true,roughness:.42}));G.add(a);
  // torlar
  {const l=[];for(let i=0;i<6;i++){const y=(i-2.5)*.0098,r=.0005+(5-i)*.00013;l.push(rang(new T.CylinderGeometry(r,r,.653,4).rotateZ(E).translate(.216,y,.0185),i<3?'#d8dde0':'#c79a5a'));const x=.575+(i%3)*.045,b=(i<3?-1:1)*.021,A=V(.542,y,.0175),B=V(x,b,.004-(x-.55)*.20),d=B.clone().sub(A),t=new T.CylinderGeometry(r,r,d.length(),4);t.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));const m=A.add(B).multiplyScalar(.5);l.push(rang(t.translate(m.x,m.y,m.z),'#cfd3d6'))}G.add(new T.Mesh(mergeGeometries(l),std0({vertexColors:true,roughness:.25,metalness:.55,emissive:0x2a2a26})))}
  return G}

// qo'shiq maromi: bir zarb taxminan yarim soniya (har qo'shiqniki qamoq.js dan keladi)
const ZARB=.5085,AKK=[.455,.395,.355,.430];
export function makeHofiz(low){
  const m=makePerson({mahkum:1,skin:'#b88a66',hair:'#ffffff'}),g=gitara(low);m.add(g);const B={};for(const b of m.userData.bones)B[b.name]=b;
  // yeng uchlari: bilak burilganda choki ko'rinmaydi
  for(const S of['Left','Right']){const F=B[S+'ForeArm'],h=B[S+'Hand'].position,e=new T.Mesh(new T.CylinderGeometry(.0325,.0385,.085,18,1,true),std0({color:new T.Color(.036,.041,.054),roughness:.86,side:2}));e.quaternion.setFromUnitVectors(V(0,1,0),h.clone().normalize());e.position.copy(h).multiplyScalar(.925);F.add(e)}
  // gitara gavdaga nisbatan: o'ng songa qo'yilgan, dastasi chap yelka tomon ko'tarilgan
  const X_=V(.17,.40,-.90).normalize(),Z_=V(1,.10,.10);Z_.addScaledVector(X_,-Z_.dot(X_)).normalize();const Y_=Z_.clone().cross(X_),gq=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X_,Y_,Z_)),gp=V(.275,.820,.085);g.quaternion.copy(gq);g.position.copy(gp);
  const gn=(x,y,z,o=V())=>o.set(x,y,z).applyQuaternion(g.quaternion).add(g.position);
  const asos=(f,p,chap)=>{f=f.clone().normalize();p=p.clone().addScaledVector(f,-p.dot(f)).normalize();const t=f.clone().cross(p);if(chap)t.negate();/* asl holat: barmoqlar ∓z, kaft -y, bosh barmoq +x */return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(t,p.clone().negate(),chap?f.clone().negate():f))};
  const P=V(),d=V(),el=V(),r=V(),q0=new T.Quaternion,qa=new T.Quaternion,qf=new T.Quaternion,qp=new T.Quaternion,R=new T.Quaternion,I=new T.Matrix4;
  // yelka va tirsak: kaft bilagi t nuqtaga (gavda o'lchovida) yetadi, tirsak pol tomonga qaraydi
  const qol=(S,t,pol,qh)=>{const A=B[S+'Arm'],F=B[S+'ForeArm'],H=B[S+'Hand'];A.parent.updateWorldMatrix(true,false);P.copy(A.position).applyMatrix4(A.parent.matrixWorld).applyMatrix4(I);A.parent.getWorldQuaternion(qp).premultiply(R);const a=F.position.length(),b=H.position.length();d.copy(t).sub(P);const L=clamp(d.length(),.08,a+b-.004);d.normalize();const c=(a*a+L*L-b*b)/(2*a*L),s=Math.sqrt(Math.max(0,1-c*c));r.copy(pol).addScaledVector(d,-pol.dot(d)).normalize();el.copy(P).addScaledVector(d,c*a).addScaledVector(r,s*a);const uchi=P.clone().addScaledVector(d,L);
    qa.setFromUnitVectors(r.copy(F.position).normalize(),d.copy(el).sub(P).normalize());qf.setFromUnitVectors(r.copy(H.position).normalize(),d.copy(uchi).sub(el).normalize());
    // bilak kaftga ergashib buriladi, yeng uchi yirtilib qolmaydi
    q0.copy(qf).invert().multiply(qh);const bu=2*Math.atan2(q0.x*r.x+q0.y*r.y+q0.z*r.z,q0.w),bv=Math.atan2(Math.sin(bu),Math.cos(bu));qf.multiply(q0.setFromAxisAngle(r,bv*.86));qa.multiply(q0.setFromAxisAngle(r.copy(F.position).normalize(),bv*.34));A.quaternion.copy(qp).invert().multiply(qa);F.quaternion.copy(qa).invert().multiply(qf);H.quaternion.copy(qf).invert().multiply(qh)};
  const oT=V(.4,.9,.3),oQ=new T.Quaternion,cT=V(.3,1,-.4),cQ=new T.Quaternion,nT=V(),nQ=new T.Quaternion,OP=V(-.45,-.25,1).normalize(),CP=V(-.15,-1,-.45).normalize();
  let t=0,bx=0,by=0,bor=0,ch=.42;
  // holat: 'kut' - gitarani quchoqlab o'tiribdi, 'gap' - gapiryapti, 'chal' - kuylayapti (s - qo'shiqning soniyasi). qara: suhbatdosh tomon (gavdaga nisbatan burchak)
  m.userData.hofiz=(holat,dt,s=0,qara=0,past=0,zarb=ZARB)=>{t+=dt;const k0=bor?Math.min(1,dt*7):1,z=s/zarb,ku=holat=='chal';bor=1;m.userData.pose('sit',0,dt);
    const te=ku?Math.sin(z*Math.PI/2):Math.sin(t*.7)*.35,sh=ku?Math.pow(Math.abs(Math.cos(z*Math.PI/2)),3):0;
    bx+=((ku?qara*.35+Math.sin(s*.37)*.28:qara*.8)-bx)*Math.min(1,dt*3);by+=((ku?(Math.sin(s*.23)>.2?.20:.02):holat=='gap'?.14+Math.sin(t*3.3)*.05:past?-.12:.10)-by)*Math.min(1,dt*3);
    B.Spine.rotation.set(te*.030,0,-.09);B.Spine1.rotation.set(te*.030,bx*.12,-.05);B.Spine2.rotation.set(te*.015,bx*.13,-.02);B.Neck.rotation.set(-te*.04,bx*.32,.05+by*.4);B.Head.rotation.set(-te*.05+(ku?.03:0),bx*.43,.06+by*.6-sh*.045);
    if(ku){const f=Math.max(0,Math.cos(z*Math.PI))**2;B.LeftFoot.rotation.z+=.16*f}
    m.updateWorldMatrix(true,false);I.copy(m.matrixWorld).invert();m.getWorldQuaternion(R).invert();
    g.position.copy(gp);g.position.z+=te*.008;g.position.y+=Math.sin(t*1.5)*.002;g.quaternion.copy(gq);
    // o'ng qo'l
    if(ku){const f=(z%4+4)%4,zb=[1,.35,.9,.6][f|0],u=f%1,y=u<.30?1-u/.30*2:-1+(u-.30)/.70*2,ur=u<.30?1:0;gn(-.018,y*.040*zb+.012,.060+(ur?0:.012),nT);const fb=V().copy(X_).multiplyScalar(.80).addScaledVector(Y_,-.62-y*.16).addScaledVector(Z_,-.22);nQ.copy(asos(fb,Z_.clone().negate(),0));nT.addScaledVector(fb.normalize(),-.135)}
    else if(holat=='gap'){nT.set(.44+Math.sin(t*1.9)*.025,1.02+Math.sin(t*2.7)*.045,.25+Math.sin(t*1.3)*.03);nQ.copy(asos(V(.80,.42+Math.sin(t*2.7)*.18,-.30),V(-.25,.75,-.55),0))}
    else{gn(-.055,.115,.052,nT);const fb=V().copy(X_).multiplyScalar(.86).addScaledVector(Y_,-.46).addScaledVector(Z_,-.10);nQ.copy(asos(fb,Z_.clone().negate(),0));nT.addScaledVector(fb.normalize(),-.10)}
    const ko=ku?Math.min(1,dt*26):k0;oT.lerp(nT,ko);oQ.slerp(nQ,ko);qol('Right',oT,OP,oQ);
    // chap qo'l: dastada, maqom almashganda suriladi
    const j=ku?AKK[(z/4|0)%4]:.43;ch+=(j-ch)*Math.min(1,dt*9);{const fb=V().copy(Y_).multiplyScalar(.90).addScaledVector(X_,-.18+(ku?Math.sin(z*1.57)*.03:0)).addScaledVector(Z_,-.30);gn(ch,-.012,.034,nT);nT.addScaledVector(fb.clone().normalize(),-.128);nQ.copy(asos(fb,Z_.clone().negate().addScaledVector(Y_,-.25),1))}cT.lerp(nT,k0);cQ.slerp(nQ,k0);qol('Left',cT,CP,cQ)};
  return m}
