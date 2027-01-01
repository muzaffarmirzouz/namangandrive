// Bosh menyudagi mashinada ham o'yindagi jihozlar: migalka (yonib turadi), sirena karnayi, antenna va disklar.
// Menyudagi mashina tayyor rasm. Jihozlar o'yinning o'z shakllaridan (tuning.js) shu rasm olingan nuqtadan bir marta chiziladi va ustiga qo'yiladi.
// Keyin har kadrda faqat chiroq qatlamlarining shaffofligi o'zgaradi, 3D qayta chizilmaydi. Fayl jihozi bor mashina tanlangandagina yuklanadi.
import * as T from 'three';
import {U} from './util.js';
import {makeCar} from './car.js';
import {loadHi} from './models.js';
import {qoy,yondir,nurMat,MAROM,yukla} from './tuning.js';
// rasm o'lchami va kamerasi: 19 ta rasmdagi raqam burchaklari va kuzov chetidan hisoblangan, xatosi 1-2 piksel. Kamera mashina uzunligiga (L) qarab suriladi
const W=1034,H=731,F=2063,KX=143,KY=196,QIYA=.0412,BUR=2.4007,KAM=(L,i)=>[7.220+.5136*(L-4.52)+(i==15?.075:0),1.1693,-4.369-.1939*(L-4.52)-(i==15?.028:0)];
const TUSIQ=1,JIHOZ=2,NUR=(k,j)=>4+k*2+j;
export function makeMenyuTun({ren,pm,kadr,low}){
  let no=0,bor=null,kalit='',J=null;ren.domElement.addEventListener('webglcontextrestored',()=>{J=null});
  // shom yorug'ligi: rasmdagi osmon ranglari
  const jihat=()=>{if(J)return J;const S=new T.Scene,g=new T.SphereGeometry(10,24,16),p=g.attributes.position,a=new Float32Array(p.count*3),c=new T.Color,q=new T.Color;for(let i=0;i<p.count;i++){const y=p.getY(i)/10;y<0?c.set('#2a2430').lerp(q.set('#0d0c12'),Math.min(1,-y*3)):c.set('#ffb277').lerp(q.set('#6f6aa0'),Math.min(1,y*2.2));c.multiplyScalar(y>0&&y<.35?1.6:1);a.set([c.r,c.g,c.b],i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));const m=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide}),E=new T.Scene;E.add(new T.Mesh(g,m));S.environment=pm.fromScene(E,.02,.1,50).texture;S.environmentIntensity=.9;g.dispose();m.dispose();
    const h=new T.HemisphereLight(0xb9b4d8,0x3a2c26,1.1),s=new T.DirectionalLight(0xffdcb8,2.2);s.position.set(4,6,-7);for(const o of[S,h,s,s.target])o.layers.enableAll();S.add(h,s,s.target);
    // rasmga aylantirish: yorug'lik ekran rangiga o'tkaziladi. Chiroq qatlamida shaffoflik yorqinlikning o'zidan olinadi
    const Q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{t:{value:null},n:{value:0}},depthTest:false,depthWrite:false,blending:T.NoBlending,vertexShader:'varying vec2 u;void main(){u=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float n;
vec3 e(vec3 c){c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec4 c=texture2D(t,u);if(n>.5){c.rgb=e(c.rgb);c.a=max(c.r,max(c.g,c.b));c.rgb/=max(c.a,.001);}else{c.a=clamp(c.a,0.,1.);c.rgb=e(c.rgb/max(c.a,.001));}gl_FragColor=c;}`}));Q.frustumCulled=false;Q.layers.enableAll();const QS=new T.Scene;QS.add(Q);
    const C=new T.PerspectiveCamera(2*Math.atan(H/2/F)*180/Math.PI,W/H,1,40);C.rotation.order='YXZ';C.rotation.set(QIYA,-Math.PI/2-BUR,0);
    return J={S,C,Q,QS,qora:new T.MeshBasicMaterial({colorWrite:false,side:2})}};
  // mashina yasaladi, jihozlar taqiladi, qatlamlarga ajratiladi
  const yasa=(tip,t)=>{const o=makeCar(tip,0,{hi:true}),u=o.userData,K=new Map,Y=[];qoy(o,{...t,r:0});o.traverse(m=>m.layers.disableAll());for(const m of u.body.children)if(m.isMesh&&(!m.material.transparent||m.geometry.attributes.position.count>60))m.layers.enable(TUSIQ);
    for(const w of u.wheels)for(const m of[w.tun,w.kal])m?.layers.enable(JIHOZ);for(const g of[u.mig,u.mf,u.mo,u.kar,u.ant])g?.traverse(m=>{const q=m.userData.nk;if(q){K.set(q.join(),q);m.layers.enable(JIHOZ);m.layers.enable(NUR(...q))}else if(m.isSprite){m.layers.enable(NUR(...m.userData.sk));/* tomdagi va old bamperdagi chiroq shu'lasi kuzovda kesilib qolmaydi */if(m.scale.x>.7){const[k,j]=m.userData.sk,x=m.material;nurMat(k,j);m.material=x.clone();/* orqa oynadagi esa oldidan qaralganda kuzov ortida qoladi */m.material.depthTest=g==u.mo;m.material.opacity=k==3||k==5?.5:k==4?.45:.8;Y.push(m.material)}}else if(m.isMesh)m.layers.enable(JIHOZ)});
    return{o,Y,K:[...K.values()]}};
  // jihozlar rasmda egallagan to'rtburchak
  const quti=(o,C)=>{const b=[1e9,1e9,-1e9,-1e9],v=new T.Vector3,B=new T.Box3;o.updateMatrixWorld(true);o.traverse(m=>{if(!(m.layers.mask&~(1<<TUSIQ)))return;let L=[];if(m.isSprite){const x=new T.Vector3(m.scale.x/2,0,0).applyQuaternion(C.quaternion),y=new T.Vector3(0,m.scale.y/2,0).applyQuaternion(C.quaternion);m.getWorldPosition(v);L=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([p,q])=>v.clone().addScaledVector(x,p).addScaledVector(y,q))}else{m.geometry.computeBoundingBox();B.copy(m.geometry.boundingBox);for(let i=0;i<8;i++)L.push(new T.Vector3(i&1?B.max.x:B.min.x,i&2?B.max.y:B.min.y,i&4?B.max.z:B.min.z).applyMatrix4(m.matrixWorld))}
      for(const p of L){p.project(C);const x=(p.x+1)*W/2,y=(1-p.y)*H/2;b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}});/* baland migalka va antenna rasm chetidan chiqishi mumkin */return[Math.max(-120,Math.floor(b[0])-2),Math.max(-250,Math.floor(b[1])-2),Math.min(W+120,Math.ceil(b[2])+2),Math.min(H,Math.ceil(b[3])+2)]};
  async function chiz(n,i,tip,t){await Promise.all([loadHi(tip),yukla(t)]);if(n!=no||ren.getContext().isContextLost())return;const{S,C,Q,QS,qora}=jihat(),{o,Y,K}=yasa(tip,t);let A=null;const BB=[];
    try{S.add(o);C.clearViewOffset();C.position.set(...KAM(o.userData.S.L,i));C.updateProjectionMatrix();C.projectionMatrix.elements[8]=1-2*KX/W;C.projectionMatrix.elements[9]=2*KY/H-1;C.projectionMatrixInverse.copy(C.projectionMatrix).invert();C.updateMatrixWorld(true);
      const[x0,y0,x1,y1]=quti(o,C),w=x1-x0,h=y1-y0;if(!(w>4&&h>4))return;
      // kamera faqat shu to'rtburchakni ko'radi
      C.projectionMatrix.premultiply(new T.Matrix4().set(W/w,0,0,(W-x0-x1)/w,0,H/h,0,(y0+y1-H)/h,0,0,1,0,0,0,0,1));C.projectionMatrixInverse.copy(C.projectionMatrix).invert();
      A=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:low?2:4});
      // shader'lar ekranni qotirmasdan tayyorlanadi
      {const r=ren.getRenderTarget(),X=[];o.traverse(m=>{if((m.isMesh||m.isSprite)&&m.visible&&!(m.layers.mask&~(1<<TUSIQ)))X.push(m)});for(const m of X)m.visible=false;let p;try{C.layers.enableAll();ren.setRenderTarget(A);p=ren.compileAsync(S,C)}finally{ren.setRenderTarget(r);for(const m of X)m.visible=true}await p}if(n!=no)return;
      // hamma qatlam bir yo'la chiziladi, keyin natijasi videokartani kutib qotmasdan o'qiladi
      const qatlam=async q=>{const B=new T.WebGLRenderTarget(w,h,{depthBuffer:false}),r=ren.getRenderTarget(),a=ren.autoClear,c=ren.getClearColor(new T.Color),ca=ren.getClearAlpha(),eski=[U.lampOn,U.hOn,U.sr].map(x=>[x,x.value]),f=U.fasl.value.clone();BB.push(B);
        try{for(const[x]of eski)x.value=0;U.fasl.value.set(0,0,0,0);yondir(o,!!q);if(q)nurMat(...q);ren.autoClear=false;ren.setClearColor(0,0);ren.setRenderTarget(A);ren.clear();
          S.overrideMaterial=qora;C.layers.set(TUSIQ);if(q)C.layers.enable(JIHOZ);const O=[];if(q)o.traverse(m=>{if(m.isMesh&&m.userData.nk?.join()==q.join()){O.push(m);m.layers.disable(JIHOZ)}});ren.render(S,C);for(const m of O)m.layers.enable(JIHOZ);
          S.overrideMaterial=null;C.layers.set(q?NUR(...q):JIHOZ);ren.render(S,C);Q.material.uniforms.t.value=A.texture;Q.material.uniforms.n.value=q?1:0;ren.setRenderTarget(B);ren.render(QS,C)}
        finally{S.overrideMaterial=null;for(const[x,v]of eski)x.value=v;U.fasl.value.copy(f);ren.autoClear=a;ren.setClearColor(c,ca);ren.setRenderTarget(r)}
        const d=new ImageData(w,h),p=d.data;await ren.readRenderTargetPixelsAsync(B,0,0,w,h,p);
        // bo'sh chetlari qirqiladi: xotirada faqat ko'rinadigan qismi turadi
        let a0=w,b0=h,a1=-1,b1=-1;for(let y=0,k=3;y<h;y++)for(let x=0;x<w;x++,k+=4)if(p[k]>2){if(x<a0)a0=x;if(x>a1)a1=x;if(y<b0)b0=y;b1=y}if(a1<0)return;const e=document.createElement('canvas'),u=e.width=a1-a0+1,v=e.height=b1-b0+1;e.getContext('2d').putImageData(d,-a0,-b0,a0,b0,u,v);e.style.cssText=`position:absolute;left:${(x0+a0)/W*100}%;top:${(y0+b0)/H*100}%;width:${u/W*100}%;height:${v/H*100}%`;return e};
      const D=document.createElement('div'),N=[];D.className='jihq';const L=await Promise.all([0,...K].map(qatlam));if(n!=no)return;L.forEach((e,i)=>{if(!e)return;D.append(e);if(i){e.style.opacity=0;N.push({e,k:K[i-1][0],j:K[i-1][1],v:0})}});
      kadr.append(D);D.offsetWidth;D.classList.add('bor');bor={D,N}}
    finally{S.remove(o);qoy(o,null);for(const m of Y)m.dispose();A?.dispose();for(const B of BB)B.dispose()}}
  const ol=()=>{const b=bor;bor=null;if(b){b.D.classList.remove('bor');setTimeout(()=>b.D.remove(),380)}};
  return{
    // i - garajdagi tartibi, tip - shakli, t - jihozlar; jihoz bo'lmasa, menyudagi mashina oddiy holida qoladi
    qoy(i,tip,t){const k=t?[i,t.d,t.m,t.f,t.o,t.a,t.s].join():'';if(k==kalit)return;kalit=k;const n=++no;ol();if(k)chiz(n,i,tip,t).catch(e=>{if(n==no)kalit='';console.warn(e)})},
    // har kadrda: chiroqlar o'yindagi maromda yonib-o'chadi
    tick(){if(bor)for(const q of bor.N){const v=Math.round(MAROM[q.k][q.j]*50)/50;if(v!=q.v){q.v=v;q.e.style.opacity=v}}},
    get holat(){return{kalit,bor}}}}
